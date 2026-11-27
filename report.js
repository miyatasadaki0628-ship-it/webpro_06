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


app.listen(8080, () => console.log("Example app listening on port 8080!"));
