-- 業種別
CREATE TABLE IF NOT EXISTS sector (
    executed_date TEXT NOT NULL, 
    -- 順位
    ranking INTEGER,
    -- 業種
    name TEXT,
    -- 現在値
    price REAL,
    -- 前日比(額)
    diff REAL,
    -- 前日比（％）
    diff_ratio REAL,
    -- 前日終値
    close REAL,

    PRIMARY KEY (executed_date,name)
);