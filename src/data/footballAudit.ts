import { WORLD_CLUBS, WORLD_LEAGUES } from './worldDatabase';
import { EUROPE_CATALOG } from './europeCatalog';
// Evidence is scoped to historical membership, not current squads or financial estimates.
export const AUDIT_SEASON = '2025/26';
export const VERIFIED_PREMIER_IDS = ['en-arsenal','en-astonvilla','en-burnley','en-chelsea','en-leeds','en-liverpool','en-mancity','en-manutd','en-newcastle','en-sunderland','en-tottenham'];
export const VERIFIED_PREMIER_NAMES = ['Bournemouth','Brentford','Brighton & Hove Albion','Crystal Palace','Everton','Fulham','Nottingham Forest','West Ham United','Wolverhampton Wanderers'];
export const AUDIT_SOURCES = { premier:'https://www.premierleague.com/en/news/4373817/get-to-know-all-the-2025-26-premier-league-clubs-with-video-guides', uefa:'https://www.uefa.com/news-media/news/028f-1b7f80216368-4c26e95cc15b-1000--uefa-club-competitions-2024-25-onwards-new-league-phase-/', currentPremier:'https://www.premierleague.com/es/news/4673099/the-202627-premier-league-season-officially-starts' };
// DFB matchday 20, historical 2025/26 membership, explicit ID mapping.
export const VERIFIED_DFB3_IDS = ['de-hansa-rostock','de-energie-cottbus','de-1-fc-saarbrucken','de-rot-weiss-essen','de-viktoria-koln','de-wehen-wiesbaden','de-sv-waldhof-mannheim','de-tsv-1860-munchen','de-vfl-osnabruck','de-fc-ingolstadt','de-erzgebirge-aue','de-ssv-ulm','de-jahn-regensburg','de-tsv-havelse','de-alemannia-aachen','de-sc-verl','de-vfb-stuttgart-ii','de-tsg-hoffenheim-ii','de-msv-duisburg','de-schweinfurt-05'];
export const DFB3_SOURCE = 'https://datencenter.dfb.de/datencenter/3-liga/2025-2026/20';
export function auditFootballDatabase(){
 const countries = new Set<string>(EUROPE_CATALOG.map(c=>c[0]));
 const leagues= WORLD_LEAGUES.filter(l=>countries.has(l.countryId));
 const clubs= WORLD_CLUBS.filter(c=>countries.has(c.countryId));
 const errors:string[]=[]; const ids=new Set<string>();
 for(const c of clubs){ if(ids.has(c.id)) errors.push('Duplicate ID '+c.id); ids.add(c.id); const l=leagues.find(l=>l.id===c.leagueId); if(!l||l.countryId!==c.countryId||l.tier!==c.tier) errors.push('Invalid membership '+c.id); }
 const rows=leagues.map(l=>{const members=clubs.filter(c=>c.leagueId===l.id); const matches=members.filter(c=>VERIFIED_PREMIER_IDS.includes(c.id)||VERIFIED_PREMIER_NAMES.includes(c.name)); const premier=l.id==='en-premier'&&members.length===20&&matches.length===20; const dfb=l.id==='de-liga3'&&members.length===20&&VERIFIED_DFB3_IDS.every(id=>members.some(c=>c.id===id)); const verified=premier||dfb; if(members.length<2)errors.push('Empty or tiny league '+l.id); return {leagueId:l.id,country:l.countryId,tier:l.tier,clubs:members.length,fixtures:members.length*(members.length-1),membershipStatus:verified?'verified-2025/26':'unverified',source:premier?AUDIT_SOURCES.premier:dfb?DFB3_SOURCE:null}; });
 return {season:AUDIT_SEASON,clubs:clubs.length,leagues:rows,errors,verifiedClubs:rows.filter(r=>r.membershipStatus==='verified-2025/26').reduce((s,r)=>s+r.clubs,0)};
}
