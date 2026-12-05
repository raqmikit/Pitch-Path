/** Priority 3F research order and qualified evidence notes. */
export const PRIORITY_3F_CODES=Object.freeze(["IND","TKM","LBR","ETH","LVA","LTU","LES","YEM","SGP","CTA","SOL","HKG","FIJ","SKN","PUR","NCL","MDA","TAH","MYA","VAN"] as const);
export const PRIORITY_3F_SLOT_NOTES:Readonly<Record<string,Readonly<{scope:string;sourceUrl:string;corroborationUrl?:string}>|undefined>>=Object.freeze({
  "IND:national-cup": {
    "scope": "AIFF explicitly calls its Super Cup an inter-league cup (ISL and Indian Football League), while March 2026 commercial RFP refers to Federation Cup or Super Cup as alternatives. Record the real Super Cup as an extra under policy v1, not a fictional separate Federation Cup. Separate current Federation Cup not confirmed; review classification because AIFF treats it as the principal cup.",
    "sourceUrl": "https://www.the-aiff.com/competitions/super-cup",
    "corroborationUrl": "https://www.the-aiff.com/index.php/article/aiff-opens-bids-for-rfp-for-commercial-rights-of-club-competitions"
  },
  "LBR:national-cup": {
    "scope": "LFA 2024 regulations identify Orange Cup; indexed official PDF text available but opening/screenshot failed. 2026 final reported by national public broadcaster, with second-tier finalist corroborating cross-tier scope.",
    "sourceUrl": "https://www.liberiafa-lr.com/wp-content/uploads/2024/10/FINAL-LFA-2024-Leagues-Rules-and-Regulations.pdf#page=17",
    "corroborationUrl": "https://elbcnews.com/2026/05/01/blackman-warriors-and-shaita-fc-reach-lfa-orange-cup-final/"
  },
  "ETH:league-1": {
    "scope": "FIFA professional football country report indexed text p83 names Premier League; direct PDF redirects and screenshot unavailable. Current 2026/27 league independently corroborated; no full rules certified.",
    "sourceUrl": "https://img.fifa.com/image/upload/jlr5corccbsef4n4brde.pdf#page=83",
    "corroborationUrl": "https://soccer.et/competition/cbe-ethiopian-premier-league-2026-27/"
  },
  "ETH:national-cup": {
    "scope": "FIFA country report indexed text p83 names Ethiopia Cup; direct PDF redirects and screenshot unavailable. 2026 senior cup final independently corroborated, including continental entry of winner.",
    "sourceUrl": "https://img.fifa.com/image/upload/jlr5corccbsef4n4brde.pdf#page=83",
    "corroborationUrl": "https://www.thereporterethiopia.com/51767/"
  },
  "LES:national-cup": {
    "scope": "LeFA identifies Nedbank 8, limited-field tournament recorded as extra league cup. No separate current national cup confirmed; do not infer permanent absence.",
    "sourceUrl": "https://lefa.co.ls/?p=4089",
    "corroborationUrl": "https://newsdayonline.co.ls/kick4life-ready-for-nedbank-8/"
  },
  "SGP:national-cup": {
    "scope": "Singapore Cup is the named domestic senior cup of the professional league system, not the separate historical Singapore League Cup; official fixture page confirms 2025/26. Current 2026/27 edition not certified.",
    "sourceUrl": "https://spl.sg/sgcup/fixtures/"
  },
  "CTA:league-1": {
    "scope": "FCF announced the national Super Ligue in August 2025 and publishes a 2025/26 calendar page. No full current group or club allocation imported; separate regional Bangui leagues not equated with nationwide top tier.",
    "sourceUrl": "https://fcf-officiel.com/les-ligues/",
    "corroborationUrl": "https://fcf-officiel.com/fcfla-fcf-lance-la-super-ligue-nationale-pour-transformer-le-football-centrafricain/"
  },
  "CTA:national-cup": {
    "scope": "FCF history confirms Coupe Nationale identity; no current senior edition verified, retain MISSING.",
    "sourceUrl": "https://fcf-officiel.com/fcf/histoire/",
    "corroborationUrl": "https://www.rsssf.org/tablesc/cafrcuphist.html"
  },
  "SOL:national-cup": {
    "scope": "SIFF confirms 2026 Solomon Cup is contested by elite provincial representative teams, not a national club cup. Record extra regional competition only; no separate national senior club cup verified.",
    "sourceUrl": "https://www.siff.com.sb/solrais-company-ltd-signs-on-as-official-rice-sponsor-for-solomon-cup-2026.htm"
  },
  "HKG:national-cup": {
    "scope": "HKFA's named FA Cup is distinct from its separately listed League Cup; traditional national FA cup identity counts, not a claim of open lower-tier entry. 2026/27 fixtures confirmed.",
    "sourceUrl": "https://www.hkfa.com/en/hkpl/fa-cup",
    "corroborationUrl": "https://www.hkfa.com/en/hkpl"
  },
  "FIJ:national-cup": {
    "scope": "Fiji FA explicitly names Fiji FACT as the FA Cup tournament, distinct from its league and other tournaments. District-based format is not assumed to be a conventional open knockout. 2026 edition confirmed.",
    "sourceUrl": "https://www.fijifootball.com.fj/archives-965/",
    "corroborationUrl": "https://www.fijifootball.com.fj/semi-finalists-confirmed-for-bic-fiji-fact-2026/"
  },
  "PUR:national-cup": {
    "scope": "FPF national competition directory names Liga Puerto Rico but no current senior national club cup identified in retrieved sources. Do not invent a cup or substitute playoffs.",
    "sourceUrl": "https://fpfpuertorico.com/competencias-nacionales/"
  },
  "MDA:league-1": {
    "scope": "FMF changed competition branding from Super Liga to Liga 7777.md for 2025/26 through 2027/28; retain generic identity and current sponsor name, not a second league.",
    "sourceUrl": "https://fmf.md/noutate/13639/comitetul-de-organizare-a-competitiilor-al-fmf-deciziile-din-28-mai"
  },
  "TAH:league-1": {
    "scope": "FTF decision of 14 Aug 2026 creates Super Ligue from top two teams each in Tahiti and Moorea local Ligue 1. This is the national championship final stage; regional leagues are not assumed merged into a conventional single league. Future first champion not asserted.",
    "sourceUrl": "https://www.ftf.pf/structuration-des-championnats-de-tahiti-et-de-moorea/",
    "corroborationUrl": "https://www.ftf.pf/statuts-et-reglements/"
  },
  "MYA:national-cup": {
    "scope": "MFF April 2026 meeting proposed replacing League Cup with a knockout competition; final named edition and rules not confirmed. Former General Aung San Shield not assumed revived. Keep MISSING.",
    "sourceUrl": "https://the-mff.org/2026/04/09/mnl-women-league-meeting-2026-27/",
    "corroborationUrl": "https://www.rsssf.org/tablesm/myancuphist.html"
  },
  "VAN:league-1": {
    "scope": "OFC confirms VFF national championship identity historically; national club championship 2026 independently corroborated, not the Port Vila league or continental OFC Pro League. No national conventional season format asserted.",
    "sourceUrl": "https://www.oceaniafootball.com/ofc-champions-league-club-profile-ifira-black-bird-fc-vanuatu/",
    "corroborationUrl": "https://www.rsssf.org/tablesv/vanuatu2026.html"
  },
  "VAN:national-cup": {
    "scope": "No current separate senior national club cup confirmed. The VFF Champions League is the national championship, not a second cup slot; local cups and provincial representative tournaments not counted.",
    "sourceUrl": "https://www.oceaniafootball.com/vanuatu/",
    "corroborationUrl": "https://www.rsssf.org/tablesv/vanuatu2026.html"
  }
});
