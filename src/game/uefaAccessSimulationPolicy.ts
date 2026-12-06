import reference from '../data/global/uefaAccessRebalanced2026.json';
import config from '../data/global/uefaAccessSimulationPolicy2026.json';
import evidence from '../data/global/uefaGovernanceEvidence2026.json';
type RefSlot={id:string;competition:string;stage:string;path:string;selector:string;reason?:string};
type RefRow={association:string;rank:number;slots:RefSlot[]};
type RefList={edition:number;uniqueSlots:number;rows:RefRow[]};
type Config=typeof config;
type Decision=typeof evidence.decisions[number];
export function createAccessSimulation(ref:RefList,config:Config,decisions:readonly Decision[]){
 if(config.version!==1||config.mode!=="TOP20_RANK21_SIMULATION"||ref.edition!==config.edition||config.individualThrough!==20||config.templateRank!==21||config.templateAssociation!=="fa-cro")throw Error("Invalid access simulation policy");
 const sorted=[...ref.rows].sort((a,b)=>a.rank-b.rank);
 if(sorted.length!==55||new Set(sorted.map(r=>r.association)).size!==55||sorted.some((r,i)=>r.rank!==i+1||!r.association)||sorted[20].association!==config.templateAssociation)throw Error("Invalid association ranking");
 if(new Set(config.cupOnlyAssociations).size!==config.cupOnlyAssociations.length||config.cupOnlyAssociations.some(id=>!sorted.some(r=>r.association===id)))throw Error("Invalid cup-only association");
 const template=sorted[20].slots;
 const signature=(s:RefSlot)=>[s.competition,s.stage,s.path,s.selector].join(":");
 if(template.length!==4||!["ucl:q2:champions:CH","uel:q1:main:CW","uecl:q2:main:N2","uecl:q2:main:N3"].every(k=>template.some(s=>signature(s)===k)))throw Error("Rank 21 template changed: review edition");
 const allIds=new Set(),rows=sorted.map(r=>{
 const individual=r.rank<=config.individualThrough;
 const slots=(individual?r.slots:template).map(s=>{
 const id=individual?s.id:[r.association,s.competition,s.selector].join(":");
 if(!id||allIds.has(id))throw Error("Duplicate simulation slot");allIds.add(id);
 if(!["ucl","uel","uecl"].includes(s.competition)||!["league-phase","q1","q2","q3","playoff"].includes(s.stage)||!s.selector||!s.path)throw Error("Invalid access slot");
 const excluded=decisions.some(d=>d.scope==="association"&&d.id===r.association&&d.status==="exclude"&&d.from<=config.edition&&config.edition<=d.to&&(d.competition==="all"||d.competition===s.competition));
 const noLeague=config.cupOnlyAssociations.includes(r.association)&&s.selector!=="CW";
 return {...s,id,association:r.association,referenceAssociation:individual?r.association:config.templateAssociation,availability:excluded?"BLOCKED_SUSPENSION":noLeague?"BLOCKED_NO_DOMESTIC_LEAGUE":"POTENTIAL",isOfficialAllocation:false};
 });
 return {rank:r.rank,association:r.association,mode:individual?"INDIVIDUAL":"SHARED_RANK21",referenceAssociation:individual?r.association:config.templateAssociation,slots};
 });
 const all=rows.flatMap(r=>r.slots),potential=all.filter(s=>s.availability==="POTENTIAL");
 const count=(slots:readonly RefSlot[])=>({ucl:slots.filter(s=>s.competition==="ucl").length,uel:slots.filter(s=>s.competition==="uel").length,uecl:slots.filter(s=>s.competition==="uecl").length});
 const routes=Object.fromEntries(["ucl","uel","uecl"].map(c=>[c,Object.fromEntries(["league-phase","q1","q2","q3","playoff"].map(stage=>[stage,potential.filter(s=>s.competition===c&&s.stage===stage).length]))]));
 const summary={edition:config.edition,mode:config.mode,referenceSlots:ref.uniqueSlots,individualAssociations:20,sharedAssociations:35,templateAssociation:config.templateAssociation,individualSlots:rows.slice(0,20).flatMap(r=>r.slots).length,nominalSlots:all.length,potentialSlots:potential.length,blockedSlots:all.length-potential.length,nominalByCompetition:count(all),potentialByCompetition:count(potential),potentialByStage:routes,suspendedSlots:all.filter(s=>s.availability==="BLOCKED_SUSPENSION").length,noLeagueSlots:all.filter(s=>s.availability==="BLOCKED_NO_DOMESTIC_LEAGUE").length,qualificationCalendarReady:false};
 return {summary,rows};
}
const scoped=createAccessSimulation(reference,config,evidence.decisions);
export const accessSimulationSummary=()=>JSON.parse(JSON.stringify(scoped.summary)) as typeof scoped.summary;
export function associationAccessSimulation(association:string,edition:number){
 if(edition!==scoped.summary.edition)throw Error('Unsupported access simulation edition');
 const row=scoped.rows.find(r=>r.association===association);if(!row)throw Error('Unknown UEFA association');
 return JSON.parse(JSON.stringify(row)) as typeof row;
}

/** Independent copies; blocked slots never enter qualification. */
export const potentialSimulationAccessSlots=()=>JSON.parse(JSON.stringify(scoped.rows.flatMap(r=>r.slots).filter(s=>s.availability==='POTENTIAL'))) as typeof scoped.rows[number]['slots'];
