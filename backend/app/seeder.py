import json
import os

from .database import SessionLocal, engine
from . import models, auth


def _load_catalog(filename):
    """Carrega um catalogo (carros e pistas) de app/data/<filename>."""
    path = os.path.join(os.path.dirname(__file__), "data", filename)
    try:
        with open(path, encoding="utf-8") as fh:
            data = json.load(fh)
        cars = [(c["make"], c["model"]) for c in data.get("cars", [])]
        tracks = [(t["name"], t.get("layout") or "Full Circuit") for t in data.get("tracks", [])]
        return cars, tracks
    except (OSError, ValueError, KeyError, TypeError):
        return [], []


def _load_fm4_catalog():
    """Catálogo completo do FM4 (carros e pistas) em app/data/fm4.json."""
    return _load_catalog("fm4.json")


def _load_fm6_catalog():
    """Catálogo completo do FM6 (carros e pistas) em app/data/fm6.json."""
    return _load_catalog("fm6.json")


def _load_fm7_catalog():
    """Catálogo completo do FM7 (carros e pistas) em app/data/fm7.json."""
    return _load_catalog("fm7.json")


def _load_fm5_catalog():
    """Catálogo completo do FM5 (carros e pistas) em app/data/fm5.json."""
    return _load_catalog("fm5.json")


def seed_data():
    db = SessionLocal()

    # Add Admin User
    admin = db.query(models.User).filter(models.User.username == "admin").first()
    if not admin:
        admin = models.User(
            username="admin",
            email="admin@fzhub.com",
            hashed_password=auth.get_password_hash(os.getenv("ADMIN_PASSWORD", "admin123")),
            is_admin=True
        )
        db.add(admin)
        db.commit()
    else:
        admin.is_admin = True
        db.commit()

    # Add Games (Organized by user request: Motorsport then Horizon)
    game_list = [
        "Forza Motorsport 4",
        "Forza Motorsport 5",
        "Forza Motorsport 6",
        "Forza Motorsport 7",
        "Forza Horizon 3",
        "Forza Horizon 4",
        "Forza Horizon 5"
    ]
    games = {}
    for gname in game_list:
        g = db.query(models.Game).filter(models.Game.name == gname).first()
        if not g:
            g = models.Game(name=gname)
            db.add(g)
            db.commit()
            db.refresh(g)
        games[gname] = g

    f4 = games["Forza Motorsport 4"]
    f5 = games["Forza Motorsport 5"]
    f6 = games["Forza Motorsport 6"]
    f7 = games["Forza Motorsport 7"]
    fh3 = games["Forza Horizon 3"]
    fh4 = games["Forza Horizon 4"]
    fh5 = games["Forza Horizon 5"]

    # Add Classes (FM4: F, E, D, C, B, A, S, R3, R2, R1, X)
    classes = ["F", "E", "D", "C", "B", "A", "S", "R3", "R2", "R1", "X", "PI 100-999"]
    for class_name in classes:
        if not db.query(models.CarClass).filter(models.CarClass.name == class_name).first():
            db.add(models.CarClass(name=class_name))
    db.commit()

    # Catálogo completo do FM4
    fm4_cars, fm4_tracks = _load_fm4_catalog()

    if fm4_tracks:
        existing = {
            (t.name, t.layout)
            for t in db.query(models.Track).filter(models.Track.game_id == f4.id).all()
        }
        for name, layout in sorted(set(fm4_tracks)):
            if (name, layout) not in existing:
                db.add(models.Track(name=name, layout=layout, game_id=f4.id))
        db.commit()

        # Remove pistas antigas do seed enxuto que não são do FM4
        # (ex.: Mount Panorama) quando nada referencia a pista.
        catalog_tracks = set(fm4_tracks)
        for track in db.query(models.Track).filter(models.Track.game_id == f4.id).all():
            if (track.name, track.layout) in catalog_tracks:
                continue
            referenced = (
                db.query(models.Lap).filter(models.Lap.track_id == track.id).first()
                or db.query(models.Event).filter(models.Event.track_id == track.id).first()
            )
            if not referenced:
                db.delete(track)
        db.commit()

    # Add iconic tracks for other games
    other_tracks = [
        ("Watkins Glen", "Full Circuit", f7.id),
        ("Dubai Autodrome", "Full", f7.id),
        ("Byron Bay", "Goliath", fh3.id),
        ("Edinburgh", "City Circuit", fh4.id),
        ("Horizon Mexico", "Goliath", fh5.id)
    ]

    for name, layout, game_id in other_tracks:
        if not db.query(models.Track).filter(
            models.Track.name == name,
            models.Track.layout == layout,
            models.Track.game_id == game_id,
        ).first():
            db.add(models.Track(name=name, layout=layout, game_id=game_id))
    db.commit()

    if fm4_cars:
        existing = {
            (c.make, c.model)
            for c in db.query(models.Car).filter(models.Car.game_id == f4.id).all()
        }
        for make, model in sorted(set(fm4_cars)):
            if (make, model) not in existing:
                db.add(models.Car(make=make, model=model, game_id=f4.id))
        db.commit()

        # Remove carros antigos do seed enxuto (nomes abreviados que
        # duplicam o catálogo) quando nada referencia o carro.
        catalog_cars = set(fm4_cars)
        for car in db.query(models.Car).filter(models.Car.game_id == f4.id).all():
            if (car.make, car.model) in catalog_cars:
                continue
            referenced = (
                db.query(models.Lap).filter(models.Lap.car_id == car.id).first()
                or db.query(models.GarageItem).filter(models.GarageItem.car_id == car.id).first()
            )
            if not referenced:
                db.delete(car)
        db.commit()

    # Catálogo completo do FM6
    fm6_cars, fm6_tracks = _load_fm6_catalog()

    if fm6_tracks:
        existing = {
            (t.name, t.layout)
            for t in db.query(models.Track).filter(models.Track.game_id == f6.id).all()
        }
        for name, layout in sorted(set(fm6_tracks)):
            if (name, layout) not in existing:
                db.add(models.Track(name=name, layout=layout, game_id=f6.id))
        db.commit()

        # Remove pistas antigas do seed enxuto que não são do FM6
        # (ex.: Circuit of the Americas/Full, Rio de Janeiro/Full) quando
        # nada referencia a pista.
        catalog_tracks = set(fm6_tracks)
        for track in db.query(models.Track).filter(models.Track.game_id == f6.id).all():
            if (track.name, track.layout) in catalog_tracks:
                continue
            referenced = (
                db.query(models.Lap).filter(models.Lap.track_id == track.id).first()
                or db.query(models.Event).filter(models.Event.track_id == track.id).first()
            )
            if not referenced:
                db.delete(track)
        db.commit()

    if fm6_cars:
        existing = {
            (c.make, c.model)
            for c in db.query(models.Car).filter(models.Car.game_id == f6.id).all()
        }
        for make, model in sorted(set(fm6_cars)):
            if (make, model) not in existing:
                db.add(models.Car(make=make, model=model, game_id=f6.id))
        db.commit()

        # Remove carros antigos do seed enxuto quando nada referencia o carro.
        catalog_cars = set(fm6_cars)
        for car in db.query(models.Car).filter(models.Car.game_id == f6.id).all():
            if (car.make, car.model) in catalog_cars:
                continue
            referenced = (
                db.query(models.Lap).filter(models.Lap.car_id == car.id).first()
                or db.query(models.GarageItem).filter(models.GarageItem.car_id == car.id).first()
            )
            if not referenced:
                db.delete(car)
        db.commit()

    # Catálogo completo do FM7
    fm7_cars, fm7_tracks = _load_fm7_catalog()

    if fm7_tracks:
        existing = {
            (t.name, t.layout)
            for t in db.query(models.Track).filter(models.Track.game_id == f7.id).all()
        }
        for name, layout in sorted(set(fm7_tracks)):
            if (name, layout) not in existing:
                db.add(models.Track(name=name, layout=layout, game_id=f7.id))
        db.commit()

        catalog_tracks = set(fm7_tracks)
        for track in db.query(models.Track).filter(models.Track.game_id == f7.id).all():
            if (track.name, track.layout) in catalog_tracks:
                continue
            referenced = (
                db.query(models.Lap).filter(models.Lap.track_id == track.id).first()
                or db.query(models.Event).filter(models.Event.track_id == track.id).first()
            )
            if not referenced:
                db.delete(track)
        db.commit()

    if fm7_cars:
        existing = {
            (c.make, c.model)
            for c in db.query(models.Car).filter(models.Car.game_id == f7.id).all()
        }
        for make, model in sorted(set(fm7_cars)):
            if (make, model) not in existing:
                db.add(models.Car(make=make, model=model, game_id=f7.id))
        db.commit()

        catalog_cars = set(fm7_cars)
        for car in db.query(models.Car).filter(models.Car.game_id == f7.id).all():
            if (car.make, car.model) in catalog_cars:
                continue
            referenced = (
                db.query(models.Lap).filter(models.Lap.car_id == car.id).first()
                or db.query(models.GarageItem).filter(models.GarageItem.car_id == car.id).first()
            )
            if not referenced:
                db.delete(car)
        db.commit()

    # Catálogo completo do FM5
    fm5_cars, fm5_tracks = _load_fm5_catalog()

    if fm5_tracks:
        existing = {
            (t.name, t.layout)
            for t in db.query(models.Track).filter(models.Track.game_id == f5.id).all()
        }
        for name, layout in sorted(set(fm5_tracks)):
            if (name, layout) not in existing:
                db.add(models.Track(name=name, layout=layout, game_id=f5.id))
        db.commit()

        catalog_tracks = set(fm5_tracks)
        for track in db.query(models.Track).filter(models.Track.game_id == f5.id).all():
            if (track.name, track.layout) in catalog_tracks:
                continue
            referenced = (
                db.query(models.Lap).filter(models.Lap.track_id == track.id).first()
                or db.query(models.Event).filter(models.Event.track_id == track.id).first()
            )
            if not referenced:
                db.delete(track)
        db.commit()

    if fm5_cars:
        existing = {
            (c.make, c.model)
            for c in db.query(models.Car).filter(models.Car.game_id == f5.id).all()
        }
        for make, model in sorted(set(fm5_cars)):
            if (make, model) not in existing:
                db.add(models.Car(make=make, model=model, game_id=f5.id))
        db.commit()

        catalog_cars = set(fm5_cars)
        for car in db.query(models.Car).filter(models.Car.game_id == f5.id).all():
            if (car.make, car.model) in catalog_cars:
                continue
            referenced = (
                db.query(models.Lap).filter(models.Lap.car_id == car.id).first()
                or db.query(models.GarageItem).filter(models.GarageItem.car_id == car.id).first()
            )
            if not referenced:
                db.delete(car)
        db.commit()

    db.close()


if __name__ == "__main__":
    seed_data()
    print("Database expanded and updated!")
