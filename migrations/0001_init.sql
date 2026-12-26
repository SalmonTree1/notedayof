CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    birth_month INTEGER NOT NULL,
    birth_day INTEGER NOT NULL,
    birth_year INTEGER,
    notes TEXT DEFAULT ''
);

INSERT INTO contacts (name, birth_month, birth_day, birth_year, notes)
VALUES ('Maya Chen', 12, 20, 1995, 'Ceramics class, coffee');
