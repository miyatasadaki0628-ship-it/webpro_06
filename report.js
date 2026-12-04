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

// Delete（削除）
app.get("/soymilk/delete/:id", (req, res) => {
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

// Delete（削除）
app.get("/lol/delete/:id", (req, res) => {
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

let nightlord = [
  { id:1, name:"グラディウス", status:"撃破済み", tries:3, memo:"" },
  { id:2, name:"エデレ", status:"未撃破", tries:0, memo:"" },
  { id:3, name:"グノスター", status:"未撃破", tries:0, memo:"" },
  { id:4, name:"マリス", status:"未撃破", tries:0, memo:"" },
  { id:5, name:"リブラ", status:"未撃破", tries:0, memo:"" },
  { id:6, name:"フルゴール", status:"未撃破", tries:0, memo:"" },
  { id:7, name:"カリゴ", status:"未撃破", tries:0, memo:"" },
  { id:8, name:"ナメレス", status:"未撃破", tries:0, memo:"" },
];

// 一覧
app.get("/nightlord", (req, res) => {
  res.render('nightlord/list', {data: nightlord} );
});

// Create（新規登録のフォームを表示）
app.get("/nightlord/create", (req, res) => {
  res.render('nightlord/new');
});

// Read（詳細表示）
app.get("/nightlord/:id", (req, res) => {
  const index = findIndexById( nightlord, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('nightlord/detail', {data: nightlord[ index ]} );
});

// Delete（削除）
app.get("/nightlord/delete/:id", (req, res) => {
  const index = findIndexById( nightlord, req.params.id );
  if( index != -1 ) nightlord.splice( index, 1 );
  res.redirect('/nightlord');
});

// Create（新規登録の処理）
app.post("/nightlord", (req, res) => {
  const id = nextId( nightlord );
  const name = req.body.name;
  const status = req.body.status;
  const tries = Number( req.body.tries );
  const memo = req.body.memo;
  nightlord.push( { id: id, name: name, status: status, tries: tries, memo: memo } );
  res.redirect('/nightlord');
});

// Edit（編集フォームを表示）
app.get("/nightlord/edit/:id", (req, res) => {
  const index = findIndexById( nightlord, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  res.render('nightlord/edit', {data: nightlord[ index ]} );
});

// Update（更新の処理）
app.post("/nightlord/update/:id", (req, res) => {
  const index = findIndexById( nightlord, req.params.id );
  if( index == -1 ) return res.status(404).send('データが見つかりません');
  nightlord[index].name = req.body.name;
  nightlord[index].status = req.body.status;
  nightlord[index].tries = Number( req.body.tries );
  nightlord[index].memo = req.body.memo;
  res.redirect('/nightlord');
});


app.listen(8080, () => console.log("Example app listening on port 8080!"));
