/** Priority 3D research order and qualified evidence notes. */
export const PRIORITY_3D_CODES=Object.freeze(["SLV","KGZ","LUX","TRI","COM","LBY","GAM","EQG","MAD","ARM","LBN","TAN","TOG","NIG","KEN","IDN","EST","MTN","KAZ","GNB"] as const);
export const PRIORITY_3D_SLOT_NOTES:Readonly<Record<string,Readonly<{scope:string;sourceUrl:string;corroborationUrl?:string}>|undefined>>=Object.freeze({
  "TRI:national-cup": {
    "scope": "TTFA describes the historic FA Trophy as a cross-tier cup. No current 2026/27 edition confirmed in retrieved official sources. Keep MISSING rather than assume active or assert permanent absence.",
    "sourceUrl": "https://thettfa.com/leagues/tt-super-league/",
    "corroborationUrl": "https://thettfa.com/news/ttpfl-2026-27-season-launched/"
  },
  "IDN:national-cup": {
    "scope": "I.League confirms Piala Indonesia was last held in 2019 and explicitly says I.League Cup is not its continuation. The 2026/27 league cup is real and is recorded as an extra, not a national cup under policy v1. No active Piala Indonesia edition verified.",
    "sourceUrl": "https://ileague.id/sisilain/detail/i-league-cup--tentang-waktu--pilihan--dan-awal-baru",
    "corroborationUrl": "https://www.ileague.id/press/detail/i-league-cup-2026-27-bergulir-semangat-baru-sepak-bola-indonesia"
  },
  "COM:league-1": {
    "scope": "CAF confirms 2025/26 national league winner. Regional island stages feed national championship; no conventional single nationwide league format asserted.",
    "sourceUrl": "https://www.cafonline.com/caf-champions-league/news/top-clubs-on-the-continent-set-to-represent-southern-africa-in-caf-interclub-competitions/",
    "corroborationUrl": "https://www.rsssf.org/tablesc/como2026.html"
  },
  "COM:national-cup": {
    "scope": "CAF confirms cup holder; regional and national stages documented by secondary results, no full rules imported.",
    "sourceUrl": "https://www.cafonline.com/caf-champions-league/news/top-clubs-on-the-continent-set-to-represent-southern-africa-in-caf-interclub-competitions/",
    "corroborationUrl": "https://www.rsssf.org/tablesc/como2026.html"
  },
  "LBN:league-1": {
    "scope": "Official LFA statutes approved 12 Aug 2026, art.74 p85 confirms identity. Screenshot request failed, text retrieved. Season participation and format not verified.",
    "sourceUrl": "https://assets.the-afc.com/downloads/member-associations/Statutes__Electoral_Codes/Lebanon/LFA-Statutes-%28Arabic%29.pdf#page=85"
  },
  "LBN:national-cup": {
    "scope": "Official LFA statutes art.74 distinguishes Lebanon Cup from supercup, elite and challenge cups; current edition not certified. Screenshot request failed, text retrieved.",
    "sourceUrl": "https://assets.the-afc.com/downloads/member-associations/Statutes__Electoral_Codes/Lebanon/LFA-Statutes-%28Arabic%29.pdf#page=85"
  },
  "MAD:national-cup": {
    "scope": "FMF official 2025 identity and CAF 2025/26 cup holder corroborate competition; current sponsor or full format not asserted.",
    "sourceUrl": "https://fmf.mg/2025/07/07/coupe-de-madagascar-elgeco-plus-et-as-fanalamanga-en-finale/",
    "corroborationUrl": "https://www.cafonline.com/caf-champions-league/news/top-clubs-on-the-continent-set-to-represent-southern-africa-in-caf-interclub-competitions/"
  },
  "TAN:league-1": {
    "scope": "TFF mainland premier league; Zanzibar's separate football structure is not merged or assumed covered.",
    "sourceUrl": "https://tff.or.tz/fvs-sasa-rasmi-ligi-kuu-ya-nbc/"
  },
  "MTN:national-cup": {
    "scope": "Official FFRIM identifies national cup; latest completed edition not certified by this identity import.",
    "sourceUrl": "https://ffrim.org/p/departement-des-competitions-nationales"
  },
  "GNB:national-cup": {
    "scope": "FFGB directly identifies national cup; latest edition corroborated by secondary results; no full rules or membership inferred.",
    "sourceUrl": "https://www.ffgbissau.gw/ffgb",
    "corroborationUrl": "https://rsssf.org/tablesg/gbis2026.html"
  }
});
