import sqlite3
import os
import sys

DB_PATH = os.path.join(os.path.dirname(__file__), 'backend', 'db.sqlite3')

if not os.path.exists(DB_PATH):
    print(f"ERROR: database not found at {DB_PATH}")
    sys.exit(2)

conn = sqlite3.connect(DB_PATH)
conn.row_factory = sqlite3.Row
cur = conn.cursor()

print(f"Opened database: {DB_PATH}\n")

# List tables
cur.execute("SELECT name, type, sql FROM sqlite_master WHERE type IN ('table','view') ORDER BY name;")
objects = cur.fetchall()
if not objects:
    print('No tables or views found.')
    sys.exit(0)

for obj in objects:
    name = obj['name']
    typ = obj['type']
    print(f"== {typ.upper()}: {name} ==")
    schema = obj['sql'] if obj['sql'] else '<no schema available>'
    print('Schema:')
    print(schema)

    # Try to fetch up to 5 rows
    try:
        cur.execute(f"SELECT * FROM \"{name}\" LIMIT 5;")
        rows = cur.fetchall()
        if rows:
            # print column names
            cols = rows[0].keys()
            print('\t' + '\t'.join(cols))
            for r in rows:
                print('\t' + '\t'.join(str(r[c]) for c in cols))
        else:
            print('\t<no rows>')
    except Exception as e:
        print(f"\t<could not select rows: {e}>")
    print('\n')

conn.close()
