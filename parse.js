/**
* マーケットページから取得した日付をパースして、UNIXタイムスタンプに変換する
* 日付の形式は、25/08/0815:45や25/08/11。ページから取得しているのでスペースが取れていたり、、、
* @param {string} dateStr 
* @returns 
*/
export function parseUpdate(dateStr) {
    const ret = { updateFormat: null, updateUnix: null };
    // --/--/----:--の形式の場合等
    if (dateStr.slice(0, 2) === "--") {
        return ret;
    }

    dateStr = "20" + dateStr.replaceAll("/", "-");

    if (dateStr.length === 10) {
        // 25/08/11の場合
        // "20"を足しているので10文字になっている
        dateStr += "T00:00:00+09:00"
    } else if (dateStr.length === 15) {
        // 25/08/0815:45の場合
        // "20"を足しているので15文字になっている
        dateStr = dateStr.slice(0, 10) + 'T' + dateStr.slice(10) + ":00+09:00";
    } else {
        // 想定外
        return ret;
    }
    // 正常
    const parsedDate = Date.parse(dateStr);
    ret.updateFormat = dateStr;
    ret.updateUnix = parsedDate;
    return ret;
}

export function pusherInt(from, to) {
    for (const v of from) {
        const numStr = v.replaceAll(",", "");
        const num = parseInt(numStr);
        const dbval = isNaN(num) ? null : num;
        to.push(dbval);
    }
}

export function pusherFloat(from, to) {
    for (const v of from) {
        let numStr = v.replace(/%/g, '');
        numStr = numStr.replace(",", "");
        const num = parseFloat(numStr);
        const dbval = isNaN(num) ? null : num;
        to.push(dbval);
    }
}
