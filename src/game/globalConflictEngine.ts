import {addDays} from './seasonDates';
export type Reservation={id:string;home:string;away:string;date:string;played?:boolean};
// Fixed events are immutable; reserve both clubs for every movable event.
export function resolveGlobalConflicts<T extends Reservation>(events:readonly T[], fixed:readonly Reservation[]=[], restDays=1):T[]{
 const occupied=new Map<string,Set<string>>();
 const reserve=(f:Reservation)=>{for(const club of [f.home,f.away]){if(!occupied.has(club))occupied.set(club,new Set());occupied.get(club)!.add(f.date);}};
 for(const f of fixed)reserve(f);for(const f of events)if(f.played)reserve(f);
 const busy=(club:string,date:string)=>{for(let i=-restDays;i<=restDays;i++)if(occupied.get(club)?.has(addDays(date,i)))return true;return false;};
 return [...events].sort((a,b)=>a.date.localeCompare(b.date)||a.id.localeCompare(b.id)).map(f=>{if(f.played)return f;let date=f.date;while(busy(f.home,date)||busy(f.away,date))date=addDays(date,1);const next={...f,date};reserve(next);return next;});
}
