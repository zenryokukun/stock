/**
 * 格テーブルに登録されたデータ数を出力。チェック用
 * [usage]
 * # 実行日に登録されたデータ数を出力
 * node ./sql/check.js
 * # 指定した日付に登録されたデータ数を出力
 * node ./sql/check.js --date=2025-10-15 # YYYY-MM-DD
 */
import { TBL } from "../consts.js";
import client from "../client.js";
import EXEC_DATE from "../execdate.js";

const args = process.argv.slice(2);
let exec_date = EXEC_DATE;
if (args.length !== 0) {
    const arg = args[0];
    const opts = arg.split("=");
    if (opts.length !== 2) {
        console.error(`bad option: ${arg}`);
        process.exit(1);
    }
    const [key, value] = opts;
    if (key !== "--date") {
        console.error(`bad option: ${arg}`);
        process.exit(1);
    }
    const rx = /^\d{4}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
    const isValid = rx.test(value);
    if (isValid) {
        exec_date = value;
    }
}

function getRowCount(db, query, tbl, params) {
    // sqlite3のget等でparamsがない場合は省略か[]しかダメだったはず
    if (params === undefined || params === null) {
        params = [];
    }
    return new Promise((res, rej) => {
        db.get(query, params, (err, row) => {
            if (err) rej(err, row);
            row["table_name"] = tbl;
            res(row);
        });
    });
}

const results = [];

for (const tbl of Object.keys(TBL)) {
    const query = `
        SELECT count(*) as row_counts FROM ${tbl} WHERE executed_date=$exec_date 
    `;
    const result = getRowCount(client, query, tbl, { $exec_date: exec_date });
    results.push(result);
}

Promise.all(results)
    .then(rows => {
        console.log(`executed_date:${exec_date}`);
        for (const row of rows) {
            console.log(`${row["table_name"]}:${row["row_counts"]}`);
        }
    })
    .catch(err => console.error(err));