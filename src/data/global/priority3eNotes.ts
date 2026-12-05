/** Priority 3E research order and qualified evidence notes. */
export const PRIORITY_3E_CODES=Object.freeze(["PRK","SDN","FRO","AZE","RWA","ZIM","CYP","SUR","NAM","MWI","SLE","NCA","MAS","KUW","PHI","DOM","CGO","BDI","BOT","GUY"] as const);
export const PRIORITY_3E_SLOT_NOTES:Readonly<Record<string,Readonly<{scope:string;sourceUrl:string;corroborationUrl?:string}>|undefined>>=Object.freeze({
  "PRK:league-1": {
    "scope": "KCNA report reproduced by Korea News Service confirms men's Premier Football League 2025/26; no federation-hosted or AFC league table retrieved. Retain UNKNOWN pending direct sports authority confirmation.",
    "sourceUrl": "https://koreanewsservice.com/en-news/2025-2026-dprk-premier-football-leagues-kick-off/",
    "corroborationUrl": "https://www.the-afc.com/en/east/dpr_korea.html"
  },
  "PRK:national-cup": {
    "scope": "KCNA report reproduced by Korea News Service confirms November 2026 FA Cup restricted to top four league clubs. Retain extra league cup with UNKNOWN evidence; no separate cross-tier national cup confirmed.",
    "sourceUrl": "https://koreanewsservice.com/en-news/fa-cup-tournament-closes-in-dprk/"
  },
  "SDN:league-1": {
    "scope": "SFA confirms top-tier identity; wartime format and club assignments not certified; 2026 results corroborate continued competition.",
    "sourceUrl": "https://sfa.sd/en/about",
    "corroborationUrl": "https://www.rsssf.org/tabless/soed2026.html"
  },
  "SDN:national-cup": {
    "scope": "SFA identifies historical cross-tier Sudan Cup, but current edition after interruption not confirmed. Retain MISSING, not permanent absence or certified exception.",
    "sourceUrl": "https://sfa.sd/en/about"
  },
  "ZIM:national-cup": {
    "scope": "ZIFA launched Munhumutapa Challenge Cup; PSL confirms current semifinal schedule. Cross-tier scope corroborated by Soccer24. Chibuku Super Cup is retained as a top-flight-only league cup extra.",
    "sourceUrl": "https://psl.axiom.co.zw/articles/zifa-confirms-date-venues-and-kick-times-munhumutapa-challenge-cup-semi-finals",
    "corroborationUrl": "https://www.soccer24.co.zw/2026/03/04/full-details-about-zifas-new-munhumutapa-cup/"
  },
  "SUR:national-cup": {
    "scope": "SVB names the national cup separately from President's Cup (supercup); 2025/26 results corroborate its active edition.",
    "sourceUrl": "https://svb.sr/over-ons/",
    "corroborationUrl": "https://www.rsssf.org/tabless/suri2026.html"
  },
  "NAM:national-cup": {
    "scope": "NFA 23 June 2026 release listed; public broadcaster corroborates all-level national cup. Do not substitute Top Eight Cup.",
    "sourceUrl": "https://nfa.org.na/press-releases/",
    "corroborationUrl": "https://nbcnews.na/node/116466"
  },
  "MWI:league-1": {
    "scope": "FAM explicitly confirms rebrand from Super League to Premiership in 2026.",
    "sourceUrl": "https://fam.mw/fam-renames-regional-leagues-to-align-football-pyramid/"
  },
  "MWI:national-cup": {
    "scope": "New 2026/27 Presidential FA Cup is a national knockout, not the former FDH league cup. Officially launched, no completed edition asserted.",
    "sourceUrl": "https://fam.mw/fam-unveils-k1-billion-presidential-fa-cup/?e-page-f9b4381=2",
    "corroborationUrl": "https://fam.mw/2026-2027-fa-cup-information-pack/?e-page-f9b4381=5"
  },
  "KUW:national-cup": {
    "scope": "KFA statute art.67 confirms Emir Cup distinct from Crown Prince Cup; current season rules not verified. PDF screenshot attempted but inaccessible.",
    "sourceUrl": "https://assets.the-afc.com/downloads/member-associations/Statutes__Electoral_Codes/Kuwait/KFA-Statutes---Arabic.pdf#page=27"
  },
  "PHI:national-cup": {
    "scope": "PFF confirms historical Copa Paulino Alcantara (last documented 2023); no current senior cup edition confirmed. Do not use youth festivals as replacement.",
    "sourceUrl": "https://pff.org.ph/pff-competitions-saw-over-200-official-matches-played-in-2023/",
    "corroborationUrl": "https://www.rsssf.org/tablesp/philcuphist.html"
  },
  "DOM:national-cup": {
    "scope": "Concacaf names 2026 Copa de la Liga Dominicana de Fútbol. Recorded as league cup extra; no separate national cup established. Do not equate league cup with national cup under policy v1.",
    "sourceUrl": "https://www.concacaf.com/competitions/caribbean-cup/news/qualified-teams-confirmed-for-2026-caribbean-cup"
  },
  "BOT:national-cup": {
    "scope": "BFA confirms cross-tier FA Cup identity in 2023; 2026 results corroborate edition, not full current rules.",
    "sourceUrl": "https://www.bfa.co.bw/2942/orange-fa-cup-returns/",
    "corroborationUrl": "https://www.rsssf.org/tablesb/bots2026.html"
  },
  "GUY:national-cup": {
    "scope": "GFF official calendar confirms Federation Cup scheduled April 2027; media reporting GFF restructuring confirms Elite League and regional clubs. Scheduled future edition, not played yet. Elite League Cup retained separately.",
    "sourceUrl": "https://www.guyanafootball.org/event/1687/",
    "corroborationUrl": "https://newsroom.gy/2026/02/10/gff-announces-strategic-re-alignment-of-domestic-football-calendar/"
  },
  "CGO:league-1": {
    "scope": "FECOFOOT confirms zonal format and expansion; do not infer unified group or import membership.",
    "sourceUrl": "https://fecofoot.cg/2026/10/29/11461/"
  }
});
