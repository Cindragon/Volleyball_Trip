/**
 * Player rosters, 2026-27 season, as published by each league on the date in
 * ROSTERS_AS_OF. Rosters change during the season (transfers, injuries), so the
 * team page shows this date and links to the source.
 *
 * One line per player: "number|name|position|nationality|local name"
 *   position:    S setter, OH outside hitter, OP opposite, MB middle blocker, L libero
 *   nationality: the league's 3-letter sporting nationality code, when it gives one
 *   local name:  the name in the league's own script (Japanese), when given
 * Empty fields are allowed except the name.
 *
 * Sources:
 *   SuperLega:   legavolley.it team pages (number, role, nationality)
 *   SV.League:   svleague.jp team player pages (no nationality on the list)
 *   TAURON Liga: tauronliga.pl club pages, "Skład drużyny" (no nationality)
 *   Efeler Ligi: efeler.volleystation.com team pages, the league's official stats
 *                site (no nationality; names are written without Turkish letters)
 */

export const ROSTERS_AS_OF = '2026-12-09';

export interface RosterSource {
  source_url: string;
  players: string[];
}

export const ROSTERS: Record<string, RosterSource> = {
  // ─── SuperLega ──────────────────────────────────────────────────────────
  "Acqua Sant'Anna Cuneo": {
    source_url: 'https://www.legavolley.it/team/6863',
    players: [
      '2|Manuel Coscione|S|ITA', '3|Domenico Cavaccini|L|ITA', '4|Thibault Loubeyre|L|FRA',
      '9|Bryan Argilagos|S|ITA', '10|Lorenzo Sala|OP|ITA', '11|Nicolò Volpe|MB|ITA',
      '12|Emanuele Barberio|MB|ITA', '14|Alexandre Strehlau|OH|FRA', '18|Nathan Feral|OP|FRA',
      '19|Poriya Hossein Khanzadeh|OH|IRI', '20|Ethan Champlin|OH|USA', '22|Lorenzo Codarin|MB|ITA',
      '23|Federico Giraudo|OH|ITA', '39|Leandro Mosca|MB|ITA',
    ],
  },
  'Allianz Milano': {
    source_url: 'https://www.legavolley.it/team/6858',
    players: [
      '5|Damiano Catania|L|ITA', '6|Simone Porro|S|ITA', '7|Davi Tenorio|MB|ESP',
      '8|Filippo Bartolucci|MB|ITA', '9|Alessandro Benacchio|MB|ITA', '10|Basil Dermaux|OP|BEL',
      '12|Seppe Rotty|OH|BEL', '13|Robertlandy Simon|MB|CUB', '15|Tatsunori Otsuka|OH|JPN',
      '16|Federico Argano|OP|ITA', '17|Jacopo Corbetta|L|ITA', '18|Nicola Salsi|S|ITA',
      '20|Francesco Sani|OH|ITA', '21|Georgi Tatarov|OH|BUL',
    ],
  },
  'Cisterna Volley': {
    source_url: 'https://www.legavolley.it/team/6859',
    players: [
      '1|Vilmos Szabo|S|HUN', '3|Giulio Magalini|OH|ITA', '5|Lorenzo Magliano|OH|ITA',
      '6|Shikun Peng|MB|CHN', '7|Tommaso Barotto|OP|ITA', '9|Milosz Jan Wrobel|MB|POL',
      '10|Filippo Lanza|OH|ITA', '11|Alessandro Fanizza|S|ITA', '14|Francesco Pierri|L|ITA',
      '17|Miguel Angel Martinez Palacios|OP|COL', '18|Daniele Mazzone|MB|ITA',
      '22|Noa Duflos-Rossi|OH|FRA', '24|Jacopo Tosti|MB|ITA', '77|Filippo Federici|L|ITA',
    ],
  },
  'Cucine Lube Civitanova': {
    source_url: 'https://www.legavolley.it/team/6860',
    players: [
      '1|Simeon Nikolov|S|BUL', '3|Giovanni Maria Gargiulo|MB|ITA', '4|Eric Loeppky|OH|CAN',
      '6|Francesco Bisotto|L|ITA', '7|Fabio Balaso|L|ITA', '8|Alberto Polo|MB|ITA',
      '9|Davide Gardini|OH|ITA', '10|Miran Kujundzic|OH|SRB', '11|Aleksandar Nikolov|OH|BUL',
      '15|Francesco Zoppellari|S|ITA', '17|Jackson Howe|MB|CAN', '18|Maksym Tonkonoh|OP|UKR',
      '19|Antonin Klimes|MB|CZE', '21|Mattia Bottolo|OH|ITA',
    ],
  },
  'Gas Sales Bluenergy Piacenza': {
    source_url: 'https://www.legavolley.it/team/6861',
    players: [
      '1|Merrick McHenry|MB|USA', '2|Cooper Robinson|OH|USA', '5|Paolo Porro|S|ITA',
      '6|Henri Emmanuel Leon|OP|FRA', '8|Domenico Pace|L|ITA', '9|Nikola Brboric|OH|SRB',
      '10|Francesco Comparoni|MB|ITA', '12|Gianluca Galassi|MB|ITA', '13|Manuel Zlatanov|OH|ITA',
      '14|Dragan Travica|S|ITA', '15|Francesco Rizzo|L|ITA', '21|Daniel Iyegbekedo|MB|FRA',
      '22|Josè Miguel Gutierrez|OH|CUB', '23|Alessandro Bovolenta|OP|ITA',
    ],
  },
  'Itas Trentino': {
    source_url: 'https://www.legavolley.it/team/6862',
    players: [
      '2|Federico Roberti|OH|ITA', '4|Nicola Zonta|S|ITA', '5|Alessandro Michieletto|OH|ITA',
      '6|Riccardo Sbertoli|S|ITA', '7|Riccardo Gollini|L|ITA', '11|Theo Faure|OP|FRA',
      '12|Elia Bossi|MB|ITA', '13|Gabriele Laurenzano|L|ITA', '15|Daniele Lavia|OH|ITA',
      '17|Renars-Paul Jansons|OP|LAT', '18|Adriano Xavier Cavalcante|OH|BRA',
      '23|Flavio Resende Gualberto|MB|BRA', '29|Aleksandar Nedeljkovic|MB|SRB',
      '33|Simon Valentin Torwie|MB|GER',
    ],
  },
  'Pallavolo Padova': {
    source_url: 'https://www.legavolley.it/team/6866',
    players: [
      '1|Amir Mohammad Golzadeh|OP|IRI', '3|Alessandro Bristot|OH|ITA', '4|Andrea Ruzza|MB|ITA',
      '5|Simone Rinaldi|S|ITA', "6|Francesco D'Amico|L|ITA", '7|Joscha Kunstmann|MB|GER',
      '8|Marco Pellacani|MB|ITA', '9|Mattia Uliana|L|ITA', '11|Leonardo Lukas Leodolter|OH|BRA',
      '12|Francesco Bergamasco|OH|ITA', '14|Mattia Orioli|OH|ITA', '15|Arshia Behnezhad|S|IRI',
      '17|Brendan Robert Mills|OP|CAN', '18|Andrea Truocchio|MB|ITA',
    ],
  },
  'Rana Verona': {
    source_url: 'https://www.legavolley.it/team/6864',
    players: [
      '1|Aidan Zingel|MB|ITA', '2|Lorenzo Cortesia|MB|ITA', '3|Francesco Recine|OH|ITA',
      '4|Leonardo Scanferla|L|ITA', '5|Kellian Motta Paes|S|FRA', '6|Marco Vitelli|MB|ITA',
      '7|Matteo Staforini|L|ITA', '8|Tommaso Ichino|OH|ITA', '9|Noumory Keita|OH|MLI',
      '11|Micah Christenson|S|USA', '12|Anders Mol|OP|NOR', '14|Santiago Orduna|S|ITA',
      '16|Lukas Glatz|OH|AUT', '17|Simone Anzani|MB|ITA', '19|Rok Mozic|OH|SLO',
      '20|Paul Buchegger|OP|AUT', '23|Denys Veletskyi|MB|UKR', '77|Raphael Vieira de Oliveira|S|BRA',
    ],
  },
  'Sir Susa Scai Perugia': {
    source_url: 'https://www.legavolley.it/team/6865',
    players: [
      '4|Mathis Henno|OH|FRA', '6|Simone Giannelli|S|ITA', '7|Ferre Reggers|OP|BEL',
      '8|Agustin Loser|MB|ARG', '9|Stefano Cappadona|S|ITA', '10|Luca Loreti|L|ITA',
      '11|Sebastian Solé|MB|ITA', '12|David Kollator|OP|CZE', '16|Kamil Semeniuk|OH|POL',
      '17|Oleh Plotnytskyi|OH|UKR', '18|Giovanni Sanguinetti|MB|ITA', '20|Marco Gaggini|L|ITA',
      '21|Seyed Matin Hosseini|OH|IRI', '22|Federico Crosato|MB|ITA',
    ],
  },
  'Tinet Prata di Pordenone': {
    source_url: 'https://www.legavolley.it/team/6897',
    players: [
      "1|Wout D'Heer|MB|BEL", '2|Nicolò Katalan|MB|ITA', '3|Alessio Alberini|S|ITA',
      '5|Federico Frassanella Midolo|MB|ITA', '6|Alberto Pol|OH|ITA', '7|Sebastiano Marsili|S|ITA',
      '8|Alessandro Toscani|L|ITA', '9|Kirill Klets|OP|RUS', '10|Jacopo Larizza|MB|ITA',
      '11|Federico Guadagnini|L|ITA', '12|Jernej Terpin|OH|ITA', '13|Nooa Marttila|OH|FIN',
      '14|Lukas Felipe Bergmann|OH|BRA', '17|David Umek|OH|ITA',
    ],
  },
  'Valsa Group Modena': {
    source_url: 'https://www.legavolley.it/team/6867',
    players: [
      '1|Arthur Bento|OH|BRA', '3|Amir Tizi-Oualou|S|FRA', '4|Luke Perry|L|AUS',
      '5|Pardo Mati|MB|ITA', '6|Sil Meijs|OP|NED', '7|Thomas Jaeschke|OH|USA',
      '8|Nicolò Garello|OH|ITA', '9|Leonardo Barbanti|S|ITA', '10|Luca Tauletta|MB|ITA',
      '13|Federico Menchetti|L|ITA', '17|Luca Porro|OH|ITA', '18|Gabriele Di Martino|MB|ITA',
      '19|Roberto Russo|MB|ITA', '20|Nik Mujanovic|OP|SLO', '23|Massimiliano Volpe|MB|ITA',
    ],
  },
  'Vero Volley Monza': {
    source_url: 'https://www.legavolley.it/team/6868',
    players: [
      '1|Zhasmin Velichkov|OH|BUL', '2|Diego Frascio|OP|ITA', '3|Leonardo Bonacchi|S|ITA',
      '4|Flavio Morazzini|L|ITA', '5|Nicolò Mapelli|OP|ITA', '6|Jacopo Massari|OH|ITA',
      '7|Andrew Rowan|S|USA', '9|Iliya Petkov|MB|BUL', '10|Bara Fall|MB|ITA',
      '13|Thomas Beretta|MB|ITA', '17|Hryhorii Khotsevitch|OH|ITA', '18|Nicola Pesaresi|L|ITA',
      '19|Pierre Perin|OH|BEL', '22|Victorio Ceban|MB|ITA', '25|Axel Juul Larsen|OH|DEN',
    ],
  },

  // ─── SV.League ──────────────────────────────────────────────────────────
  'VOREAS HOKKAIDO': {
    source_url: 'https://www.svleague.jp/team/voreas/player/',
    players: [
      '2|Nakamichi Manato|OH||中道 優斗', '3|Kunikyo Takumi|S||国京 大海', '4|Matsushita Hyuga|MB||松下 彪雅',
      '5|Inoue Jin|MB||井上 仁', '6|Yamagishi Jun|S||山岸 隼', '7|Nikita Zolotukhin|OP||ニキタ・ゾロトゥーヒン',
      '8|Higuruma Kyosuke|OH||日車 恭輔', '9|Ikeda Kota|OH||池田 幸太', '10|Mart Tammearu|OH||メルト・タンメアル',
      '11|Tonozaki Kohei|L||外崎 航平', '12|Arao Reon|L||荒尾 怜音', '14|Ulrik Dahl|OP||ウルリック・ダール',
      '17|Yamada Koki|MB||山田 航旗', '18|Nishi Koshiro|L||西 宏志朗', '19|Hamada Shota|S||浜田 翔太',
      '34|Miyoshi Keisuke|MB||三好 佳介', '44|Timo Tammemaa|MB||ティモ・タンメマー',
    ],
  },
  'HOKKAIDO YELLOW STARS': {
    source_url: 'https://www.svleague.jp/team/hokkaidoys/player/',
    players: [
      '1|Shinyama Shun|L||新山 駿', '2|Nakaya Kaoru|MB||中谷 薫', '4|Sumitomo Kosuke|MB||住友 厚介',
      '5|Watanabe Shunsuke|L||渡辺 俊介', '6|Rune Fasteland|MB||ルーナ・ファステランド', '7|Kuboshita Kohei|S||久保下 航平',
      '8|Deguchi Taisei|MB||出口 大聖', '9|Yoshimura Sota|L||吉村 颯太', '10|Yamada Kota|OH||山田 滉太',
      '11|Ikeda Sota|OP||池田 颯太', '12|Shigetome Hyuga|OH||重留 日向', '14|Nakano Ryu|OH||中野 竜',
      '16|Sawaguchi Shotaro|OH||澤口 将太郎', '17|Honzawa Ryoto|S||本澤 凌斗', '18|Hayasaka Shinnosuke|S||早坂 心之介',
      '19|Chang Yu-Sheng|OP||張 育陞', '20|Tsuzuki Jin|OP||都築 仁', '22|Maeda Yukihisa|L||前田 幸久',
      '23|Yanagisawa Ken|MB||栁澤 賢', '38|Horiuchi Taishi|OH||堀内 大志', '73|Shima Namiki|MB||島 波輝',
      '92|Jonas Kvalen|OH||ヨナス・クヴァーレン',
    ],
  },
  'Tokyo Great Bears': {
    source_url: 'https://www.svleague.jp/team/tokyogb/player/',
    players: [
      '2|Ito Riku|MB||伊藤 吏玖', '3|Fukatsu Akihiro|S||深津 旭弘', '4|Jan Kozamernik|MB||ヤン・コザメルニク',
      '6|Bartosz Kurek|OP||バルトシュ・クレク', '8|Yanagida Masahiro|OH||柳田 将洋', '10|Koga Taichiro|L||古賀 太一郎',
      '11|Goto Rikuto|OH||後藤 陸翔', '12|Murayama Go|MB||村山 豪', '13|Otake Issei|MB||大竹 壱青',
      '17|Luciano Vicentin|OH||ルチアーノ・ヴィセンティン', '20|Mark Rura|OP||マーク・ルラ', '24|Jere Heiskanen|OH||エレ・ヘイスカネン',
      '29|Ohmae Ryuki|L||大前 隆貴', '30|Kawano Takuma|OH||川野 琢磨', '31|Kurokawa Ryusei|S||黒川 竜星',
      '32|Kondo Ranmaru|S||近藤 蘭丸', '39|Takashima Yusaku|OP||髙島 優作',
    ],
  },
  'SHINSHU MATSUMOTO TRIDENTS': {
    source_url: 'https://www.svleague.jp/team/matsumototd/player/',
    players: [
      '1|Matsumoto Yoshihiko|MB||松本 慶彦', '2|Zachary Rama|OH||ザカリー・ラマ', '3|Sakai Shusuke|OP||酒井 秀輔',
      '4|Chiba Kanze|MB||千葉 貫世', '6|Akahoshi Shinjo|S||赤星 伸城', '8|Filip John|OP||フィリップ・ジョン',
      '9|Fujiwara Shota|OH||藤原 奨太', '10|Yasuhara Dai|MB||安原 大', '11|Kudo Yuji|OH||工藤 有史',
      '12|Hoshina Yusuke|S||星名 勇佑', '14|Matsuo Keisuke|L||松尾 敬介', '15|David Smith|MB||デイビッド・スミス',
      '17|Ito Hiroki|S||伊藤 洸貴', '18|Sato Ryuya|OH||佐藤 隆哉', '19|Ichijo Takamaru|OH||一条 太嘉丸',
      '20|McRaven DiAeris|MB||マックレヴィン ディアリス平', '21|Kishikawa Hazuki|OP||岸川 蓮樹', '24|Abe Shodai|MB||安部 翔大',
    ],
  },
  'TORAY ARROWS SHIZUOKA': {
    source_url: 'https://www.svleague.jp/team/trshizuoka/player/',
    players: [
      '1|Namba Takahiro|MB||難波 尭弘', '2|Shin Takahiro|S||新 貴裕', '4|Skyler Varga|OH||スカイラー・ヴァルガ',
      '5|Gabriel Garcia|OP||ガブリエル・ガルシア', '6|Kusumoto Gaku|OH||楠本 岳', '7|Dearmas Alain|OH||デアルマス アライン',
      '8|Nakashima Kento|S||中島 健斗', '9|Mawatari Takumi|OH||馬渡 拓巳', '10|Shigeto Tobiastakeshi|OH||重藤 トビアス赳',
      '11|Fujinaka Soshi|L||藤中 颯志', '12|Yamada Daiki|OH||山田 大貴', '14|Edoardo Caneschi|MB||エドアルド・カネスキ',
      '15|Ri Haku|MB||李 博', '16|Kamijo Reimondo|MB||上條 レイモンド', '18|Maki Hiroaki|OH||牧 大晃',
      '19|Takeda Taishu|L||武田 大周', '20|Onodera Eiki|S||小野寺 瑛輝',
    ],
  },
  'JTEKT STINGS AICHI': {
    source_url: 'https://www.svleague.jp/team/stingsaichi/player/',
    players: [
      '1|Fujinaka Yuto|OH||藤中 優斗', '3|Sakai Sayato|MB||堺 爽人', '4|Kawaguchi Shuto|MB||川口 柊人',
      '6|Kawahigashi Yudai|S||河東 祐大', '7|Araki Takuma|L||荒木 琢真', '9|Stephen Boyer|OP||ステファン・ボワイエ',
      '10|Fujinaka Kenya|OH||藤中 謙也', '11|Nunes Judson|MB||ヌネス・ジャドソン', '12|Fujiwara Naoya|OH||藤原 直也',
      '16|Demizu Mitsuki|OH||出水 充希', '17|Maeda Issei|S||前田 一誠', '21|Takahashi Kazuyuki|L||高橋 和幸',
      '22|Iwamoto Daigo|MB||岩本 大吾', '23|Torey Defalco|OH||トリー・デファルコ', '24|Takahashi Keihan|OP||高橋 慶帆',
    ],
  },
  'WOLFDOGS NAGOYA': {
    source_url: 'https://www.svleague.jp/team/wdnagoya/player/',
    players: [
      '1|Yamada Shuzo|OH||山田 脩造', '2|Sawada Akira|MB||澤田 晶', '3|Fukatsu Hideomi|S||深津 英臣',
      '4|Yamazaki Masahiro|MB||山﨑 真裕', '6|Anton Brehme|MB||アントン・ブレーメ', '8|Maeda Ryogo|S||前田 凌吾',
      '9|Aymen Bouguerra|OH||エイメン・ブゲラ', '10|Jenia Grebennikov|L||ジェニア・グレベニコフ', '11|Denda Ryota|MB||傳田 亮太',
      '12|Mizumachi Taito|OH||水町 泰杜', '15|Miyaura Kento|OP||宮浦 健人', '17|Ichikawa Kenta|L||市川 健太',
      '22|Toyoda Jo|OP||豊田 譲', '26|Yamazaki Akito|OH||山崎 彰都', '44|Donovan Dzavoronok|OH||ドノヴァン・ジャヴォロノク',
      '99|Norbert Huber|MB||ノルベルト・フベル',
    ],
  },
  'OSAKA BLUTEON': {
    source_url: 'https://www.svleague.jp/team/osakab/player/',
    players: [
      '3|Nakamura Shunsuke|S||中村 駿介', '5|Tomita Shoma|OH||富田 将馬', '6|Antoine Brizard|S||アントワーヌ・ブリザール',
      '8|Nakamoto Kenyu|OH||仲本 賢優', '10|Yamauchi Akihiro|MB||山内 晶大', '11|Nishida Yuji|OP||西田 有志',
      '13|Yamamoto Tomohiro|L||山本 智大', '15|Kai Masato|OH||甲斐 優斗', '16|Iga Ryohei|L||伊賀 亮平',
      '18|Nishiyama Hiroto|OP||西山 大翔', '19|Nishikawa Keitaro|MB||西川 馨太郎', '22|Bryan Bagunas|OH||ブライアン・バグナス',
      '23|Evbade-Dan IK Larry|MB||エバデダン ラリー アイケー', '33|Fynnian McCarthy|MB||フィニアン・マッカーシー',
      '81|Miguel Lopez|OH||ミゲル・ロペス',
    ],
  },
  'SUNTORY SUNBIRDS OSAKA': {
    source_url: 'https://www.svleague.jp/team/suntory/player/',
    players: [
      '1|Onodera Taishi|MB||小野寺 太志', '2|Sato Kenji|MB||佐藤 謙次', '5|Shimokawa Ryo|S||下川 諒',
      '7|Luciano Palonsky|OH||ルチアーノ・パロンスキー', '8|Sekita Masahiro|S||関田 誠大', '9|Tsai Pei Chang|MB||蔡 沛彰',
      '10|Wassim Ben Tara|OP||ワシム・ベンタラ', '14|Oniki Ren|MB||鬼木 錬', '15|Kiire Yoshimitsu|L||喜入 祥充',
      '17|Sonae Kazuma|L||備 一真', '18|Egor Kliuka|OH||イゴール・クリュカ', '19|Kai Kotaro|OP||甲斐 孝太郎',
      '20|Someno Hikaru|OH||染野 輝', '21|Takahashi Rui|OH||髙橋 塁', '22|Kuwada Kenshin|OH||鍬田 憲伸',
      '23|Kashiwada Tatsuki|MB||柏田 樹', '61|Nakano Yamato|S||中野 倭', '99|Daniel Chitigoi|OH||ダニエル・チチゴイ',
    ],
  },
  'NIPPON STEEL SAKAI BLAZERS': {
    source_url: 'https://www.svleague.jp/team/sakai/player/',
    players: [
      '2|Yamane Hiroyuki|MB||山根 大幸', '3|Yasui Kosuke|OH||安井 恒介', '6|Mori Aiki|L||森 愛樹',
      '7|Takanashi Kenta|OH||高梨 健太', '8|Akima Naoto|MB||秋間 直人', '9|Oya Masaki|S||大宅 真樹',
      '10|Watanabe Cole|MB||渡邉 晃瑠', '15|Eto Takumi|S||江藤 巧', '17|Kamimura Ryunosuke|OP||上村 琉乃介',
      '18|Alex Saaremaa|MB||アレックス・サーレマー', '20|Nakanishi Takehiro|S||中西 健裕', '21|Takemoto Yutaro|MB||竹元 裕太郎',
      '22|Kakizaki Akira|OH||柿崎 晃', '23|Minamiguchi Tatsuki|L||南口 辰揮', '77|Chizoba Neves|OP||チゾバ・ネベス',
      '90|Tommaso Rinaldi|OH||トンマーゾ・リナルディ', '99|Jordi Ramon|OH||ジョルディ・ラモン',
    ],
  },
  'HIROSHIMA THUNDERS': {
    source_url: 'https://www.svleague.jp/team/hiroshima/player/',
    players: [
      '1|Yanakita Yuri|OH||柳北 悠李', '2|Higuchi Yuki|MB||樋口 裕希', '3|Nishimura Makoto|L||西村 信',
      '4|Miwa Hiromasa|MB||三輪 大将', '5|Mobin Nasri Mastanabad|OH||モビン・ナスリ・マスタナバド', '7|Arai Yudai|OH||新井 雄大',
      '9|Takanashi Kaiki|MB||髙梨 海輝', '10|Takaki Keishiro|L||髙木 啓士郎', '11|Sakashita Junya|OH||坂下 純也',
      '15|Nishimoto Keigo|MB||西本 圭吾', '16|Nishi Chihiro|MB||西 知恕', '17|Kaneko Masaki|S||金子 聖輝',
      '18|Yamamoto Shohei|OH||山本 将平', '20|Abe Daiki|S||阿部 大樹', '21|Eiro Motoki|S||永露 元稀',
      '22|Yamamoto Hayato|OH||山元 快太', '23|Daniel Martinez Campos|OP||ダニエル・マルティネス・カンポス',
      '80|Amin Esmaeilnezhad|OP||アミン・エスマエイルネザド',
    ],
  },
  'FRAGOLAD KAGOSHIMA': {
    source_url: 'https://www.svleague.jp/team/fkagoshima/player/',
    players: [
      '2|Nozoe Ryo|S||野添 凌', '3|Jesse Elser|OH||ジェシー・エルサー', '4|Nagatomo Yuma|OP||長友 優磨',
      '5|Furui Toshinori|MB||古井 俊範', '6|Kasari Shingo|OH||笠利 真吾', '7|Minemura Yudai|OH||峯村 雄大',
      '8|Hara Aguri|S||原 亜久里', '9|Komori Ikumi|L||小森 郁己', '10|Taniguchi Wataru|L||谷口 渉',
      '11|Sakoda Hiroshi|OH||迫田 郭志', '12|Yamada Daigo|MB||山田 大悟', '14|Sakai Keisuke|S||酒井 啓輔',
      '15|Petteri Tyynismaa|MB||ペッテリ・ティーニスマー', '17|Ozawa Hiroki|OH||小澤 宙輝',
      '23|Joseph Brian Castro|MB||ジョセフ・ブライアン・カストロ', '44|Christopher Byam|OP||クリストファー・バイアム',
    ],
  },

  // ─── TAURON Liga (formerly PlusLiga) ────────────────────────────────────
  'Aluron CMC Warta Zawiercie': {
    source_url: 'https://tauronliga.pl/teams/id/2.html',
    players: [
      '1|Michael Wright|S', '2|Bartosz Kwolek|OH', '3|Aaron Russell|OH', '5|Miłosz Zniszczoł|MB',
      '7|Jakub Kochanowski|MB', '9|Bartłomiej Bołądź|OP', '10|Jakub Popiwczak|L', '11|Kamil Rychlicki|OP',
      '12|Adrian Markiewicz|MB', '15|Miguel Tavares Rodrigues|S', '20|Mateusz Bieniek|MB',
      '21|Tomasz Fornal|OH', '37|Dawid Ogórek|L', '99|Patryk Łaba|OH',
    ],
  },
  'Asseco Resovia': {
    source_url: 'https://tauronliga.pl/teams/id/3.html',
    players: [
      '1|Mateusz Poręba|MB', '2|Dawid Woch|MB', '3|Wiktor Nowak|S', '4|Kamil Kwasowski|OH',
      '5|Łukasz Kaczmarek|OP', '6|Danny Demyanenko|MB', '10|Tobias Christian Brand|OH',
      '12|Artur Szalpuk|OH', '13|Michał Potera|L', '16|Paweł Zatorski|L', '18|Klemen Čebulj|OH',
      '19|Marcin Janusz|S', '21|Karol Butryn|OP', '22|Bela Florian Bartha|MB', '24|Tymoteusz Lenik|MB',
    ],
  },
  'Bogdanka LUK Lublin': {
    source_url: 'https://tauronliga.pl/teams/id/45.html',
    players: [
      '1|Moussé Gueye|MB', '4|Marcin Komenda|S', '5|Mikołaj Sawicki|OH', '6|Mateusz Malinowski|OP',
      '7|Jakub Wachnik|OH', '8|Paweł Rusin|OH', '9|Wilfredo Leon Venero|OH', '10|Tomohiro Ogawa|L',
      '11|Aleks Grozdanov|MB', '12|Ran Takahashi|OH', '16|Daenan Gyimah|MB', '20|Maciej Zając|MB',
      '24|Rafał Prokopczuk|S', '35|Kewin Sasak|OP',
    ],
  },
  'Energa Indykpol AZS Olsztyn': {
    source_url: 'https://tauronliga.pl/teams/id/24.html',
    players: [
      '1|Jakub Majchrzak|MB', '2|Moritz Karlitzek|OH', '3|Bartosz Sławiński|S', '4|Łukasz Kozub|S',
      '5|Jakub Ciunajtis|L', '6|Johannes Tille|S', '8|Maciej Moszczyński|OH', '11|Seweryn Lipiński|MB',
      '12|Karol Urbanowicz|MB', '13|Kacper Sienkiewicz|OH', '14|Kuba Hawryluk|L', '15|Paweł Halaba|OH',
      '19|Paweł Cieślik|MB', '22|Karol Borkowski|OH', '31|Arthur Szwarc|OP', '74|Dimitar Dimitrov|OP',
      '91|Jan Hadrava|OP',
    ],
  },
  'Energa Trefl Gdańsk': {
    source_url: 'https://tauronliga.pl/teams/id/78.html',
    players: [
      '1|Piotr Nowakowski|MB', '4|Przemysław Stępień|S', '5|Patryk Niemiec|MB', '6|Mariusz Schamlewski|MB',
      '7|Damian Schulz|OP', '8|Voitto Köykkä|L', '9|Aliaksei Nasevich|OP', '10|Damian Kogut|OH',
      '12|Maciej Korona|OH', '14|Maciej Jeżewski|MB', '17|Piotr Orczyk|OH', "22|Moustapha M'Baye|MB",
      '26|Maksymilian Durski|OH', '27|Michał Gierżot|OH', '42|Marcel Schadach|L', '49|Joe Worsley|S',
    ],
  },
  'GKS Katowice': {
    source_url: 'https://tauronliga.pl/teams/id/18.html',
    players: [
      '1|Bartłomiej Krulicki|MB', '2|Jakub Szymański|OH', '4|Bartosz Schmidt|MB', '5|Wojciech Ferens|OH',
      '7|Szymon Gregorowicz|L', '8|Aleksa Batak|S', '9|Gonzalo Quiroga|OH', '10|Damian Domagała|OP',
      '11|Michał Superlak|OP', '12|Wojciech Włodarczyk|OH', '13|Matthew Knigge|MB', '14|Grzegorz Pająk|S',
      '16|Patryk Waloch|L', '23|Damian Hudzik|MB',
    ],
  },
  'Jastrzębie Barkom': {
    source_url: 'https://tauronliga.pl/teams/id/8.html',
    players: [
      '3|Lorenzo Pope|OH', '4|Maxwell Elgert|S', '5|Brodie Hofer|OH', '7|Adam Lorenc|OP',
      '8|Andrii Rohozhyn|MB', '10|Jakob Thelle|S', '12|Vladyslav Shchurov|MB', '13|Vasyl Tupchii|OP',
      '18|Wojciech Dudzik|MB', '19|Bartosz Firszt|OH', '20|Kamil Szymura|L', '21|Yaroslav Pampushko|L',
      '23|Bartłomiej Potrykus|OH', '31|Sebastian Adamczyk|MB',
    ],
  },
  'Neonet Norwid Częstochowa': {
    source_url: 'https://tauronliga.pl/teams/id/71.html',
    players: [
      '1|Oskar Hakert|L', '5|Jakub Kiedos|OH', '6|Daniel Popiela|MB', '8|Artur Sługocki|OH',
      '9|Mateusz Kufka|MB', '10|Bartosz Rembisz|MB', '11|Isaac Heslinga|OH', '16|Pablo Sergio Koukartsev|OP',
      '17|Zalejko Coric|S', '19|Tomasz Kowalski|S', '21|Mads Kyed Jensen|OP', '22|Oskar Madsen|OH',
      '29|Michał Grzyb|OH', '73|Jakub Nowak|MB', '88|Dominik Jaglarski|L',
    ],
  },
  'PGE GiEK Skra Bełchatów': {
    source_url: 'https://tauronliga.pl/teams/id/61.html',
    players: [
      '1|Alan Souza|OP', '3|Maksym Kędzierski|L', '4|Błażej Bień|S', '5|Arkadiusz Żakieta|OP',
      '7|Zouheir El Graoui|OH', '9|Igor Grobelny|OH', '11|Antoine Pothron|OH', '12|Grzegorz Łomacz|S',
      '13|Mateusz Nowak|MB', '15|Michał Szalacha|MB', '16|Adam Kowalski|L', '19|Bartłomiej Zawalski|MB',
      '23|Jordan Zaleszczyk|MB', '27|Kajetan Tokajuk|OH',
    ],
  },
  'PGE Projekt Warszawa': {
    source_url: 'https://tauronliga.pl/teams/id/62.html',
    players: [
      '1|Mohammadnima Bateni|MB', '5|Jan Firlej|S', '6|Karol Kłos|MB', '7|Kévin Tillie|OH',
      '9|Yurii Semeniuk|MB', '10|Bartosz Bednorz|OH', '11|Aleksander Śliwka|OH', '14|Maciej Olenderek|L',
      '15|Bartosz Gomułka|OP', '16|Yuri Romano|OP', '17|Brandon Koppers|OH', '18|Damian Wojtaszek|L',
      '20|Piotr Szlęzak|OH', '77|Bartłomiej Lemański|MB', '85|Michał Kozłowski|S', '99|Jakub Strulak|MB',
    ],
  },
  'Podziemia Kredowe ChKS Chełm': {
    source_url: 'https://tauronliga.pl/teams/id/93.html',
    players: [
      '1|Maciej Muzaj|OP', '2|Mariusz Marcyniak|MB', '3|Jakub Olszewski|OH', '5|Krzysztof Pigłowski|S',
      '6|Daniel Ostaszewski|L', '7|Jakub Turski|MB', '8|Jędrzej Gruszczyński|L', '9|Jay Blankenau|S',
      '12|Amirhossein Esfandiar|OH', '13|Łukasz Swodczyk|MB', '15|Yuki Imahashi|S', '25|Cezary Sapiński|MB',
      '77|Aleksander Nowik|OH', '88|Tytus Nowik|OP',
    ],
  },
  'Stilon Gorzów': {
    source_url: 'https://tauronliga.pl/teams/id/28.html',
    players: [
      '1|Igor Nurkiewicz|MB', '2|Illia Kovalov|OH', '3|Mateusz Masłowski|L', '6|Lazar Marinovic|OH',
      '7|Dawid Siwczyk|MB', '9|Dawid Dulski|OP', '11|Fabian Drzyzga|S', '13|Mateusz Maciejewicz|S',
      '15|Jakub Czerwiński|OH', '17|Jakub Jurczyk|L', '18|Bartłomiej Mordyl|MB', '19|Aleksandar Stefanović|MB',
      '21|Marcel Kiciński|OP', '23|Wojciech Więcławski|OH',
    ],
  },
  'Ślepsk Malow Suwałki': {
    source_url: 'https://tauronliga.pl/teams/id/56.html',
    players: [
      '1|Jan Nowakowski|MB', '2|Angel Trinidad De Haro|S', '3|Maksymilian Łysoń|OP', '5|Karol Jankiewicz|S',
      '7|Ignacio Luengas|OH', '9|Bartosz Filipiak|OP', '10|Marcel Hendzelewski|OH', '11|Paweł Pietraszko|MB',
      '14|Bartosz Mariański|L', '15|Moritz Reichert|OH', '18|Maksymilian Granieczny|L', '33|Łukasz Usowicz|MB',
      '88|Asparuh Asparuhov|OH', '95|Jakub Macyra|MB',
    ],
  },
  'ZAKSA Kędzierzyn-Koźle': {
    source_url: 'https://tauronliga.pl/teams/id/21.html',
    players: [
      '1|Remigiusz Kapica|OP', '7|Marcel Steyer|L', '8|Fabian Plak|MB', '9|Marcin Kania|MB',
      '10|Mateusz Rećko|OP', '11|Bartosz Fijałek|L', '12|Bartosz Zych|OH', '13|Rafał Szymura|OH',
      '17|Jan Zimmermann|S', '20|Thomas Pujol|OH', '23|Aleksander Maciejewski|MB', '34|Szymon Jakubiszak|MB',
      '66|Kamil Kosiba|OH', '77|Marcin Krawiecki|S',
    ],
  },
  // ─── Efeler Ligi ────────────────────────────────────────────────────────
  'Alanya Belediyespor': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110041-1528/',
    players: [
      '4|Ahmetcan Buyukgoz|OH', '7|Onur Gunaydi|OH', '8|Ulas Onur Topbasli|S', '9|Enes Atli|OH',
      '10|Yigit Yildiz|MB', '12|Hamza Ismail Yilmazcelik|L', '14|Abdulsamet Sineren|MB',
      '15|Vitaliy Shchytkov|S', '18|Zeka Cagatay Kir|L', '22|Emir Kaan Ozturk|MB',
      '23|Mustafa Selcuk Uyar|OP', '24|Miguel Gutierrez Suarez|OP', '28|Nazar Hetman|OH', '60|Yusuf Bakir|MB',
    ],
  },
  'Altekma S.K.': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110043-4337/',
    players: [
      '1|Baha Akcagoz|OH', '2|Arda Kara|L', '4|Jordan Matthew Ewert|OH', '5|Tuna Uzunkol|MB',
      '6|Orhan Yagiz Yavuz|S', '7|Muzaffer Yonet|S', '8|Mehmet Bogachan Zambak|S', '9|Ozgur Karababa|MB',
      '10|Huseyin Sahin|L', '13|Paolo Zonca|OH', '15|Jackson George Young|OH', '16|Berk Dilmenler|OP',
      '17|Maksim Buculjevic|S', '19|Oguzhan Tarakci|OP', '21|Abdulvahap Han|MB', '27|Niyazi Ulas Dokumaci|MB',
    ],
  },
  'Fenerbahçe Medicana': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110016-6874/',
    players: [
      '1|Kaan Gurbuz|OP', '5|Mert Matic|MB', '7|Mirza Lagumdzija|OH', '8|Burutay Subasi|OH',
      '9|Chinenyeze Barthelemy|MB', '10|Bedirhan Bulbul|MB', '11|Beytullah Hatipoglu|L',
      '12|Adis Lagumdzija|OP', '13|Yigit Gulmezoglu|OH', '14|Fernando Gil Kreling Cachopa|S',
      '15|Mert Cuci|MB', '17|Muhammed Kaya|S', '18|Recep Cinar Yagli|L', '19|Emir Aslan Guner|OP',
      '21|Caner Dengin|L', '22|Matthew Anderson|OH',
    ],
  },
  'Galatasaray Madeş Mobilya': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110026-7521/',
    players: [
      '1|Yigit Savas Kaplan|MB', '4|Abdulsamet Yalcin|L', '5|Cafer Kirkit|OH', '6|Gokcen Yuksel|OH',
      '7|Micah Kupono Maa|S', '9|Jean Patry|OP', '11|Fatih Yorumez|L', '12|Ozgur Benzer|S',
      '13|Stephen Maar|OH', '14|Faik Samet Gunes|MB', '17|Dogukan Ulu|MB', '21|Roamy Alonso|MB',
      '22|Gulhan Emir Pinar|MB', '26|Emirhan Ozcelik|OH', '77|Can Koc|OP', '99|Efe Ramazan Mandiraci|OH',
    ],
  },
  'Gaziantep Gençlik Spor': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110074-8880/',
    players: [
      '1|Aykut Gedik|OH', '2|Deniz Ivgen|L', '5|Sam Jeanlys|OP', '7|Ugur Kilinc|MB',
      '8|Halil Ibrahim Yucel|OH', '10|Bahadir Kuyucu|L', '11|Alireza Abdolhamidi|OH',
      '15|Yunus Emre Zabun|OH', '16|Yusuf Emre Guler|MB', '18|Dogukan Yaltirakli|S', '20|Zihua Wen|OP',
      '23|Ugur Okay|MB', '27|Halil Ibrahim Akman|MB', '33|Fedor Ivanov|S',
    ],
  },
  'Gebze Belediyespor': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110079-10514/',
    players: [
      '4|Metin Durmus|L', '7|Yigit Yildiz|MB', '8|Furkan Aydin|MB', '10|Hasan Sikar|MB',
      '11|Gokhan Gokgoz|OH', '12|Aykut Acar|MB', '13|Semih Celik|L', '14|Eemi Tervaportti|S',
      '17|Marek Sotola|OP', '18|Dmitrii Bahov|OH', '29|Kaan Atmaca|S', '33|Kadir Gurkan Uz|OH',
      '70|Luka Marttilla|OH', '77|Adi Osmanovic|OP',
    ],
  },
  'Halkbank S.K.': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110035-12215/',
    players: [
      '1|Matey Kaziyski|OH', '2|Omercan Burak Karahan|S', '3|Sam Deroo|OH', '4|Ahmet Samet Baltaci|MB',
      '6|Ertugrul Gazi Metin|MB', '8|Volkan Done|L', '10|Halit Kurtulus|MB', '11|Umut Ozdemir|L',
      '12|Berat Batin Mergen|MB', '15|Denislav Slavchev Bardarov|OH', '17|Murat Yenipazar|S',
      '18|Darlan Ferreira|OP', '19|Alejandro Rodriguez Fuentes|OP', '21|Jeffrey Paul Jendryk II|MB',
      '23|Yigit Hamza Aslan|OH',
    ],
  },
  'İstanbul Büyükşehir Belediyespor': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110052-9362/',
    players: [
      '1|Selman Ates|OH', '2|Gustavo Cardoso|S', '3|Batu Ercan Akbaba|L', '4|Kerem Suel|OH',
      '5|Tugrul Mansur Duzce|L', '6|Halil Ibrahim Kurt|MB', '7|Renee Teppan|OP', '8|Georgi Seganov|S',
      '9|Selim Yildiz|MB', '10|Batuhan Avci|OH', '13|Eyup Ensar Demirbiler|MB', '14|Furkan Dur|MB',
      '17|Ali Fazli|OP', '28|Kristiyan Aleksov|OH', '93|Uros Kovacevic|OH', '96|Hamdi Erkan|OH',
    ],
  },
  'İstanbul Gençlik Spor': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110046-13898/',
    players: [
      '5|Baturalp Burak Gungor|OH', '6|Cagatay Durmus|L', '9|Taha Berat Massa|OH', '10|Caner Cicekoglu|S',
      '11|Dick Kooy|OH', '12|Bertug Ondes|MB', '14|Krisztian Padar|OP', '16|Burak Mert|L',
      '17|Dogan Karakoc|OP', '19|Yasin Aydin|OH', '20|Mustafa Cengiz|MB', '22|Cemal Ozgur|MB',
      '35|Arslan Eksi|S', '53|Hakan Kocal|MB', '85|Hristov Ognyan|OH',
    ],
  },
  'Onikişubat Belediyespor': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2198808-93925/',
    players: [
      '1|Necmi Tokatlioglu|OP', '2|Oguzhan Emir Oguz|OP', '3|Ali Ihsan Heper|L', '4|Atakan Topal|MB',
      '5|Burak Cevik|L', '8|Oguzhan Dogruluk|OH', '9|Haci Sahin|MB', '10|Arda Bostan|S', '11|Ozan Cam|L',
      '12|Djalma Moreira|OH', '13|Gabriel Jose Da Silva Candido|OP', '14|Hakan Polat|MB',
      '15|Yusuf Ali Angun|MB', '18|Hugo Hamacher|OH', '33|Julia Alberto Gomez Galvez|S',
      '99|Mehmet Hacioglu|OH',
    ],
  },
  'Spor Toto S.K.': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110037-11451/',
    players: [
      '1|Ulas Kiyak|S', '3|Melih Siratca|OH', '5|Hasan Yesilbudak|L', '6|Kaan Bulbul|MB', '7|Orcun Ergun|S',
      '8|Izzet Unver|OH', '9|Hakki Capkinoglu|MB', '10|Mustafa Koc|MB', '11|Lukas Vasina|OH',
      '14|Tarik Erginay|S', '15|Oreol Camejo|OH', '19|Mehmet Ege Biber|OH', '20|Yunus Emre Tayaz|MB',
      '34|Muhammet Aray|L', '74|Jesus Herrera Jaime|OP', '77|Balean Rares|OH', '99|Berk Senturk|OH',
    ],
  },
  'Sultanbeyli Belediyespor': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2309960-94541/',
    players: [
      '1|Turgay Dogan|OH', '2|Yunus Emre Ersahin|L', '3|Sercan Yuksel Bidak|MB', '5|Caner Ergul|L',
      '6|Emre Berat Firat|OH', '7|Cagatay Durmaz|MB', '9|Branimir Grozdanov|OH', '10|Abdullah Cam|OH',
      '11|Petar Dirlic|OP', '12|Emin Gok|MB', '13|Yilmaz Uner|OH', '14|Bunyemin Aslan|MB',
      '17|Mustafa Cervatoglu|S', '27|Raphael Vivien Corre|S', '72|Burhan Zorluer|OP',
    ],
  },
  'Sungurlu Belediyespor': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2159373-9549/',
    players: [
      '1|Gokhan Catal|S', '4|Umit Demir|L', '5|Osmany Santiago Uriarte Mestre|OH', '6|Eren Kanli|OH',
      '8|Ogulcan Yatgin|S', '9|Oskar Alve Espeland|OH', '10|Kaloyan Balabanov|OH', '12|Fatih Eren Ugur|MB',
      '13|Oguzhan Karasu|MB', '17|Mehmet Rifat Kantarcioglu|OP', '19|Ahmet Kaan Karacil|MB',
      '20|Eneshan Can|MB', '23|Serkan Kocak|L', '50|Kyle Wayne Ensing|OP', '61|Kemal Kayhan|MB',
    ],
  },
  'Ziraat Bankkart': {
    source_url: 'https://efeler.volleystation.com/tr/teams/2110036-14686/',
    players: [
      '1|Ahmet Karatas|L', '3|Hilmi Sahin|S', '4|Yacine Louati|OH', '6|Benjamin Toniutti|S',
      '7|Vahit Emre Savas|MB', '9|Erhan Hamarat|OP', '10|Ahmet Tumer|MB', '11|Yuki Ishikawa|OH',
      '12|Burakhan Tosun|MB', '13|Iurii Gladyr|MB', '14|Nimir Abdelaziz|OP', '15|Eray Kursav|OH',
      '17|Trevor Clevenot|OH', '19|Berkay Bayraktar|L', '20|Efe Bayram|OH', '23|Doruk Menemen|OH',
      '24|Unal Ergun|S',
    ],
  },
};
