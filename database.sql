-- Categories (the "one" side)
CREATE TABLE categories (
  id   BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name TEXT NOT NULL
);

-- Tasks (the "many" side) – category_id is the foreign key
CREATE TABLE tasks (
  id          BIGINT GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title       TEXT NOT NULL,
  description TEXT,
  completed   BOOLEAN NOT NULL DEFAULT false,
  category_id BIGINT REFERENCES categories(id) ON DELETE SET NULL
);

-- Sample data
INSERT INTO categories (name) VALUES ('University'), ('Work'), ('Personal');

INSERT INTO tasks (title, description, category_id) VALUES
  ('Finish Supabase assignment', 'Team Project – IT', 1),
  ('Prepare presentation', 'SQL vs NoSQL', 1),
  ('Send weekly report', NULL, 2),
  ('Buy groceries', 'Milk, bread', 3);

-- Row Level Security (demo: public key may read and write)
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks      ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE, DELETE ON categories, tasks TO anon;

CREATE POLICY "anon all categories" ON categories
  FOR ALL TO anon USING (true) WITH CHECK (true);
CREATE POLICY "anon all tasks" ON tasks
  FOR ALL TO anon USING (true) WITH CHECK (true);
