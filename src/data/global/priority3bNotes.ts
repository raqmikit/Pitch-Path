/** Priority 3B frozen dated research order and qualified evidence notes. */
export const PRIORITY_3B_CODES=Object.freeze(["QAT","IRQ","NIR","TUN","ALB","UAE","JAM","HON","GHA","ISL","CPV","JOR","MKD","GEO","FIN","ISR","MNE","KOS","BOL","GUI"] as const);
export const PRIORITY_3B_CUP_NOTES:Readonly<Record<string,Readonly<{scope:string;sourceUrl:string;corroborationUrl?:string}>|undefined>>=Object.freeze({
  "JAM": {
    "scope": "Popeyes Challenge Cup 2026 is a real cross-tier senior national knockout, supported by direct JFF president statements reported by the Gleaner and independently recorded results. Federation-hosted competition evidence not retrieved. Store identity with UNKNOWN evidence, not VERIFIED; do not treat as missing in reality.",
    "sourceUrl": "https://jamaica-gleaner.com/article/20260514/challenge-cup-sets-stage-revival-community-football",
    "corroborationUrl": "https://www.rsssf.org/tablesj/jam2026.html"
  },
  "HON": {
    "scope": "Copa Presidente is historical; reports discuss revival but no official senior national cup edition for 2026 confirmed. Do not count Supercopa or an unrelated country’s cup. MISSING until authoritative evidence.",
    "sourceUrl": "https://www.deportestvc.com/liga-nacional/copa-presidente-en-honduras-regresaria-en-2026-2025-05-01",
    "corroborationUrl": "https://ffh.hn/"
  },
  "BOL": {
    "scope": "FBF confirms Copa Paceña 2026 for 16 División Profesional clubs only; classify as league-cup extra, not a national-cup slot under policy v1. Copa Simón Bolívar is a promotion competition, not a substitute. MISSING pending classification review, not permanent absence.",
    "sourceUrl": "https://fbf.com.bo/copa-pacena-2026/",
    "corroborationUrl": "https://fbf.com.bo/temporada-2026-de-la-division-profesional/"
  }
});
