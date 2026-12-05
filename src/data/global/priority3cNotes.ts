/** Priority 3C research order and qualified evidence; no inferred current competitions. */
export const PRIORITY_3C_CODES=Object.freeze(["CUW","OMA","ANG","NZL","BEN","HAI","GAB","SYR","UGA","THA","ZAM","PLE","BUL","BLR","CHN","BHR","GUA","MOZ","VIE","TJK"] as const);
export const PRIORITY_3C_SLOT_NOTES:Readonly<Record<string,Readonly<{scope:string;sourceUrl:string;corroborationUrl?:string}>|undefined>>=Object.freeze({
  "CUW:national-cup": {
    "scope": "No current senior national knockout verified from FFK; do not treat league championship playoffs as a separate cup.",
    "sourceUrl": "https://ffk.cw/governance/"
  },
  "BEN:national-cup": {
    "scope": "2025/26 cup cancelled per reports reproducing FBF announcement; new edition reported scheduled for 12 Dec 2026, future as of research date. Direct federation-hosted calendar not retrieved; pending identity evidence, not confirmed played.",
    "sourceUrl": "https://www.benin-sports.com/football-fbf-voici-les-dates-de-reprise-des-competitions-pour-la-saison-2026-2027/",
    "corroborationUrl": "https://lanation.bj/sports/coupe-du-benin-2025-2026-la-competition-officiellement-annulee"
  },
  "HAI:national-cup": {
    "scope": "Secondary listings mention Coupe d’Haïti, but no current authoritative senior national-cup scope/edition retrieved. Do not equate championship playoffs or same-name tournaments with national cup.",
    "sourceUrl": "https://fhf.ht/",
    "corroborationUrl": "https://haitileagues.com/"
  },
  "GAB:national-cup": {
    "scope": "FEGAFOOT statutes article 78 confirms the cup identity, but 5 Nov 2026 report states no announced date for current edition. Keep current coverage unresolved, retain known historical/official identity in notes.",
    "sourceUrl": "https://fegafoot.ga/wp-content/uploads/2026/03/FEGAFOOT_-Statuts_Travail-A5.pdf#page=63",
    "corroborationUrl": "https://agpgabon.ga/gabon-football-le-national-foot-1-reprend-le-28-novembre-prochain/"
  },
  "PLE:league-1": {
    "scope": "PFA confirms historical professional league 2022/23. No current regular top-tier season verified after interruption. The 2026 revival tournament is not the regular league.",
    "sourceUrl": "https://www.pfa.ps/news/2227.html",
    "corroborationUrl": "https://www.pfa.ps/news/7114.html"
  },
  "PLE:national-cup": {
    "scope": "PFA statutes art.80 lists State of Palestine Cup, but no current edition confirmed. The 2026 Thousand Martyrs Cup is described by PFA as a revival tournament across branches and divisions, with separate regional winners. Keep additional regional competition without claiming it is the traditional national cup.",
    "sourceUrl": "https://assets.the-afc.com/migration/p/f/pfa-statutes-arabic#page=45",
    "corroborationUrl": "https://www.pfa.ps/news/7114.html"
  },
  "GUA:national-cup": {
    "scope": "FEDEFUT statutes art.64 lists national cup; reporting describes prolonged hiatus and prospective revival. Current senior edition not verified; do not count proposed competition or supercup.",
    "sourceUrl": "https://fedefutguate.gt/informacionpublica/wp-content/uploads/2024/06/ESTATUTOS-FEDEFUT-ACUERDO-84-2024-CE-CDAG-APROBADOS-16-5-24.pdf#page=52",
    "corroborationUrl": "https://antorchadeportiva.com/el-regreso-pendiente-del-torneo-copero-en-guatemala/"
  }
});
