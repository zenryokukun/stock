import EXEC_DATE from "./execdate.js";
import Sector from "./ranking-sector.js";
import Volatility from "./ranking-volatility.js";
import BondSummary from "./summary-bond.js";

function run(db, query, params) {
    // params is optional, if not provided, use an empty array
    if (!params) params = [];
    return new Promise((res, rej) => {
        db.run(query, params, err => {
            if (err) rej(err);
            res(null);
        })
    })
}

function prepare(db, query) {
    return new Promise((res, rej) => {
        const stmt = db.prepare(query, err => {
            if (err) rej(err);
            res(stmt);
        });
    });
}

function runStmt(stmt, params) {
    return new Promise((res, rej) => {
        stmt.run(params, err => {
            if (err) rej(err);
            res(stmt);
        });
    })
}

function finalize(stmt) {
    return new Promise((res, rej) => {
        stmt.finalize(err => {
            if (err) rej(err);
            res(stmt);
        });
    });
}

async function insert(db, query, iterable) {
    let stmt = null;
    try {
        await run(db, "BEGIN TRANSACTION");
        stmt = await prepare(db, query);
        for (const data of iterable) {
            const params = { ...data, $executed_date: EXEC_DATE };
            await runStmt(stmt, params);
        }
        await finalize(stmt);
        await db.run("COMMIT");
    } catch (err) {
        console.error(err);
        if (stmt) await finalize(stmt);
        await db.run("ROLLBACK");
    }
}

export async function insertSummary(db, summary) {
    const query = `
        INSERT INTO index_summary (
            executed_date
            ,name
            ,price
            ,diff
            ,last_updated
            ,last_updated_unix
        ) VALUES (
            $executed_date
            ,$name
            ,$price
            ,$diff
            ,$last_updated
            ,$last_updated_unix
        )
    `;
    return insert(db, query, summary);
}

/**
 * 
 * @param {sqlite3.Database} db 
 * @param {BondSummary} bond 
 */
export async function insertBond(db, bond) {
    const query = `
        INSERT INTO bond (
            executed_date
            ,name
            ,yield
            ,last_updated
            ,last_updated_unix
        ) VALUES (
            $executed_date
            ,$name
            ,$yield
            ,$last_updated
            ,$last_updated_unix 
        )
    `;
    return insert(db, query, bond);
}

/**
 * 
 * @param {sqlite3.Database} db 
 * @param {Volatility} volatility
 */
export async function insertVolatility(db, volatility, tablename) {
    const query = `
        INSERT INTO ${tablename} (
            executed_date
            ,market_type
            ,ranking
            ,code
            ,name
            ,price
            ,diff
            ,diff_ratio
            ,high
            ,low
            ,open
            ,close
            ,amount
            ,total
        ) VALUES (
            $executed_date
            ,$market_type
            ,$ranking
            ,$code
            ,$name
            ,$price
            ,$diff
            ,$diff_ratio
            ,$high
            ,$low
            ,$open
            ,$close
            ,$amount
            ,$total
        )
    `;
    return insert(db, query, volatility);
}

/**
 * 
 * @param {sqlite3.Database} db 
 * @param {Sector} sector 
 */
export async function insertSector(db, sector) {
    const query = `
        INSERT INTO sector (
            executed_date
            ,ranking
            ,name
            ,price
            ,diff
            ,diff_ratio
            ,close
        ) VALUES (
            $executed_date
            ,$ranking
            ,$name
            ,$price
            ,$diff
            ,$diff_ratio
            ,$close
        )
    `;
    return insert(db, query, sector);
}