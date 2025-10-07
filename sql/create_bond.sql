CREATE TABLE IF NOT EXISTS bond (
     executed_date TEXT NOT NULL, 
    -- 債権名：日本国債3年、米国債5年...
    name TEXT NOT NULL, 
    -- 利回り
    yield REAL,
    -- 更新日： YYYY/MM/DD HH:MM:SS
    last_updated TEXT,
    -- 更新日時のUNIXタイムスタンプ
    last_updated_unix INTEGER,
    -- 主キー
    PRIMARY KEY (executed_date,name)
);