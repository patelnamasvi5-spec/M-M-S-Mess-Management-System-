import MySQLdb

def create_db():
    try:
        # Connect to MySQL server (no specific DB yet)
        db = MySQLdb.connect(host="127.0.0.1", user="root", passwd="admin", port=3306)
        cursor = db.cursor()
        
        # Create DB
        cursor.execute("CREATE DATABASE IF NOT EXISTS mess_management_db CHARACTER SET utf8mb4;")
        print("Database 'mess_management_db' created or already exists.")
        
        cursor.close()
        db.close()
    except Exception as e:
        print(f"Failed to create database: {e}")

if __name__ == "__main__":
    create_db()
