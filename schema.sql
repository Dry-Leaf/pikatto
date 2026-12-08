CREATE TABLE IF NOT EXISTS address_book (
    pageId INTEGER PRIMARY KEY AUTOINCREMENT,
    address VARCHAR(64) NOT NULL
);

CREATE TABLE IF NOT EXISTS metadata (
    id INTEGER,
    size INTEGER NOT NULL,
    datetime INTEGER NOT NULL,
    title TEXT NOT NULL,
    category INTEGER,
    source TEXT,
    submitter TEXT,
    FOREIGN KEY (id) REFERENCES address_book(id)
);
