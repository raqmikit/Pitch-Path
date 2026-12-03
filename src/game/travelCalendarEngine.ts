import type { Fixture, ManagerCareerState } from '../types/career';
import { getWorldClubById } from '../data/worldDatabase';
const DAY = 86400000;
import { leagueDate } from './seasonDates';
export const fixtureDate = leagueDate;
const cities: Record<string, [number,number]> = {london:[51.5074,-.1278],manchester:[53.48,-2.24],liverpool:[53.41,-2.99],paris:[48.86,2.35],madrid:[40.42,-3.70],barcelona:[41.39,2.17],berlin:[52.52,13.40],munich:[48.14,11.58],rome:[41.90,12.50],milan:[45.46,9.19],lisbon:[38.72,-9.14],porto:[41.15,-8.61],amsterdam:[52.37,4.90],brussels:[50.85,4.35],istanbul:[41.01,28.98],athens:[37.98,23.73],casablanca:[33.57,-7.59],rabat:[34.02,-6.84]};
function distance(a:string,b:string):number|undefined {
 const x=cities[a.trim().toLowerCase()],y=cities[b.trim().toLowerCase()]; if(!x||!y)return undefined;
 const rad=Math.PI/180; const h=Math.sin((y[0]-x[0])*rad/2)**2+Math.cos(x[0]*rad)*Math.cos(y[0]*rad)*Math.sin((y[1]-x[1])*rad/2)**2;
 return Math.round(6371*2*Math.asin(Math.sqrt(Math.min(1,h))));
}
export function travelPlan(state: ManagerCareerState, fixture: Pick<Fixture,'round'|'homeClubId'|'awayClubId'> & {date?:string}) {
 const date=fixture.date??fixtureDate(state.season,fixture.round);
 const previous=state.fixtures.filter(f=>f.played&&(f.homeClubId===state.clubId||f.awayClubId===state.clubId)).map(f=>f.playedDate??fixtureDate(state.season,f.round));
 const saved=state.board.lastMatchTravel;
 const prior=[...previous,saved?.season===state.season&&saved.clubId===state.clubId?saved.date:''].filter(d=>d&&d<date&&Number.isFinite(Date.parse(d))).sort().pop();
 const restDays=prior?Math.max(0,Math.round((Date.parse(date)-Date.parse(prior))/DAY)-1):7;
 const home=fixture.homeClubId===state.clubId; const a=getWorldClubById(state.clubId),b=getWorldClubById(fixture.homeClubId);
 const sameCity=a.city===b.city&&a.countryId===b.countryId;
 const known=home||sameCity?0:distance(a.city,b.city);
 const km=known??(a.countryId===b.countryId?300:1500);
 const mode=home?'none':km<350?'bus':km<700&&a.countryId===b.countryId?'train':'plane';
 const hours=home?0:Math.round((mode==='bus'?km/65+0.5:mode==='train'?km/130+1:km/700+3)*10)/10;
 const cost=home?0:Math.round(1500+km*(mode==='plane'?18:mode==='train'?9:5));
 const burden=Math.min(18,Math.round(hours*.7+Math.max(0,5-restDays)*2));
 return {date,restDays,km,estimated:known===undefined,mode,hours,cost,burden};
}

export function travelRecord(state:ManagerCareerState,trip:ReturnType<typeof travelPlan>){return {season:state.season,clubId:state.clubId,date:trip.date};}
