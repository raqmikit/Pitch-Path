# GFDB-09.3 — sourced locations and association coverage

Base: 994f566740a4e3ff214c17a80c14c1524d224969 (GFDB-09.2 accepted).
Preserved parent: 1e0426f547a9cf2de774af7275133622e08cd5af (two distinct Rabat stadiums, date-bound venue usage).
This is an additive reference-data change; no live deployment, production database or career save writes.

## Changes checked 2026-12-05
- Updated official addresses for Allianz Arena (renamed 1 May 2025), Camp Nou, Eden Park, Lusail and Aspetar.
- Lusail: Qatar Tourism's official Get directions link encodes destination=25.4208169,51.4901321. Its scope is an official navigation destination, not a surveyed pitch centre. Coordinates from map viewport centres or unrelated access points are deliberately excluded.
- HKFA Jockey Club training centre: six full-size football pitches, three grass and three artificial, excluding the separate futsal court. Approximate 12 hectares not promoted to exact measurement.
- St George's Park: FA national centre with 13 outdoor pitches and official address.
- Carion (Madagascar): FIFA reported a renovated national centre in October 2026. A 600-seat stand is not the whole venue capacity; planned youth intake and unknown total pitch inventory are not presented as completed facts.
- Dominica: FIFA's 30 November 2026 report confirms a unified boys-and-girls national youth academy; campus and exact opening date remain unknown.
- Aspetar's current official contact page confirms its address; historical accreditation evidence remains separate.
- A 211-row association coverage audit reports actual linked records separately from geographically located records. UNKNOWN indicates a gap in this registry, not absence of facilities in the real world.

Sources:
- stadium-allianz-arena: https://allianz-arena.com/en/news/2025/05/allianz-arena-at-franz-beckenbauer-platz-5-as-of-1-may
- stadium-spotify-camp-nou: https://www.fcbarcelona.com/en/club/stadium/getting-to-camp-nou
- stadium-eden-park: https://edenpark.co.nz/contact/
- stadium-lusail: https://visitqatar.com/intl-en/things-to-do/adventure-sports/stadiums/lusail
- medical-centre-aspetar-doha: https://www.aspetar.com/en/about-us/contact-us
- HKFA: https://www.hkfa.com/en/football-training-centre
- The FA: https://www.thefa.com/about-football-association/careers/experience-the-scale
- The FA address: https://careers.thefa.com/jobs/vacancy/learning-delivery-coordinator-nfcsgp0595-national-football-centre-st-georges-park/3306/description/
- FIFA Madagascar: https://inside.fifa.com/advancing-football/fifa-forward/news/madagascar-arena-carion-forward-development-talent-tds-ampangabe
- FIFA Dominica: https://inside.fifa.com/talent-development/news/dominica-talent-development-scheme-glen-etienne-ian-greenwood
- Rabat sources and dated event links remain in the registry.

## Expected inventory (asserted, not a test result)
36 physical records (30 VERIFIED, 6 HISTORICAL); 10 academy programmes; 28 usage relations; 6 academy-facility links; 16 sourced addresses; one sourced navigation coordinate pair. No safe-capacity certification inferred. The existing browser workflow retains all four gates and real 2D, 3D, Squad/Mobile screenshots. Full acceptance remains contingent on a successful run on this exact revision. Earlier run 47389142355 failed five attempts without executable job steps or downloadable logs; root cause is not established.

## Batch 2 — 2026-12-05 (pending CI)
Adds four stadiums, four technical centres, one historical joint medical centre and two academy programmes. Aspetar current hospital evidence refreshed using June 2026 institutional notice. Inventory expected: 45 facilities (39 VERIFIED, 6 HISTORICAL), 12 academies, 32 usage links, 19 sourced addresses and four navigation coordinates. Qatar capacities use QFA rather than conflicting tourism figures; coordinates use official tourism directions only. Malaysia field-width discrepancy stays null. No new academy-campus link inferred from event attendance. No new safety certification. Prior 211-row coverage audit retained. No manual Actions retry.

Sources:
- https://www.qfa.qa/en/stadium-venue/khalifa-international-stadium ; https://visitqatar.com/intl-en/things-to-do/adventure-sports/stadiums/khalifa-international
- https://www.qfa.qa/en/stadium-venue/al-bayt-stadium ; https://visitqatar.com/intl-en/things-to-do/adventure-sports/stadiums/al-bayt
- https://www.qfa.qa/en/stadium-venue/ahmad-bin-ali-stadium ; https://visitqatar.com/intl-en/things-to-do/adventure-sports/stadiums/ahmad-bin-ali
- https://stadium.gov.my/venues/kuala-lumpur-sports-city/tm-stadium-nasional?format=html
- https://inside.fifa.com/advancing-football/fifa-forward/news/nicaragua-new-national-training-centre-diriamba-fifa-forward-support
- https://inside.fifa.com/organisation/president/news/british-virgin-islands-technical-centre-gianni-infantino
- https://inside.fifa.com/talent-development/news/kyrgyz-republic-talent-academy-bishkek-gianni-infantino
- https://legal.fifa.com/organisation/president/news/fifa-president-gianni-infantino-helps-algeria-celebrate-milestone-development
- https://inside.fifa.com/news/inauguration-of-the-fifa-medical-centre-of-excellence-in-bangkok-thail-2770792
- https://www.aspetar.com/en/about-us/press-room/news/medical-support-to-arab-fifa-world-cup-2026
- https://inside.fifa.com/organisation/president/news/gianni-infantino-inaugurates-arena-pitches-renovated-facilities-anguilla

## Batch 3 — 2026-12-05 (pending CI)
Parent: 71b931bc79a98f1d1d76827338be2fcfcbdc49c9. Added nine physical records: two stadiums, six training sites, one on-site medical unit. Six VERIFIED and three HISTORICAL. The 54 total records comprise 45 VERIFIED and nine HISTORICAL. Thirteen academy programmes (one new SIFF programme; Paraguay's existing ID refreshed), 38 usage links, eight academy links, 22 sourced addresses and five coordinate pairs. Four coordinates are official navigation destinations; Mbombela is an official site location (not a surveyed pitch centre). Municipal GPS DMS converted to decimal: -25.461111111111112, 30.92888888888889. CARDIF and CARDE are separate centres; Albiroga is an alias of CARDE. CARDE medical unit belongs to the hotel and is not an independent hospital. Bolivia first completed pitch does not establish completion of the full complex. Comoros and Seychelles older sources are historical, not claims of current operation. SIFF campus and academy programme are separate identities with shared training usage. Mt Smart club tenancy is documented but no new club identity is fabricated. All four acceptance jobs retained, no manual retry. Inventory is expected until actual tests run.

Sources:
- https://www.mbombela.gov.za/mbombela-stadium/
- https://www.mbombelastadium.com/contact-us/
- https://www.aucklandstadiums.co.nz/our-venues/go-media-stadium-mt-smart
- https://aucklandfc.co.nz/news/auckland-stadiums-celebrates-multi-year-deal-with-go-media-and-auckland-fc/
- https://inside.fifa.com/advancing-football/fifa-forward/news/paraguay-football-development-robert-harrison-julio-enciso
- https://www.apf.org.py/noticias/la-apf-inaugura-el-hotel-de-la-seleccion-mayor-y-presenta-una-transformacion-historica-del-carde
- https://www.apf.org.py/noticias/con-futbol-la-albirroja-completo-su-microciclo-en-ypane
- https://inside.fifa.com/organisation/president/news/fifa-president-receives-bolivia-football-associations-grand-gold-medal-merit
- https://inside.fifa.com/advancing-football/fifa-forward/news/solomon-islands-donald-marahare-infantino-support-development
- https://www.siff.com.sb/new-home-of-football-completes-and-handed-over-to-national-government.htm
- https://www.siff.com.sb/vacancy-notice-for-member-association-administrative-officer.htm
- https://inside.fifa.com/advancing-football/fifa-forward/news/comoros-technical-training-centre-fifa-forward-cyclone-kenneth
- https://inside.fifa.com/advancing-football/fifa-forward/news/fifa-forward-helping-cosafa-countries-maintain-momentum

## Batch 4 — 2026-12-05 (pending CI)
Parent: 403f17e4ac9a8534b764e90778772f8761539819. Nine new physical records, all source-backed: three stadiums, three training sites, one academy campus and two medical centres. Two academy programmes and two campus links. 63 total facilities (54 VERIFIED, 9 HISTORICAL), 15 academies, 45 usage records, 10 academy links, 25 sourced addresses, 6 coordinate pairs. San Siro is one canonical stadium for both existing club IDs, with separate home-use relationships and two verified legacy resolutions; future Generali Stadium not treated as operating. Burundi match use is date-bounded. FIFA's Fiji mini-pitch is not counted as a full-size field. Kosovo keeps fa-kvx/territory-kvx stable identifiers. Mauritania campus, programme and medical unit are separate records; proposed stadium expansion capacity is not imported. KNVB medical centre address from operator. Education City navigation point from Qatar Tourism directions; QFA seating figure retained separately from safe capacity. No manual Actions retry; all acceptance jobs remain required.

Sources:
- https://sansirostadium.com/the-stadium/?lang=en
- https://www.inter.it/en/club/stadium
- https://www.acmilan.com/en/club/stadium/san-siro
- https://www.inter.it/en/news/inter-milan-generali-stadium-new-milano-stadium
- https://inside.fifa.com/advancing-football/fifa-forward/news/burundi-intwari-stadium-forward-funded-refurbishment
- https://inside.fifa.com/advancing-football/fifa-forward/news/chile-football-investment-pablo-milad-interview-infantino
- https://inside.fifa.com/advancing-football/fifa-forward/news/jorge-suluntay-elite-performance-centre-chile-u20-world-cup
- https://inside.fifa.com/talent-development/news/talent-academy-kosovo-pristina-ademi-gashani-vidarsson
- https://inside.fifa.com/advancing-football/news/arena-mini-pitch-fiji-ba-province-aliki-bia-infantino-balasingam
- https://inside.fifa.com/advancing-football/fifa-forward/news/forward-programme-mauritania-impact-ahmed-yahya
- https://inside.fifa.com/advancing-football/news/talent-pushes-mauritania-forward
- https://www.knvb.nl/campus/sportmedisch-centrum/route-en-contact
- https://www.knvb.nl/campus/trainingskampen/trainingskamp-upgrade
- https://www.qfa.qa/en/stadium-venue/education-city-stadium
- https://visitqatar.com/intl-en/things-to-do/adventure-sports/stadiums/education-city
