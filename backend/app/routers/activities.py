from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List
from .. import database, models, schemas

router = APIRouter()

@router.get("/", response_model=List[schemas.Activity])
def get_activities(db: Session = Depends(database.get_db)):
    acts = db.query(models.Activity).order_by(models.Activity.created_at.desc()).limit(20).all()
    # Attach usernames
    for act in acts:
        act.username = act.user.username
    return acts
