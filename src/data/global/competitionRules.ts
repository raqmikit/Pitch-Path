/** Season-specific evidence. Unknown values never fall back to a different edition. */
import {getCompetition} from './competitions';
import type {DataQuality} from './governance';
export interface CompetitionRulesReference {
 readonly competitionId:string;readonly edition:string;readonly revision:number;readonly evidence:DataQuality;
 readonly sourceUrls:readonly string[];readonly checkedOn:string;
 readonly format:'league-phase'|'round-robin'|'groups-knockout';
 readonly participants:number;readonly matchesPerTeam:number|null;readonly totalMatches:number|null;
 readonly groups:number|null;readonly groupSize:number|null;readonly directKnockout:number|null;
 readonly playoffEntrants:number|null;readonly bestThirdAdvance:number|null;
 readonly eliminatedAfterFirstPhase:number|null;readonly relegationPlaces:number|null;
 readonly scope:string;
}
const checkedOn='2026-12-03';
const uefa='https://www.uefa.com/uefachampionsleague/news/02a8-216eb10b789e-0768c05cf31b-1000--champions-league-europa-league-and-conference-league-leag/';
const uefaRules=(competitionId:string,matchesPerTeam:number):CompetitionRulesReference=>({competitionId,edition:'2026/27',revision:1,evidence:'VERIFIED',sourceUrls:[uefa],checkedOn,format:'league-phase',participants:36,matchesPerTeam,totalMatches:null,groups:1,groupSize:36,directKnockout:8,playoffEntrants:16,bestThirdAdvance:null,eliminatedAfterFirstPhase:12,relegationPlaces:null,scope:'league phase only; participants exclude qualifying rounds; full regulations not imported'});
const rows:CompetitionRulesReference[]=[
 uefaRules('ucl',8),uefaRules('europa',8),uefaRules('conference',6),
 {competitionId:'en-premier',edition:'2026/27',revision:1,evidence:'VERIFIED',sourceUrls:['https://www.premierleague.com/en/news/4673099/the-202627-premier-league-season-officially-starts','https://www.premierleague.com/en/news/4675097/all-380-fixtures-for-2026-27','https://www.premierleague.com/en/news/4657245/202526-premier-league-relegation-faq'],checkedOn,format:'round-robin',participants:20,matchesPerTeam:38,totalMatches:380,groups:1,groupSize:20,directKnockout:null,playoffEntrants:null,bestThirdAdvance:null,eliminatedAfterFirstPhase:null,relegationPlaces:3,scope:'competition size, fixture count and relegation only; legacy membership and simulation settings not overwritten'},
 {competitionId:'fifa-world-cup',edition:'2026',revision:1,evidence:'HISTORICAL',sourceUrls:['https://www.fifa.com/en/articles/article-fifa-world-cup-2026-mexico-canada-usa-new-format-tournament-football-soccer'],checkedOn,format:'groups-knockout',participants:48,matchesPerTeam:3,totalMatches:104,groups:12,groupSize:4,directKnockout:32,playoffEntrants:null,bestThirdAdvance:8,eliminatedAfterFirstPhase:16,relegationPlaces:null,scope:'2026 final tournament; matchesPerTeam means first phase only; detailed tie-breaks not imported'},
 {competitionId:'mens-olympic-football',edition:'2024',revision:1,evidence:'HISTORICAL',sourceUrls:['https://www.fifa.com/en/articles/mens-olympic-football-tournament-paris-2024-dates-stadiums-cities-qualifiers-qualified-teams-format'],checkedOn,format:'groups-knockout',participants:16,matchesPerTeam:3,totalMatches:null,groups:4,groupSize:4,directKnockout:8,playoffEntrants:null,bestThirdAdvance:null,eliminatedAfterFirstPhase:8,relegationPlaces:null,scope:'Paris 2024 only; age eligibility rules not imported'}
];
export const COMPETITION_RULES:readonly CompetitionRulesReference[]=Object.freeze(rows.map(r=>Object.freeze({...r,sourceUrls:Object.freeze([...r.sourceUrls])})));
const key=(id:string,edition:string,revision:number)=>JSON.stringify([id,edition,revision]);
const byKey=new Map(COMPETITION_RULES.map(r=>[key(r.competitionId,r.edition,r.revision),r]));
export function getCompetitionRules(id:string,edition:string,revision=1):CompetitionRulesReference|undefined{
 return getCompetition(id)?byKey.get(key(id,edition,revision)):undefined;
}
export const rulesForCompetition=(id:string)=>COMPETITION_RULES.filter(r=>r.competitionId===id);
