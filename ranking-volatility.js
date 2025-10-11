import { pusherInt, pusherFloat } from "./parse.js";

const COLS = 13;

export default class Volatility {
    ranking = [];
    name = [];
    code = [];
    price = [];
    diff = [];
    diffRatio = [];
    high = [];
    low = [];
    open = [];
    close = [];
    amount = [];
    total = [];
    market = [];

    rankingInt = [];
    priceFloat = [];
    diffFloat = [];
    diffRatioFloat = [];
    highFloat = [];
    lowFloat = [];
    openFloat = [];
    closeFloat = [];
    amountInt = [];
    totalInt = [];
    /**
     * 
     * @param  {...string[][]} data 
     */
    static merge(...data) {
        // check
        if (data.length <= 1) {
            throw new Error(`data length must be greater than 1, was ${data.length}`);
        }
        for (let i = 0; i < data.length; i++) {
            for (let j = 0; j < data[i]; j++) {
                // 「取引列」は画像なのでdataに入らない想定だが、稀に"--"で入ってしまう
                // そのためCOLS以下の長さを許可、意外はエラーとする
                //  余分がある場合は無視
                if (data[i][j] !== COLS) {
                    console.error(data[i][j]);
                    throw new Error(`the element of data must have length of ${COLS}, had ${data[i][j].length}`);
                }
            }
        }

        const newData = data[0];
        for (let i = 1; i < data.length; i++) {
            const targ = data[i];
            newData.push(...targ);
            // for (let j = 0; j < targ.length; j++) {
            //     newData[j] = [...newData[j], ...targ[j]];
            // }
        }
        return new this(newData);
    }

    /**
     * 
     * @param {string[][]} data 
     */
    constructor(data) {
        this.check(data);
        for (const row of data) {
            const [
                ranking, name, code, price, diff, diffRatio,
                high, low, open, close, amount, total, market
            ] = row;
            this.ranking.push(ranking);
            this.name.push(name);
            this.code.push(code);
            this.price.push(price);
            this.diff.push(diff);
            this.diffRatio.push(diffRatio);
            this.high.push(high);
            this.low.push(low);
            this.open.push(open);
            this.close.push(close);
            this.amount.push(amount);
            this.total.push(total);
            this.market.push(market);
        }
        this.parse();
    }

    /**
     * 
     * @param {string[][]} data 
     */
    check(data) {
        for (const row of data) {
            // 「取引列」は画像なのでdataに入らない想定だが、稀に"--"で入ってしまう
            // そのためCOLS以下の長さを許可、意外はエラーとする
            //  余分がある場合は無視
            if (row.length !== COLS) {
                console.error(row);
                throw new Error(`data must have ${COLS} elements`);
            }
        }
    }

    parse() {
        pusherInt(this.ranking, this.rankingInt);
        pusherInt(this.amount, this.amountInt);
        pusherInt(this.total, this.totalInt);

        pusherFloat(this.price, this.priceFloat);
        pusherFloat(this.diff, this.diffFloat);
        pusherFloat(this.diffRatio, this.diffRatioFloat);
        pusherFloat(this.high, this.highFloat);
        pusherFloat(this.low, this.lowFloat);
        pusherFloat(this.open, this.openFloat);
        pusherFloat(this.close, this.closeFloat);
    }

    *[Symbol.iterator]() {
        const len = this.ranking.length;
        for (let i = 0; i < len; i++) {
            yield {
                $market_type: this.market[i],
                $ranking: this.rankingInt[i],
                $code: this.code[i],
                $name: this.name[i],
                $price: this.priceFloat[i],
                $diff: this.diffFloat[i],
                $diff_ratio: this.diffRatioFloat[i],
                $high: this.highFloat[i],
                $low: this.lowFloat[i],
                $open: this.openFloat[i],
                $close: this.closeFloat[i],
                // 以下2項目は単位が千円なのでここで円に変換
                $amount: this.amountInt[i] * 1000,
                $total: this.totalInt[i] * 1000,
            };
        }
    }
}