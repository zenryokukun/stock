CREATE TABLE IF NOT EXISTS index_summary (
    -- 実行日：YYYY-MM-DD
    executed_date TEXT NOT NULL, 
    -- 指数名：日経平均、TOPIX、日経平均先物...
    name TEXT NOT NULL, 
    -- 価格
    price REAL, 
    -- 前日比
    diff REAL,
    -- 更新日： YYYY/MM/DD HH:MM:SS
    last_updated TEXT,
    -- 更新日時のUNIXタイムスタンプ
    last_updated_unix INTEGER,
    -- 主キー
    PRIMARY KEY (executed_date,name)
);