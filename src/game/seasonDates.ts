const DAY=86400000;
export function addDays(date:string,days:number):string { return new Date(Date.parse(date+'T00:00:00Z')+days*DAY).toISOString().slice(0,10); }
export function seasonStart(season:number):string { const d=new Date(Date.UTC(2026+Math.max(0,season-1),7,15)); return addDays(d.toISOString().slice(0,10),(6-d.getUTCDay()+7)%7); }
export function leagueDate(season:number,round:number):string { const r=Math.max(0,round-1); return addDays(seasonStart(season),r*7-Math.floor(r/5)*3); }

// Reject impossible ISO days instead of accepting Date.parse's silent normalization.
export function isCalendarDate(value:unknown):value is string { return typeof value==='string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && Number.isFinite(Date.parse(value)) && new Date(value+'T00:00:00Z').toISOString().slice(0,10)===value; }

// Pending fixture and career-clock projections share the accepted season window.
export const seasonCalendarHorizon=(season:number)=>addDays(seasonStart(season),730);
export function isSeasonCalendarDate(value:unknown,season:number):value is string { return isCalendarDate(value)&&value>=addDays(seasonStart(season),-6)&&value<=seasonCalendarHorizon(season); }
