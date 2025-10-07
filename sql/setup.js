/**
 * executes all sql files with 'create_*.sql'.
 * プロジェクトのルートから実行必要
 * package.jsonのsetup scriptを実行すればOK
 */

import { execSync } from "node:child_process";
import { DB_NAME } from "../consts.js";
import { readdir } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

// このファイルのパス
const __filename = fileURLToPath(import.meta.url);
// このファイルのフォルダ（/sql）のパス
const __dirname = dirname(__filename);
// プロジェクトのルートフォルダのパス
const __project_root = process.cwd();

// /sql直下のファイル分繰り返す
readdir(__dirname, (err, files) => {
    if (err !== null) throw err;
    for (const fname of files) {
        // create_*.sql以外のファイルなら次のループへ
        if (!fname.startsWith("create_") || !fname.endsWith(".sql")) {
            continue;
        }
        // dbファイルはルートに配置。windows用に"\\"を"/"に置換
        const dbpath = join(__project_root, DB_NAME).replaceAll("\\", "/");
        // sqlファイルのパス。windows用に"\\"を"/"に置換
        const sqlpath = join(__dirname, fname).replaceAll("\\", "/");
        // 実行するコマンド
        const cmd = `sqlite3 "${dbpath}" ".read ${sqlpath}"`;

        // 同期実行。非同期（exec)だとdb lockエラーになる
        execSync(cmd, (err, stdout, stderr) => {
            if (err) {
                console.error(err)
                return;
            }
            console.log(stdout);
            console.error(stderr);
        });
    }
});