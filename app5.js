"use strict";
// ===== 基本設定 =====
const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

// ===== 京葉線の駅（一覧：/keiyo, /keiyo_table　追加：/keiyo_add） =====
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

app.get("/keiyo_table", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('db2', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  let id = req.query.id;
  let code = req.query.code;
  let name = req.query.name;
  let newdata = { id: id, code: code, name: name };
  station.push( newdata );
  res.redirect('/public/keiyo_add.html');
  // 追加後に一覧を表示する場合は，上の行の代わりに以下を使う
  // res.render('db1', { data: station });
});

// ===== 京葉線データベースアプリ（keiyo2） =====
// 一覧        GET  /keiyo2
// 新規登録    GET  /keiyo2/create          → POST /keiyo2
// 詳細表示    GET  /keiyo2/:number
// 編集・更新  GET  /keiyo2/edit/:number    → POST /keiyo2/update/:number
// 削除        GET  /keiyo2/delete/:number（詳細表示のページから確認後に実行）
// :number は station2 の配列の添字（0から始まる）
let station2 = [
  { id:1, code:"JE01", name:"東京駅", change:"総武本線，中央線，etc", passengers:403831, distance:0 },
  { id:2, code:"JE02", name:"八丁堀駅", change:"日比谷線", passengers:31071, distance:1.2 },
  { id:3, code:"JE05", name:"新木場駅", change:"有楽町線，りんかい線", passengers:67206, distance:7.4 },
  { id:4, code:"JE07", name:"舞浜駅", change:"舞浜リゾートライン", passengers:76156,distance:12.7 },
  { id:5, code:"JE12", name:"新習志野駅", change:"", passengers:11655, distance:28.3 },
  { id:6, code:"JE17", name:"千葉みなと駅", change:"千葉都市モノレール", passengers:16602, distance:39.0 },
  { id:7, code:"JE18", name:"蘇我駅", change:"内房線，外房線", passengers:31328, distance:43.0 },
];

// URLの番号が station2 に存在する添字なら数値で返し，存在しなければ null を返す
function stationIndex( number ) {
  const index = Number( number );
  if( Number.isInteger( index ) && index >= 0 && index < station2.length ) return index;
  return null;
}

// 一覧
app.get("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('keiyo2', {data: station2} );
});

// Create（新規登録のフォーム）
// /keiyo2/:number より前に書くこと（後に書くと create が番号として扱われる）
app.get("/keiyo2/create", (req, res) => {
  res.redirect('/public/keiyo2_new.html');
});

// Read（詳細表示）
app.get("/keiyo2/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = stationIndex( req.params.number );
  if( number === null ) return res.status(404).send('指定された駅は存在しません');
  const detail = station2[ number ];
  res.render('keiyo2_detail', {id: number, data: detail} );
});

// Create（新規登録の処理）
app.post("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  // 削除後に重複しないよう，既存のIDの最大値+1を新しいIDにする
  const id = station2.reduce( (max, row) => Math.max( max, row.id ), 0 ) + 1;
  const code = req.body.code;
  const name = req.body.name;
  const change = req.body.change;
  const passengers = Number( req.body.passengers );
  const distance = Number( req.body.distance );
  station2.push( { id: id, code: code, name: name, change: change, passengers: passengers, distance: distance } );
  console.log( station2 );
  // 再読み込みで二重登録されないよう，一覧へリダイレクトする
  res.redirect('/keiyo2');
});

// Edit（編集のフォーム）
app.get("/keiyo2/edit/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = stationIndex( req.params.number );
  if( number === null ) return res.status(404).send('指定された駅は存在しません');
  const detail = station2[ number ];
  res.render('keiyo2_edit', {id: number, data: detail} );
});

// Update（更新の処理）
app.post("/keiyo2/update/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = stationIndex( req.params.number );
  if( number === null ) return res.status(404).send('指定された駅は存在しません');
  station2[number].code = req.body.code;
  station2[number].name = req.body.name;
  station2[number].change = req.body.change;
  station2[number].passengers = Number( req.body.passengers );
  station2[number].distance = Number( req.body.distance );
  console.log( station2 );
  res.redirect('/keiyo2/' + number );
});

// Delete（削除の処理）
app.get("/keiyo2/delete/:number", (req, res) => {
  // 削除の確認は，詳細表示のページの確認ダイアログで行う
  // 本来ならここにDBとのやり取りが入る
  const number = stationIndex( req.params.number );
  if( number === null ) return res.status(404).send('指定された駅は存在しません');
  station2.splice( number, 1 );
  console.log( station2 );
  res.redirect('/keiyo2');
});

// ===== プログラミング言語（一覧：/lang　追加：/lang_add） =====
let language = [
  { id:1, name:"C", year:1972, creator:"Dennis Ritchie"},
  { id:2, name:"Python", year:1991, creator:"Guido van Rossum"},
  { id:3, name:"Java", year:1995, creator:"James Gosling"},
  { id:4, name:"JavaScript", year:1995, creator:"Brendan Eich"},
  { id:5, name:"Ruby", year:1995, creator:"まつもとゆきひろ"},
];

app.get("/lang", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('lang', { data: language });
});

app.get("/lang_add", (req, res) => {
  let id = req.query.id;
  let name = req.query.name;
  let year = req.query.year;
  let creator = req.query.creator;
  let newdata = { id: id, name: name, year: year, creator: creator };
  language.push( newdata );
  res.redirect('/lang');
});

// ===== 挨拶とアイコン =====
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

// ===== おみくじ =====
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

// ===== じゃんけん（/janken：授業の雛形　/janken2：勝敗判定を実装した版） =====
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
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // 勝敗の判定
  if( hand == cpu ) {
    judgement = 'あいこ';
  } else if( (hand=='グー' && cpu=='チョキ') ||
             (hand=='チョキ' && cpu=='パー') ||
             (hand=='パー' && cpu=='グー') ) {
    judgement = '勝ち';
    win += 1;
  } else {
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

// ===== サーバの起動 =====
app.listen(8080, () => console.log("Example app listening on port 8080!"));
