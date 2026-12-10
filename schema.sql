CREATE TABLE IF NOT EXISTS address_book (
    pageId INTEGER PRIMARY KEY AUTOINCREMENT,
    address VARCHAR(64) NOT NULL,
    size INTEGER,
    datetime INTEGER,
    filename TEXT,
    category INTEGER,
    source TEXT,
    submitter TEXT
);
