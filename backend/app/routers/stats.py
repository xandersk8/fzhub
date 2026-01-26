from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional
from .. import database, models, schemas

router = APIRouter()

@router.get("/user/{user_id}", response_model=schemas.UserStats)
def get_user_stats(user_id: int, db: Session = Depends(database.get_db)):
    # Total laps
    total_laps = db.query(models.Lap).filter(models.Lap.user_id == user_id).count()
    
    # Best lap time ever
    best_lap = db.query(func.min(models.Lap.lap_time)).filter(models.Lap.user_id == user_id).scalar()
    
    # Favorite Track
    best_track_id = db.query(
        models.Lap.track_id, 
        func.count(models.Lap.track_id).label('track_count')
    ).filter(models.Lap.user_id == user_id).group_by(models.Lap.track_id).order_by(func.count(models.Lap.track_id).desc()).first()
    
    favorite_track = "N/A"
    if best_track_id:
        track = db.query(models.Track).filter(models.Track.id == best_track_id[0]).first()
        favorite_track = f"{track.name} ({track.layout})" if track else "N/A"
        
    # Favorite Car
    best_car_id = db.query(
        models.Lap.car_id, 
        func.count(models.Lap.car_id).label('car_count')
    ).filter(models.Lap.user_id == user_id).group_by(models.Lap.car_id).order_by(func.count(models.Lap.car_id).desc()).first()
    
    favorite_car = "N/A"
    if best_car_id:
        car = db.query(models.Car).filter(models.Car.id == best_car_id[0]).first()
        favorite_car = f"{car.make} {car.model}" if car else "N/A"
        
    # Evolution Data
    evolution_laps = db.query(models.Lap).filter(
        models.Lap.user_id == user_id
    ).order_by(models.Lap.date.asc()).all()
    
    evolution_data = []
    for lap in evolution_laps:
        evolution_data.append({
            "date": lap.date.strftime("%Y-%m-%d %H:%M"),
            "time": lap.lap_time,
            "track": lap.track.name
        })
        
    return {
        "total_laps": total_laps,
        "best_lap_time": best_lap,
        "favorite_track": favorite_track,
        "favorite_car": favorite_car,
        "evolution_data": evolution_data
    }

@router.get("/global", response_model=dict)
def get_global_stats(db: Session = Depends(database.get_db)):
    total_laps = db.query(models.Lap).count()
    total_drivers = db.query(models.User).count()
    total_games = db.query(models.Game).count()
    
    # Get fastest lap overall
    fastest_lap = db.query(models.Lap).order_by(models.Lap.lap_time.asc()).first()
    
    return {
        "total_laps": total_laps,
        "total_drivers": total_drivers,
        "total_games": total_games,
        "fastest_driver": fastest_lap.user.username if fastest_lap else "N/A"
    }
