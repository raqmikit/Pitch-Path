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
