"use strict";

const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// 新しく登録するデータのIDを決める（今あるIDの最大値 + 1）
// 削除したあとでもIDが重ならないようにするため，length + 1 ではなく最大値を使う
function nextId( array ) {
  let max = 0;
  for( let row of array ) {
    if( row.id > max ) max = row.id;
  }
  return max + 1;
}

// IDから，そのデータが配列の何番目にあるかを探す（見つからなければ -1）
function findIndexById( array, id ) {
  return array.findIndex( (row) => row.id == id );
}

// URLとして使ってよい文字列かを確かめる（http:// か https:// で始まるものだけ使う）
// それ以外（空欄や javascript: など）は空の文字列にして，リンクを表示しないようにする
function safeUrl( text ) {
  if( typeof text == "string" && ( text.startsWith("http://") || text.startsWith("https://") ) ) return text;
  return "";
}

// トップページ（3つのアプリへのリンク）
app.get("/", (req, res) => {
  res.render('index');
});


// ============================================================
// 1. 好きな豆乳アプリ
// ============================================================

// ランクの並び順（一覧で上に表示する順）
const soymilkRanks = [ "殿堂入り", "お気に入り", "ふつう" ];

let soymilk = [
  { id:1, maker:"キッコーマン", name:"調製豆乳", type:"調製豆乳", rank:"ふつう", url:"https://www.kikkoman.co.jp/products/K58/detail/K581000.html", shop:"" },
  { id:2, maker:"キッコーマン", name:"おいしい無調整豆乳", type:"無調整豆乳", rank:"ふつう", url:"https://www.kikkoman.co.jp/products/K58/detail/K580500.html", shop:"" },
  { id:3, maker:"キッコーマン", name:"豆乳飲料 麦芽コーヒー", type:"豆乳飲料", rank:"殿堂入り", url:"https://www.kikkoman.co.jp/products/K58/detail/K581500.html", shop:"https://www.kikkoman-shop.com/products/detail/89" },
  { id:4, maker:"キッコーマン", name:"豆乳飲料 バナナ", type:"豆乳飲料", rank:"ふつう", url:"https://www.kikkoman.co.jp/products/K58/detail/K581506.html", shop:"" },
  { id:5, maker:"マルサン", name:"調製豆乳", type:"調製豆乳", rank:"ふつう", url:"https://www.marusanai.co.jp/brand/chosei/", shop:"" },
  { id:6, maker:"キッコーマン", name:"豆乳飲料 ココア", type:"豆乳飲料", rank:"お気に入り", url:"https://www.kikkoman.co.jp/products/K58/detail/K581512.html", shop:"https://www.kikkoman-shop.com/products/detail/119" },
];

// 一覧
app.get("/soymilk", (req, res) => {
  // ランクの高い順に並べた一覧を作る（元の配列の順番は変えない）
  const sorted = soymilk.slice().sort( (a, b) => soymilkRanks.indexOf(a.rank) - soymilkRanks.indexOf(b.rank) );
  // ページ上部に表示する数を数える
  const makers = [];
  for( let row of soymilk ) {
    if( !makers.includes( row.maker ) ) makers.push( row.maker );
  }
  const count = {
    total: soymilk.length,
    top: soymilk.filter( (row) => row.rank == "殿堂入り" ).length,
    fav: soymilk.filter( (row) => row.rank == "お気に入り" ).length,
    makers: makers.length
  };
  res.render('soymilk/list', {data: sorted, count: count} );
});

// Create（新規登録のフォームを表示）
app.get("/soymilk/create", (req, res) => {
  res.render('soymilk/new');
});

// Read（詳細表示）
app.get("/soymilk/:id", (req, res) => {
  const index = findIndexById( soymilk, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('soymilk/detail', {data: soymilk[ index ]} );
});

// Delete（削除の確認画面を表示）
app.get("/soymilk/delete/:id", (req, res) => {
  const index = findIndexById( soymilk, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('soymilk/delete', {data: soymilk[ index ]} );
});

// Delete（削除の処理）
app.post("/soymilk/delete/:id", (req, res) => {
  const index = findIndexById( soymilk, req.params.id );
  if( index != -1 ) soymilk.splice( index, 1 );
  res.redirect('/soymilk');
});

// Create（新規登録の処理）
app.post("/soymilk", (req, res) => {
  const id = nextId( soymilk );
  const maker = req.body.maker;
  const name = req.body.name;
  const type = req.body.type;
  const rank = req.body.rank;
  const url = safeUrl( req.body.url );
  const shop = safeUrl( req.body.shop );
  soymilk.push( { id: id, maker: maker, name: name, type: type, rank: rank, url: url, shop: shop } );
  res.redirect('/soymilk');
});

// Edit（編集フォームを表示）
app.get("/soymilk/edit/:id", (req, res) => {
  const index = findIndexById( soymilk, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('soymilk/edit', {data: soymilk[ index ]} );
});

// Update（更新の処理）
app.post("/soymilk/update/:id", (req, res) => {
  const index = findIndexById( soymilk, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  soymilk[index].maker = req.body.maker;
  soymilk[index].name = req.body.name;
  soymilk[index].type = req.body.type;
  soymilk[index].rank = req.body.rank;
  soymilk[index].url = safeUrl( req.body.url );
  soymilk[index].shop = safeUrl( req.body.shop );
  res.redirect('/soymilk');
});


// ============================================================
// 2. LoL他責記録アプリ（自分が他責されたことを記録する）
// ============================================================

let lol = [
  { id:1, date:"2026-11-20", champion:"アーリ", role:"ミッド", result:"負け", blamer:"ジャングル", said:"ミッドがローム来ないから負けた", reply:"いや，ガンク一回も来てないだろ", review:"ただの他責だった" },
  { id:2, date:"2026-11-22", champion:"アーリ", role:"ミッド", result:"負け", blamer:"ボット", said:"ミッド差", reply:"ボットも0-5だった", review:"自分にも原因があった" },
  { id:3, date:"2026-11-25", champion:"アーリ", role:"ミッド", result:"勝ち", blamer:"トップ", said:"勝ったけどミッドのせいで危なかった", reply:"", review:"未振り返り" },
];

// 一覧
app.get("/lol", (req, res) => {
  // 振り返りの結果ごとに件数を数える
  const count = { total: lol.length, blame: 0, mine: 0, unknown: 0, notyet: 0 };
  for( let row of lol ) {
    if( row.review == "ただの他責だった" ) count.blame += 1;
    else if( row.review == "自分にも原因があった" ) count.mine += 1;
    else if( row.review == "まだわからない" ) count.unknown += 1;
    else count.notyet += 1;
  }
  // まだ振り返っていない記録だけを取り出す
  const todo = lol.filter( (row) => row.review == "未振り返り" );
  // 他責してきたロールごとの回数を数えて，多い順に並べる
  const blamers = [];
  for( let row of lol ) {
    const found = blamers.find( (item) => item.name == row.blamer );
    if( found ) found.count += 1;
    else blamers.push( { name: row.blamer, count: 1 } );
  }
  blamers.sort( (a, b) => b.count - a.count );
  // 一覧は日付の新しい順に並べる（元の配列の順番は変えない）
  const sorted = lol.slice().sort( (a, b) => ( a.date < b.date ? 1 : -1 ) );
  res.render('lol/list', {data: sorted, count: count, todo: todo, blamers: blamers} );
});

// Create（新規登録のフォームを表示）
app.get("/lol/create", (req, res) => {
  res.render('lol/new');
});

// Read（詳細表示）
app.get("/lol/:id", (req, res) => {
  const index = findIndexById( lol, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('lol/detail', {data: lol[ index ]} );
});

// Delete（削除の確認画面を表示）
app.get("/lol/delete/:id", (req, res) => {
  const index = findIndexById( lol, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('lol/delete', {data: lol[ index ]} );
});

// Delete（削除の処理）
app.post("/lol/delete/:id", (req, res) => {
  const index = findIndexById( lol, req.params.id );
  if( index != -1 ) lol.splice( index, 1 );
  res.redirect('/lol');
});

// Create（新規登録の処理）
app.post("/lol", (req, res) => {
  const id = nextId( lol );
  const date = req.body.date;
  const champion = req.body.champion;
  const role = req.body.role;
  const result = req.body.result;
  const blamer = req.body.blamer;
  const said = req.body.said;
  const reply = req.body.reply;
  const review = req.body.review;
  lol.push( { id: id, date: date, champion: champion, role: role, result: result, blamer: blamer, said: said, reply: reply, review: review } );
  res.redirect('/lol');
});

// Edit（編集フォームを表示）
app.get("/lol/edit/:id", (req, res) => {
  const index = findIndexById( lol, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('lol/edit', {data: lol[ index ]} );
});

// Update（更新の処理）
app.post("/lol/update/:id", (req, res) => {
  const index = findIndexById( lol, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  lol[index].date = req.body.date;
  lol[index].champion = req.body.champion;
  lol[index].role = req.body.role;
  lol[index].result = req.body.result;
  lol[index].blamer = req.body.blamer;
  lol[index].said = req.body.said;
  lol[index].reply = req.body.reply;
  lol[index].review = req.body.review;
  res.redirect('/lol');
});


// ============================================================
// 3. ナイトレイン夜の王アプリ
// ============================================================

// 夜の王の攻略データ
// 攻略情報（弱点・注意する技・コツ）は人に教えるための内容．
// モード（mode）は，通常の出撃か高難度モード「深き夜」か．同じ夜の王でも攻略が変わるので別のデータにしている．
// 撃破状況（status）と挑戦回数（tries）は，サイトを読む人が自分の進み具合を記録するための欄．
const nightWeaks = [ "炎", "雷", "聖", "魔力", "毒", "出血", "凍傷", "睡眠", "発狂", "腐敗" ];
const nightModes = [ "通常", "深き夜" ];
const nightCharas = [ "追跡者", "守護者", "鉄の目", "レディ", "無頼漢", "執行者", "復讐者", "隠者", "学者", "葬儀屋" ];
let nightlord = [
  { id:1, title:"三つ首の獣", name:"夜の獣グラディウス", weak:"聖", level:2, chara:"守護者",
    danger:"突進・なぎ払い・炎のブレス．分裂している間は，3体がそれぞれ別々に襲ってくる．",
    tips:"聖属性の攻撃を当て続けると，攻撃力と防御力が下がる．分裂中は3体が画面に収まるように逃げ，狙われている人は回避に集中する．耐久力の高いキャラだと，3体に狙われても生き残りやすい．",
    mode:"通常", status:"未撃破", tries:0 },
  { id:2, title:"喰らいつく顎", name:"夜の爵エデレ", weak:"毒", level:3, chara:"追跡者",
    danger:"噛みつき・地割れ・突進．HPが半分を切ると強くなり，雷をまとった衝撃波が続くようになる．",
    tips:"毒が弱点で，毒にすると2回ダウンを取れる．背後から攻撃する．赤い印で狙われている人は回避に集中し，ほかの人が攻撃する．HPが半分を切ったら，衝撃波から距離を取る．",
    mode:"通常", status:"未撃破", tries:0 },
  { id:3, title:"知性の蟲", name:"夜の識グノスター", weak:"炎", level:3, chara:"隠者",
    danger:"追いかけてくる光の柱の魔法と，分裂．",
    tips:"炎が弱点．グラディウスを倒して手に入る，炎を付ける遺物も役に立つ．予備動作が見えたら範囲から出るか，前転で抜ける．分裂したら集中攻撃するか，手分けして相手をする．",
    mode:"通常", status:"未撃破", tries:0 },
  { id:4, title:"兆し", name:"深海の夜マリス", weak:"雷", level:2, chara:"鉄の目",
    danger:"眠りにしてくる攻撃．動きが速くてトリッキー．",
    tips:"雷の武器や技で弱点を突く．眠りの攻撃は戦技で止められるほか，睡眠への耐性を上げるアイテムも有効．3人なら鉄の目がいると比較的楽に戦える．",
    mode:"通常", status:"未撃破", tries:0 },
  { id:5, title:"調律の魔物", name:"夜の魔リブラ", weak:"発狂", level:5, chara:"鉄の目",
    danger:"力溜めを止められないと強い状態に入り，一気に全滅することがある．鐘の音の仕掛けがある．",
    tips:"発狂が弱点だが，発狂させる手段は少ない．鐘の音のパターンを覚えて安全な場所へ動く．弓などの遠距離武器を持っていく．何をしているかを理解することが一番大事．",
    mode:"通常", status:"未撃破", tries:0 },
  { id:6, title:"闇駆ける狩人", name:"夜光の騎士フルゴール", weak:"雷", level:5, chara:"追跡者",
    danger:"広い範囲に光の槍を呼び出す技．動きが速く，見てから避けにくい．聖属性の攻撃も使う．",
    tips:"雷を当てると，光の槍の召喚を止められる．追いかけずに，攻撃のあとの隙を殴る．物理と聖の攻撃は，ガードか前転でしのぐ．",
    mode:"通常", status:"未撃破", tries:0 },
  { id:7, title:"霧の裂け目", name:"夜の霞カリゴ", weak:"炎", level:3, chara:"隠者",
    danger:"前へのブレス，霧が出たあとの広い範囲の氷の塊，フィールド全体へのブレス．",
    tips:"炎が弱点で，HPが多い．前へのブレスは左右に動いて避ける．氷の塊の攻撃はボスの近くにいると安全．全体へのブレスは氷の柱の陰に隠れてやり過ごす．",
    mode:"通常", status:"未撃破", tries:0 },
  { id:8, title:"夜を象る者", name:"ナメレス", weak:"聖", level:4, chara:"守護者",
    danger:"小さな爆発のあと，空に飛び上がって爆発を伴う叩きつけをしてくる．",
    tips:"夜の王を4体倒すと挑める最後のボス．聖が弱点．小さな爆発を避けたら，飛び上がった時点で離れて叩きつけを避ける．レベル上げや遺物の準備を整えてから挑む．",
    mode:"通常", status:"未撃破", tries:0 },
  // ---------- ここから深き夜 ----------
  { id:9, title:"三つ首の獣", name:"夜の獣グラディウス", weak:"聖", level:3, chara:"守護者",
    danger:"常夜の王として出ると，分裂した状態から始まり，狙われている人（体に赤い丸が出る）に集中攻撃してくる．HPが7割ほどで合体して大技を出し，4割ほどで攻撃しながらまた分裂する．",
    tips:"1日目のボスが鈴玉狩りか亜人の女王＆亜人の剣聖ならグラディウスの可能性が高い．聖属性の武器を1本以上用意し，炎のカット率も上げておく．剣を咥えて様子を見ているときに攻撃すると攻撃力が上がってしまう（3回まで重なる）ので，多段攻撃は控える．",
    mode:"深き夜", status:"未撃破", tries:0 },
  { id:10, title:"喰らいつく顎", name:"夜の爵エデレ", weak:"毒", level:4, chara:"追跡者",
    danger:"常夜の王として出ると，強力な電撃の連続攻撃や新しい動きが増える．即死級のフィールドのギミックもある．",
    tips:"毒・腐敗・冷気が有効．1日目のボスが公のフレイディア，貪食ドラゴン，ミミズ顔，英雄のガーゴイル，夜の騎兵ならエデレの可能性がある．状態異常の武器を拾っておき，ギミックの対処は事前に覚えておく．",
    mode:"深き夜", status:"未撃破", tries:0 },
  { id:11, title:"知性の蟲", name:"夜の識グノスター", weak:"炎", level:4, chara:"鉄の目",
    danger:"開幕の突進．常夜の王では第二形態で蛾・サソリ・アニムスの3体がバラバラに動き，蛾かサソリを倒すとアニムスと合体して復活する．",
    tips:"炎が有効で，腐敗・出血・冷気も効く．鉄の目で蛾を集中攻撃する．合体の動きの間は無防備なので，アニムスを攻撃するチャンス．アニムスを倒せば勝ち．",
    mode:"深き夜", status:"未撃破", tries:0 },
  { id:12, title:"兆し", name:"深海の夜マリス", weak:"雷", level:3, chara:"鉄の目",
    danger:"眠りを溜めてくる大技．常夜の王では周りに青い玉が出る．",
    tips:"雷が弱点で，雷属性で大技を止められる．ストームルーラーは構えている間にFPが回復し，構え続けると斬撃が強くなる．溜め斬撃で眠りの大技をキャンセルできる．青い玉を全部壊すとダウンする．ストームルーラーの攻撃力を上げるタリスマンを集めておく．",
    mode:"深き夜", status:"未撃破", tries:0 },
  { id:13, title:"調律の魔物", name:"夜の魔リブラ", weak:"発狂", level:5, chara:"鉄の目",
    danger:"常夜の王ではHPが8割ほどで第二形態に移る．リブラの近くで発狂すると，リブラが強化される．",
    tips:"発狂のほか，炎・聖・毒・腐敗も有効．HP8割まではほぼ通常と同じで，光の殻にこもって強化する行動や発狂を溜め続ける祈祷は使わないので，アーツを温存しなくてよい．特定の攻撃のあとに出る黄色い欠片を拾うと発狂の蓄積を減らせる．",
    mode:"深き夜", status:"未撃破", tries:0 },
  { id:14, title:"闇駆ける狩人", name:"夜光の騎士フルゴール", weak:"雷", level:5, chara:"追跡者",
    danger:"通常と同じく，広い範囲の光の槍と速い動きに注意．深き夜では敵のHPと攻撃力が上がっているので，一度のミスが重い．",
    tips:"雷・毒・腐敗・出血・冷気が有効で，雷を当てると強化された形態になるのを防げる．1日目のボスが貪食ドラゴン，ミミズ顔，夜の騎兵，百足のデーモン，王族の幽鬼ならフルゴールの可能性がある．雷の武器を1本は持っておく．",
    mode:"深き夜", status:"未撃破", tries:0 },
  { id:15, title:"霧の裂け目", name:"夜の霞カリゴ", weak:"炎", level:4, chara:"隠者",
    danger:"通常と同じブレスや氷の塊の攻撃が，強化されて飛んでくる．HPが多く長期戦になりやすい．",
    tips:"炎を溜めると大ダメージを与えられ，攻撃力と防御力も同時に下げられる．1日目のボスが爛れた樹霊，公のフレイディア，接ぎ木の君主，ティビアの呼び舟，溶鉄デーモンならカリゴの可能性がある．炎の武器を1本以上と，回復を多めに用意する．",
    mode:"深き夜", status:"未撃破", tries:0 },
  { id:16, title:"夜を象る者", name:"ナメレス", weak:"聖", level:5, chara:"守護者",
    danger:"パーティ全員がDLC「The Forsaken Hollows」を持っていると，攻撃の種類が増える．",
    tips:"1日目のボスに関係なくランダムに出てくるので，どの出撃でも聖属性の武器を1本持っておくと安心．",
    mode:"深き夜", status:"未撃破", tries:0 },
];

// 難しさ（1〜5）を★で表す文字列にする
function stars( level ) {
  return "★".repeat( level ) + "☆".repeat( 5 - level );
}

// Read（一覧表示）
// ?mode=深き夜 でモードを，?weak=炎 で弱点を指定すると，それに合う夜の王だけを表示する
app.get("/nightlord", (req, res) => {
  const mode = req.query.mode == "深き夜" ? "深き夜" : "通常";
  const weak = req.query.weak;
  const inMode = nightlord.filter( (row) => row.mode == mode );
  let list = inMode;
  if( weak ) list = inMode.filter( (row) => row.weak == weak );
  // 難しさの低い順（おすすめの攻略順）に並べる
  const sorted = list.slice().sort( (a, b) => a.level - b.level );
  // 読む人の進み具合を，今のモードについてまとめる
  let tries = 0;
  for( let row of inMode ) tries += row.tries;
  const count = {
    total: inMode.length,
    defeated: inMode.filter( (row) => row.status == "撃破済み" ).length,
    tries: tries
  };
  // 絞り込みのボタンに出す弱点（このモードに登録されているものだけ）
  const weaks = nightWeaks.filter( (w) => inMode.some( (row) => row.weak == w ) );
  res.render('nightlord/list', {data: sorted, count: count, weaks: weaks, weak: weak, mode: mode, modes: nightModes, stars: stars} );
});

// Create（新規登録のフォームを表示）
app.get("/nightlord/create", (req, res) => {
  res.render('nightlord/new', {weaks: nightWeaks, charas: nightCharas, modes: nightModes} );
});

// Read（詳細表示）
app.get("/nightlord/:id", (req, res) => {
  const index = findIndexById( nightlord, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('nightlord/detail', {data: nightlord[ index ], stars: stars} );
});

// Delete（削除の確認画面を表示）
app.get("/nightlord/delete/:id", (req, res) => {
  const index = findIndexById( nightlord, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('nightlord/delete', {data: nightlord[ index ]} );
});

// Delete（削除の処理）
app.post("/nightlord/delete/:id", (req, res) => {
  const index = findIndexById( nightlord, req.params.id );
  if( index == -1 ) return res.redirect('/nightlord');
  const mode = nightlord[index].mode;
  nightlord.splice( index, 1 );
  res.redirect('/nightlord?mode=' + encodeURIComponent( mode ));
});

// フォームから送られた値を，夜の王のデータの形にそろえる
function nightlordFromForm( body ) {
  return {
    title: body.title,
    name: body.name,
    weak: body.weak,
    level: Number( body.level ),
    chara: body.chara,
    danger: body.danger,
    tips: body.tips,
    mode: body.mode == "深き夜" ? "深き夜" : "通常",
    status: body.status,
    tries: Number( body.tries )
  };
}

// Create（新規登録の処理）
app.post("/nightlord", (req, res) => {
  const row = nightlordFromForm( req.body );
  row.id = nextId( nightlord );
  nightlord.push( row );
  res.redirect('/nightlord?mode=' + encodeURIComponent( row.mode ));
});

// Edit（編集フォームを表示）
app.get("/nightlord/edit/:id", (req, res) => {
  const index = findIndexById( nightlord, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('nightlord/edit', {data: nightlord[ index ], weaks: nightWeaks, charas: nightCharas, modes: nightModes} );
});

// Update（更新の処理）
app.post("/nightlord/update/:id", (req, res) => {
  const index = findIndexById( nightlord, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  const row = nightlordFromForm( req.body );
  row.id = nightlord[index].id;
  nightlord[index] = row;
  res.redirect('/nightlord/' + row.id);
});


app.listen(8080, () => console.log("Example app listening on port 8080!"));
