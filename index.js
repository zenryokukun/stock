import puppeteer from "puppeteer";
import client from "./client.js";
import {
    summaryGlobal, summaryBond, rankingPriceIncrease
    , rankingPriceDecrease, rankingVolume, rankingVolumeRapid
    , sector
} from "./scrape.js";
import { insertSummary, insertBond, insertVolatility, insertSector } from "./query.js";
import { HOME, TBL } from "./consts.js";

const browser = await puppeteer.launch({
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
});
const page = await browser.newPage();

// browser内(page.evaluate内)のconsole.logはNode.jsのコンソールに出力されないので、
// page.on("console", msg => console.log("PAGE LOG:", msg.text()));
// でNode.jsコンソールに出力されるようにすることができる
if (process.env.NODE_ENV !== "production") {
    page.on("console", msg => console.log("PAGE LOG:", msg.text()));
}

let res = null;
try {
    res = await page.goto(HOME);
} catch (err) {
    console.error(err);
}
if (res === null) {
    console.error("response is <null>")
    await browser.close();
    process.exit(1)
};
if (!res.ok) {
    console.error(`${res.status()}:${res.statusText()}`);
    await browser.close();
    process.exit(1);
}

const glb = await summaryGlobal(page);
await insertSummary(client, glb);

const bond = await summaryBond(page);
await insertBond(client, bond);

const vol = await rankingPriceIncrease(page);
await insertVolatility(client, vol, TBL.PRICE_INCREASE);

const vold = await rankingPriceDecrease(page);
await insertVolatility(client, vold, TBL.PRICE_DECREASE);

const volm = await rankingVolume(page);
await insertVolatility(client, volm, TBL.VOLUME_TOP);

const volr = await rankingVolumeRapid(page);
await insertVolatility(client, volr, TBL.VOLUME_RAPID);

const sec = await sector(page);
await insertSector(client, sec);

await browser.close();