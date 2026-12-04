# GFDB-09.2 — Global facility coverage expansion

**Base:** `f0d4a722a9c6e4b58c6fb4fd72585fa7ba0e367c` (GFDB-09.1 accepted).  
**Working branch:** `gfdb-09-stadiums-facilities`.  
**Scope:** additive, read-only global reference data. No main-branch, production, deployment, live Supabase, career-save or simulation writes.

## Registry snapshot

GFDB-09.2 expands the registry to **31 facility records** across all six geographic regions represented in GFDB-03:

| Record type | Count | Notes |
|---|---:|---|
| Stadiums | 7 | Two GFDB-09.1 venues plus five additional stadiums |
| Training centres / training grounds / multi-sport centres | 13 | Includes national-association, club and shared training bases |
| Separate academy-campus facilities | 0 | Academy programmes link to their shared physical campus instead of duplicating a facility record |
| Medical centres / on-site medical support units | 11 | Six current source-backed centres or on-site units; five historical FIFA directory entries |
| Facility usage relationships | 23 | Club and national-association use is kept separate from facility identity |
| Academies / talent-development programmes | 9 | Club, national-association and FIFA TDS pathways |
| Academy-to-facility links | 6 | Explicit links only where the source names the relationship |

The 31 facility records comprise 25 records with current source-backed facility facts and six records marked `HISTORICAL` (five medical-centre entries and the Samoa technical-centre project whose cited report recorded 80% completion). The latter are **not** presented as currently accredited or currently operating: the FIFA directory page references a 2017 reaccreditation round.

## New stadiums and current published capacity

| Stadium | Territory | Published capacity in source | Important qualification |
|---|---|---:|---|
| Juba National Stadium | South Sudan | 7,000 | FIFA reports post-renovation venue capacity; not a certified safe capacity |
| Lusail Stadium | Qatar | 88,966 | QFA total seating capacity |
| Estadio Centenario | Uruguay | 60,000 | AUF states 63,000 is a proposed renovation target, not current capacity |
| Dignity Health Sports Park | United States | 26,000 | Current venue page after 2024–25 renovations; older 27,000 figures are not used |
| Eden Park | New Zealand | 50,000 | Multipurpose national stadium capacity, not a football-only or safe-capacity figure |

The two GFDB-09.1 stadiums remain unchanged: Allianz Arena and Spotify Camp Nou. Published spectator capacity, all-seater capacity and certified safe capacity remain separate fields. All certified safe-capacity fields remain null until the four FIFA/local-authority factors and the relevant certification are evidenced.

## Training centres and academies

- **Korea Football Park, Cheonan, Korea Republic:** FIFA reports seven football pitches, two small stadiums, a museum and player accommodation. The five pitches at the adjacent city facility are excluded from this record.
- **Complejo Celeste, Canelones, Uruguay:** AUF identifies it as its property and describes a 10-hectare site with five regulation pitches (four natural grass, one synthetic) for men's and women's national selections. Construction began in 2000; no exact opening date is asserted. The official address is recorded.
- **Arthur M. Blank U.S. Soccer National Training Center, Fayetteville, Georgia:** U.S. Soccer reports 17 outdoor fields (13 natural grass, two artificial, two beach) and two indoor playing surfaces, serving all 27 national teams. It opened on 7 May 2026.
- **Apia Park Technical Centre, Samoa:** FIFA's Forward project report records three full-size football pitches (one FIFA-standard) and one indoor futsal court with offices. The project was reported at 80% completion; current completion and operational status are not verified, so the record and usage link remain `HISTORICAL` and are excluded from current association projections.
- **San Cristóbal High Performance Centre, Dominican Republic:** FIFA reports refurbished training facilities, drainage/irrigation and main-building upgrades. A third pitch and mini-stadium described as future plans are not counted as existing assets.
- **UWI-JFF Captain Horace Burrell Centre of Excellence, Jamaica:** FIFA reports an artificial-turf pitch and dormitory and describes its use within the Jamaica Talent Development Scheme.
- **Complexe Mohammed VI de Football, Maâmoura / Salé:** the official Moroccan public-project source records a 29.3-hectare national-team complex with four natural-grass pitches, three synthetic pitches, one covered pitch and one hybrid pitch, plus a sports medicine/performance centre. A separate beach-soccer pitch is noted in the FRMF source.
- **Académie Mohammed VI de Football:** represented as a separate academy programme, linked to the shared Complexe Mohammed VI facility. FIFA describes the academy site as 30 hectares while FRMF documents the complex at 29.3 hectares; the registry uses the more precise 29.3-hectare FRMF figure and does not create a duplicate facility.
- **Paris Saint-Germain Campus, Poissy:** PSG reports 17 football pitches, more than 70 hectares, professional men's and women's teams, all academy categories and an on-site medical centre. The area is stored as unknown because the published figure is a lower-bound (“more than 70 hectares”), not an exact measurement. The official street address is recorded.
- **Ciutat Esportiva Joan Gamper, Sant Joan Despí:** FC Barcelona reports nine pitches (five natural grass, four artificial), a 136,839 m² site, first-team and youth-team use, plus an on-site doctors' office and treatment room. The square-metre area is converted to 13.6839 hectares.
- **Dragon Park — National Football Development Centre, Newport:** the official Cymru Football Foundation address is recorded. FIFA's 2025 report places the girls-only FIFA Talent Academy at Dragon Park.
- **Dignity Health Sports Park, Carson:** its official venue page confirms the stadium and its address; the official complex page identifies the site as the U.S. Soccer Federation's national-team training headquarters. The training complex and stadium are represented as separate facility identities.

### Academy records

The academy register now includes Allianz FC Bayern Academy, FIFA Talent Academy Tahiti, Académie Mohammed VI de Football, the Paris Saint-Germain academy pathway, the girls-only FIFA Talent Academy Wales, Jamaica's JFF Talent Development Scheme, and historical FIFA Talent Academy milestone records for Bahrain, Guatemala and Paraguay. For the historical milestone records, the exact facility, current operating status, sex scope and age groups remain unknown. No academy roster or cohort is invented.

## Medical facilities

Three current, on-site medical facilities are recorded with their exact scope:

- **Complexe Mohammed VI Sports Medicine and Performance Centre:** the FRMF source lists sports medicine, physiotherapy, exercise testing, dental medicine, ophthalmology, traumatology, psychology, podiatry, nutrition medicine, radiology, ultrasound, electrotherapy, osteodensitometry, cryotherapy and a mobile emergency medical unit.
- **Paris Saint-Germain Campus Medical Centre:** PSG confirms an on-site medical centre and recovery/treatment areas. No independent hospital status is inferred.
- **Ciutat Esportiva Medical Support Unit:** FC Barcelona lists an office for doctors and medical staff plus a treatment room. It is explicitly not represented as a standalone hospital.
- **Hospital for Special Surgery, New York:** HSS states in 2026 that it continues to hold FIFA Medical Centre of Excellence recognition, held since 2014.
- **HOME Hospital, Brasília:** the hospital's 2026 institutional notice identifies it as a FIFA Medical Centre of Excellence.
- **Kobe University Hospital, Kobe:** the hospital's current institutional page identifies it as part of a FIFA Medical Centre of Excellence.

Five additional names are retained with `HISTORICAL` evidence only: FIFA Medical Centre of Excellence, Algiers; Olympic Park Sports Medicine Centre, Melbourne; Aspetar, Doha; Lyons Medical Centre (Santy Orthopaedic Centre and Albert Trillat Centre); and Stellenbosch University's Institute of Sport and Exercise Medicine. The relevant FIFA directory or historical accreditation page references a 2017 reaccreditation round; current accreditation and operational status are not confirmed for these five.

## Address and coordinate provenance

Address and coordinate provenance are separate fields on every facility record:

- Eight facility records currently have an address backed by the named official source: Complejo Celeste, Complexe Mohammed VI, Dragon Park, PSG Campus, the Complexe Mohammed VI medical centre, PSG Campus Medical Centre, Dignity Health Sports Park stadium and its training-centre record.
- No latitude/longitude pair is populated in this phase. The official sources inspected did not provide an independently verifiable coordinate pair for these records. Both coordinates and `coordinatesSourceUrl` remain null rather than using guessed or unverified map pins.
- The validator requires an address source for every non-null address, requires latitude and longitude to be supplied together, validates geographic ranges, and requires a separate source URL for any coordinate pair.

## Validation and integrity rules

The GFDB-09 registry validator and cumulative regression now check:

- unique facility, profile, usage, academy and academy-link IDs;
- territory, club and association foreign keys;
- facility-kind compatibility for home-match, training and medical-support relationships;
- strict ISO calendar dates, including rejection of invalid dates such as 2026-02-31;
- non-negative capacity and pitch metrics, pitch-surface breakdowns that do not exceed the stated pitch count, and safe-capacity factor integrity;
- address and coordinate provenance; coordinates must be complete pairs and cannot be introduced without a source;
- academy operators, age-group uniqueness and academy-to-facility role compatibility;
- historical medical-directory entries remain marked historical;
- club and association facility projections, including PSG, Barcelona, Morocco, Uruguay and the United States;
- legacy venue labels remain UNKNOWN unless an individual official source justifies a verified resolution;
- the existing world database and legacy club seeds are unchanged.

The cumulative workflow continues to run the full GFDB-01 through GFDB-09 regression, clean build and deploy-artifact safety check, isolated local Supabase/PostgreSQL/RLS validation, real Web Locks Chromium harness, and independent browser acceptance in 2D, 3D and Squad/Mobile modes. The browser matrix does not deploy or connect to live production. Each 2D and 3D job captures the actual rendered live-match canvas; the Squad job captures the actual Squad Hub view and mobile experience. GitHub Actions uploads separate `gfdb09-2d-visual-evidence`, `gfdb09-3d-visual-evidence` and `gfdb09-squad-visual-evidence` artifacts.

## Official sources

- FIFA stadium guidance: https://legal.fifa.com/innovation/stadium-guidelines/introduction
- FIFA training-site categories: https://inside.fifa.com/innovation/stadium-guidelines/technical-guidelines/training-sites/overview-of-training-sites
- FIFA stadium medical-facility guidance: https://publications.fifa.com/fr/football-stadiums-guidelines/technical-guideline/main-user-groups/players-and-officials/
- Juba National Stadium: https://inside.fifa.com/organisation/president/news/fifa-president-and-president-of-south-sudan-inaugurate-revamped-juba
- Lusail Stadium (QFA): https://www.qfa.qa/en/stadium-venue/lusail-stadium
- Estadio Centenario (AUF): https://www.auf.org.uy/el-nuevo-estadio-centenario-presentado-en-el-bid-book-para-el-2030/
- Dignity Health Sports Park stadium: https://www.dignityhealthsportspark.com/about/venues/soccer-stadium
- Dignity Health Sports Park complex and USSF training headquarters: https://www.dignityhealthsportspark.com/about/about-us
- Dignity Health Sports Park address: https://www.dignityhealthsportspark.com/connect/contact-us
- Eden Park Trust annual report: https://edenpark.co.nz/wp-content/uploads/2026/01/Annual-report-2025.pdf#page=32
- Korea Football Park (FIFA): https://inside.fifa.com/associations/news/korea-republic-opens-new-national-training-center-fifa-forward
- Complejo Celeste (AUF): https://www.auf.org.uy/complejo-celeste/
- U.S. Soccer National Training Center: https://www.ussoccer.com/ntchq
- U.S. Soccer NTC opening (7 May 2026): https://www.ussoccer.com/stories/2026/05/federation/national-training-center-atlanta-fayetteville-georgia-officially-open
- Apia Park and other FIFA Forward projects: https://football-technology.fifa.com/en/official-documents/annual-report/2024/around-fifa/fifa-forward
- San Cristóbal High Performance Centre (FIFA): https://inside.fifa.com/advancing-football/fifa-forward/news/opening-car-dominican-republic-gianni-infantino
- Jamaica TDS / Horace Burrell Centre (FIFA): https://inside.fifa.com/organisation/news/jamaican-football-investment-michael-ricketts-infantino
- Complexe Mohammed VI (FRMF official inauguration and infrastructure details): https://archive.frmf.ma/fr/%D8%A7%D9%84%D8%AC%D8%A7%D9%85%D8%B9%D8%A9-%D8%A7%D9%84%D9%85%D9%84%D9%83%D9%8A%D8%A9-%D8%A7%D9%84%D9%85%D8%BA%D8%B1%D8%A8%D9%8A%D8%A9-%D9%84%D9%83%D8%B1%D8%A9-%D8%A7%D9%84%D9%82%D8%AF%D9%85-%D8%AA/
- Complexe Mohammed VI (ANEP public project record): https://portail.anep.ma/fr/node/206
- Complexe Mohammed VI address (FRMF): https://frmf.ma/fr/contact
- Mohammed VI Academy (FIFA): https://grassroots.fifa.com/advancing-football/news/talent-development-scheme-gains-new-ground-in-morocco
- Mohammed VI Academy's Complexe Mohammed VI location (FRMF): https://sponsor.frmf.ma/fr
- PSG Campus: https://www.psg.fr/en/the-club/facilities/campus/about
- PSG Campus address: https://www.psg.fr/en/the-club/facilities/campus/access-and-facilities
- Ciutat Esportiva Joan Gamper (FC Barcelona): https://www.fcbarcelona.com/en/club/facilities/ciutat-esportiva
- Dragon Park address (Cymru Football Foundation): https://faw.cymru/cff/contact/
- FIFA Talent Academy Wales at Dragon Park: https://inside.fifa.com/advancing-football/news/wales-holds-the-first-fifa-talent-academy-milestone-event-in-europe
- FIFA Talent Academy milestones (2025 annual report): https://inside.fifa.com/official-documents/annual-report/2025/around-fifa/global-football-development
- FIFA Medical Centre of Excellence directory: https://inside.fifa.com/health-and-medical/centers-of-excellence
- HSS current FIFA-centre recognition (2026): https://news.hss.edu/hss-chief-of-sports-medicine-riley-j-williams-iii-md-named-fifa-venue-medical-officer-for-the-2026-world-cup/
- HOME Hospital current FIFA-centre recognition: https://www.homehospital.com.br/p7793.aspx?IdNoticia=25117&idme=4693
- Kobe University Hospital current FIFA-centre page: https://www.hosp.kobe-u.ac.jp/imcc/sports-medicine-fifa-medical-centre-of-excellence/
- Lyons Medical Centre historical FIFA accreditation: https://inside.fifa.com/news/fifa-medical-centre-of-excellence-lyon-france-2904283

## Acceptance

Run `node_modules/.bin/tsx checks/gfdb09-facilities.ts` and `npm run test:regression`. The GitHub Actions workflow must finish with successful clean-build, 2D, 3D, Squad and mobile jobs before GFDB-09.2 is accepted. A queued or in-progress run is not reported as passed.
