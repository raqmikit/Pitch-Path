// Reference catalogue only. Never mutates a saved career or its fixtures.
export const EUROPE_CATALOG = [
 ['england','إنجلترا','Premier League','Championship','League One','FA Cup'],
 ['italy','إيطاليا','Serie A','Serie B','Serie C','Coppa Italia'],
 ['spain','إسبانيا','La Liga','Segunda División','Primera Federación','Copa del Rey'],
 ['germany','ألمانيا','Bundesliga','2. Bundesliga','3. Liga','DFB-Pokal'],
 ['france','فرنسا','Ligue 1','Ligue 2','National / Ligue 3','Coupe de France'],
 ['portugal','البرتغال','Primeira Liga','Liga Portugal 2','Liga 3','Taça de Portugal'],
 ['belgium','بلجيكا','Pro League','Challenger Pro League','Nationale 1','Belgian Cup'],
 ['netherlands','هولندا','Eredivisie','Eerste Divisie','Tweede Divisie','KNVB Cup'],
 ['turkey','تركيا','Süper Lig','1. Lig','2. Lig','Türkiye Kupası'],
 ['greece','اليونان','Super League','Super League 2','Gamma Ethniki','Greek Cup'],
] as const;
export const EUROPEAN_FORMATS = [
 {name:'Champions League',clubs:36,matches:8,direct:8,playoff:16},
 {name:'Europa League',clubs:36,matches:8,direct:8,playoff:16},
 {name:'Conference League',clubs:36,matches:6,direct:8,playoff:16},
] as const;
export function europeanStage(rank:number): 'round-of-16'|'playoff'|'eliminated' {
 if (!Number.isInteger(rank)||rank<1||rank>36) throw new RangeError('Invalid league rank');
 return rank<=8?'round-of-16':rank<=24?'playoff':'eliminated';
}
