from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from typing import List, Optional
from .. import database, models, schemas

router = APIRouter()

@router.get("/games", response_model=List[schemas.Game])
def get_games(db: Session = Depends(database.get_db)):
    games = db.query(models.Game).all()
    # Sort Motorsport first, then others (Horizon), then alphabetical
    def sort_key(g):
        name = g.name.lower()
        if "motorsport" in name:
            return (0, name)
        elif "horizon" in name:
            return (1, name)
        return (2, name)
    
    sorted_games = sorted(games, key=sort_key)
    return sorted_games

@router.get("/tracks", response_model=List[schemas.Track])
def get_tracks(game_id: Optional[int] = None, db: Session = Depends(database.get_db)):
    query = db.query(models.Track)
    if game_id:
        query = query.filter(models.Track.game_id == game_id)
    return query.order_by(models.Track.name.asc()).all()

@router.get("/cars", response_model=List[schemas.Car])
def get_cars(game_id: Optional[int] = None, db: Session = Depends(database.get_db)):
    query = db.query(models.Car)
    if game_id:
        query = query.filter(models.Car.game_id == game_id)
    return query.order_by(models.Car.make.asc(), models.Car.model.asc()).all()

@router.get("/classes", response_model=List[schemas.CarClass])
def get_classes(db: Session = Depends(database.get_db)):
    return db.query(models.CarClass).order_by(models.CarClass.name.asc()).all()
