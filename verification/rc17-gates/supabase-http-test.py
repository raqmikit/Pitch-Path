#!/usr/bin/env python3
"""Real GoTrue + PostgREST acceptance test. LOCAL DISPOSABLE Supabase only.
No remote URL, no proxy, no service-role key, no production access. Creates two
random test accounts and leaves them in the disposable stack until it is removed.
"""
import argparse, concurrent.futures, copy, json, os, secrets, sys, urllib.error, urllib.parse, urllib.request, uuid


def local_url(value):
    url = urllib.parse.urlsplit(value)
    if (url.scheme != 'http' or url.hostname != '127.0.0.1' or not url.port
            or url.username or url.password or url.path not in ('', '/') or url.query or url.fragment):
        raise ValueError('Only http://127.0.0.1:<port> in a disposable local Supabase stack is accepted')
    return f'http://127.0.0.1:{url.port}'


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None


class Client:
    def __init__(self, url, key):
        self.url = local_url(url)
        if not key:
            raise ValueError('Local anon/publishable key required')
        # Only anonymous JWT or publishable key, not service role.
        if key.startswith('sb_publishable_'):
            pass
        else:
            import base64
            try:
                part = key.split('.')[1]
                payload = json.loads(base64.urlsafe_b64decode(part + '=' * (-len(part) % 4)))
            except Exception as exc:
                raise ValueError('Expected local anon JWT or publishable key') from exc
            if payload.get('role') != 'anon':
                raise ValueError('Only anon key accepted; never service_role')
        self.key = key
        self.opener = urllib.request.build_opener(urllib.request.ProxyHandler({}), NoRedirect())

    def call(self, path, token=None, data=None):
        if not path.startswith('/') or path.startswith('//'):
            raise ValueError('Only relative API paths')
        headers = {'apikey': self.key, 'Content-Type': 'application/json'}
        if token:
            headers['Authorization'] = 'Bearer ' + token
        elif not self.key.startswith('sb_publishable_'):
            headers['Authorization'] = 'Bearer ' + self.key
        req = urllib.request.Request(self.url + path, headers=headers,
                                     data=None if data is None else json.dumps(data).encode(),
                                     method='GET' if data is None else 'POST')
        try:
            with self.opener.open(req, timeout=20) as res:
                raw = res.read()
                return res.status, json.loads(raw) if raw else None
        except urllib.error.HTTPError as exc:
            raw = exc.read()
            try:
                payload = json.loads(raw)
            except ValueError:
                payload = {'message': 'Non-JSON HTTP error'}
            return exc.code, payload

    def signup(self):
        email = 'pitch-rc17-' + uuid.uuid4().hex + '@example.test'
        status, body = self.call('/auth/v1/signup', data={'email': email, 'password': secrets.token_urlsafe(24)})
        require(status in (200, 201) and body.get('access_token') and body.get('user', {}).get('id'),
                'Local signup must return session; disable email confirmation ONLY in disposable stack')
        return body['user']['id'], body['access_token']


def require(condition, msg):
    if not condition:
        raise AssertionError(msg)


def payload(uid, scope, round_no=1):
    state = {'version': 2, 'coach': {'firstName': 'RC17'}, 'squad': [], 'syncCareerId': scope, 'currentRound': round_no}
    career = dict(owner_id=uid, version=2, season=1, current_round=round_no, total_rounds=14,
                  continent_id='europe', country_id='spain', league_id='es-laliga', club_id='es-barcelona', coach_name='RC17', state=state)
    hof = dict(owner_id=uid, coach_name='RC17', club_id='es-barcelona', club_name='Barcelona', league_name='La Liga',
               continent_id='europe', reputation=50, season=1, career_wins=round_no-1, career_matches=round_no-1,
               trophies_count=0, visibility='public')
    return career, hof


def entry(uid, scope, ident=None, goals=2):
    return {'career_scope': scope, 'fixture_id': 'rc17:cup:fixture1', 'match_row': dict(
        match_id=ident or uuid.uuid4().hex, owner_id=uid, season=1, round=1,
        home_club_id='es-barcelona', away_club_id='es-realmadrid', home_goals=goals,
        away_goals=1, manager_rating=8, outcome='V', status='completed')}


def run(c):
    a, ta = c.signup(); b, tb = c.signup(); scope = str(uuid.uuid4()); scope_b = str(uuid.uuid4())
    print('PASS real local Auth: two isolated accounts', flush=True)
    def rpc(token, career, hof, rev, entries):
        return c.call('/rest/v1/rpc/commit_my_career_matches', token, dict(career=career, hof=hof, expected_updated_at=rev, match_entries=entries))
    def get(token, table, uid):
        status, rows = c.call(f'/rest/v1/{table}?owner_id=eq.{uid}&select=*', token)
        require(status == 200 and isinstance(rows, list), f'Read {table} returned HTTP {status}')
        return rows
    def success(res, label):
        status, value = res
        require(status == 200 and isinstance(value, str), f'{label}: expected revision, got HTTP {status}, code {value.get("code") if isinstance(value, dict) else "unknown"}')
        return value
    def error(res, code, label):
        status, val = res
        require(status >= 400 and isinstance(val, dict) and val.get('code') == code, f'{label}: expected {code}, got HTTP {status}, code {val.get("code") if isinstance(val, dict) else "unknown"}')
    ca1, ha1 = payload(a, scope); ca2, ha2 = payload(a, scope, 2); cb, hb = payload(b, scope_b)
    ra1 = success(rpc(ta, ca1, ha1, None, []), 'initial A'); success(rpc(tb, cb, hb, None, []), 'initial B')
    require(not get(tb, 'manager_careers', a) and not get(ta, 'manager_careers', b), 'RLS leaked private career')
    e = entry(a, scope); bad = copy.deepcopy(e); bad['fixture_id'] = ''
    error(rpc(ta, ca2, ha2, ra1, [e, bad]), '22023', 'invalid second match')
    require(get(ta, 'manager_careers', a)[0]['state'] == ca1['state'] and not get(ta, 'match_logs', a), 'Atomic rollback failed')
    require(get(ta, 'hall_of_fame', a)[0]['career_matches'] == 0, 'Partial Hall of Fame write')
    ra2 = success(rpc(ta, ca2, ha2, ra1, [e]), 'valid commit')
    duplicate = copy.deepcopy(e); duplicate['match_row']['match_id'] = uuid.uuid4().hex
    require(success(rpc(ta, ca2, ha2, ra2, [duplicate]), 'same fixture different id') == ra2, 'Retry changed revision')
    require(len(get(ta, 'match_logs', a)) == 1 and not get(tb, 'match_logs', a), 'Duplicate or private match leak')
    error(rpc(ta, ca2, ha2, ra1, []), '40001', 'stale revision')
    error(rpc(tb, ca2, ha2, ra2, []), '42501', 'wrong owner')
    wrong = copy.deepcopy(duplicate); wrong['match_row']['home_goals'] = 5
    error(rpc(ta, ca2, ha2, ra2, [wrong]), '23505', 'conflicting score')
    require(get(ta, 'manager_careers', a)[0]['state'] == ca2['state'], 'Rejected commit changed state')
    print('PASS real RPC: rollback, replay, RLS, stale write, conflicting score', flush=True)
    # Concurrent writes based on exactly the same revision, using real HTTP.
    x, hx = payload(a, scope, 3); y, hy = payload(a, scope, 4)
    with concurrent.futures.ThreadPoolExecutor(2) as pool:
        fs = [pool.submit(rpc, ta, car, hof, ra2, []) for car, hof in [(x,hx),(y,hy)]]
        results = [f.result() for f in fs]
    winners = [i for i, (status, value) in enumerate(results) if status == 200 and isinstance(value,str)]
    require(len(winners) == 1, 'Expected exactly one concurrent winner')
    loser = 1-winners[0]; error(results[loser], '40001', 'concurrent loser')
    require(get(ta,'manager_careers',a)[0]['state'] == [x,y][winners[0]]['state'], 'Wrong concurrent snapshot')
    # Reject direct/split writes and anonymous RPC calls.
    status, _ = c.call('/rest/v1/match_logs', ta, duplicate['match_row']); require(status in (401,403), 'Direct insert not denied')
    status, _ = c.call('/rest/v1/rpc/save_my_career_checked', ta, dict(career=x,hof=hx,expected_updated_at=ra2)); require(status >= 400, 'Legacy RPC unexpectedly accepted')
    status, _ = rpc(None,x,hx,ra2,[]); require(status >= 400, 'Anonymous RPC accepted')
    print('PASS real concurrent CAS and write access controls; disposable test accounts remain local', flush=True)


def main():
    p=argparse.ArgumentParser(description=__doc__); p.add_argument('--local-isolated', action='store_true'); p.add_argument('--url', default='http://127.0.0.1:54321'); args=p.parse_args()
    if not args.local_isolated:
        p.error('Refusing to run without --local-isolated (disposable local instance only)')
    try:
        c=Client(args.url, os.environ.get('PITCH_TEST_ANON_KEY',''))
        run(c)
    except (ValueError, AssertionError, OSError) as e:
        print(f'FAIL: {e}', file=sys.stderr); return 1
    return 0

if __name__ == '__main__':
    sys.exit(main())
