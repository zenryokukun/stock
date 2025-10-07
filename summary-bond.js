import { parseUpdate } from "./parse.js";

export default class BondSummary {
    /**@type {string[]} */
    headers;
    /**@type {string[]} */
    indices;
    /**@type {string[]} */
    yields;
    /**@type {string[]} */
    updates;

    // parseで値設定される
    /**@type {string[]} */
    yieldsFloat;
    /**@type {string[]} */
    updatesFormat;
    /**@type {string[]} */
    updatesUnix;

    /**
     * 
     * @param {{headers:string[],indices:string[],yields:string[],updates:string[]}}
     */
    constructor({ headers, indices, yields, updates }) {
        this.headers = headers;
        this.indices = indices;
        this.yields = yields;
        this.updates = updates;
        this.parse();
    }

    parseUpdates() {
        this.updatesFormat = [];
        this.updatesUnix = [];
        for (const dateStr of this.updates) {
            const { updateFormat, updateUnix } = parseUpdate(dateStr);
            this.updatesFormat.push(updateFormat);
            this.updatesUnix.push(updateUnix);
        }
    }

    parseYields() {
        this.yieldsFloat = [];
        for (const val of this.yields) {
            const numStr = val.replaceAll(",", "");
            const numFloat = parseFloat(numStr);
            const dbval = isNaN(numFloat) ? null : numFloat;
            this.yieldsFloat.push(dbval);
        }
    }

    parse() {
        this.parseUpdates();
        this.parseYields();
    }

    *[Symbol.iterator]() {
        const len = this.indices.length;
        for (let i = 0; i < len; i++) {
            yield {
                $name: this.indices[i],
                $yield: this.yieldsFloat[i],
                $last_updated: this.updatesFormat[i],
                $last_updated_unix: this.updatesUnix[i],
            };
        }
    }
}
