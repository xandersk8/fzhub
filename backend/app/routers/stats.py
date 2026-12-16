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
        
    # Medals and Achievements
    # Logic: fetch all user laps, and for each, see its rank in its track/class
    user_laps = db.query(models.Lap).filter(models.Lap.user_id == user_id).all()
    medals = {"gold": 0, "silver": 0, "bronze": 0}
    achievements = []
    
    first_places = 0
    
    for lap in user_laps:
        # Get rank for this specific lap context
        all_laps = db.query(models.Lap.lap_time).filter(
            models.Lap.track_id == lap.track_id,
            models.Lap.class_id == lap.class_id
        ).order_by(models.Lap.lap_time.asc()).all()
        
        times = [t[0] for t in all_laps]
        try:
            rank = times.index(lap.lap_time) + 1
            total = len(times)
            
            if rank == 1: 
                medals["gold"] += 1
                first_places += 1
            elif rank <= max(2, total * 0.1): medals["gold"] += 1
            elif rank <= max(3, total * 0.3): medals["silver"] += 1
            elif rank <= max(10, total * 0.6): medals["bronze"] += 1
        except: pass

    if first_places >= 1: achievements.append("🏁 FIRST PLACE!")
    if first_places >= 5: achievements.append("👑 CIRCUIT KING")
    if total_laps >= 50: achievements.append("🏋️ TELEMETRY ADDICT")
    if medals["gold"] >= 10: achievements.append("🥇 GOLD COLLECTOR")

    return {
        "total_laps": total_laps,
        "best_lap_time": best_lap,
        "favorite_track": favorite_track,
        "favorite_car": favorite_car,
        "evolution_data": evolution_data,
        "medals_count": medals,
        "achievements": achievements
    }

@router.get("/global", response_model=dict)
def get_global_stats(db: Session = Depends(database.get_db)):
    total_laps = db.query(models.Lap).count()
    validated_laps = db.query(models.Lap).filter(models.Lap.status == "validated").count()
    total_drivers = db.query(models.User).count()
    total_games = db.query(models.Game).count()
    total_cars = db.query(models.Car).count()
    total_tracks = db.query(models.Track).count()

    # Get fastest lap overall
    fastest_lap = db.query(models.Lap).order_by(models.Lap.lap_time.asc()).first()

    return {
        "total_laps": total_laps,
        "validated_laps": validated_laps,
        "total_drivers": total_drivers,
        "total_games": total_games,
        "total_cars": total_cars,
        "total_tracks": total_tracks,
        "fastest_driver": fastest_lap.user.username if fastest_lap else "N/A"
    }
