const DAY=86400000;
export function addDays(date:string,days:number):string { return new Date(Date.parse(date+'T00:00:00Z')+days*DAY).toISOString().slice(0,10); }
export function seasonStart(season:number):string { const d=new Date(Date.UTC(2026+Math.max(0,season-1),7,15)); return addDays(d.toISOString().slice(0,10),(6-d.getUTCDay()+7)%7); }
export function leagueDate(season:number,round:number):string { const r=Math.max(0,round-1); return addDays(seasonStart(season),r*7-Math.floor(r/5)*3); }
