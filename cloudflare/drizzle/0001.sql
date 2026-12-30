CREATE TABLE licenses(uid TEXT PRIMARY KEY,email TEXT NOT NULL,code TEXT UNIQUE,started INTEGER,expires INTEGER,blocked INTEGER DEFAULT 0,paid INTEGER DEFAULT 0);
--> statement-breakpoint
CREATE TABLE orders(id TEXT PRIMARY KEY,uid TEXT,amount INTEGER,months INTEGER,paid INTEGER DEFAULT 0,charge TEXT UNIQUE,created INTEGER);
--> statement-breakpoint
CREATE TABLE audit(id INTEGER PRIMARY KEY,uid TEXT,action TEXT,at INTEGER);
ALTER TABLE orders ADD COLUMN begins INTEGER;
ALTER TABLE orders ADD COLUMN ends INTEGER;
ALTER TABLE licenses ADD COLUMN seen INTEGER;
ALTER TABLE licenses ADD COLUMN platform TEXT;
CREATE INDEX device_orders ON orders(uid,created);
