
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.db.database import get_db

router = APIRouter(
    prefix="/health",
    tags=["Health"]
)


@router.get("/db")
def database_health(db: Session = Depends(get_db)):
    try:
        # Execute a real query against PostgreSQL
        db.execute(text("SELECT 1"))

        return {
            "status": "healthy",
            "database": "PostgreSQL",
            "connection": "successful"
        }

    except SQLAlchemyError:
        raise HTTPException(
            status_code=503,
            detail={
                "status": "unhealthy",
                "database": "PostgreSQL",
                "connection": "failed"
            }
        )
