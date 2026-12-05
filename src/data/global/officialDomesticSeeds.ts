/** Official identity-only additions; no fixtures, clubs, or engine IDs are generated. */
export const OFFICIAL_DOMESTIC_SEEDS = [
  [
    "ma-national-amateur",
    "MAR",
    "Championnat National",
    3,
    "https://prod-media.frmf.ma/media/reglement-des-competitions-de-la-frmf-2025-692c20e648d7b004323130.pdf#page=12"
  ],
  [
    "br-serieb",
    "BRA",
    "Campeonato Brasileiro Série B",
    2,
    "https://www.cbf.com.br/futebol-brasileiro/tabelas/campeonato-brasileiro/serie-b/2026"
  ],
  [
    "br-seriec",
    "BRA",
    "Campeonato Brasileiro Série C",
    3,
    "https://www.cbf.com.br/futebol-brasileiro/noticias/detalhes/competicoes-campeonato-brasileiro-serie-b/cbf-publica-documentos-tecnicos-da-serie-c-de-2026"
  ],
  [
    "br-copa-do-brasil",
    "BRA",
    "Copa do Brasil",
    null,
    "https://www.cbf.com.br/futebol-brasileiro/tabelas/copa-do-brasil/masculino/2026?documento=Regulamento"
  ],
  [
    "ar-primera-nacional",
    "ARG",
    "Primera Nacional",
    2,
    "https://www.afa.com.ar/11254/posts/la-agenda-de-la-afa"
  ],
  [
    "ar-primera-b",
    "ARG",
    "Primera B Metropolitana",
    3,
    "https://www.afa.com.ar/3112/posts/se-llevo-a-cabo-el-sorteo-de-la-14-edicion-de-la-copa-argentina"
  ],
  [
    "ar-federal-a",
    "ARG",
    "Torneo Federal A",
    3,
    "https://www.afa.com.ar/Sitio/posts?page=15&s=Noticias"
  ],
  [
    "ar-copa-argentina",
    "ARG",
    "Copa Argentina",
    null,
    "https://www.afa.com.ar/3112/posts/se-llevo-a-cabo-el-sorteo-de-la-14-edicion-de-la-copa-argentina"
  ],
  [
    "us-usl-championship",
    "USA",
    "USL Championship",
    2,
    "https://www.uslsoccer.com/our-leagues"
  ],
  [
    "us-usl-league-one",
    "USA",
    "USL League One",
    3,
    "https://www.uslsoccer.com/our-leagues"
  ],
  [
    "us-open-cup",
    "USA",
    "Lamar Hunt U.S. Open Cup",
    null,
    "https://www.ussoccer.com/us-open-cup"
  ],
  [
    "jp-j2",
    "JPN",
    "J2 League",
    2,
    "https://www.jleague.co/match/j2/2025092015/"
  ],
  [
    "jp-j3",
    "JPN",
    "J3 League",
    3,
    "https://www.jleague.co/match/j3/2024090712/"
  ],
  [
    "jp-emperors-cup",
    "JPN",
    "Emperor’s Cup",
    null,
    "https://jfa.jp/eng/match/emperorscup_2026/"
  ]
] as const;
export const LEGACY_IDENTITY_SOURCES:Readonly<Record<string,string>> = Object.freeze({
  "ma-botola1": "https://prod-media.frmf.ma/media/reglement-des-competitions-de-la-frmf-2025-692c20e648d7b004323130.pdf#page=12",
  "ma-botola2": "https://prod-media.frmf.ma/media/reglement-des-competitions-de-la-frmf-2025-692c20e648d7b004323130.pdf#page=12",
  "ma-coupe-du-trone": "https://prod-media.frmf.ma/media/reglement-des-competitions-de-la-frmf-2025-692c20e648d7b004323130.pdf#page=11",
  "br-seriea": "https://www.cbf.com.br/a-cbf/por-dentro-da-cbf/comissao-dopagem/autorizacao-de-uso-terapeutico/cbf-anuncia-novo-calendario-do-futebol-profissional-masculino",
  "jp-j1": "https://www.jleague.co/fixtures/jwc/2026/latest/",
  "ar-primera": "https://www.afa.com.ar/3112/posts/se-llevo-a-cabo-el-sorteo-de-la-14-edicion-de-la-copa-argentina"
});
