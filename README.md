# webpro_06

千葉工業大学「Webプログラミング」の授業で作成したプログラムと，レポート課題のWebアプリです．

## レポート課題：趣味の記録帳

`report.js` に，次の3つのWebアプリが入っています．どのアプリも，データの一覧・詳細表示・追加・編集・削除（CRUD）ができます．

| アプリ | URL | 内容 |
|-|-|-|
| 好きな豆乳 | `/soymilk` | 飲んだ豆乳にランクをつけて記録する．商品ページ・購入ページへのリンクつき |
| LoL他責記録 | `/lol` | League of Legends で他責されたことを記録して，あとで振り返る |
| ナイトレイン夜の王 | `/nightlord` | ELDEN RING NIGHTREIGN の夜の王の攻略サイト（通常の出撃と深き夜） |

### 起動のしかた

```
npm install
node report.js
```

Webブラウザで http://localhost:8080/ を開きます．くわしくは管理者向け仕様書を見てください．

### 仕様書

| 対象 | 文書 |
|-|-|
| 利用者向け（代表として LoL他責記録） | [docs/user_lol.md](docs/user_lol.md) |
| 管理者向け | [docs/admin.md](docs/admin.md) |
| 開発者向け：好きな豆乳 | [docs/dev_soymilk.md](docs/dev_soymilk.md) |
| 開発者向け：LoL他責記録 | [docs/dev_lol.md](docs/dev_lol.md) |
| 開発者向け：ナイトレイン夜の王 | [docs/dev_nightlord.md](docs/dev_nightlord.md) |

授業で説明していない技術とその採用理由は，各アプリの開発者向け仕様書の「授業で説明していない技術」にまとめています．

## 授業のプログラム

| ファイル | 内容 |
|-|-|
| `app.js` 〜 `app8.js` | 各回の授業で作成したプログラム |
| `public/` | 授業で使った HTML・JavaScript・CSS |
| `views/` | 授業とレポートで使った EJS テンプレート |
