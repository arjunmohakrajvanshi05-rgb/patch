from sqlalchemy.orm import DeclarativeBase


class Base(DeclarativeBase):
    """Parent class for all tables. SQLAlchemy collects their definitions in Base.metadata."""
