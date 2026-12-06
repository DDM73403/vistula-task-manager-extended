# Vistula Task Manager – Extended

**Student ID:** 73403
**GitHub:** DDM73403

**Live application:** https://ddm73403.github.io/vistula-task-manager-extended/
**Statistics page:** https://ddm73403.github.io/vistula-task-manager-extended/statistics.html
**Application info:** https://ddm73403.github.io/vistula-task-manager-extended/info.json

## About

A task manager built with HTML, CSS and JavaScript, hosted on GitHub Pages.
All data is stored in a Supabase PostgreSQL database and accessed through the Supabase REST API using `fetch()`. No separate backend server is used.

Features:

- display, create, edit, complete/uncomplete and delete tasks
- display and create categories
- assign a category to a new task and change the category of an existing task
- show the category name next to each task
- filter tasks by category and by completion status (e.g. only incomplete University tasks)
- statistics page with total, completed and incomplete tasks, completion percentage and tasks per category

## Files

| File | Purpose |
|---|---|
| `index.html` | Main page |
| `app.js` | All JavaScript: REST requests and page updates |
| `style.css` | Styling |
| `config.json` | Public Supabase configuration (project URL and publishable key) |
| `info.json` | Application information (student ID, name, version) |
| `statistics.html` | Statistics page, added by my partner (student ID 73477) through a Pull Request |
| `database.sql` | SQL to create the tables, relationship, sample data and RLS policies |

## Database structure

### `categories`

| Column | Type | Rules |
|---|---|---|
| `id` | BIGINT | Primary key, generated automatically |
| `name` | TEXT | Required |

### `tasks`

| Column | Type | Rules |
|---|---|---|
| `id` | BIGINT | Primary key, generated automatically |
| `title` | TEXT | Required |
| `description` | TEXT | Optional |
| `completed` | BOOLEAN | Default `false` |
| `category_id` | BIGINT | Foreign key → `categories.id` (`ON DELETE SET NULL`) |

## Relationship between tasks and categories

The relationship is **one-to-many**: one category can contain many tasks, and each task belongs to at most one category.

It is created by the foreign key `tasks.category_id`, which references `categories.id`. The foreign key is on the `tasks` table because that is the "many" side: each task stores the id of its one category.

- The database rejects a task whose `category_id` does not exist in `categories`.
- If a category is deleted, its tasks are kept and their `category_id` becomes `NULL` (`ON DELETE SET NULL`).
- Because of the foreign key, Supabase can return each task together with its category name using `select=*,categories(name)`.

## Security

Row Level Security is enabled on both tables. For this demonstration database, policies allow the public `anon` role to read and write all rows.
Only the public publishable key is stored in `config.json`. Secret keys, service role keys and database passwords are not published.

## Example REST API requests

Base URL: `https://cefzqlbwpmqqvlnyepma.supabase.co/rest/v1`
Header sent with every request: `apikey: <publishable key>`

| Method | Endpoint | Description |
|---|---|---|
| GET | `/categories?select=*` | Retrieve all categories |
| POST | `/categories` | Create a category, body: `{"name": "Hobbies"}` |
| GET | `/tasks?select=*,categories(name)` | Retrieve tasks together with category names |
| GET | `/tasks?category_id=eq.1` | Retrieve tasks from category 1 (University) |
| GET | `/tasks?completed=eq.false` | Retrieve incomplete tasks |
| GET | `/tasks?category_id=eq.1&completed=eq.false` | Incomplete University tasks |
| PATCH | `/tasks?id=eq.1` | Update task 1, e.g. body: `{"category_id": 2}` |

Example response of `GET /tasks?select=*,categories(name)`:

```json
[
  {
    "id": 1,
    "title": "Finish Supabase assignment",
    "description": "Team Project – IT",
    "completed": false,
    "category_id": 1,
    "categories": { "name": "University" }
  }
]
```

## Pull Requests

- Pull Request received (statistics page added to my repository by my partner): https://github.com/DDM73403/vistula-task-manager-extended/pull/1
- Pull Request created (statistics page I added to my partner's repository): https://github.com/kuna73477/vistula-task-manager-extended/pull/1
