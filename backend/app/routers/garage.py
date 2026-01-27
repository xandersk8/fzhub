from fastapi import APIRouter, Depends, HTTPException, File, UploadFile
from sqlalchemy.orm import Session
from typing import List
from .. import database, models, schemas, auth

router = APIRouter()

@router.get("/{user_id}", response_model=List[schemas.GarageItem])
def get_user_garage(user_id: int, db: Session = Depends(database.get_db)):
    items = db.query(models.GarageItem).filter(models.GarageItem.user_id == user_id).all()
    for item in items:
        item.car_make = item.car.make
        item.car_model = item.car.model
    return items

@router.post("/", response_model=schemas.GarageItem)
async def add_to_garage(
    car_id: int,
    description: str,
    file: UploadFile = File(...),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    from ..storage import upload_file_to_supabase
    
    supabase_url = await upload_file_to_supabase(file, "garage")
    
    if not supabase_url:
        import uuid
        import os
        file_ext = file.filename.split(".")[-1]
        file_name = f"{uuid.uuid4()}.{file_ext}"
        file_path = f"static/garage/{file_name}"
        os.makedirs("static/garage", exist_ok=True)
        with open(file_path, "wb") as f:
            await file.seek(0)
            content = await file.read()
            f.write(content)
        supabase_url = f"/static/garage/{file_name}"

    item = models.GarageItem(
        user_id=current_user.id,
        car_id=car_id,
        description=description,
        image_url=supabase_url
    )
    db.add(item)
    
    # Activity
    db.add(models.Activity(
        user_id=current_user.id,
        type="garage_add",
        content=f"adicionou um novo carro à garagem!"
    ))
    
    db.commit()
    db.refresh(item)
    return item

@router.delete("/{item_id}")
def remove_from_garage(
    item_id: int,
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    item = db.query(models.GarageItem).filter(models.GarageItem.id == item_id).first()
    if not item: raise HTTPException(status_code=404)
    if item.user_id != current_user.id: raise HTTPException(status_code=403)
    
    db.delete(item)
    db.commit()
    return {"status": "ok"}
