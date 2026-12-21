from fastapi import APIRouter, Depends, HTTPException, status, File, UploadFile
from sqlalchemy.orm import Session
from typing import List, Optional
import os
from .. import database, models, schemas, auth

router = APIRouter()

@router.post("/screenshot")
async def upload_screenshot(
    file: UploadFile = File(...),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    from ..storage import upload_file_to_supabase
    
    # Try Supabase Storage first
    supabase_url = await upload_file_to_supabase(file, "laps")
    
    if supabase_url:
        return {"url": supabase_url}
    else:
        # Fallback to local storage
        import uuid
        file_ext = file.filename.split(".")[-1]
        file_name = f"{uuid.uuid4()}.{file_ext}"
        file_path = f"static/laps/{file_name}"
        
        # Ensure directory exists
        os.makedirs(os.path.dirname(file_path), exist_ok=True)
        
        with open(file_path, "wb") as f:
            await file.seek(0)
            content = await file.read()
            f.write(content)
            
        return {"url": f"/static/laps/{file_name}"}

@router.post("/ocr")
async def extract_lap_time(
    file: UploadFile = File(...),
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    from PIL import Image, ImageOps, ImageFilter
    import pytesseract
    import io
    import re
    import logging

    logger = logging.getLogger("fzhub.laps")

    TIME_RE = re.compile(r'(\d{1,2})[:;](\d{2})[.,](\d{3})')

    def extract_times(text):
        """Extrai todos os tempos M:SS.mmm distintos (sec < 60), ordem de aparicao."""
        found = []
        seen = set()
        for m in TIME_RE.finditer(text):
            min_v, sec_v, ms_v = m.group(1), m.group(2), m.group(3)
            if int(sec_v) >= 60:
                continue
            key = (int(min_v), int(sec_v), int(ms_v))
            if key in seen:
                continue
            seen.add(key)
            found.append({
                "min": min_v,
                "sec": sec_v,
                "ms": ms_v,
                "label": f"{min_v}:{sec_v}.{ms_v}"
            })
        return found

    # Common Tesseract paths on Windows
    possible_paths = [
        r'C:\Program Files\Tesseract-OCR\tesseract.exe',
        r'C:\Program Files (x86)\Tesseract-OCR\tesseract.exe',
        os.path.expanduser(r'~\AppData\Local\Tesseract-OCR\tesseract.exe')
    ]

    found_tesseract = False
    for path in possible_paths:
        if os.path.exists(path):
            pytesseract.pytesseract.tesseract_cmd = path
            found_tesseract = True
            break

    try:
        if not found_tesseract:
            import subprocess
            try:
                # On Linux/Render, it's usually just 'tesseract' in the PATH
                subprocess.run(['tesseract', '--version'], capture_output=True)
                pytesseract.pytesseract.tesseract_cmd = 'tesseract'
                found_tesseract = True
            except: pass

        if not found_tesseract:
            return {"success": False, "error": "Tesseract não encontrado."}

        content = await file.read()
        image = Image.open(io.BytesIO(content)).convert("RGB")

        # Monta lista de imagens para OCR: original + pre-processada
        ocr_images = [image]
        try:
            proc = ImageOps.grayscale(image)
            w, h = proc.size
            scale = max(2.0, 1600.0 / w) if w < 1600 else 1.0
            if scale > 1.0:
                try:
                    resample = Image.Resampling.LANCZOS
                except AttributeError:
                    resample = Image.LANCZOS
                proc = proc.resize((int(w * scale), int(h * scale)), resample)
            proc = ImageOps.autocontrast(proc)
            proc = proc.filter(ImageFilter.SHARPEN)
            ocr_images.append(proc)
        except Exception:
            pass

        # OCR na imagem original e pre-processada, com e sem --psm 6
        text_parts = []
        for img in ocr_images:
            for config in ("", "--psm 6"):
                try:
                    t = pytesseract.image_to_string(img, config=config)
                    if t and t.strip():
                        text_parts.append(t)
                except Exception:
                    pass
        full_text = "\n".join(text_parts)
        logger.debug("OCR concluido (tamanho do texto: %d chars)", len(full_text))

        # Coleta todos os candidatos de tempo, sem duplicados
        candidates = []
        seen = set()
        for part in text_parts:
            for c in extract_times(part):
                key = (int(c["min"]), int(c["sec"]), int(c["ms"]))
                if key in seen:
                    continue
                seen.add(key)
                candidates.append(c)

        # Nenhum tempo encontrado: falha clara, nunca retorna 0:00.000 como sucesso
        if not candidates:
            logger.warning("OCR nao encontrou nenhum tempo na imagem")
            return {
                "success": False,
                "error": "Nao consegui ler nenhum tempo nessa imagem. Tente uma captura maior/mais nitida ou preencha manualmente.",
                "candidates": []
            }

        first = candidates[0]
        result_data = {
            "success": True,
            "min": first["min"],
            "sec": first["sec"],
            "ms": first["ms"],
            "candidates": candidates,
            "car_name": None,
            "class_letter": None,
            "notes": ""
        }

        lines = full_text.split('\n')

        # 2. Look for Class (F, E, D, C, B, A, S, R3, R2, R1)
        # Looking for FM4 style: [A] 598
        class_match = re.search(r'\b([A-S]|R[1-3])\s?\d{2,3}\b', full_text)
        if class_match:
            result_data["class_letter"] = class_match.group(1)

        # 3. Look for Car Name on the same line as "User" or the Time
        time_match = TIME_RE.search(full_text)
        for line in lines:
            line_clean = line.strip()
            if not line_clean:
                continue

            # If the user row is found (User or the exact time)
            if "User" in line_clean or (time_match and time_match.group(0) in line_clean):
                # FM4 Leaderboard order: Rank | Driver | Class | Car | Best Lap | Total
                # Example: 1st | User | A 598 | Ferrari F430 | 01:27.202

                # Cleanup the line to find car
                temp = line_clean
                temp = re.sub(r'(\d{1,2})[:;](\d{2})[.,](\d{3})', '', temp)  # remove time
                temp = re.sub(r'\b([A-S]|R[1-3])\s?\d{2,3}\b', '', temp)  # remove class/PI
                temp = re.sub(r'Rank|Driver|Class|Car|Best Lap|Total', '', temp, flags=re.I)  # remove headers
                temp = re.sub(r'1st|2nd|3rd|\d+th|User', '', temp, flags=re.I)  # remove rank/pos
                temp = re.sub(r'[|:;]', ' ', temp)  # remove separators

                car_candidate = temp.strip()
                if len(car_candidate) > 2:
                    result_data["car_name"] = car_candidate
                    break

        return result_data
    except Exception as e:
        logger.exception("Erro no endpoint /ocr")
        return {"success": False, "error": str(e)}

@router.post("/", response_model=schemas.Lap)
def create_lap(
    lap: schemas.LapCreate, 
    db: Session = Depends(database.get_db),
    current_user: models.User = Depends(auth.get_current_user)
):
    # Verify if track, car, and class exist
    track = db.query(models.Track).filter(models.Track.id == lap.track_id).first()
    if not track:
        raise HTTPException(status_code=404, detail="Track not found")
    
    car = db.query(models.Car).filter(models.Car.id == lap.car_id).first()
    if not car:
        raise HTTPException(status_code=404, detail="Car not found")

    car_class = db.query(models.CarClass).filter(models.CarClass.id == lap.class_id).first()
    if not car_class:
        raise HTTPException(status_code=404, detail="Car class not found")

    db_lap = models.Lap(
        **lap.dict(),
        user_id=current_user.id,
        status="pending"
    )
    db.add(db_lap)
    
    # Gamification and Activities
    from ..gamification import add_xp
    add_xp(current_user, 100, db) # 100 XP for posting
    
    db.add(models.Activity(
        user_id=current_user.id,
        type="lap_posted",
        content=f"registrou um novo tempo em {track.name}",
        lap_id=db_lap.id
    ))

    # Notification logic: check if this beats someone
    previous_best = db.query(models.Lap).filter(
        models.Lap.track_id == lap.track_id,
        models.Lap.class_id == lap.class_id,
        models.Lap.status == "validated" # Only notify if beating a validated time
    ).order_by(models.Lap.lap_time.asc()).first()

    if previous_best and lap.lap_time < previous_best.lap_time and previous_best.user_id != current_user.id:
        add_xp(current_user, 200, db) # Bonus XP for beating a record
        db.add(models.Notification(
            user_id=previous_best.user_id,
            title="🏁 Recorde Batido!",
            content=f"{current_user.username} superou seu tempo em {track.name}!",
            link=f"/rankings?track_id={track.id}"
        ))
        db.add(models.Activity(
            user_id=current_user.id,
            type="record_broken",
            content=f"bateu o recorde de {previous_best.user.username} em {track.name}!",
            lap_id=db_lap.id
        ))

    db.commit()
    db.refresh(db_lap)
    return db_lap

@router.get("/", response_model=List[schemas.Lap])
def get_laps(
    track_id: Optional[int] = None,
    game_id: Optional[int] = None,
    car_id: Optional[int] = None,
    class_id: Optional[int] = None,
    user_id: Optional[int] = None,
    limit: int = 100,
    db: Session = Depends(database.get_db)
):
    query = db.query(models.Lap)
    if track_id:
        query = query.filter(models.Lap.track_id == track_id)
    if game_id:
        query = query.join(models.Track).filter(models.Track.game_id == game_id)
    if car_id:
        query = query.filter(models.Lap.car_id == car_id)
    if class_id:
        query = query.filter(models.Lap.class_id == class_id)
    if user_id:
        query = query.filter(models.Lap.user_id == user_id)
    
    return query.order_by(models.Lap.created_at.desc()).limit(limit).all()

@router.get("/rankings", response_model=List[schemas.RankingEntry])
def get_rankings(
    track_id: Optional[int] = 0,
    game_id: Optional[int] = None,
    class_id: Optional[int] = None,
    db: Session = Depends(database.get_db)
):
    # If the user wants "everything", we don't group by min_time.
    # We just fetch all validated laps for that track/game combination.
    query = db.query(models.Lap, models.User.username).join(models.User, models.Lap.user_id == models.User.id)
    
    if track_id and track_id > 0:
        query = query.filter(models.Lap.track_id == track_id)
    elif game_id:
        # If "All Tracks" is selected, filter by Game
        query = query.join(models.Track).filter(models.Track.game_id == game_id)
    
    if class_id:
        query = query.filter(models.Lap.class_id == class_id)
        
    results = query.order_by(models.Lap.lap_time.asc()).limit(200).all()
    
    first_place_time = results[0][0].lap_time if results else 0
    total_results = len(results)
    
    rankings = []
    for idx, (lap, username) in enumerate(results):
        rank = idx + 1
        
        # Calculate Medal
        medal = None
        if rank == 1: medal = "gold"
        elif rank <= max(2, total_results * 0.1): medal = "gold"
        elif rank <= max(3, total_results * 0.3): medal = "silver"
        elif rank <= max(10, total_results * 0.6): medal = "bronze"
        
        # Calculate Diff
        diff_str = None
        if rank > 1:
            diff_ms = lap.lap_time - first_place_time
            # Format diff nicely (+0.234)
            d_sec = diff_ms // 1000
            d_ms = diff_ms % 1000
            diff_str = f"+{d_sec}.{d_ms:03d}s"

        rankings.append(schemas.RankingEntry(
            rank=rank,
            lap_id=lap.id,
            user_id=lap.user_id,
            username=username,
            lap_time=lap.lap_time,
            lap_time_str=lap.lap_time_str,
            car_make=lap.car.make,
            car_model=lap.car.model,
            track_name=lap.track.name,
            track_layout=lap.track.layout,
            video_url=lap.video_url,
            status=lap.status,
            date=lap.date,
            medal=medal,
            diff_to_first=diff_str,
            xp=lap.user.xp,
            level=lap.user.level,
            user_avatar=lap.user.avatar_url
        ))
        
    return rankings

@router.get("/{lap_id}", response_model=schemas.Lap)
def get_lap(lap_id: int, db: Session = Depends(database.get_db)):
    lap = db.query(models.Lap).filter(models.Lap.id == lap_id).first()
    if not lap:
        raise HTTPException(status_code=404, detail="Lap not found")
    
    # Calculate counts
    lap.upvotes_count = db.query(models.Vote).filter(models.Vote.lap_id == lap_id, models.Vote.vote_type == "upvote").count()
    lap.reports_count = db.query(models.Vote).filter(models.Vote.lap_id == lap_id, models.Vote.vote_type == "report").count()

    # Manually attach usernames to comments
    for comment in lap.comments:
        comment.username = comment.user.username
        
    return lap

@router.delete("/{lap_id}")
def delete_my_lap(
    lap_id: int, 
    db: Session = Depends(database.get_db), 
    current_user: models.User = Depends(auth.get_current_user)
):
    lap = db.query(models.Lap).filter(models.Lap.id == lap_id).first()
    if not lap:
        raise HTTPException(status_code=404, detail="Lap not found")
    
    if lap.user_id != current_user.id and not current_user.is_admin:
        raise HTTPException(status_code=403, detail="Not authorized to delete this lap")
        
    db.delete(lap)
    db.commit()
    return {"message": "Lap and all related data deleted"}

@router.get("/highlights/", response_model=List[schemas.Lap])
def get_highlights(db: Session = Depends(database.get_db)):
    return db.query(models.Lap).filter(models.Lap.is_highlighted == True).all()
