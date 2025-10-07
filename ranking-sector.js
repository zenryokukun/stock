import { pusherInt, pusherFloat } from "./parse.js";

const COLS = 6;

export default class Sector {
    ranking = [];
    name = [];
    price = []; // 現在値
    diff = [];
    diffRatio = [];
    close = []; // 終値

    rankingInt = [];
    priceFloat = [];
    diffFloat = [];
    diffRatioFloat = [];
    closeFloat = [];

    /**
     * 
     * @param {string[][]} data 
     */
    constructor(data) {
        this.check(data);
        for (const row of data) {
            const [ranking, name, price, diff, diffRatio, close] = row;
            this.ranking.push(ranking);
            this.name.push(name);
            this.price.push(price);
            this.diff.push(diff);
            this.diffRatio.push(diffRatio);
            this.close.push(close);
        }
        this.parse();
    }

    check(data) {
        for (const row of data) {
            if (row.length !== COLS) {
                console.error(row);
                throw new Error(`data must have ${COLS} elements, had ${row.length}.`);
            }
        }
    }

    parse() {
        pusherInt(this.ranking, this.rankingInt);
        pusherFloat(this.price, this.priceFloat);
        pusherFloat(this.diff, this.diffFloat);
        pusherFloat(this.diffRatio, this.diffRatioFloat);
        pusherFloat(this.close, this.closeFloat);
    }

    *[Symbol.iterator]() {
        const len = this.ranking.length;
        for (let i = 0; i < len; i++) {
            yield {
                $ranking: this.rankingInt[i],
                $name: this.name[i],
                $price: this.priceFloat[i],
                $diff: this.diffFloat[i],
                $diff_ratio: this.diffRatioFloat[i],
                $close: this.closeFloat[i],
            };
        }
    }
}