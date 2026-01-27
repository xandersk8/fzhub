from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List
from .. import database, models, schemas, auth

router = APIRouter()

@router.get("/", response_model=List[schemas.Event])
def get_events(db: Session = Depends(database.get_db)):
    events = db.query(models.Event).order_by(models.Event.end_date.desc()).all()
    for ev in events:
        ev.track_name = ev.track.name
        ev.class_name = ev.car_class.name
    return events

@router.post("/") # Admin only
def create_event(
    event: schemas.EventBase,
    db: Session = Depends(database.get_db),
    admin_user: models.User = Depends(auth.get_admin_user)
):
    db_event = models.Event(**event.dict())
    db.add(db_event)
    db.commit()
    db.refresh(db_event)
    return db_event
