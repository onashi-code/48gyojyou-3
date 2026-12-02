/* ==========================================================================
   四十八漁場 デジタル体験プロトタイプ — script.js
   Vanilla JavaScript のみ（フレームワーク不使用）。
   NFCタッチ → LINEモバイルオーダー → 注文 → 今日の一皿 → ブランドストーリー
   → 魚図鑑への自動登録 → 魚の特徴・産地・クイズ → 次回来店、という一連の体験を
   1ページ内の画面遷移で再現する。
   図鑑データ・クイズ正解は localStorage に保存し、次回来店時にも引き継がれる。
   ※ 注文送信・NFC・LINE連携はプロトタイプ上の再現であり、実際の通信は行わない。
   ========================================================================== */

/* --------------------------------------------------------------------------
   0. アイコン（インラインSVG。currentColor で配色を CSS から制御する）
   -------------------------------------------------------------------------- */

const svg = (body, sw=1.8) =>
  `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${body}</svg>`;

const ICON = {
  back:   svg('<path d="M15 5l-7 7 7 7"/>', 2),
  home:   svg('<path d="M3.5 11 12 4l8.5 7"/><path d="M5.5 9.5V20h13V9.5"/><path d="M10 20v-5.5h4V20"/>'),
  close:  svg('<path d="M6 6l12 12M18 6 6 18"/>', 2),
  cart:   svg('<path d="M3 4h2.2l2.2 11.2h10.4L20 7.5H6.4"/><circle cx="9" cy="19.3" r="1.3"/><circle cx="17" cy="19.3" r="1.3"/>'),
  chev:   svg('<path d="M9 5l7 7-7 7"/>', 2),
  plus:   svg('<path d="M12 5v14M5 12h14"/>', 2),
  minus:  svg('<path d="M5 12h14"/>', 2),
  check:  svg('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 2.2),
  fish:   svg('<path d="M2.5 12c3-4 8-6 12.5-6 2.6 0 4.5 2.4 4.5 2.4s1.3 3.6 0 7.2c0 0-1.9 2.4-4.5 2.4C10.5 18 5.5 16 2.5 12Z"/><path d="M19.5 8.4 22 6M19.5 15.6 22 18"/><circle cx="7.5" cy="11.2" r=".9" fill="currentColor" stroke="none"/>'),
  pin:    svg('<path d="M12 21s7-7.2 7-12a7 7 0 1 0-14 0c0 4.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.4"/>'),
  anchor: svg('<circle cx="12" cy="5" r="2"/><path d="M12 7v14M7 11h10"/><path d="M4 14c0 4 3.6 7 8 7s8-3 8-7"/>'),
  user:   svg('<circle cx="12" cy="8" r="3.6"/><path d="M4.5 20.5c.8-4 3.8-6 7.5-6s6.7 2 7.5 6"/>'),
  season: svg('<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>'),
  hook:   svg('<path d="M12 2.5v11a4 4 0 1 1-8 0v-1.5"/><path d="M4 12 2.5 14"/><circle cx="12" cy="2.5" r=".6"/>'),
  wave:   svg('<path d="M2 9c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 14c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/><path d="M2 19c2.5 0 2.5-2 5-2s2.5 2 5 2 2.5-2 5-2 2.5 2 5 2"/>'),
  truck:  svg('<path d="M2.5 6.5h11v9.5h-11z"/><path d="M13.5 9.5h4.2l3.3 3.6V16h-7.5"/><circle cx="6.5" cy="17.5" r="1.7"/><circle cx="17" cy="17.5" r="1.7"/>'),
  knife:  svg('<path d="M20.5 3.5 7 17l-3.5 1 1-3.5L18 1"/><path d="M14.5 6.5l3 3"/>'),
  bowl:   svg('<path d="M3 11.5h18c0 4.7-4 8.5-9 8.5s-9-3.8-9-8.5Z"/><path d="M8 7.5c0-1.5 1-1.5 1-3M12 7.5c0-1.5 1-1.5 1-3M16 7.5c0-1.5 1-1.5 1-3"/>'),
  sake:   svg('<path d="M10 2.5h4v2.4c2.6 1 3.8 4.2 3.2 7.8-.5 3.7-2.3 7.3-5.2 7.3s-4.7-3.6-5.2-7.3C6.2 9.1 7.4 5.9 10 4.9Z"/><path d="M7.2 11.2h9.6"/>'),
  book:   svg('<path d="M4 4.5h6.5a2 2 0 0 1 2 2V20a1.6 1.6 0 0 0-1.6-1.6H4Z"/><path d="M20 4.5h-6.5a2 2 0 0 0-2 2V20a1.6 1.6 0 0 1 1.6-1.6H20Z"/>'),
  quiz:   svg('<circle cx="12" cy="12" r="9"/><path d="M9.6 9.3a2.5 2.5 0 1 1 3.4 2.3c-.6.3-1 .8-1 1.5v.6"/><circle cx="12" cy="16.8" r=".6" fill="currentColor"/>'),
  medal:  svg('<circle cx="12" cy="14.5" r="5.5"/><path d="M8.5 10 6 2.5h4l2 5 2-5h4L15.5 10"/><path d="m12 12 .9 1.8 2 .3-1.4 1.4.3 2-1.8-.9-1.8.9.3-2-1.4-1.4 2-.3Z"/>'),
  nfc:    svg('<rect x="6.5" y="2.5" width="11" height="19" rx="2.4"/><path d="M10.5 18.5h3"/><path d="M20.3 8.5a5 5 0 0 1 0 7M22.3 6.5a8 8 0 0 1 0 11" stroke-width="1.5"/>'),
  qr:     svg('<rect x="3.5" y="3.5" width="6" height="6" rx="1"/><rect x="14.5" y="3.5" width="6" height="6" rx="1"/><rect x="3.5" y="14.5" width="6" height="6" rx="1"/><path d="M14.5 14.5h2.5v2.5M20.5 14.5v6h-6M17 20.5"/>'),
  camera: svg('<path d="M4 7.5h3.2L9 5h6l1.8 2.5H20a1 1 0 0 1 1 1V19a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V8.5a1 1 0 0 1 1-1Z"/><circle cx="12" cy="13.2" r="3.6"/>'),
  info:   svg('<circle cx="12" cy="12" r="9"/><path d="M12 11v5.5"/><circle cx="12" cy="7.8" r=".6" fill="currentColor"/>'),
  lock:   svg('<rect x="5" y="10.5" width="14" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>'),
  spark:  svg('<path d="M12 3v4M12 17v4M3 12h4M17 12h4M6 6l2.5 2.5M15.5 15.5 18 18M6 18l2.5-2.5M15.5 8.5 18 6"/>'),
  ext:    svg('<path d="M14 4h6v6M20 4l-9 9"/><path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"/>'),
};

/* --------------------------------------------------------------------------
   1. データ定義
   -------------------------------------------------------------------------- */

/**
 * 図鑑に登場する魚データ（No.順）。
 *  mapPins は images/japan-map.png(447x447) 上の実座標。
 *  feature / quiz は一般的な魚類の知識に基づく解説（生産者・産地は店舗の想定データ）。
 *  photo は写真の出典（Wikimedia Commons）。画像は images/fish_<id>.jpg に保存。
 */
const FISH = [
  { id:'maguro', no:'01', name:'本鮪', kana:'ほんまぐろ', sci:'Thunnus orientalis', family:'サバ科マグロ属',
    season:'12月〜2月（冬）', rarity:3,
    origin:'青森県（大間）／静岡県', producer:'小川 誠', producerRole:'一本釣り漁師（大間）',
    method:'一本釣り', quote:'一匹一匹、針にかかった瞬間の引きで状態がわかる。大間の海が育てた鮪です。',
    sake:'而今 特別純米', sakeNote:'鮪の脂の甘みに寄り添う、やわらかな米の旨み。',
    feature:'マグロの仲間で最大級の種で、全長3mに達することもあります。太平洋を広く回遊し、冬の津軽海峡では脂をたっぷり蓄えた個体が獲れます。部位によって赤身・中トロ・大トロと味わいが大きく変わります。',
    quiz:{ q:'本鮪の「トロ」は、主に体のどの部分の身？', choices:['背中の中心','お腹側','尾びれの付け根'], a:1,
      note:'トロは脂の多いお腹側（腹身）の部位。背中側は赤身が中心です。' },
    img:'images/fish_maguro.jpg',
    photo:{ author:'Stephane-bdc', license:'CC BY-SA 4.0', licUrl:'https://creativecommons.org/licenses/by-sa/4.0/', page:'https://commons.wikimedia.org/wiki/File:Thunnus_orientalis.jpg', note:'水族館での撮影' },
    mapPins:[
      {pref:'青森県（大間）', port:'大間漁港', producer:'小川 誠', x:304, y:140},
      {pref:'静岡県', port:'焼津漁港', producer:'村田 浩二', x:235, y:292}
    ]},
  { id:'madai', no:'02', name:'真鯛', kana:'まだい', sci:'Pagrus major', family:'タイ科マダイ属',
    season:'3月〜5月（春）', rarity:1,
    origin:'愛媛県（宇和海）／兵庫県', producer:'山本 直樹', producerRole:'養殖生産者（宇和海）',
    method:'畜養・活け締め', quote:'穏やかな宇和海で、じっくり時間をかけて育てています。',
    sake:'獺祭 純米大吟醸', sakeNote:'鯛の上品な甘みを引き立てる、華やかな吟醸香。',
    feature:'桜色の体に、青く光る小さな斑点が散るのが特徴。祝いの席に欠かせない「魚の王様」です。産卵を控えた春の真鯛は、体色が鮮やかになることから「桜鯛」とも呼ばれます。',
    quiz:{ q:'春の真鯛は、その色からなんと呼ばれる？', choices:['紅葉鯛','桜鯛','金鯛'], a:1,
      note:'産卵期を迎える春は体色が鮮やかになり「桜鯛」と呼ばれます。' },
    img:'images/fish_madai.jpg',
    photo:{ author:'タウナギ', license:'CC0 1.0', licUrl:'https://creativecommons.org/publicdomain/zero/1.0/', page:'https://commons.wikimedia.org/wiki/File:Pagrus_major_ioworld.jpg', note:'いおワールドかごしま水族館' },
    mapPins:[
      {pref:'愛媛県', port:'宇和海（御荘湾）', producer:'山本 直樹', x:155, y:350},
      {pref:'兵庫県', port:'明石浦漁港', producer:'高橋 誠', x:225, y:323}
    ]},
  { id:'kinmedai', no:'03', name:'金目鯛', kana:'きんめだい', sci:'Beryx splendens', family:'キンメダイ科キンメダイ属',
    season:'11月〜2月（冬）', rarity:2,
    origin:'静岡県（伊豆）／千葉県', producer:'鈴木 和也', producerRole:'一本釣り漁師（伊豆）',
    method:'一本釣り（深海）', quote:'深い海から一本釣りで丁寧に。身が締まった良い個体だけを選んでいます。',
    sake:'十四代 本丸', sakeNote:'脂ののった金目鯛に負けない、しっかりとした旨み。',
    feature:'主に水深数百mの深海に暮らす魚。金色に光る大きな目は、深海のわずかな光を捉えるためのものです。名前に「鯛」とつきますが、真鯛とは別の仲間に分類されます。',
    quiz:{ q:'金目鯛の目が大きく光るのは、なぜ？', choices:['仲間に合図を送るため','深海のわずかな光を捉えるため','敵をおどかすため'], a:1,
      note:'光の届きにくい深海で暮らすため、目が大きく発達しています。' },
    img:'images/fish_kinmedai.jpg',
    photo:{ author:'Totti', license:'CC BY-SA 4.0', licUrl:'https://creativecommons.org/licenses/by-sa/4.0/', page:'https://commons.wikimedia.org/wiki/File:Beryx_splendens_Marinepia.jpg', note:'新潟市水族館 マリンピア日本海' },
    mapPins:[
      {pref:'静岡県（伊豆）', port:'下田漁港', producer:'鈴木 和也', x:259, y:327},
      {pref:'千葉県', port:'勝浦漁港', producer:'佐々木 隆', x:295, y:299}
    ]},
  { id:'aji', no:'04', name:'アジ', kana:'あじ', sci:'Trachurus japonicus', family:'アジ科マアジ属',
    season:'5月〜7月（初夏）', rarity:1,
    origin:'長崎県／島根県', producer:'田中 猟', producerRole:'巻き網漁師（松浦）',
    method:'巻き網', quote:'水揚げしたその日のうちに、鮮度がすべて。それが松浦のアジの誇りです。',
    sake:'而今 特別純米', sakeNote:'青魚の香りに負けない、透明感のある旨み。',
    feature:'体の側面に「ぜいご（稜鱗）」と呼ばれる硬いうろこが一列に並ぶのが目印。「味が良いからアジ」という説があるほど、昔から日本の食卓に身近な魚です。',
    quiz:{ q:'アジの体の側面に並ぶ、硬いうろこの呼び名は？', choices:['ぜいご','えんがわ','カマ'], a:0,
      note:'「ぜいご（稜鱗）」は調理の前に包丁でそぎ取ります。' },
    img:'images/fish_aji.jpg',
    photo:{ author:'Totti', license:'CC BY-SA 4.0', licUrl:'https://creativecommons.org/licenses/by-sa/4.0/', page:'https://commons.wikimedia.org/wiki/File:Trachurus_japonicus_Suma_4.jpg', note:'神戸須磨シーワールド' },
    mapPins:[
      {pref:'長崎県', port:'松浦漁港', producer:'田中 猟', x:65, y:378},
      {pref:'島根県', port:'浜田漁港', producer:'井上 修', x:190, y:312}
    ]},
  { id:'katsuo', no:'05', name:'カツオ', kana:'かつお', sci:'Katsuwonus pelamis', family:'サバ科カツオ属',
    season:'5月〜6月・9月〜10月', rarity:1,
    origin:'高知県／宮城県', producer:'黒木 信介', producerRole:'一本釣り漁師（土佐清水）',
    method:'一本釣り・藁焼き', quote:'一本釣りで魚を傷めず、藁の香りで仕上げるのが土佐のやり方です。',
    sake:'獺祭 純米大吟醸', sakeNote:'藁焼きの香ばしさと、爽やかな吟醸香の相性。',
    feature:'黒潮にのって日本の沿岸を回遊します。春に北上する「初鰹」はさっぱりとした味わい、秋に南下する「戻り鰹」は脂をたっぷり蓄えた濃厚な味わい。年に二度の旬を楽しめる魚です。',
    quiz:{ q:'秋に南下してくる、脂ののったカツオの呼び名は？', choices:['初鰹','戻り鰹','寒鰹'], a:1,
      note:'春の北上は「初鰹」、秋の南下は「戻り鰹」。秋は脂がのります。' },
    img:'images/fish_katsuo.jpg',
    photo:{ author:'タウナギ', license:'CC0 1.0', licUrl:'https://creativecommons.org/publicdomain/zero/1.0/', page:'https://commons.wikimedia.org/wiki/File:Katsuwonus_pelamis_Kagoshima.jpg', note:'いおワールドかごしま水族館' },
    mapPins:[
      {pref:'高知県', port:'土佐清水漁港', producer:'黒木 信介', x:184, y:366},
      {pref:'宮城県', port:'気仙沼漁港', producer:'阿部 健一', x:305, y:175}
    ]},
  { id:'buri', no:'06', name:'ブリ', kana:'ぶり', sci:'Seriola quinqueradiata', family:'アジ科ブリ属',
    season:'12月〜1月（寒ブリ）', rarity:2,
    origin:'福井県／富山県（氷見）', producer:'中村 誠一', producerRole:'定置網漁師（氷見）',
    method:'定置網', quote:'冬の日本海で脂をたっぷり蓄えた寒ブリ。氷見の海の恵みです。',
    sake:'十四代 本丸', sakeNote:'寒ブリの脂に負けない、コクのある味わい。',
    feature:'成長とともに呼び名が変わる「出世魚」。関東ではワカシ→イナダ→ワラサ→ブリ、関西ではツバス→ハマチ→メジロ→ブリと呼ばれます。体の側面を走る黄色い帯が特徴です。',
    quiz:{ q:'関西で、ブリになる前の若い魚の呼び名は？', choices:['イナダ','ハマチ','ワラサ'], a:1,
      note:'関西ではツバス→ハマチ→メジロ→ブリ。イナダ・ワラサは関東での呼び名です。' },
    img:'images/fish_buri.jpg',
    photo:{ author:'Izuzuki', license:'CC BY-SA 3.0', licUrl:'https://creativecommons.org/licenses/by-sa/3.0/', page:'https://commons.wikimedia.org/wiki/File:Buri.jpg', note:'' },
    mapPins:[
      {pref:'福井県', port:'日向漁港', producer:'中村 誠一', x:208, y:285},
      {pref:'富山県', port:'氷見漁港', producer:'橋本 浩', x:241, y:261}
    ]},
  { id:'hirame', no:'07', name:'ヒラメ', kana:'ひらめ', sci:'Paralichthys olivaceus', family:'ヒラメ科ヒラメ属',
    season:'12月〜2月（冬）', rarity:2,
    origin:'北海道／青森県', producer:'佐藤 大輔', producerRole:'底引き網漁師（噴火湾）',
    method:'底引き網', quote:'冷たい海で育つからこそ、身が締まって甘みが強くなるんです。',
    sake:'而今 特別純米', sakeNote:'繊細な白身の甘みを、静かに引き立てる淡麗さ。',
    feature:'「左ヒラメに右カレイ」の言葉どおり、目が体の左側に寄っています。海底の砂の色に体色を合わせて身を隠す名人。ひれの付け根の身「えんがわ」は、一尾から少ししか取れない希少な部位です。',
    quiz:{ q:'「左ヒラメに右カレイ」。ヒラメの目はどちら側にある？', choices:['左側','右側','両側'], a:0,
      note:'お腹を手前に置いたとき、目が左に来るのがヒラメ、右がカレイです。' },
    img:'images/fish_hirame.jpg',
    photo:{ author:'小石川人晃', license:'CC BY-SA 4.0', licUrl:'https://creativecommons.org/licenses/by-sa/4.0/', page:'https://commons.wikimedia.org/wiki/File:Flounder_that_came_to_eat_the_feed_in_the_fish_farm_(Ibaraki_Prefecture_Aquaculture_Center).jpg', note:'茨城県栽培漁業センター' },
    mapPins:[
      {pref:'北海道', port:'噴火湾', producer:'佐藤 大輔', x:283, y:128},
      {pref:'青森県', port:'深浦漁港', producer:'木村 亮', x:283, y:165}
    ]},
  { id:'saba', no:'08', name:'サバ', kana:'さば', sci:'Scomber japonicus', family:'サバ科サバ属',
    season:'9月〜11月（秋）', rarity:1,
    origin:'長崎県（対馬）／宮城県', producer:'松本 潤一', producerRole:'一本釣り漁師（対馬）',
    method:'一本釣り・首折れ締め', quote:'釣り上げてすぐ締めることで、臭みのない上質なサバになります。',
    sake:'獺祭 純米大吟醸', sakeNote:'脂ののったサバに、すっきりとした後味を。',
    feature:'青緑色の背中に走る、黒い波のような模様が目印。「サバの生き腐れ」と言われるほど鮮度が落ちやすく、釣り上げた直後の締め方が味を大きく左右します。',
    quiz:{ q:'サバの背中にある模様は、どんな形？', choices:['水玉模様','黒い波模様','縦じま'], a:1,
      note:'青緑の背中に黒い波模様が入るのがマサバの特徴です。' },
    img:'images/fish_saba.jpg',
    photo:{ author:'Brian Gratwicke', license:'CC BY 2.0', licUrl:'https://creativecommons.org/licenses/by/2.0/', page:'https://commons.wikimedia.org/wiki/File:Scomber_japonicus_Mackrel!_(5625008836).jpg', note:'水族館での撮影' },
    mapPins:[
      {pref:'長崎県（対馬）', port:'厳原漁港', producer:'松本 潤一', x:85, y:338},
      {pref:'宮城県', port:'女川漁港', producer:'渡辺 拓也', x:307, y:205}
    ]},
];
const byId = id => FISH.find(f=>f.id===id);
const RARITY_LABEL = {1:'コモン', 2:'レア', 3:'レジェンド'};

/** 称号（図鑑の登録数とクイズ正解数で決まる。端末内で判定） */
const TITLES = [
  { need:0, name:'はじめての一皿', sub:'料理を注文して、最初の魚に出会いましょう' },
  { need:1, name:'港の新入り',     sub:'魚との出会いが始まりました' },
  { need:3, name:'目利き見習い',   sub:'いろいろな海の味がわかってきました' },
  { need:5, name:'魚通',           sub:'産地や旬を語れる、立派な魚好き' },
  { need:8, name:'四十八漁場の漁師仲間', sub:'すべての魚と出会いました' },
];
function currentTitle(){
  const n = Object.keys(STATE.zukan).length;
  let t = TITLES[0];
  TITLES.forEach(x=>{ if(n>=x.need) t=x; });
  const next = TITLES.find(x=>x.need>n);
  return { ...t, next, count:n };
}

/** LINEモバイルオーダーのカテゴリー */
const CATS = [
  {id:'sashimi', name:'刺身', icon:'icons/cat-sashimi.png', color:'#96300F'},
  {id:'yaki', name:'焼き魚', icon:'icons/cat-yaki.png', color:'#8B6644'},
  {id:'ippin', name:'一品料理', icon:'icons/cat-ippin.svg', color:'#2A241D'},
  {id:'sake', name:'日本酒', icon:'icons/cat-sake.svg', color:'#1C3A52'},
  {id:'drink', name:'ドリンク', icon:'icons/cat-drink.svg', color:'#3C7080'},
  {id:'osusume', name:'おすすめ', icon:'icons/cat-osusume.svg', color:'#BF3E17'},
];

/** メニュー（料理）データ */
const DISHES = [
  {id:'d_mazimori', cat:'sashimi', fishId:null, name:'刺身 本気盛り(マジモリ)', price:1500, img:'images/dish_mazimori.jpg', featured:true,
    desc:'漁師が一手間かけた鮮魚や季節の貝類、10点盛り。生はもちろん、炙りや酢〆、湯霜などその魚種にあった食べ方でお楽しみいただけます。（1人前、ご注文は2人前より）'},
  {id:'d_madai_kobu', cat:'sashimi', fishId:'madai', name:'真鯛の昆布締め', price:880, img:'images/fish_madai.jpg', featured:true,
    desc:'愛媛県宇和海の畜養真鯛を、昆布の旨みで一晩じっくり締めました。噛むほどに広がる上品な甘みをお楽しみください。'},
  {id:'d_maguro_toro', cat:'sashimi', fishId:'maguro', name:'本鮪 中トロ刺身', price:1280, img:'images/fish_maguro.jpg', featured:true,
    desc:'青森県大間で一本釣りされた本鮪の中トロ。とろけるような脂の甘みが特徴です。'},
  {id:'d_torotaku', cat:'sashimi', fishId:'maguro', name:'三代目 口福のトロたく', price:570, img:'images/dish_torotaku.jpg',
    desc:'生本まぐろの旨味が口いっぱいに広がる手巻き。卵黄入りの特製シャリに、茎わさびの香りとたくあんの食感がアクセントです。'},
  {id:'d_katsuo_tataki', cat:'sashimi', fishId:'katsuo', name:'カツオのたたき', price:780, img:'images/fish_katsuo.jpg',
    desc:'高知県土佐清水の一本釣りカツオを、藁焼きでたたきに。香ばしさと薬味の相性をどうぞ。'},
  {id:'d_kinmedai_sashimi', cat:'sashimi', fishId:'kinmedai', name:'金目鯛の刺身', price:980, img:'images/fish_kinmedai.jpg',
    desc:'伊豆で一本釣りされた金目鯛を、脂ののった状態でそのままお造りに。'},

  {id:'d_kinmedai_shioyaki', cat:'yaki', fishId:'kinmedai', name:'金目鯛の塩焼き', price:1480, img:'images/fish_kinmedai.jpg', featured:true,
    desc:'金目鯛の旨みを最大限に引き出すシンプルな塩焼き。皮目の香ばしさが自慢です。'},
  {id:'d_saba_shioyaki', cat:'yaki', fishId:'saba', name:'サバの塩焼き', price:780, img:'images/fish_saba.jpg',
    desc:'対馬で一本釣りされた脂ののったサバを、じっくり塩焼きに。'},
  {id:'d_buri_teri', cat:'yaki', fishId:'buri', name:'ブリの照り焼き', price:980, img:'images/fish_buri.jpg',
    desc:'氷見の寒ブリを、香ばしいタレでじっくり照り焼きに仕上げました。'},
  {id:'d_aji_ichiya', cat:'yaki', fishId:'aji', name:'アジの一夜干し', price:680, img:'images/fish_aji.jpg',
    desc:'松浦のアジをじっくり干した、旨みが凝縮した一夜干しです。'},

  {id:'d_aji_namerou', cat:'ippin', fishId:'aji', name:'なめろう', price:590, img:'images/dish_namerou.jpg', featured:true,
    desc:'松浦港水揚げの活アジを、薬味とともに叩き仕立てに。魚介界の酒のアテ代表、青魚本来の脂が引き立ちます。'},
  {id:'d_hirame_kobu', cat:'ippin', fishId:'hirame', name:'ヒラメの昆布締め', price:880, img:'images/fish_hirame.jpg',
    desc:'北海道噴火湾のヒラメを昆布締めに。繊細な甘みをじっくりと。'},
  {id:'d_katsuo_wara', cat:'ippin', fishId:'katsuo', name:'カツオの藁焼き炙り', price:980, img:'images/fish_katsuo.jpg',
    desc:'藁の香りをまとわせた炙りカツオ。薬味と塩でシンプルに。'},
  {id:'d_ajifly', cat:'ippin', fishId:'aji', name:'アジフライ', price:590, img:'images/dish_ajifly.jpg',
    desc:'長崎県松浦産のアジを、サクサクの衣でカラッと揚げました。タルタルソースでどうぞ。'},
  {id:'d_tamagoyaki', cat:'ippin', fishId:null, name:'自家製だし巻き玉子', price:560, img:'images/dish_tamagoyaki.jpg',
    desc:'旨みたっぷりの出汁でふんわり仕上げた、四十八漁場自慢の一品。（トッピング明太 +140円）'},
  {id:'d_potesala', cat:'ippin', fishId:null, name:'海と大地のポテサラ', price:650, img:'images/dish_potesala.jpg',
    desc:'北海道産男爵いもとすじ青のりが出会った、四十八漁場らしい一皿。'},
  {id:'d_kanimiso', cat:'ippin', fishId:null, name:'かに味噌甲羅焼き', price:650, img:'images/dish_kanimiso.jpg',
    desc:'甲羅の中でじっくり焼き上げた、濃厚なかに味噌をそのままに。'},
  {id:'d_ikashiokara', cat:'ippin', fishId:null, name:'いかの塩辛', price:490, img:'images/dish_ikashiokara.jpg',
    desc:'いかの旨みを凝縮させた、酒のアテにぴったりの一品。'},
  {id:'d_karaage', cat:'ippin', fishId:null, name:'若鶏もも肉の唐揚げ', price:590, img:'images/dish_karaage.jpg',
    desc:'ジューシーな若鶏もも肉を、カラッと香ばしく揚げました。'},
  {id:'d_arajiru', cat:'ippin', fishId:null, name:'あら汁', price:180, img:'images/dish_arajiru.jpg',
    desc:'魚の旨みが染み出た、しみじみと温まる一杯。'},

  {id:'d_sake_dassai', cat:'sake', fishId:null, name:'獺祭 純米大吟醸', price:1200, img:'images/sake.jpg',
    desc:'華やかな吟醸香とすっきりとした後味。魚料理全般に合わせやすい一本。'},
  {id:'d_sake_juyondai', cat:'sake', fishId:null, name:'十四代 本丸', price:1400, img:'images/sake.jpg',
    desc:'コクと旨みのバランスが取れた、脂ののった魚と好相性の銘柄。'},
  {id:'d_sake_jikon', cat:'sake', fishId:null, name:'而今 特別純米', price:1100, img:'images/sake.jpg',
    desc:'透明感のある旨みで、繊細な白身魚にも寄り添う一本。'},

  {id:'d_drink_beer', cat:'drink', fishId:null, name:'生ビール', price:580, img:'images/cat_drink.jpg', desc:'キリッと冷えた生ビール。'},
  {id:'d_drink_oolong', cat:'drink', fishId:null, name:'烏龍茶', price:380, img:'images/cat_drink.jpg', desc:'食事によく合う、すっきりとした烏龍茶。'},
  {id:'d_drink_umeshu', cat:'drink', fishId:null, name:'梅酒ソーダ', price:580, img:'images/cat_drink.jpg', desc:'自家製梅酒を炭酸で割った、爽やかな一杯。'},
];

/* --------------------------------------------------------------------------
   2. 状態管理（画面スタック／カート／図鑑）
   -------------------------------------------------------------------------- */

const ZUKAN_KEY = '48gyojyou_zukan_v1';

const STATE = {
  stack: [{ screen:'nfc', params:{} }],
  cart: [],           // { dish, qty }
  zukan: loadZukan(), // { fishId: {collected, firstDate, lastDate, eatenCount, quiz} }
  lastOrderedFishId: null,
  justRegistered: null, // 直前に新規登録した魚（図鑑で強調表示する）
};

function loadZukan(){
  try{
    const raw = localStorage.getItem(ZUKAN_KEY);
    return raw ? JSON.parse(raw) : {};
  }catch(e){ return {}; }
}
function saveZukan(){
  try{ localStorage.setItem(ZUKAN_KEY, JSON.stringify(STATE.zukan)); }catch(e){ /* localStorage無効環境は無視 */ }
}
/** 図鑑に登録。新規登録なら true を返す */
function registerToZukan(fishId){
  if(!fishId) return false;
  const now = new Date().toISOString();
  const cur = STATE.zukan[fishId];
  if(cur){
    cur.eatenCount = (cur.eatenCount||1) + 1;
    cur.lastDate = now;
    saveZukan();
    return false;
  }
  STATE.zukan[fishId] = { collected:true, firstDate:now, lastDate:now, eatenCount:1 };
  saveZukan();
  return true;
}
function resetZukan(){
  STATE.zukan = {};
  STATE.justRegistered = null;
  saveZukan();
}
function quizCount(){ return Object.values(STATE.zukan).filter(e=>e.quiz).length; }

/* --------------------------------------------------------------------------
   3. ルーター（画面遷移）
   -------------------------------------------------------------------------- */

function pushScreen(screen, params={}){
  STATE.stack.push({ screen, params });
  render();
}
function goBack(){
  if(STATE.stack.length > 1) STATE.stack.pop();
  render();
}
function goHome(){
  STATE.stack = [{ screen:'lineHome', params:{} }];
  render();
}
function goClose(){
  STATE.cart = [];
  STATE.stack = [{ screen:'nfc', params:{} }];
  render();
}

function render(){
  const top = STATE.stack[STATE.stack.length-1];
  const html = renderScreen(top.screen, top.params);
  const app = document.getElementById('app');
  app.innerHTML = html + '<div id="toast" class="toast" role="status" aria-live="polite"></div>';
  app.dataset.screen = top.screen;
  const body = app.querySelector('.app-body');
  if(body) body.scrollTop = 0;
  window.__toastEl = document.getElementById('toast');
  afterRender(top.screen, top.params);
}

function renderScreen(screen, params){
  switch(screen){
    case 'nfc': return scrNfc();
    case 'lineHome': return scrLineHome();
    case 'menuList': return scrMenuList(params.cat);
    case 'dishDetail': return scrDishDetail(params.dishId);
    case 'orderHistory': return scrOrderHistory();
    case 'todayDish': return scrTodayDish(params.fishId);
    case 'brandStory': return scrBrandStory(params.fishId);
    case 'zukan': return scrZukan();
    case 'fishDetail': return scrFishDetail(params.fishId);
    case 'credits': return scrCredits();
    default: return scrNfc();
  }
}

/** 描画後の処理（図鑑登録など、副作用はここに集約する） */
function afterRender(screen, params){
  if(screen === 'fishDetail'){
    // 写真の上では透明、スクロールして本文に入ったら不透明なヘッダーに切り替える
    const body = document.querySelector('.app-body');
    const hd = document.querySelector('.app-header.is-dark');
    const hero = document.querySelector('.fdetail-hero');
    if(body && hd && hero){
      const onScroll = ()=> hd.classList.toggle('is-solid', body.scrollTop > hero.offsetHeight - 76);
      body.addEventListener('scroll', onScroll, {passive:true});
      onScroll();
    }
  }
  if(screen === 'brandStory'){
    const f = byId(params.fishId) || FISH[0];
    // このタイムラインを開いた時点で図鑑に登録する（自動登録）
    const isNew = registerToZukan(f.id);
    if(isNew) STATE.justRegistered = f.id;
    const el = document.getElementById('regState');
    if(el){
      const e = STATE.zukan[f.id];
      el.textContent = isNew ? 'NEW' : `${e.eatenCount}回目`;
      el.classList.toggle('is-new', isNew);
    }
  }
}

/* --------------------------------------------------------------------------
   4. 共通パーツ（ヘッダー／写真／トースト／金額表記）
   -------------------------------------------------------------------------- */

function yen(n){ return '¥' + n.toLocaleString('ja-JP'); }
function cartCount(){ return STATE.cart.reduce((s,i)=>s+i.qty,0); }
function fmtDate(iso){
  return new Date(iso).toLocaleDateString('ja-JP',{year:'numeric',month:'numeric',day:'numeric'});
}

/**
 * 写真。読み込みに失敗した場合は .is-error を付け、代替表示（魚アイコン＋文言）に切り替える。
 * cls: 'ph-cover'（枠いっぱい）など
 */
function photo(src, alt, cls='', eager=false){
  return `<div class="ph ${cls}">
    <img src="${src}" alt="${alt}" ${eager?'':'loading="lazy"'} decoding="async"
      onerror="this.parentNode.classList.add('is-error')">
    <span class="ph-fallback" aria-hidden="true">${ICON.fish}<em>写真を読み込めませんでした</em></span>
  </div>`;
}

/** 上部ヘッダー。opts: {title, back, home, close, cart, dark} */
function header(opts){
  const back = opts.back ? `<button class="icon-btn" onclick="goBack()" aria-label="戻る">${ICON.back}</button>` : `<span class="icon-btn spacer"></span>`;
  const homeBtn = opts.home ? `<button class="icon-btn" onclick="goHome()" aria-label="メニューのホーム">${ICON.home}</button>` : '';
  const closeBtn = opts.close ? `<button class="icon-btn" onclick="goClose()" aria-label="閉じる">${ICON.close}</button>` : '';
  const cartBtn = opts.cart ? `<button class="icon-btn" onclick="pushScreen('orderHistory')" aria-label="注文履歴">
      ${ICON.cart}${cartCount()>0?`<span class="badge-count">${cartCount()}</span>`:''}
    </button>` : '';
  return `<header class="app-header ${opts.dark?'is-dark':''} ${opts.line?'is-line':''}">
    ${back}
    <div class="title">${opts.title||''}</div>
    <div class="header-actions">${cartBtn}${homeBtn}${closeBtn}</div>
  </header>`;
}

function rarityDots(n){
  return `<span class="rarity" aria-label="レア度 ${RARITY_LABEL[n]}">${
    Array.from({length:3},(_,i)=>`<span class="${i<n?'on':''}"></span>`).join('')}</span>`;
}

function showToast(msg){
  const el = document.getElementById('toast');
  if(!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(window.__toastTimer);
  window.__toastTimer = setTimeout(()=>el.classList.remove('show'), 1800);
}

/* --------------------------------------------------------------------------
   5. ① NFCスタート画面
   -------------------------------------------------------------------------- */

function scrNfc(){
  return `<div class="nfc-screen">
    <div class="nfc-hero" style="background-image:url('images/hero.jpg');">
      <div class="nfc-hero-inner">
        <div class="nfc-brand">四十八漁場 ｜ YONPACHI GYOJOU</div>
        <h1 class="nfc-title">生産者から、想いごと。</h1>
        <div class="nfc-sub">食べた魚が、あなたの図鑑になる。</div>
      </div>
    </div>
    <div class="nfc-panel">
      <button class="nfc-tap-icon" onclick="pushScreen('lineHome')" aria-label="タッチして注文をはじめる">${ICON.nfc}</button>
      <div class="nfc-copy">テーブルの木製スタンドにスマホをタッチ</div>
      <button class="btn-primary" onclick="pushScreen('lineHome')">タップしてはじめる</button>
      <div class="nfc-qr-note">${ICON.qr}<span>NFCが使えない場合は、QRコードからもご注文いただけます。</span></div>
      <div class="proto-note">プロトタイプ：ボタンのタップでNFCタッチ後の画面を再現しています</div>
    </div>
  </div>`;
}

/* --------------------------------------------------------------------------
   6. ② LINEモバイルオーダー ホーム（⑩ 次回来店の表示を統合）
   -------------------------------------------------------------------------- */

function scrLineHome(){
  const collected = Object.keys(STATE.zukan).length;
  const hasZukan = collected > 0;
  let welcomeHtml = '';

  if(hasZukan){
    // 前回食べた魚（最終更新日時が最も新しいもの）
    const entries = Object.entries(STATE.zukan).sort((a,b)=> new Date(b[1].lastDate) - new Date(a[1].lastDate));
    const lastFishId = entries[0][0];
    const lastFish = byId(lastFishId);

    // まだ出会っていない魚から「今日のおすすめ」「今が旬の魚」を提案（前回とは違う魚を提案する）
    const notCollected = FISH.filter(f => !STATE.zukan[f.id]);
    const recommend = notCollected[0] || FISH.find(f=>f.id!==lastFishId);
    const inSeason = notCollected.find(f=>f.id!==recommend.id) || notCollected[0] || FISH.find(f=>f.id!==lastFishId && f.id!==recommend.id);

    const row = (f, tag, sub, onclick) => `
        <button class="welcome-row" onclick="${onclick}">
          ${photo(f.img, f.name, 'thumb')}
          <span class="wtxt">
            <span class="wtag">${tag}</span>
            <span class="wname">${f.name}</span>
            <span class="wsub">${sub}</span>
          </span>
          <span class="chev">${ICON.chev}</span>
        </button>`;

    welcomeHtml = `
      <section class="welcome-card">
        <h2 class="card-title">おかえりなさい</h2>
        ${lastFish ? row(lastFish,'前回食べた魚',`図鑑 No.${lastFish.no}・${entries[0][1].eatenCount}回出会いました`,`pushScreen('fishDetail',{fishId:'${lastFish.id}'})`) : ''}
        ${recommend ? row(recommend,'今日のおすすめ', STATE.zukan[recommend.id] ? 'もう一度味わいたい一皿' : 'まだ出会っていない魚です',`pushScreen('menuList',{cat:'osusume'})`) : ''}
        ${inSeason ? row(inSeason,'今が旬の魚', inSeason.season,`pushScreen('menuList',{cat:'osusume'})`) : ''}
      </section>`;
  } else {
    // はじめての来店：体験の流れを3ステップで伝える
    welcomeHtml = `
      <section class="howto-card">
        <h2 class="card-title">食べた魚が、図鑑になる。</h2>
        <ol class="howto-steps">
          <li><span class="hs-ico">${ICON.bowl}</span><span><b>魚料理を注文</b><small>「図鑑」マークの料理が対象</small></span></li>
          <li><span class="hs-ico">${ICON.wave}</span><span><b>一皿の物語を見る</b><small>産地・生産者・漁法を知る</small></span></li>
          <li><span class="hs-ico">${ICON.book}</span><span><b>図鑑に登録</b><small>次の来店でも記録が続く</small></span></li>
        </ol>
      </section>`;
  }

  // 図鑑への入口（常に表示。進捗と称号を見せて収集意欲につなげる）
  const t = currentTitle();
  const zukanBanner = `
    <button class="zukan-banner" onclick="pushScreen('zukan')">
      <span class="zb-photos">${FISH.slice(0,4).map(f=>STATE.zukan[f.id]
        ? photo(f.img, '', 'zb-ph')
        : `<span class="zb-ph zb-lock">${ICON.fish}</span>`).join('')}</span>
      <span class="zb-txt">
        <span class="zb-label">四十八 地魚図鑑</span>
        <span class="zb-count"><b>${collected}</b> / ${FISH.length} 種</span>
        <span class="zb-title">${ICON.medal}${t.name}</span>
      </span>
      <span class="chev">${ICON.chev}</span>
    </button>`;

  const catCards = CATS.map(c=>`
    <button class="cat-card" style="background-color:${c.color};" onclick="pushScreen('menuList',{cat:'${c.id}'})">
      <img class="cat-icon" src="${c.icon}" alt="">
      <span>${c.name}</span>
    </button>`).join('');

  return header({title:'', close:true, cart:true, line:true}) +
    `<div class="app-body">
      <div class="line-topbar">
        <div class="lt-badge">LINE</div>
        <div>
          <div class="shopname">四十八漁場 モバイルオーダー</div>
          <div class="tagline">生産者から、あなたの一皿へ。</div>
        </div>
      </div>
      <div class="line-content">
        ${welcomeHtml}
        ${zukanBanner}
        <h2 class="section-label">カテゴリーから選ぶ</h2>
        <div class="cat-grid">${catCards}</div>
      </div>
    </div>`;
}

/* --------------------------------------------------------------------------
   7. ③ メニュー一覧
   -------------------------------------------------------------------------- */

function zukanTag(d){
  if(!d.fishId) return '';
  const got = !!STATE.zukan[d.fishId];
  return `<span class="zukan-tag ${got?'got':''}">${ICON.book}${got?'図鑑登録済み':'図鑑に登録できる'}</span>`;
}

function scrMenuList(cat){
  const catInfo = CATS.find(c=>c.id===cat) || CATS[0];
  const list = cat==='osusume' ? DISHES.filter(d=>d.featured) : DISHES.filter(d=>d.cat===cat);
  const cards = list.map(d=>`
    <button class="dish-card" onclick="pushScreen('dishDetail',{dishId:'${d.id}'})">
      ${photo(d.img, d.name, 'thumb')}
      <span class="info">
        <span class="badges">${d.featured?'<span class="featured-badge">おすすめ</span>':''}${zukanTag(d)}</span>
        <span class="dname">${d.name}</span>
        <span class="ddesc">${d.desc}</span>
        <span class="dprice">${yen(d.price)}</span>
      </span>
    </button>`).join('');
  return header({title:catInfo.name, back:true, home:true, close:true, cart:true}) +
    `<div class="app-body"><div class="dish-grid">${cards || '<div class="empty-note">現在ご用意がありません</div>'}</div></div>`;
}

/* --------------------------------------------------------------------------
   8. ④ 料理詳細
   -------------------------------------------------------------------------- */

let __qty = 1;

function scrDishDetail(dishId){
  __qty = 1;
  const d = DISHES.find(x=>x.id===dishId);
  if(!d) return scrLineHome();
  const f = d.fishId ? byId(d.fishId) : null;
  return header({title:'料理詳細', back:true, home:true, close:true, cart:true}) +
    `<div class="app-body">
      ${photo(d.img, d.name, 'dish-hero', true)}
      <div class="dish-body">
        <h1 class="dtitle">${d.name}</h1>
        <div class="dprice-lg">${yen(d.price)}<small>（税込）</small></div>
        <p class="ddesc-full">${d.desc}</p>
        ${f ? `
        <div class="zukan-hint">
          ${photo(f.img, f.name, 'zh-ph')}
          <div>
            <div class="zh-label">${ICON.book}図鑑に登録できる魚</div>
            <div class="zh-name">${f.name}<span>No.${f.no}</span></div>
            <div class="zh-sub">注文後「今日の一皿」から物語を見ると登録されます</div>
          </div>
        </div>` : ''}
        <div class="qty-row">
          <div class="qlabel">数量</div>
          <div class="qty-stepper">
            <button onclick="stepQty(-1)" aria-label="減らす">${ICON.minus}</button>
            <div class="qnum" id="qtyNum" aria-live="polite">1</div>
            <button onclick="stepQty(1)" aria-label="増やす">${ICON.plus}</button>
          </div>
        </div>
      </div>
    </div>
    <div class="app-bottom">
      <button class="btn-primary" id="orderBtn" onclick="addToCart('${d.id}')">注文する<span class="btn-price" id="orderPrice">${yen(d.price)}</span></button>
    </div>`;
}
function stepQty(delta){
  __qty = Math.max(1, Math.min(9, __qty+delta));
  const el = document.getElementById('qtyNum');
  if(el) el.textContent = __qty;
  const top = STATE.stack[STATE.stack.length-1];
  const d = DISHES.find(x=>x.id===top.params.dishId);
  const p = document.getElementById('orderPrice');
  if(d && p) p.textContent = yen(d.price*__qty);
}
function addToCart(dishId){
  const d = DISHES.find(x=>x.id===dishId);
  if(!d) return;
  const existing = STATE.cart.find(i=>i.dish.id===dishId);
  if(existing){ existing.qty += __qty; } else { STATE.cart.push({ dish:d, qty:__qty }); }
  if(d.fishId) STATE.lastOrderedFishId = d.fishId;
  showToast(`${d.name} を注文しました`);
  const btn = document.getElementById('orderBtn');
  if(btn) btn.disabled = true;
  setTimeout(()=>pushScreen('orderHistory'), 350);
}

/* --------------------------------------------------------------------------
   9. ⑤ 注文履歴
   -------------------------------------------------------------------------- */

function scrOrderHistory(){
  const items = STATE.cart.map(i=>`
    <div class="order-item">
      ${photo(i.dish.img, i.dish.name, 'thumb')}
      <div class="otxt">
        <div class="oname">${i.dish.name}</div>
        <div class="oqty">数量 ${i.qty}${i.dish.fishId?`<span class="zukan-tag mini">${ICON.book}図鑑対象</span>`:''}</div>
      </div>
      <div class="oprice">${yen(i.dish.price*i.qty)}</div>
    </div>`).join('');
  const total = STATE.cart.reduce((s,i)=>s+i.dish.price*i.qty,0);
  const hasFoodFish = STATE.cart.some(i=>i.dish.fishId);
  const f = byId(STATE.lastOrderedFishId);

  return header({title:'注文履歴', back:true, home:true, close:true, cart:true}) +
    `<div class="app-body">
      ${STATE.cart.length ? `
      <div class="order-status">${ICON.check}<span>ご注文を承りました。料理の到着までお待ちください。</span></div>
      <div class="order-list">${items}</div>
      <div class="order-total"><span>合計</span><span class="val">${yen(total)}</span></div>
      <button class="link-btn" onclick="goHome()">${ICON.plus}追加で注文する</button>
      ` : `<div class="order-empty">${ICON.bowl}<p>まだご注文がありません。<br>メニューからお好きな一皿をお選びください。</p></div>`}
    </div>
    ${hasFoodFish && f ? `
    <div class="app-bottom">
      <button class="today-cta" onclick="pushScreen('todayDish',{fishId:'${STATE.lastOrderedFishId}'})">
        ${photo(f.img, '', 'tc-ph')}
        <span class="tc-txt"><small>料理を待つあいだに</small>「${f.name}」の一皿をもっと知る</span>
        <span class="chev">${ICON.chev}</span>
      </button>
    </div>` : `
    <div class="app-bottom"><button class="btn-secondary" onclick="goHome()">メニューに戻る</button></div>`}`;
}

/* --------------------------------------------------------------------------
   10. ⑥ 今日の一皿
   -------------------------------------------------------------------------- */

function scrTodayDish(fishId){
  const f = byId(fishId) || FISH[0];
  return header({title:'今日の一皿', back:true, home:true, close:true}) +
    `<div class="app-body">
      <div class="today-hero">
        ${photo(f.img, f.name, 'ph-cover', true)}
        <div class="htxt">
          <div class="hkicker">TODAY'S FISH</div>
          <div class="hname">${f.name}</div>
          <div class="hseason">旬：${f.season}</div>
        </div>
      </div>
      <div class="info-card">
        <div class="info-row">
          <span class="ico">${ICON.pin}</span>
          <div><div class="ilabel">産地</div><div class="ival">${f.origin}</div></div>
        </div>
        <div class="info-row">
          <span class="ico">${ICON.user}</span>
          <div><div class="ilabel">生産者</div><div class="ival">${f.producer}<small>${f.producerRole}</small></div></div>
        </div>
        <div class="info-row">
          <span class="ico">${ICON.hook}</span>
          <div><div class="ilabel">漁法</div><div class="ival">${f.method}</div></div>
        </div>
      </div>
      <div class="sake-card">
        ${photo('images/sake.jpg', '', 'thumb')}
        <div>
          <div class="slabel">おすすめの日本酒</div>
          <div class="sname">${f.sake}</div>
          <div class="snote">${f.sakeNote}</div>
        </div>
      </div>
      <div class="story-cta-wrap">
        <button class="btn-ai" onclick="pushScreen('brandStory',{fishId:'${f.id}'})">ブランドストーリーを見る</button>
        <p class="cta-note">${ICON.book}ストーリーを見ると「${f.name}」が図鑑に登録されます</p>
      </div>
    </div>`;
}

/* --------------------------------------------------------------------------
   11. ⑦ ブランドストーリー（タイムライン → 図鑑登録演出）
   -------------------------------------------------------------------------- */

function scrBrandStory(fishId){
  const f = byId(fishId) || FISH[0];
  const stages = [
    { icon:ICON.wave,  stage:'海',         text:`${f.origin}の海で、${f.season}に育ちました。`, sub:'豊かな漁場が、魚本来の味を育てます。' },
    { icon:ICON.hook,  stage:'漁',         text:`${f.producer}さんが、${f.method}で丁寧に水揚げ。`, sub:`${f.producerRole}` },
    { icon:ICON.user,  stage:'生産者',     text:`「${f.quote}」`, sub:`${f.producer}`, quote:true },
    { icon:ICON.truck, stage:'四十八漁場', text:'水揚げされたその日のうちに、店舗へ直送されました。', sub:'産地から食卓まで、最短ルートで。' },
    { icon:ICON.knife, stage:'調理',       text:'板前が状態を見極め、最高の一皿に仕上げます。', sub:'素材の味を活かすシンプルな調理。' },
    { icon:ICON.bowl,  stage:'あなた',     text:'そして今、あなたのもとへ。', sub:'「美味しい」の先にある物語です。' },
  ];
  const items = stages.map(s=>`
    <li class="tl-item">
      <div class="tl-dot">${s.icon}</div>
      <div class="tl-body">
        <div class="tl-stage">${s.stage}</div>
        <div class="tl-text ${s.quote?'is-quote':''}">${s.text}</div>
        <div class="tl-sub">${s.sub}</div>
      </div>
    </li>`).join('');

  // 図鑑への登録は afterRender() で行う（描画と副作用を分離）
  return header({title:'ブランドストーリー', back:true, home:true, close:true}) +
    `<div class="app-body">
      <div class="story-head">
        <div class="fishname">${f.name} の物語</div>
        <h2>海から、あなたの食卓へ</h2>
      </div>
      <ol class="timeline">${items}</ol>
      <div class="story-register">
        <div class="reg-photo">${photo(f.img, f.name, 'ph-cover')}<span class="reg-state" id="regState">NEW</span></div>
        <div class="rkicker">図鑑 No.${f.no}</div>
        <div class="rtitle">魚図鑑に登録しました</div>
        <div class="rsub">「${f.name}」があなたの図鑑に加わりました。<br>次回の来店でも、この記録は引き継がれます。</div>
      </div>
      <div class="story-actions">
        <button class="btn-primary" onclick="pushScreen('fishDetail',{fishId:'${f.id}'})">${f.name}のページを開く</button>
        <button class="btn-secondary" onclick="pushScreen('zukan')">図鑑一覧を見る</button>
        <button class="link-btn" onclick="goHome()">メニューに戻る</button>
      </div>
    </div>`;
}

/* --------------------------------------------------------------------------
   12. ⑧ 魚図鑑
   -------------------------------------------------------------------------- */

function scrZukan(){
  const t = currentTitle();
  const collectedCount = t.count;
  const pct = collectedCount/FISH.length*100;
  const cards = FISH.map(f=>{
    const entry = STATE.zukan[f.id];
    if(entry){
      const isNew = STATE.justRegistered === f.id;
      return `<button class="zukan-card ${isNew?'is-new':''}" onclick="pushScreen('fishDetail',{fishId:'${f.id}'})">
        <span class="zimg">${photo(f.img, f.name, 'ph-cover')}${isNew?'<span class="new-chip">NEW</span>':''}${entry.quiz?`<span class="quiz-chip" aria-label="クイズ正解済み">${ICON.check}</span>`:''}</span>
        <span class="zmeta">
          <span class="zno">No.${f.no}</span>
          <span class="zname">${f.name}</span>
          <span class="zfoot">${rarityDots(f.rarity)}<span class="zcount">${entry.eatenCount}回</span></span>
        </span>
      </button>`;
    }
    return `<button class="zukan-card locked" onclick="lockedTap(this,'${f.id}')">
      <span class="zimg"><span class="lock-fish">${ICON.fish}</span></span>
      <span class="zmeta">
        <span class="zno">No.${f.no}</span>
        <span class="zname">？？？</span>
        <span class="zhint">旬：${f.season.replace(/（.*）/,'')}</span>
      </span>
    </button>`;
  }).join('');

  return header({title:'魚図鑑', back:true, home:true, close:true}) +
    `<div class="app-body">
      <section class="zukan-head">
        <div class="zh-kicker">YONPACHI FISH BOOK</div>
        <h1 class="ztitle">四十八 地魚図鑑</h1>
        <div class="zstats">
          <div class="zstat-main"><b>${collectedCount}</b><span>/ ${FISH.length}種</span></div>
          <div class="zstat-sub">
            <div class="zbar"><div class="zbar-fill" style="width:${pct}%;"></div></div>
            <div class="zstat-row"><span>クイズ正解 ${quizCount()} / ${FISH.length}</span><span>${Math.round(pct)}%</span></div>
          </div>
        </div>
        <div class="title-card">
          <span class="tc-medal">${ICON.medal}</span>
          <span class="tc-body">
            <span class="tc-label">現在の称号</span>
            <span class="tc-name">${t.name}</span>
            <span class="tc-next">${t.next ? `あと${t.next.need - collectedCount}種で「${t.next.name}」` : t.sub}</span>
          </span>
        </div>
      </section>
      <p class="zsub">料理を注文してブランドストーリーを見ると、その魚が図鑑に登録されます。</p>
      <div class="zukan-grid">${cards}</div>
      <div class="zukan-foot">
        <button class="link-btn" onclick="pushScreen('credits')">${ICON.camera}写真クレジット</button>
        <button class="link-btn subtle" id="resetBtn" onclick="askReset(this)">図鑑をリセット（デモ用）</button>
      </div>
    </div>`;
}

/** リセットは2回タップで確定（ブラウザの確認ダイアログが使えない環境でも動くように） */
function askReset(btn){
  if(btn.dataset.armed){ resetZukan(); render(); showToast('図鑑をリセットしました'); return; }
  btn.dataset.armed = '1';
  btn.textContent = 'もう一度タップでリセット';
  btn.classList.add('is-armed');
  setTimeout(()=>{ if(btn.isConnected){ delete btn.dataset.armed; btn.textContent='図鑑をリセット（デモ用）'; btn.classList.remove('is-armed'); } }, 3000);
}

function lockedTap(el, fishId){
  el.classList.remove('shake'); void el.offsetWidth; el.classList.add('shake');
  const f = byId(fishId);
  showToast(`No.${f.no} は、魚料理を注文すると出会えます`);
}

/* --------------------------------------------------------------------------
   13. ⑨ 魚詳細（写真・特徴・記録・クイズ・産地マップ）
   -------------------------------------------------------------------------- */

function japanMapSVG(pins){
  const pinsMarkup = pins.map(p=>`
    <g transform="translate(${p.x},${p.y})">
      <circle r="12" fill="#BF3E17" opacity=".18"/>
      <path d="M0,-16 C5,-16 9,-12 9,-7 C9,-1 0,10 0,10 C0,10 -9,-1 -9,-7 C-9,-12 -5,-16 0,-16 Z" fill="#BF3E17" stroke="#fff" stroke-width="1.3"/>
      <circle cy="-7" r="2.8" fill="#fff"/>
    </g>`).join('');
  return `<svg viewBox="0 0 447 447" role="img" aria-label="産地の地図" style="width:100%;height:100%;display:block;">
    <defs>
      <!-- 地図素材（緑の陸地・白い海）をブランドの配色（生成りの陸地・淡い藍の海）に置き換える -->
      <filter id="mapTone" color-interpolation-filters="sRGB">
        <feColorMatrix type="matrix" values="0.06 0 0 0 0.80  0.17 0 0 0 0.74  0.31 0 0 0 0.62  0 0 0 1 0"/>
      </filter>
    </defs>
    <rect x="0" y="0" width="447" height="447" fill="#DCE8ED"/>
    <image href="images/japan-map.png" x="0" y="0" width="447" height="447" preserveAspectRatio="xMidYMid meet" filter="url(#mapTone)"/>
    <g>${pinsMarkup}</g>
  </svg>`;
}

function quizBlock(f){
  const entry = STATE.zukan[f.id];
  if(!entry){
    return `<div class="quiz-card is-locked">${ICON.lock}<span>図鑑に登録すると、クイズに挑戦できます</span></div>`;
  }
  const q = f.quiz;
  const done = entry.quiz;
  return `<div class="quiz-card" id="quiz-${f.id}">
    <div class="quiz-q">${q.q}</div>
    <div class="quiz-choices">
      ${q.choices.map((c,i)=>`<button class="quiz-choice ${done && i===q.a?'is-correct':''}" ${done?'disabled':''} onclick="answerQuiz('${f.id}',${i},this)">${c}</button>`).join('')}
    </div>
    <div class="quiz-result ${done?'show ok':''}" id="quizResult-${f.id}">${done?`<b>正解済み</b>${q.note}`:''}</div>
  </div>`;
}
function answerQuiz(fishId, idx, btn){
  const f = byId(fishId);
  const entry = STATE.zukan[fishId];
  if(!f || !entry) return;
  const ok = idx === f.quiz.a;
  const wrap = document.getElementById('quiz-'+fishId);
  const res = document.getElementById('quizResult-'+fishId);
  wrap.querySelectorAll('.quiz-choice').forEach((b,i)=>{
    b.classList.remove('is-wrong');
    if(ok){ b.disabled = true; if(i===f.quiz.a) b.classList.add('is-correct'); }
  });
  if(ok){
    entry.quiz = true; saveZukan();
    res.className = 'quiz-result show ok';
    res.innerHTML = `<b>正解！</b>${f.quiz.note}`;
    showToast('クイズに正解しました');
  } else {
    btn.classList.add('is-wrong');
    res.className = 'quiz-result show ng';
    res.innerHTML = '<b>おしい！</b>もう一度選んでみましょう。';
  }
}

function scrFishDetail(fishId){
  const f = byId(fishId);
  if(!f) return scrZukan();
  const entry = STATE.zukan[f.id];
  const pinCards = f.mapPins.map(p=>`
    <div class="pin-card">
      <div class="ptitle">${ICON.pin}${p.pref}</div>
      <div class="prow"><span class="lb">漁港</span><span class="vl">${p.port}</span></div>
      <div class="prow"><span class="lb">生産者</span><span class="vl">${p.producer}</span></div>
    </div>`).join('');

  return header({title:f.name, back:true, home:true, close:true, dark:true}) +
    `<div class="app-body has-dark-header">
      <div class="fdetail-hero">
        ${photo(f.img, `${f.name}（${f.sci}）の写真`, 'ph-cover', true)}
        <button class="photo-credit" onclick="pushScreen('credits')" aria-label="写真の出典を見る">${ICON.camera}${f.photo.author} / ${f.photo.license}</button>
      </div>
      <div class="fdetail-body">
        <div class="ftitle">
          <div class="fno">図鑑 No.${f.no}<span class="rlabel r${f.rarity}">${RARITY_LABEL[f.rarity]}</span></div>
          <h1 class="fname">${f.name}</h1>
          <div class="fsci"><span>${f.kana}</span><i>${f.sci}</i></div>
        </div>

        <div class="fact-grid">
          <div class="fact"><span class="fi">${ICON.season}</span><span class="fl">旬</span><span class="fv">${f.season}</span></div>
          <div class="fact"><span class="fi">${ICON.hook}</span><span class="fl">漁法</span><span class="fv">${f.method}</span></div>
          <div class="fact wide"><span class="fi">${ICON.pin}</span><span class="fl">産地</span><span class="fv">${f.origin}</span></div>
        </div>

        ${entry ? `
        <div class="my-record">
          <div class="mr-item"><span>初めて出会った日</span><b>${fmtDate(entry.firstDate)}</b></div>
          <div class="mr-item"><span>出会った回数</span><b>${entry.eatenCount}<small>回</small></b></div>
          <div class="mr-item"><span>クイズ</span><b class="${entry.quiz?'ok':''}">${entry.quiz?'正解':'未挑戦'}</b></div>
        </div>` : `
        <div class="my-record is-empty">${ICON.info}<span>まだ出会っていない魚です。魚料理を注文すると図鑑に登録されます。</span></div>`}

        <section class="fsec">
          <h2 class="fsec-title">特徴</h2>
          <p class="fsec-text">${f.feature}</p>
          <div class="fsec-meta">${f.family}</div>
        </section>

        <section class="fsec">
          <h2 class="fsec-title">${ICON.quiz}魚クイズ</h2>
          ${quizBlock(f)}
        </section>

        <section class="fsec">
          <h2 class="fsec-title">生産者のことば</h2>
          <figure class="producer-quote">
            <blockquote>「${f.quote}」</blockquote>
            <figcaption><b>${f.producer}</b>${f.producerRole}</figcaption>
          </figure>
        </section>

        <details class="acc" open>
          <summary>${ICON.pin}<span>産地マップ</span><span class="chev">${ICON.chev}</span></summary>
          <div class="acc-body">
            <div class="map-viewport">${japanMapSVG(f.mapPins)}</div>
            <div class="pin-card-list">${pinCards}</div>
          </div>
        </details>

        <details class="acc">
          <summary>${ICON.wave}<span>旬とブランドストーリー</span><span class="chev">${ICON.chev}</span></summary>
          <div class="acc-body">
            <p>旬：${f.season}</p>
            <p>海で育ち、${f.producer}さんの手で水揚げされ、その日のうちに店舗へ。板前の手で仕上げられ、あなたの食卓へ届きました。</p>
          </div>
        </details>

        <details class="acc">
          <summary>${ICON.sake}<span>おすすめの日本酒</span><span class="chev">${ICON.chev}</span></summary>
          <div class="acc-body">
            <p><b>${f.sake}</b></p>
            <p>${f.sakeNote}</p>
          </div>
        </details>

        <div class="fdetail-actions">
          <button class="btn-primary" onclick="pushScreen('brandStory',{fishId:'${f.id}'})">${entry?'もう一度ブランドストーリーを見る':'ブランドストーリーを見る'}</button>
          <button class="btn-secondary" onclick="pushScreen('zukan')">図鑑一覧に戻る</button>
        </div>
      </div>
    </div>`;
}

/* --------------------------------------------------------------------------
   14. 写真クレジット
   -------------------------------------------------------------------------- */

function scrCredits(){
  const rows = FISH.map(f=>`
    <li class="credit-row">
      ${photo(f.img, f.name, 'thumb')}
      <div class="ctxt">
        <div class="cname">No.${f.no} ${f.name} <i>${f.sci}</i></div>
        <div class="cmeta">撮影：${f.photo.author}${f.photo.note?`（${f.photo.note}）`:''}</div>
        <div class="cmeta">ライセンス：<a href="${f.photo.licUrl}" target="_blank" rel="noopener">${f.photo.license}</a> ／ <a href="${f.photo.page}" target="_blank" rel="noopener">出典ページ${ICON.ext}</a></div>
      </div>
    </li>`).join('');
  return header({title:'写真クレジット', back:true, home:true, close:true}) +
    `<div class="app-body">
      <div class="credits">
        <p class="credits-lead">魚の写真は Wikimedia Commons で公開されている作品を、各ライセンスに従って使用しています。</p>
        <ul class="credit-list">${rows}</ul>
        <p class="credits-note">掲載にあたり、トリミング・リサイズ・色調の補正を行っています。CC BY-SA の作品を改変した画像は、元と同じライセンス（CC BY-SA）で提供します。料理・店舗の写真と地図素材は、それぞれの提供元の条件に従います。</p>
      </div>
    </div>`;
}

/* --------------------------------------------------------------------------
   15. 初期化
   -------------------------------------------------------------------------- */

document.addEventListener('DOMContentLoaded', render);
