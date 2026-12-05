/** Batch G: verified home geography and scoped identity evidence, not engine country overrides. */
export const CLUB_HOME_GEOGRAPHY_REVIEWS=Object.freeze([
  {
    "clubId": "li-vaduz",
    "homeName": "Liechtenstein",
    "homeCode": "LI",
    "referenceAssociationId": "fa-lie",
    "organizerAssociationId": "fa-sui",
    "sourceUrl": "https://www.lfv.li/breitenfussball/vereinsfussball/vereine/fc-vaduz/",
    "checkedOn": "2026-12-05",
    "evidence": "VERIFIED",
    "note": "Home location is not a statement of exclusive federation affiliation; existing competition/legacy mapping retained."
  },
  {
    "clubId": "es-andorra",
    "homeName": "Andorra",
    "homeCode": "AD",
    "referenceAssociationId": "fa-esp",
    "organizerAssociationId": "fa-esp",
    "sourceUrl": "https://www.fcandorra.com/en/history",
    "checkedOn": "2026-12-05",
    "evidence": "VERIFIED",
    "note": "Home location is not a statement of exclusive federation affiliation; existing competition/legacy mapping retained."
  },
  {
    "clubId": "fr-monaco",
    "homeName": "Monaco",
    "homeCode": "MC",
    "referenceAssociationId": "fa-fra",
    "organizerAssociationId": "fa-fra",
    "sourceUrl": "https://www.asmonaco.com/en/club/statuts",
    "checkedOn": "2026-12-05",
    "evidence": "VERIFIED",
    "note": "Home location is not a statement of exclusive federation affiliation; existing competition/legacy mapping retained."
  },
  {
    "clubId": "en-cardiff",
    "homeName": "Wales",
    "homeCode": "GB-WLS",
    "referenceAssociationId": "fa-eng",
    "organizerAssociationId": "fa-eng",
    "sourceUrl": "https://faw.cymru/?p=21662",
    "checkedOn": "2026-12-05",
    "evidence": "VERIFIED",
    "note": "Home location is not a statement of exclusive federation affiliation; existing competition/legacy mapping retained."
  },
  {
    "clubId": "en-swansea-city",
    "homeName": "Wales",
    "homeCode": "GB-WLS",
    "referenceAssociationId": "fa-eng",
    "organizerAssociationId": "fa-eng",
    "sourceUrl": "https://faw.cymru/?p=21662",
    "checkedOn": "2026-12-05",
    "evidence": "VERIFIED",
    "note": "Home location is not a statement of exclusive federation affiliation; existing competition/legacy mapping retained."
  },
  {
    "clubId": "en-wrexham",
    "homeName": "Wales",
    "homeCode": "GB-WLS",
    "referenceAssociationId": "fa-eng",
    "organizerAssociationId": "fa-eng",
    "sourceUrl": "https://faw.cymru/?p=21662",
    "checkedOn": "2026-12-05",
    "evidence": "VERIFIED",
    "note": "Home location is not a statement of exclusive federation affiliation; existing competition/legacy mapping retained."
  },
  {
    "clubId": "en-newport-county",
    "homeName": "Wales",
    "homeCode": "GB-WLS",
    "referenceAssociationId": "fa-eng",
    "organizerAssociationId": "fa-eng",
    "sourceUrl": "https://faw.cymru/?p=21662",
    "checkedOn": "2026-12-05",
    "evidence": "VERIFIED",
    "note": "Home location is not a statement of exclusive federation affiliation; existing competition/legacy mapping retained."
  },
{
  "clubId": "ie-derry-city",
  "homeName": "Northern Ireland",
  "homeCode": "GB-NIR",
  "referenceAssociationId": "fa-irl",
  "organizerAssociationId": "fa-irl",
  "sourceUrl": "https://www.derrycityfc.net/club-history/",
  "checkedOn": "2026-12-05",
  "evidence": "VERIFIED",
  "note": "Club history documents entry to FAI league in 1985; home location corroborated by https://www.derrycityfc.net/gdpr/."
},
{
  "clubId": "wal-the-new-saints",
  "homeName": "England",
  "homeCode": "GB-ENG",
  "referenceAssociationId": "fa-wal",
  "organizerAssociationId": "fa-wal",
  "sourceUrl": "https://tnsfc.co.uk/club-information/",
  "checkedOn": "2026-12-05",
  "evidence": "VERIFIED",
  "note": "Park Hall home ground in Oswestry; https://tnsfc.co.uk/stadium/; Welsh league participation retained."
}
].map(x=>Object.freeze(x)));
export const CLUB_IDENTITY_REVIEWS=Object.freeze([Object.freeze({
  "clubId": "it-brescia",
  "currentParticipantName": "Union Brescia",
  "legalName": "Union Brescia S.r.l.",
  "previousLegalName": "Feralpisalò",
  "distinctFrom": "Brescia Calcio",
  "legacyLabel": "Brescia",
  "status": "CURRENT_PARTICIPANT_VERIFIED_LEGACY_ID_AMBIGUOUS",
  "sourceUrls": [
    "https://unionbrescia.com/articolo/nasce-lunion-brescia",
    "https://figc.dev/media/279304/elenco-club_ast_2025_2026.pdf",
    "https://www.seriec.com/storage/app/media/comunicati/2026-2027/Lega/2627-30L.pdf"
  ],
  "checkedOn": "2026-12-05",
  "note": "Retain existing ID for the 2025/26 Serie C candidate slot and current seasonal membership; do not attach Brescia Calcio historical titles, legal continuity or historical identity. Do not generate a second Union Brescia ID. Legacy seed remains unchanged."
})]);
export const clubHomeGeographyReview=(clubId:string)=>CLUB_HOME_GEOGRAPHY_REVIEWS.find(x=>x.clubId===clubId);
export const clubIdentityReview=(clubId:string)=>CLUB_IDENTITY_REVIEWS.find(x=>x.clubId===clubId);
