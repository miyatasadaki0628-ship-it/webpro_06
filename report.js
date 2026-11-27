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

// ============================================================
// 1. 好きな豆乳アプリ
// ============================================================

let soymilk = [
  { id:1, maker:"キッコーマン", name:"調製豆乳", type:"調製豆乳" },
  { id:2, maker:"キッコーマン", name:"おいしい無調整豆乳", type:"無調整豆乳" },
  { id:3, maker:"キッコーマン", name:"豆乳飲料 麦芽コーヒー", type:"豆乳飲料" },
  { id:4, maker:"キッコーマン", name:"豆乳飲料 バナナ", type:"豆乳飲料" },
  { id:5, maker:"マルサン", name:"調製豆乳", type:"調製豆乳" },
];

// 一覧
app.get("/soymilk", (req, res) => {
  res.render('soymilk/list', {data: soymilk} );
});

// Create（新規登録のフォームを表示）
app.get("/soymilk/create", (req, res) => {
  res.render('soymilk/new');
});

// Read（詳細表示）
app.get("/soymilk/:number", (req, res) => {
  const number = req.params.number;
  const detail = soymilk[ number ];
  res.render('soymilk/detail', {id: number, data: detail} );
});

// Delete（削除）
app.get("/soymilk/delete/:number", (req, res) => {
  soymilk.splice( req.params.number, 1 );
  res.redirect('/soymilk');
});

// Create（新規登録の処理）
app.post("/soymilk", (req, res) => {
  const id = nextId( soymilk );
  const maker = req.body.maker;
  const name = req.body.name;
  const type = req.body.type;
  soymilk.push( { id: id, maker: maker, name: name, type: type } );
  res.redirect('/soymilk');
});

// Edit（編集フォームを表示）
app.get("/soymilk/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = soymilk[ number ];
  res.render('soymilk/edit', {id: number, data: detail} );
});

// Update（更新の処理）
app.post("/soymilk/update/:number", (req, res) => {
  soymilk[req.params.number].maker = req.body.maker;
  soymilk[req.params.number].name = req.body.name;
  soymilk[req.params.number].type = req.body.type;
  res.redirect('/soymilk');
});


// ============================================================
// 2. LoL他責記録アプリ
// ============================================================

let lol = [
  { id:1, date:"2026-11-20", champion:"アーリ", role:"ミッド", result:"負け", culprit:"ジャングル", comment:"ガンクが一回も来なかった" },
  { id:2, date:"2026-11-21", champion:"アーリ", role:"ミッド", result:"勝ち", culprit:"なし", comment:"全員えらい" },
  { id:3, date:"2026-11-22", champion:"ジンクス", role:"ボット", result:"負け", culprit:"サポート", comment:"ワードを一本も置いていなかった" },
];

// 一覧
app.get("/lol", (req, res) => {
  res.render('lol/list', {data: lol} );
});

// Create（新規登録のフォームを表示）
app.get("/lol/create", (req, res) => {
  res.render('lol/new');
});

// Read（詳細表示）
app.get("/lol/:number", (req, res) => {
  const number = req.params.number;
  const detail = lol[ number ];
  res.render('lol/detail', {id: number, data: detail} );
});

// Delete（削除）
app.get("/lol/delete/:number", (req, res) => {
  lol.splice( req.params.number, 1 );
  res.redirect('/lol');
});

// Create（新規登録の処理）
app.post("/lol", (req, res) => {
  const id = nextId( lol );
  const date = req.body.date;
  const champion = req.body.champion;
  const role = req.body.role;
  const result = req.body.result;
  const culprit = req.body.culprit;
  const comment = req.body.comment;
  lol.push( { id: id, date: date, champion: champion, role: role, result: result, culprit: culprit, comment: comment } );
  res.redirect('/lol');
});

// Edit（編集フォームを表示）
app.get("/lol/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = lol[ number ];
  res.render('lol/edit', {id: number, data: detail} );
});

// Update（更新の処理）
app.post("/lol/update/:number", (req, res) => {
  lol[req.params.number].date = req.body.date;
  lol[req.params.number].champion = req.body.champion;
  lol[req.params.number].role = req.body.role;
  lol[req.params.number].result = req.body.result;
  lol[req.params.number].culprit = req.body.culprit;
  lol[req.params.number].comment = req.body.comment;
  res.redirect('/lol');
});


app.listen(8080, () => console.log("Example app listening on port 8080!"));
