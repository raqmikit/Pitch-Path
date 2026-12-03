const a=require('node:assert/strict'),fs=require('node:fs');
const read=p=>fs.readFileSync(p,'utf8');
const app=read('src/App.tsx'),hub=read('src/components/ManagerHub.tsx'),integration=read('src/game/competitionMatchIntegration.ts');
a.ok(app.includes('onPlayMatch3D={() => handlePlayCareerMatch("3d_play")}'));
a.ok(app.includes('onPlayMatch2D={() => handlePlayCareerMatch("2d_tactical")}'));
a.ok(app.includes('initialViewMode: session?.promotionView'));
a.ok(app.includes('engine.setViewMode(session.promotionView)'));
a.ok(app.includes('recordCompetitionMatch(careerRef.current'));
a.ok(integration.includes("f.competitionType==='promotion')return recordPromotionMatch"));
a.ok(!hub.includes('onPlayMatch2D={onPlayMatch3D}'));
for(const file of ['AgendaTab','DashboardTab']) {const s=read('src/components/tabs/'+file+'.tsx');a.ok(s.includes('قيادة المباراة 3D'));a.ok(s.includes('قيادة المباراة 2D'));}
console.log('Promotion and all competition view wiring PASS (static source checks; not browser execution)');
