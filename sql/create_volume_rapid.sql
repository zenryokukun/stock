-- 出来高急増ランキング
CREATE TABLE IF NOT EXISTS volume_rapid (
    executed_date TEXT NOT NULL, 
    -- 市場の種類
    market_type TEXT,
    -- 順位
    ranking INTEGER,
    -- 銘柄コード
    code TEXT,
    
    -- 銘柄
    name TEXT NOT NULL, 
    -- 現在値
    price REAL,
    -- 前日比(額)
    diff REAL,
    -- 前日比（％）
    diff_ratio REAL,
    -- 高値
    high REAL,
    -- 安値
    low REAL,
    -- 始値
    open REAL,
    -- 前日終値
    close REAL,
    -- 出来高
    amount INTEGER,
    -- 売買代金
    total INTEGER,

    PRIMARY KEY (executed_date,market_type,ranking)
);