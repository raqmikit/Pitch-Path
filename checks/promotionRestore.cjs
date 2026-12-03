const a=require('node:assert/strict'),out=process.argv[2];
const e=require(out+'/game/worldCareerEngine.js'),m=require(out+'/game/managerEngine.js'),cal=require(out+'/game/unifiedCalendarEngine.js');
const w=e.initialWorldCareer(),p=e.finishWorldSeason(w).lastSeason.promotionPlayoffs[0],results=e.worldLeagueResults(w,p.lower,'9999-12-31'),f=p.matches[0];
const base={home:f.home,away:f.away,homeGoals:0,awayGoals:0};
for(const score of [base,{...base,penalties:[-1,2]},{...base,penalties:[2.5,1]},{...base,penalties:[4,4]},{...base,homeGoals:1,penalties:[5,4]},{...base,homeGoals:-1}])a.throws(()=>e.previewCareerPromotion(w,p.lower,results,{[f.id]:score}));
let s=m.createManagerCareer({...m.HANSI_FLICK_PRESET,clubId:f.home});
const byPair=new Map(results.map(r=>[r.home+'|'+r.away,r]));
s={...s,fixtures:s.fixtures.map(x=>({...x,played:true,homeGoals:byPair.get(x.homeClubId+'|'+x.awayClubId).homeGoals,awayGoals:byPair.get(x.homeClubId+'|'+x.awayClubId).awayGoals})),pendingSeasonRecap:{},board:{...s.board,domesticCups:[],superCup:undefined}};
const before=cal.nextCalendarEvent(s);a.equal(before.competitionType,'promotion');a.equal(cal.seasonReady(s),false);a.equal(m.advanceManagerSeason(s),s);
const input={fixtureId:before.id,homeGoals:before.homeClubId===s.clubId?2:0,awayGoals:before.awayClubId===s.clubId?2:0,simulated:false,stats:{},events:[],managerRating:7,scorersSummaryAr:[]};
a.equal(m.recordPromotionMatch(s,{...input,fixtureId:'wrong'}),s);a.equal(m.recordPromotionMatch(s,{...input,homeGoals:-1}),s);
const next=m.recordPromotionMatch(s,input);a.equal(next.lastMatch.simulated,false);a.equal(next.lastMatch.outcome,'V');a.equal(next.board.promotionScores[before.id].homeGoals,input.homeGoals);a.equal(next.fixtures,s.fixtures);a.equal(next.table,s.table);a.equal(m.recordPromotionMatch(next,input),next);a.equal(cal.nextCalendarEvent(next).stage,'final');a.equal(cal.seasonReady(next),false);
const player=s.squad.find(p=>p.isStarter&&p.injuredRounds===0);const other=s.squad.find(p=>p.id!==player.id&&p.isStarter&&p.injuredRounds===0);const side=before.homeClubId===s.clubId?'home':'away';
const result=m.recordPromotionMatch(s,{...input,userScorers:[{playerId:player.id,playerName:player.name},{playerId:other.id,playerName:other.name,isAssist:true}],events:[{minute:10,team:side,type:'yellow',playerName:player.name,detailAr:''}]});
const stats=result.board.promotionPlayerStats[before.id];a.equal(stats[player.id].goals,1);a.equal(stats[player.id].yellow,1);a.equal(stats[other.id].assists,1);a.equal(stats[player.id].apps,1);a.equal(result.coach.careerMatches,s.coach.careerMatches+1);a.equal(result.topScorers,s.topScorers);a.equal(result.squad.find(p=>p.id===player.id).seasonGoals,player.seasonGoals);a.ok(result.squad.find(p=>p.id===player.id).stamina<player.stamina);a.equal(m.recordPromotionMatch(result,input),result);a.deepEqual(JSON.parse(JSON.stringify(result)).board.promotionPlayerStats,result.board.promotionPlayerStats);console.log('Promotion fitness PASS: scorer, assist, yellow, apps, fitness, career totals, league isolation, JSON, duplicate rejection');

const cloud=require(out+'/lib/cloudRows.js');
const row=cloud.buildCareerRow('test-user',result);
const restored=cloud.hydrateCareerSnapshot(JSON.parse(JSON.stringify(row.state)));
a.deepEqual(restored.board.promotionScores,result.board.promotionScores);
a.deepEqual(restored.board.promotionPlayerStats,result.board.promotionPlayerStats);
a.deepEqual(restored.squad,JSON.parse(JSON.stringify(result.squad)));
a.deepEqual(cal.nextCalendarEvent(restored),cal.nextCalendarEvent(result));
a.equal(m.recordPromotionMatch(restored,input),restored);
const storage=new Map();global.localStorage={setItem:(k,v)=>storage.set(k,v),getItem:k=>storage.get(k)??null};
m.saveManagerCareerToStorage(result,'test-user');const local=m.loadManagerCareerFromStorage('test-user');a.ok(local);a.deepEqual(local.board.promotionScores,result.board.promotionScores);a.deepEqual(local.board.promotionPlayerStats,result.board.promotionPlayerStats);a.equal(m.recordPromotionMatch(local,input),local);a.equal(m.loadManagerCareerFromStorage('other-user'),null);
for(const mutate of [x=>x.board.promotionScores[before.id].homeGoals=-1,x=>x.board.promotionScores[before.id].playedDate='2026-02-30',x=>x.board.promotionPlayerStats[before.id][player.id].goals=-1,x=>delete x.board.promotionScores[before.id]]){const bad=JSON.parse(JSON.stringify(result));mutate(bad);a.throws(()=>cloud.buildCareerRow('test-user',bad));a.throws(()=>cloud.hydrateCareerSnapshot(bad));m.saveManagerCareerToStorage(bad,'test-user');a.equal(m.loadManagerCareerFromStorage('test-user'),null);}
console.log('Promotion restore PASS: cloud row, local storage, dates, stats, fitness, duplicate rejection, corrupt snapshots, account isolation');
