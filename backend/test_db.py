
from sqlalchemy import text
from app.database import engine

try:
    with engine.connect() as connection:
        result = connection.execute(text("SELECT VERSION()"))
        version = result.scalar()

        print("MySQL connection successful!")
        print("MySQL Server Version:", version)

except Exception as error:
    print("Database connection failed!")
    print("Error:", error)
