import base64, importlib.util, json, pathlib, unittest
from unittest.mock import patch
spec=importlib.util.spec_from_file_location('http_gate',pathlib.Path(__file__).with_name('supabase-http-test.py'))
gate=importlib.util.module_from_spec(spec); spec.loader.exec_module(gate)

def jwt(role):
    return 'e30.'+base64.urlsafe_b64encode(json.dumps({'role':role}).encode()).decode().rstrip('=')+'.test-signature'

class Safety(unittest.TestCase):
    def test_local_only(self):
        self.assertEqual(gate.local_url('http://127.0.0.1:54321/'),'http://127.0.0.1:54321')
        for url in ['https://production.supabase.co','http://localhost:54321','http://127.0.0.1:54321@evil.test','http://127.0.0.1:54321/path','http://127.0.0.1:54321?remote=true','http://127.0.0.1']:
            with self.subTest(url=url),self.assertRaises(ValueError): gate.local_url(url)
    def test_key_roles(self):
        for key in ['', 'sb_secret_x',jwt('service_role'),jwt('authenticated')]:
            with self.subTest(key=key),self.assertRaises(ValueError): gate.Client('http://127.0.0.1:54321',key)
        for key in [jwt('anon'),'sb_publishable_test']:
            client=gate.Client('http://127.0.0.1:54321',key)
            self.assertIsNone(gate.NoRedirect().redirect_request(None,None,None,None,None,None))
            with self.assertRaises(ValueError): client.call('//production.supabase.co')
    def test_payload(self):
        a,b=gate.payload('test-user','scope',2)
        self.assertEqual(a['state']['currentRound'],2)
        self.assertEqual(b['owner_id'],a['owner_id'])
        self.assertEqual(gate.entry('test-user','scope','fixture-id')['match_row']['match_id'],'fixture-id')
    def test_http_request(self):
        c=gate.Client('http://127.0.0.1:54321',jwt('anon'))
        with patch.object(c.opener,'open',side_effect=OSError('offline')) as opener:
            with self.assertRaises(OSError): c.call('/rest/v1/rpc/commit_my_career_matches','session',{'match_entries':[]})
            req=opener.call_args.args[0]
            self.assertEqual(req.full_url,'http://127.0.0.1:54321/rest/v1/rpc/commit_my_career_matches')
            self.assertEqual(req.get_header('Authorization'),'Bearer session')
            self.assertEqual(json.loads(req.data),{'match_entries':[]})

if __name__=='__main__': unittest.main(verbosity=2)
