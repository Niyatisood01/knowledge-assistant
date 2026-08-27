from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker


# PostgreSQL database URL
DATABASE_URL = "postgresql+psycopg2://niyatisood17gmail.com@localhost/knowledge_assistant"


# Create database engine
engine = create_engine(DATABASE_URL)


# Create database session
SessionLocal = sessionmaker(
    autocommit=False,
    autoflush=False,
    bind=engine
)


# Base class for SQLAlchemy models
Base = declarative_base()