import sqlite3

conn = sqlite3.connect('db.sqlite3')
cursor = conn.cursor()

try:
    print("Cleaning core_mealconfirmation table...")
    cursor.execute("DELETE FROM core_mealconfirmation")
    conn.commit()
    print("Table cleaned successfully.")
except Exception as e:
    print(f"Error: {e}")
finally:
    conn.close()
