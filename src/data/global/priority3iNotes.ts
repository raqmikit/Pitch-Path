/** Priority 3I final research order and qualified evidence notes. */
export const PRIORITY_3I_CODES=Object.freeze(["CAY","TLS","GUM","TCA","SEY","VIR","LIE","BAH","VGB","AIA","SMR"] as const);
export const PRIORITY_3I_SLOT_NOTES:Readonly<Record<string,Readonly<{scope:string;sourceUrl:string;corroborationUrl?:string}>|undefined>>=Object.freeze({
  "CAY:league-1": {
    "scope": "Official identity reference only; no complete rules, season or playable readiness asserted.",
    "sourceUrl": "https://www.caymanislandsfa.com/"
  },
  "CAY:national-cup": {
    "scope": "CIFA identifies the annual knockout open to affiliated clubs; separate from President's Cup. 2025/26 results corroborate.",
    "sourceUrl": "https://caymanislandsfa.wordpress.com/cifa-premier-league/",
    "corroborationUrl": "https://www.rsssf.org/tablesc/cayman2026.html"
  },
  "TLS:league-1": {
    "scope": "FFTL portal identifies Liga Futebol Timor-Leste; top division corroborated by 2026 results. No format inferred.",
    "sourceUrl": "https://www.fftl.tl/",
    "corroborationUrl": "https://www.zerozero.pt/edicao/liga-futebol-amador-timor-leste-2026/219676/estatisticas?v=et2"
  },
  "TLS:national-cup": {
    "scope": "FFTL lists Taça 12 de Novembro; do not conflate with Taça da Liga launched in January 2026; no current Taça 12 edition asserted.",
    "sourceUrl": "https://www.fftl.tl/",
    "corroborationUrl": "https://simajd.mjdac.gov.tl/notisia/detail/a01a0380ca3c61428c26a231f0e49a09/"
  },
  "GUM:league-1": {
    "scope": "Official identity reference only; no complete rules, season or playable readiness asserted.",
    "sourceUrl": "https://guamfa.com/gfa-programs/all-leagues/mens/regular/rules-regulations-and-guidelines/"
  },
  "GUM:national-cup": {
    "scope": "GFA official men's cup page confirms identity; sponsorship names do not create a duplicate.",
    "sourceUrl": "https://guamfa.com/gfa-programs/all-leagues/mens/gfa-cup/",
    "corroborationUrl": "https://guamfa.com/gfa-programs/all-leagues/"
  },
  "TCA:league-1": {
    "scope": "Official men's 11v11 league based on Providenciales; no other island league invented.",
    "sourceUrl": "https://www.tcifootballassociation.com/"
  },
  "SEY:league-1": {
    "scope": "Official identity reference only; no complete rules, season or playable readiness asserted.",
    "sourceUrl": "https://seyfoot.com/"
  },
  "SEY:national-cup": {
    "scope": "Official identity reference only; no complete rules, season or playable readiness asserted.",
    "sourceUrl": "https://seyfoot.com/"
  },
  "VIR:league-1": {
    "scope": "Official identity reference only; no complete rules, season or playable readiness asserted.",
    "sourceUrl": "https://www.usvisf.com/copy-of-men-s-league"
  },
  "LIE:national-cup": {
    "scope": "Official identity reference only; no complete rules, season or playable readiness asserted.",
    "sourceUrl": "https://www.lfv.li/breitenfussball/vereinsfussball/erwachsenenfussball/"
  },
  "BAH:league-1": {
    "scope": "Official identity reference only; no complete rules, season or playable readiness asserted.",
    "sourceUrl": "https://bahamasfa.net/bahamas-fa/bahamas-football-association-celebrates-excellence-service-at-2024-2025-league-awards/"
  },
  "BAH:national-cup": {
    "scope": "BFA official awards confirms Men's Knockout Cup; 2026 cup results independently recorded.",
    "sourceUrl": "https://bahamasfa.net/bahamas-fa/bahamas-football-association-celebrates-excellence-service-at-2024-2025-league-awards/",
    "corroborationUrl": "https://www.rsssf.org/tablesb/bahama2026.html"
  },
  "VGB:league-1": {
    "scope": "Official identity reference only; no complete rules, season or playable readiness asserted.",
    "sourceUrl": "https://bvifootball.com/about/"
  },
  "VGB:national-cup": {
    "scope": "Official federation identifies FA Cup separately from historical President's Cup and Emmett Caines trophy. RSSSF records open-to-all FA Cup renamed President's Cup in 2026; old limited top-four President's Cup renamed SuperCup. Preserve one FA Cup identity; current name corroboration secondary.",
    "sourceUrl": "https://bvifootball.com/vg-utd-completed-sweep-of-cups-with-a-2-0-win-over-wolues-fc-to-add-the-presidents-cup-to-the-fa-cup-and-emmett-caines-knockout-trophy-already-secured-this-season/",
    "corroborationUrl": "https://www.rsssf.org/tablesb/brmaagdcuphist.html"
  },
  "AIA:league-1": {
    "scope": "Official association standings plus independent 2026 senior league results; exact naming corroborated by secondary record.",
    "sourceUrl": "https://anguillafa.com/matches/standings",
    "corroborationUrl": "https://www.rsssf.org/tablesa/anguilla2026.html"
  },
  "SMR:league-1": {
    "scope": "Official identity reference only; no complete rules, season or playable readiness asserted.",
    "sourceUrl": "https://www.fsgc.sm/en/single-news/calendari-con-i-sorteggi-di-questa-sera-parte-la-stagione-2026-27/2283"
  },
  "SMR:national-cup": {
    "scope": "Official identity reference only; no complete rules, season or playable readiness asserted.",
    "sourceUrl": "https://www.fsgc.sm/en/single-news/coppa-titano-2026-2027-ci-siamo-/2318"
  },
  "TCA:national-cup": {
    "scope": "RSSSF records 2026 PPL Cup and FA Cup history; official named cup regulations and scope not retrieved. UNKNOWN pending national-versus-league cup review.",
    "sourceUrl": "https://www.rsssf.org/tablest/turkscaicos2026.html",
    "corroborationUrl": "https://www.rsssf.org/tablest/turkscaicoscuphist.html"
  },
  "VIR:national-cup": {
    "scope": "RSSSF documents 2025 President Cup; 2026 secondary listing uses Federation Cup. Direct federation confirmation and name continuity pending; no duplicate identity or 2026 format asserted.",
    "sourceUrl": "https://rsssf.org/tablesu/usamaagd2025.html",
    "corroborationUrl": "https://www.sofascore.com/football/tournament/us-virgin-islands/presidents-cup/22114"
  },
  "LIE:league-1": {
    "scope": "Existing documented exception unchanged: clubs compete in Swiss pyramid; no domestic senior league.",
    "sourceUrl": "https://www.lfv.li/breitenfussball/vereinsfussball/erwachsenenfussball/"
  },
  "AIA:national-cup": {
    "scope": "2026 President's Cup results corroborated by secondary sources; direct federation named senior cup evidence not retrieved. UNKNOWN, distinct from Super Four.",
    "sourceUrl": "https://www.rsssf.org/tablesa/anguilla2026.html",
    "corroborationUrl": "https://globalsportsarchive.com/en/soccer/competition/presidents-cup-2026/77964"
  }
});
