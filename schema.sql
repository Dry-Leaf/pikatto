CREATE TABLE IF NOT EXISTS address_book (
    pageId INTEGER PRIMARY KEY AUTOINCREMENT,
    address VARCHAR(64) NOT NULL,
    size INTEGER,
    timestamp INTEGER,
    manifestLink TEXT,
    filename TEXT,
    category INTEGER,
    source TEXT,
    submitter TEXT
);
