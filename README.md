# 株価スクレイプ

## これは何ですか

株価情報をスクレイピングするプログラム

## requirement

- Node.jsv20.6.0以降。.envをnativeで利用するため

## 初期設定

### .env

.envファイルをプロジェクト直下に配置する

- 本番

```ini
NODE_ENV=production
```

- 開発

```ini
NODE_ENV=development
```

### database初期化

```bash
npm run setup
```

/sqlフォルダのsetup.jsが実行される

### dbのレコード数チェック

```bash
# 実行日に挿入されたレコードをチェック
npm run check
# 指定した日付でチェック
npm run check -- --date=YYYY-mm-dd
```

## メモ

### npm scripts

```bash
npm start
```

.envファイルを環境変数に設定して実行。要Node.js v20.6.0以降

```bash
npm run setup
```

/sql/setup.jsを実行。dbの初期設定を行う

### .sqlファイルの実行

```bash
sqlite3 your_dbfile.db ".read your_sql_file.sql"
```