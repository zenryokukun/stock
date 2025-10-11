// browser contextで実行する関数（達）

/**
 * 
 * @param {string} market 
 * @returns 
 */
export function ranking(market) {
    let headers = [];
    const tbl = document.querySelector(".md-table06");
    if (!tbl) throw new Error("no selector '.md-table06' in context");
    const headersList = tbl.querySelectorAll("th");
    if (!headersList) throw new Error("no selector 'th' in context");
    headers = Array.from(headersList).map(n => n.textContent);
    const tbody = tbl.querySelector("tbody");
    if (!tbody) throw new Error("no selecto 'tbody' in context");
    const recs = tbody.querySelectorAll("tr");
    if (!recs) throw new Error("no selector 'tr' in context");

    function iter(node) {
        const texts = [];
        function _iter(node) {
            if (node.nodeType === Node.TEXT_NODE) {
                const txt = node.nodeValue;
                if (txt.replace(/\s+/g, "") === "") return;
                if (txt === "追加") return;
                texts.push(node.nodeValue);
            }
            if (node.nodeType === Node.ELEMENT_NODE) {
                node.childNodes.forEach(c => _iter(c));
            }
        }
        _iter(node);
        return texts;
    }

    const ret = [];
    for (const rec of Array.from(recs)) {
        if (!rec.childNodes) continue;
        let texts = iter(rec);
        // 取引列は画像のため値設定されないが、稀に"--"でとれてしまうことも。
        // そのため余剰分を排除する
        if (texts.length > 12) {
            texts = texts.slice(0, 12);
        }
        texts.push(market);
        ret.push(texts);
    }

    return ret;
}