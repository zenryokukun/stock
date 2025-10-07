// import { Database } from 'sqlite3';
import sqlite3 from "sqlite3";
import { DB_NAME } from "./consts.js";

function opendb(filePath) {
    return new Promise((res, rej) => {
        const verbose = sqlite3.verbose();
        const client = new verbose.Database(filePath, err => {
            if (err) rej(err);
            res(client);
        });
    });
}

const client = await opendb(DB_NAME).catch(err => { throw err });

export default client;