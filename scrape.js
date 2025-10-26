import { Page } from "puppeteer";
import IndexSummary from "./summary-index.js";
import BondSummary from "./summary-bond.js";
import Volatility from "./ranking-volatility.js";
import Sector from "./ranking-sector.js";
import { HOME, PRIME, STANDARD, GROWTH } from "./consts.js";
import { ranking } from "./browser.js";
import EXEC_DATE from "./execdate.js";

/**
 * 
 * @param {Error} err 
 * @param {string} funcName 
 * @param {Page} page
 */
async function errorWithScreenShots(err, funcName, page) {
    console.error(`failed at ${funcName}. Check screenshots for more info.`);
    const fname = `${EXEC_DATE}_error_${funcName}.jpg`;
    await page.screenshot({ path: fname });
    throw err;
}

/**
 * HOMEページ
 * マーケットタブをクリック
 * @param {Page} page puppeteer Page instance
 */
async function gotoMarket(page) {
    try {
        // マーケットタブをクリック
        await Promise.all([
            page.waitForNavigation({ waitUntil: ["load", "networkidle2"] }),
            page.locator("#market-global-nav").click(),
        ]);

        // 一瞬変なページ（宣伝？）が表示されるのでセレクタが表示されるまで待つ
        await page.waitForSelector(".category_tab_pain", { visible: true });
    } catch (err) {
        await errorWithScreenShots(err, "gotoMarket", page);
    }
}

/**
 * マーケットページ
 * 株価指数タブをクリック
 * @param {Page} page puppeteer Page instance
 */
async function gotoStockIndex(page) {
    if (page.url() === HOME) throw new Error("マーケットページに遷移してください。HOMEにいます。");
    try {
        await Promise.all([
            page.locator(".stockIdx").click(),
            page.waitForFunction(
                // SPA的に情報を取得するため、初期値（"--"）が切り替わるのを待つ
                (text) => {
                    const img = document.querySelector("img[alt='フィリピン']");
                    if (!img) return false;
                    const parent = img.parentNode;
                    if (!parent) return false;
                    const sib = parent.nextElementSibling;
                    if (sib.textContent.slice(0, 2) !== text) {
                        return true;
                    }
                    return false;
                },
                {},
                "--"
            )
        ]);
    } catch (err) {
        await errorWithScreenShots(err, "gotoStockIndex", page);
    }

    // 上記のpage.waitForFunctionの代わりに↓でも動くことを確認。
    // クリック後の切り替え（ページ遷移なし）に時間かかるので手動で待つ
    // await new Promise(res => setTimeout(res, 1500));
}

/**
 * マーケットページ
 * 債権タブをクリック
 * @param {Page} page 
 */
async function gotoBond(page) {
    if (page.url() === HOME) throw new Error("マーケットページに遷移してください。HOMEにいます。");
    try {
        await Promise.all([
            page.locator(".bond").click(),
            page.waitForFunction(
                (text) => {
                    const img = document.querySelector("img[alt='オーストラリア']");
                    if (!img) return false;
                    const parent = img.parentNode;
                    if (!parent) return false;
                    const sib = parent.nextElementSibling;
                    if (!sib) return false;
                    if (sib.textContent.slice(0, 2) !== text) return true;
                    return false;
                },
                {},
                "--"
            )
        ]);
    } catch (err) {
        await errorWithScreenShots(err, "gotoBond", page);
    }
}

/**
 * 
 * マーケットタブ（ホバー）➡ランキング（値動き 東証プライム）
 * @param {Page} page 
 */
async function gotoRanking(page) {
    const hoverSelector = "#market-global-nav";
    const menuSelector = hoverSelector + "+.slc-dropdown-content.slc-dropdown-right.slc-min-display-md";
    const linkSelector = menuSelector + " a ::-p-text(ランキング)"
    await page.locator(hoverSelector).hover();
    // await page.waitForSelector(menuSelector);
    try {
        await Promise.all([
            page.waitForNavigation({ waitUntil: ["load", "networkidle2"] }),
            page.locator(linkSelector).click(),
        ]);
    } catch (err) {
        await errorWithScreenShots(err, "gotoRanking", page);
    }
}

async function gotoRankingDecrease(page) {
    try {
        // call `await gotoRanking(page)` beforehand
        await Promise.all([
            page.waitForNavigation({ waitUntil: ["load", "networkidle2"] }),
            page.locator("#downrate").click(),
        ]);
    } catch (err) {
        await errorWithScreenShots(err, "gotoRankingDecrease", page);
    }
}

async function gotoVolumeRanking(page) {
    try {
        // call `await gotoRanking(page)` beforehand
        await Promise.all([
            page.waitForNavigation({ waitUntil: ["load", "networkidle2"] }),
            page.locator("#turnover").click(),
        ]);
    } catch (err) {
        await errorWithScreenShots(err, "gotoVolumeRaning", page);
    }
}

async function gotoVolumeRapidRanking(page) {
    try {
        // call `await gotoRanking(page)` and `await gotoVolumeRanking(page)` beforehand
        await Promise.all([
            page.waitForNavigation({ waitUntil: ["load", "networkidle2"] }),
            page.locator("#inc").click(),
        ]);
    } catch (err) {
        await errorWithScreenShots(err, "gotoVolumeRapidRanking", page);
    }
}

async function gotoSector(page) {
    try {
        // call `await gotoRanking(page)` beforehand
        await Promise.all([
            page.waitForNavigation({ waitUntil: ["load", "networkidle2"] }),
            page.locator("#industry").click(),
        ]);
    } catch (err) {
        await errorWithScreenShots(err, "gotoSector", page);
    }
}

/**
 * 値動き　東証スタンダードに遷移
 * gotoRanking実行後である必要がある
 * @param {Page} page 
 */
async function gotoStandard(page) {
    if (page.url() === HOME) throw new Error("ランキングページに遷移してください。HOMEにいます。");
    try {
        await Promise.all([
            page.waitForNavigation({ waitUntil: ["load", "networkidle2"] }),
            page.locator("#mktT2").click(),
        ]);
    } catch (err) {
        await errorWithScreenShots(err, "gotoStandard", page);
    }
}

/**
 * 値動き　東証グロースに遷移
 * gotoRanking実行後である必要がある
 * @param {Page} page 
 */
async function gotoGrowth(page) {
    if (page.url() === HOME) throw new Error("ランキングページに遷移してください。HOMEにいます。");
    try {
        await Promise.all([
            page.waitForNavigation({ waitUntil: ["load", "networkidle2"] }),
            page.locator("#mktTM").click(),
        ]);
    } catch (err) {
        await errorWithScreenShots(err, "gotoGrowth", page);
    }
}

/**
 * マーケットボタン押下➡株価指数クリック
 * １：マップタブ：日経平均先物、CME日経平均先物、SGX日経平均先物の情報取得
 * ２：株価指数タブ：全情報取得
 * @param {Page} page puppeteer Page instance
 */
export async function summaryGlobal(page) {
    // マーケットタブをクリック
    await gotoMarket(page);

    // 日経先物情報を取得
    const jpFuture = await page.evaluate(() => {
        let headers = [];
        let indices = [];
        let prices = [];
        let diffs = [];
        let updates = [];
        const pain = document.querySelector(".md-col2.category_tab_pain");
        if (!pain) throw new Error("no elements with '.md-col2.category_tab_pain' selector in context");
        const tbl = pain.querySelector(".md-table03.md-table07");
        if (!tbl) throw new Error("no elements with '.md-table03.md-table07' selector in context");
        const headersList = tbl.querySelectorAll("th");
        if (!headersList) throw new Error("no elements with 'th' selector in context");
        headers = Array.from(headersList).map(n => n.textContent);

        const tbody = tbl.querySelector("tbody");
        if (!tbody) throw new Error("no elements with 'tbody' selector in context");
        const rows = tbody.querySelectorAll("tr");
        if (!rows) throw new Error("no elements with 'tr' selector in context");

        for (const row of Array.from(rows)) {
            if (!row.childNodes) continue;
            const td = row.textContent.replace(/\s+/g, " ").trim();
            const contents = td.split(" ");

            if (contents.length !== 4) continue;
            if (contents[0].includes("日経平均先物")) {
                const [index, price, diff, update] = contents;
                indices.push(index);
                prices.push(price);
                diffs.push(diff);
                updates.push(update);
            }
        }
        return { headers, indices, prices, diffs, updates };

    });

    // 株価指数タブをクリックし、傘下の価格情報等を取得
    await gotoStockIndex(page);

    const global = await page.evaluate(() => {
        /**
         * ブラウザで実施される（Node環境ではない）ためここで定義する必要あり
         * @param {NodeListOf<HTMLTableRowElement>} rows 
         * @param {string[]} indices 
         * @param {string[]} prices 
         * @param {string[]} diffs 
         * @param {string[]} updates 
         */
        function setContents(rows, indices, prices, diffs, updates) {
            for (const row of Array.from(rows)) {
                if (!row.childNodes) continue;
                const td = row.textContent.replace(/\s+/g, " ").trim();
                const contents = td.split(" ");
                if (contents.length !== 4) continue;
                // 指数名
                const index = contents[0];
                // 現在値
                const value = contents[1];
                // 前日比
                const diff = contents[2];
                // 更新日時
                const update = contents[3];

                indices.push(index);
                prices.push(value);
                diffs.push(diff);
                updates.push(update);
            }
        }
        let headers = [];
        const indices = [];
        const prices = [];
        const diffs = [];
        const updates = [];

        const pain = document.querySelector(".md-col2.category_tab_pain");
        if (!pain) throw new Error("no elements with '.md-col2.category_tab_pain' selector in context");

        const tblLeft = pain.querySelector(".md-table03.md-table08");
        if (!tblLeft) throw new Error("no elements with '.md-table03.md-table08' selector in context");

        // header取得
        const headersList = tblLeft.querySelectorAll("th");
        if (!headersList) throw new Error("no elements with 'th' selector in context");
        headers = Array.from(headersList).map(n => n.textContent);

        // 左側のdata取得
        const tbodyLeft = tblLeft.querySelector("tbody");
        if (!tbodyLeft) throw new Error("no elements with 'tbody' selector in context")
        const rowsLeft = tbodyLeft.querySelectorAll("tr");
        if (!rowsLeft) throw new Error("no elements with 'tr' selector in context")

        setContents(rowsLeft, indices, prices, diffs, updates);

        const tblRight = pain.querySelector(".md-col2-r .md-table03.md-table08");
        if (!tblRight) throw new Error("no elements with '.md-col2-r .md-table03 md-table08' selector in context");

        const tbodyRight = tblRight.querySelector("tbody");
        if (!tbodyRight) throw new Error("no elements with 'tbody' selector in context")
        const rowsRight = tbodyRight.querySelectorAll("tr");
        if (!rowsRight) throw new Error("no elements with 'tr' selector in context")

        setContents(rowsRight, indices, prices, diffs, updates);

        return { headers, indices, prices, diffs, updates };
    });


    const globalSummary = new IndexSummary(global);
    const jpFutureSummary = new IndexSummary(jpFuture);

    return IndexSummary.merge(globalSummary, jpFutureSummary);
}

/**
 * 
 * @param {Page} page 
 */
export async function summaryBond(page) {
    await gotoMarket(page);
    await gotoBond(page);
    const bond = await page.evaluate(() => {

        function setContents(rows, indices, yields, updates) {
            for (const row of Array.from(rows)) {
                if (!row.childNodes) continue;
                const td = row.textContent.replace(/\s+/g, " ").trim();
                const contents = td.split(" ");
                if (contents.length !== 3) continue;
                const [index, _yield, update] = contents;
                // 長期国債先物は利回りでなく価格なのでここでは使わない
                if (index === "長期国債先物") continue;
                indices.push(index);
                yields.push(_yield);
                updates.push(update);
            }
        }

        let headers = [];
        const indices = [];
        const yields = [];
        const updates = [];

        const pain = document.querySelector(".md-col2.category_tab_pain");
        if (!pain) throw new Error("no selector '.md-col2.category_tab_pain' in context");
        const tblLeft = pain.querySelector("table");
        if (!tblLeft) throw new Error("no selector 'table' in context");
        const headersList = tblLeft.querySelectorAll("th");
        if (!headersList) throw new Error("no selector 'th' in context");
        headers = Array.from(headersList).map(n => n.textContent);

        const tbodyLeft = tblLeft.querySelector("tbody");
        if (!tbodyLeft) throw new Error("no selector 'tbody' in context");
        const rowsLeft = tbodyLeft.querySelectorAll("tr");
        if (!rowsLeft) throw new Error("no selector 'tr' in context");

        setContents(rowsLeft, indices, yields, updates);

        const tblRight = pain.querySelector(".md-col2-r .md-table03.md-table08");
        if (!tblRight) throw new Error("no selector '.md-col2-r .md-table03.md-table08' in context");
        const tbodyRight = tblRight.querySelector("tbody");
        if (!tbodyRight) throw new Error("no selector 'tbody' in context");
        const rowsRight = tbodyRight.querySelectorAll("tr");
        if (!rowsRight) throw new Error("no selector 'tr' in context");

        setContents(rowsRight, indices, yields, updates);

        return { headers, indices, yields, updates };

    });

    const bondSummary = new BondSummary(bond);
    return bondSummary;
}

/**
 * 
 * @param {Page} page 
 */
export async function rankingPriceIncrease(page) {
    // プライム、スタンダード、グロースの値上がり率ランキング
    await gotoRanking(page);
    const prime = await page.evaluate(ranking, PRIME);
    await gotoStandard(page);
    const standard = await page.evaluate(ranking, STANDARD);
    await gotoGrowth(page);
    const growth = await page.evaluate(ranking, GROWTH);
    return Volatility.merge(prime, standard, growth);
}

export async function rankingPriceDecrease(page) {
    // プライム、スタンダード、グロースの値下がり率ランキング
    await gotoRanking(page);
    await gotoRankingDecrease(page);
    const prime = await page.evaluate(ranking, PRIME);
    await gotoStandard(page);
    const standard = await page.evaluate(ranking, STANDARD);
    await gotoGrowth(page);
    const growth = await page.evaluate(ranking, GROWTH);
    return Volatility.merge(prime, standard, growth);
}

export async function rankingVolume(page) {
    await gotoRanking(page);
    await gotoVolumeRanking(page);
    const prime = await page.evaluate(ranking, PRIME);
    await gotoStandard(page);
    const standard = await page.evaluate(ranking, STANDARD);
    await gotoGrowth(page);
    const growth = await page.evaluate(ranking, GROWTH);
    return Volatility.merge(prime, standard, growth);
}

export async function rankingVolumeRapid(page) {
    await gotoRanking(page);
    await gotoVolumeRanking(page);
    await gotoVolumeRapidRanking(page);
    const prime = await page.evaluate(ranking, PRIME);
    await gotoStandard(page);
    const standard = await page.evaluate(ranking, STANDARD);
    await gotoGrowth(page);
    const growth = await page.evaluate(ranking, GROWTH);
    return Volatility.merge(prime, standard, growth);
}

export async function sector(page) {
    await gotoRanking(page);
    await gotoSector(page);
    const data = await page.evaluate(() => {

        function iter(node) {
            const texts = [];
            function _iter(node) {
                if (node.nodeType === Node.TEXT_NODE) {
                    let txt = node.nodeValue;
                    txt = txt.replace(/\s+/g, "");
                    if (txt === "") return;
                    if (txt === "(" || txt === " (" || txt === ")" || txt === ") ") return;
                    texts.push(txt);
                } else if (node.nodeType === Node.ELEMENT_NODE) {
                    node.childNodes.forEach(c => _iter(c));
                }
            }
            _iter(node);
            return texts;
        }

        const tbl = document.querySelector(".md-table06");
        if (!tbl) throw new Error("no selector '.md-table06' in context");
        const tbody = tbl.querySelector("tbody");
        if (!tbody) throw new Error("no selector 'tbody' in context");
        const rows = tbody.querySelectorAll("tr");
        if (!rows) throw new Error("no selector 'tr' in context");

        const data = [];
        for (const row of Array.from(rows)) {
            const texts = iter(row);
            data.push(texts);
        }
        return data;
    });
    return new Sector(data);
}