/** Priority 3A: frozen dated research order and explicitly unresolved cup slots. */
export const PRIORITY_3A_CODES=Object.freeze(["WAL","CMR","MLI","SCO","PAN","SRB","SVK","RSA","SVN","VEN","CHI","PER","CZE","KSA","CRC","IRL","BIH","ROU","BFA","UZB"] as const);
export const PRIORITY_3A_CUP_NOTES:Readonly<Record<string,Readonly<{scope:string;sourceUrl:string;corroborationUrl?:string}>|undefined>>=Object.freeze({
  "PAN": {
    "scope": "FEPAFUT documents the historical senior cross-tier Copa Cable Onda Satelital. No official active 2026 edition confirmed. Same-name youth/private tournaments and league finals do not qualify. MISSING pending evidence, not a certified exception.",
    "sourceUrl": "https://www.fepafut.com/blog/2017/08/02/este-martes-arranca-la-primera-ronda-de-la-copa-cable-onda-satelital/",
    "corroborationUrl": "https://www.fepafut.com/reglamentos/"
  },
  "PER": {
    "scope": "Copa Perú is part of the amateur promotion pathway, not a top-flight national cup. Official 2026 Copa Caliente de la Liga involves Liga1 and Liga2; it is a league cup, excluded by coverage policy v1. Its identity is recorded here, not as a national-cup seed. Copa Bicentenario is listed historically by FPF but no active 2026 edition confirmed. MISSING pending formal classification review; do not infer permanent absence.",
    "sourceUrl": "https://lfpp.pe/copa-caliente-de-la-liga/",
    "corroborationUrl": "https://fpf.org.pe/ligas/"
  },
  "CRC": {
    "scope": "Independent local reports of UNAFUT assembly on 28 May 2026 agree that Torneo de Copa is suspended for 2026/27. Official assembly resolution not retrieved; keep MISSING (not NOT_APPLICABLE) until primary confirmation. Do not count supercup or recopa.",
    "sourceUrl": "https://www.teletica.com/nacional/primera-division-volvera-a-tener-12-equipos-hasta-dentro-de-un-ano_409653",
    "corroborationUrl": "https://www.nacion.com/puro-deporte/futbol/como-se-jugara-la-primera-division-con-10-o-12/YTJPN6WA7BGAXCQLORX5USBL6M/story/"
  }
});
