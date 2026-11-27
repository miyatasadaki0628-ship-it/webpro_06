const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

let station = [
  { id:1, code:"JE01", name:"東京駅"},
  { id:2, code:"JE07", name:"舞浜駅"},
  { id:3, code:"JE12", name:"新習志野駅"},
  { id:4, code:"JE13", name:"幕張豊砂駅"},
  { id:5, code:"JE14", name:"海浜幕張駅"},
  { id:6, code:"JE05", name:"新浦安駅"},
];

app.get("/keiyo", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('db1', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  let id = req.query.id;
  let code = req.query.code;
  let name = req.query.name;
  let newdata = { id: id, code: code, name: name };
  station.push( newdata );
  res.render('db1', { data: station });
});

let soymilk = [
  { id:1, maker:"キッコーマン", name:"調製豆乳", type:"調製豆乳"},
  { id:2, maker:"キッコーマン", name:"おいしい無調整豆乳", type:"無調整豆乳"},
  { id:3, maker:"キッコーマン", name:"豆乳飲料 麦芽コーヒー", type:"豆乳飲料"},
  { id:4, maker:"マルサン", name:"調製豆乳", type:"調製豆乳"},
  { id:5, maker:"マルサン", name:"有機豆乳 無調整", type:"無調整豆乳"},
];

app.get("/soymilk", (req, res) => {
  res.render('soymilk', { data: soymilk });
});

app.get("/soymilk_add", (req, res) => {
  let id = req.query.id;
  let maker = req.query.maker;
  let name = req.query.name;
  let type = req.query.type;
  let newdata = { id: id, maker: maker, name: name, type: type };
  soymilk.push( newdata );
  res.render('soymilk', { data: soymilk });
});

let station2 = [
  { id:1, code:"JE01", name:"東京駅", change:"総武本線，中央線，etc", passengers:403831, distance:0 },
  { id:2, code:"JE02", name:"八丁堀駅", change:"日比谷線", passengers:31071, distance:1.2 },
  { id:3, code:"JE05", name:"新木場駅", change:"有楽町線，りんかい線", passengers:67206, distance:7.4 },
  { id:4, code:"JE07", name:"舞浜駅", change:"舞浜リゾートライン", passengers:76156,distance:12.7 },
  { id:5, code:"JE12", name:"新習志野駅", change:"", passengers:11655, distance:28.3 },
  { id:6, code:"JE17", name:"千葉みなと駅", change:"千葉都市モノレール", passengers:16602, distance:39.0 },
  { id:7, code:"JE18", name:"蘇我駅", change:"内房線，外房線", passengers:31328, distance:43.0 },
];

// IDから，そのデータが配列の何番目にあるかを探す（見つからなければ -1）
function findStation( id ) {
  return station2.findIndex( (row) => row.id == id );
}

// 新しく登録するデータのID（今あるIDの最大値 + 1）
// length + 1 だと，削除したあとに登録したときにIDが重なるため
function nextStationId() {
  let max = 0;
  for( let row of station2 ) {
    if( row.id > max ) max = row.id;
  }
  return max + 1;
}

// 一覧
app.get("/keiyo2", (req, res) => {
  res.render('keiyo2', {data: station2} );
});

// Create（新規登録のフォームを表示）
app.get("/keiyo2/create", (req, res) => {
  res.redirect('/public/keiyo2_new.html');
});

// Read（詳細表示）
app.get("/keiyo2/:id", (req, res) => {
  const index = findStation( req.params.id );
  if( index == -1 ) return res.status(404).send('その駅は見つかりません');
  res.render('keiyo2_detail', {data: station2[ index ]} );
});

// Delete（削除）
app.get("/keiyo2/delete/:id", (req, res) => {
  const index = findStation( req.params.id );
  if( index != -1 ) station2.splice( index, 1 );
  res.redirect('/keiyo2' );
});

// Create（新規登録の処理）
app.post("/keiyo2", (req, res) => {
  const id = nextStationId();
  const code = req.body.code;
  const name = req.body.name;
  const change = req.body.change;
  const passengers = Number( req.body.passengers );
  const distance = Number( req.body.distance );
  station2.push( { id: id, code: code, name: name, change: change, passengers: passengers, distance: distance } );
  res.redirect('/keiyo2' );
});

// Edit（編集フォームを表示）
app.get("/keiyo2/edit/:id", (req, res) => {
  const index = findStation( req.params.id );
  if( index == -1 ) return res.status(404).send('その駅は見つかりません');
  res.render('keiyo2_edit', {data: station2[ index ]} );
});

// Update（更新の処理）
app.post("/keiyo2/update/:id", (req, res) => {
  const index = findStation( req.params.id );
  if( index == -1 ) return res.status(404).send('その駅は見つかりません');
  station2[index].code = req.body.code;
  station2[index].name = req.body.name;
  station2[index].change = req.body.change;
  station2[index].passengers = Number( req.body.passengers );
  station2[index].distance = Number( req.body.distance );
  res.redirect('/keiyo2' );
});

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // ここに勝敗の判定を入れる
  // 以下の数行は人間の勝ちの場合の処理なので，
  // 判定に沿ってあいこと負けの処理を追加する
  judgement = '勝ち';
  win += 1;
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});
app.get("/janken2", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';

  let judgement = '';
  if( hand == cpu ) {
    judgement = 'あいこ';
  }
  else if( (hand=='グー' && cpu=='チョキ') ||
           (hand=='チョキ' && cpu=='パー') ||
           (hand=='パー' && cpu=='グー') ) {
    judgement = '勝ち';
    win += 1;
  }
  else {
    judgement = '負け';
  }
  total += 1;

  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken2', display );
});
app.listen(8080, () => console.log("Example app listening on port 8080!"));
