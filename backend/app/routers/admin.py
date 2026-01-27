from fastapi import APIRouter, Depends, HTTPException, File, UploadFile
from sqlalchemy.orm import Session
from typing import List
import os
import uuid
from .. import database, models, schemas, auth

router = APIRouter()

@router.get("/users", response_model=List[schemas.User])
def get_users(
    db: Session = Depends(database.get_db),
    admin_user: models.User = Depends(auth.get_admin_user)
):
    return db.query(models.User).all()

@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    db: Session = Depends(database.get_db),
    admin_user: models.User = Depends(auth.get_admin_user)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    
    # Delete related laps, comments, etc. (Cascade or manual)
    db.delete(user)
    db.commit()
    return {"message": "User deleted"}

@router.delete("/laps/{lap_id}")
def delete_lap(
    lap_id: int,
    db: Session = Depends(database.get_db),
    admin_user: models.User = Depends(auth.get_admin_user)
):
    lap = db.query(models.Lap).filter(models.Lap.id == lap_id).first()
    if not lap:
        raise HTTPException(status_code=404, detail="Lap not found")
    
    db.delete(lap)
    db.commit()
    return {"message": "Lap and all related data deleted"}

@router.delete("/comments/{comment_id}")
def delete_comment_admin(
    comment_id: int,
    db: Session = Depends(database.get_db),
    admin_user: models.User = Depends(auth.get_admin_user)
):
    comment = db.query(models.Comment).filter(models.Comment.id == comment_id).first()
    if not comment:
        raise HTTPException(status_code=404, detail="Comment not found")
    
    db.delete(comment)
    db.commit()
    return {"message": "Comment deleted by administrator"}

@router.post("/laps/{lap_id}/highlight")
def highlight_lap(
    lap_id: int,
    db: Session = Depends(database.get_db),
    admin_user: models.User = Depends(auth.get_admin_user)
):
    lap = db.query(models.Lap).filter(models.Lap.id == lap_id).first()
    if not lap:
        raise HTTPException(status_code=404, detail="Lap not found")
    
    lap.is_highlighted = not lap.is_highlighted
    db.commit()
    return {"message": "Lap highlight status toggled", "is_highlighted": lap.is_highlighted}

@router.post("/tracks/{track_id}/map")
async def upload_track_map(
    track_id: int,
    file: UploadFile = File(...),
    db: Session = Depends(database.get_db),
    admin_user: models.User = Depends(auth.get_admin_user)
):
    track = db.query(models.Track).filter(models.Track.id == track_id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    
    from ..storage import upload_file_to_supabase
    
    # Try Supabase Storage first
    supabase_url = await upload_file_to_supabase(file, "tracks")
    
    if supabase_url:
        track.image_url = supabase_url
    else:
        # Fallback to local storage
        import uuid
        file_ext = file.filename.split(".")[-1]
        file_name = f"track_{track_id}_{uuid.uuid4().hex[:8]}.{file_ext}"
        file_path = f"static/tracks/{file_name}"
        
        os.makedirs("static/tracks", exist_ok=True)
        
        with open(file_path, "wb") as f:
            await file.seek(0)
            content = await file.read()
            f.write(content)
            
        track.image_url = f"/static/tracks/{file_name}"

    db.commit()
    return {"url": track.image_url}

@router.post("/users/{user_id}/password")
def admin_change_password(
    user_id: int,
    data: schemas.PasswordChange,
    db: Session = Depends(database.get_db),
    admin_user: models.User = Depends(auth.get_admin_user)
):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    user.hashed_password = auth.get_password_hash(data.new_password)
    db.commit()
    return {"message": "Senha do usuário alterada pelo administrador"}
