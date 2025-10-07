import { parseUpdate } from "./parse.js";

export default class IndexSummary {

    // constructor内で初期化
    /**@type {string[]} 指標*/
    headers;
    /**@type {string[]} 価格*/
    prices;
    /**@type {string[]} 増減*/
    diffs;
    /**@type {string[]} 更新日時*/
    updates;

    // parseで値設定される
    /**@type {Number[]} 価格を数値に変換したもの*/
    pricesFloat; // 
    /**@type {Number[]} 前日を数値に変換したもの*/
    diffsFloat;
    /**@type {string[]} 更新日時をYYYY-MM-DDTmm:hh:ss+09:00のフォーマットに変換したもの*/
    updatesFormat;
    /**@type {Number[]} 更新日時をUNIXタイムスタンプに変換したもの*/
    updatesUnix;

    /**
     * merges two IndexSummary instances
     * @param {IndexSummary} s1 
     * @param {IndexSummary} s2 
     * @returns IndexSummary instance
     */
    static merge(s1, s2) {

        if (!(s1 instanceof IndexSummary) || !(s2 instanceof IndexSummary)) {
            throw new Error("s1 and s2 both must be IndexSummary instances");
        }

        // ヘッダーが等しい場合のみマージ
        const hlen = s1.headers.length;
        for (let i = 0; i < hlen; i++) {
            if (s1.headers[i] !== s2.headers[i]) {
                throw new Error("s1 and s2 must have exact same headers");
            }
        }

        const headers = s1.headers;
        const indices = [...s1.indices, ...s2.indices];
        const prices = [...s1.prices, ...s2.prices];
        const diffs = [...s1.diffs, ...s2.diffs];
        const updates = [...s1.updates, ...s2.updates];

        const merged = new IndexSummary({ headers, indices, prices, diffs, updates });

        return merged;
    }

    /**
     * 
     * @param {{headers:string[],indices:string[],prices:string[],diffs:string[],updates:string[]}} 
     */
    constructor({ headers, indices, prices, diffs, updates }) {
        // check instantiation
        this.checkNew(indices, prices, diffs, updates);

        this.headers = headers;
        this.indices = indices;
        this.prices = prices;
        this.diffs = diffs;
        this.updates = updates;

        this.parse();
    }

    checkNew(indices, prices, diffs, updates) {
        const len = indices.length;
        if (len !== prices.length ||
            len !== diffs.length ||
            len !== updates.length) {
            console.log(headers, indices, prices, diffs, updates);
            throw new Error("length of headers, prices, diffs, updates must be same");
        }
    }

    /**
     * マーケットページから取得した日付をパースして、UNIXタイムスタンプに変換する
     * 日付の形式は、25/08/0815:45や25/08/11。ページから取得しているのでスペースが取れていたり、、、
    */
    parseUpdates() {
        // 複数回呼べるように毎回初期化
        this.updatesFormat = [];
        this.updatesUnix = [];

        for (let i = 0; i < this.updates.length; i++) {
            let dateStr = this.updates[i];
            const { updateFormat, updateUnix } = parseUpdate(dateStr);
            this.updatesFormat.push(updateFormat);
            this.updatesUnix.push(updateUnix);
        }
        return this;
    }

    parseValues() {
        // 複数回呼べるように毎回初期化
        this.pricesFloat = [];
        this.diffsFloat = [];
        for (const price of this.prices) {
            let numStr = price.replaceAll(",", "");
            const numFloat = parseFloat(numStr);
            const dbval = isNaN(numFloat) ? null : numFloat;
            this.pricesFloat.push(dbval);
        }

        for (const ratio of this.diffs) {
            const val = parseFloat(ratio.replace(/%/g, ''));
            const dbval = isNaN(val) ? null : val;
            this.diffsFloat.push(dbval);
        }
    }

    parse() {
        this.parseUpdates();
        this.parseValues();
        return this;
    }

    *[Symbol.iterator]() {
        const len = this.indices.length;
        for (let i = 0; i < len; i++) {
            yield {
                $name: this.indices[i],
                $price: this.pricesFloat[i],
                $diff: this.diffsFloat[i],
                $last_updated: this.updatesFormat[i],
                $last_updated_unix: this.updatesUnix[i],
            }
        }
    }
}
