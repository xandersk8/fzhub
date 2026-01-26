from .database import SessionLocal, engine
from . import models, auth

def seed_data():
    db = SessionLocal()
    
    # Add Admin User
    admin = db.query(models.User).filter(models.User.username == "admin").first()
    if not admin:
        admin = models.User(
            username="admin",
            email="admin@fzhub.com",
            hashed_password=auth.get_password_hash("admin123"),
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

    # Add Classes
    classes = ["D", "C", "B", "A", "S", "R3", "R2", "R1", "X", "PI 100-999"]
    for class_name in classes:
        if not db.query(models.CarClass).filter(models.CarClass.name == class_name).first():
            db.add(models.CarClass(name=class_name))
    
    # Add Tracks for FM4 with local images
    fm4_tracks = [
        ("Suzuka Circuit", "Full Circuit", "/static/tracks/suzuka.png"),
        ("Nürburgring Nordschleife", "Full Circuit", "/static/tracks/nurburgring.png"),
        ("Mazda Raceway Laguna Seca", "Full Circuit", "/static/tracks/laguna_seca.png"),
        ("Tsukuba Circuit", "Full Circuit", "/static/tracks/tsukuba.png"),
        ("Mugello Circuit", "Full Circuit", "/static/tracks/mugello.png"),
        ("Mount Panorama Circuit", "Bathurst", "/static/tracks/bathurst.png"),
        ("Silverstone Circuit", "Grand Prix Circuit", None),
        ("Circuit de la Sarthe", "Full Circuit", None),
        ("Hockenheimring", "Full Circuit", None),
        ("Road Atlanta", "Full Circuit", None),
        ("Maple Valley Raceway", "Full Circuit", None),
        ("Bernese Alps", "Festival Circuit", None),
        ("Camino Viejo de Montserrat", "Full Circuit", None),
        ("Iberian International Circuit", "Full Circuit", None),
        ("Ladera Test Track", "Full Circuit", None),
        ("Infineon Raceway", "Full Circuit", None),
        ("Sebring International Raceway", "Full Circuit", None),
    ]
    for name, layout, img in fm4_tracks:
        track = db.query(models.Track).filter(models.Track.name == name, models.Track.game_id == f4.id).first()
        if not track:
            db.add(models.Track(name=name, layout=layout, game_id=f4.id))
        # Update image if exists
        else:
            # We don't have an image column in models.Track yet. I should add it.
            pass
            
    # Add iconic tracks for other games
    other_tracks = [
        ("Yas Marina", "Full", f5.id),
        ("Prague", "Full", f5.id),
        ("Circuit of the Americas", "Full", f6.id),
        ("Rio de Janeiro", "Full", f6.id),
        ("Watkins Glen", "Full Circuit", f7.id),
        ("Dubai Autodrome", "Full", f7.id),
        ("Byron Bay", "Goliath", fh3.id),
        ("Edinburgh", "City Circuit", fh4.id),
        ("Horizon Mexico", "Goliath", fh5.id)
    ]
    for name, layout, game_id in other_tracks:
            db.add(models.Track(name=name, layout=layout, game_id=game_id))
            
    # Add Cars from the FM4 image
    fm4_cars = [
        ("Ferrari", "F430"),
        ("Lotus", "2-Eleven"),
        ("Porsche", "997 RS"),
        ("Audi", "R8 4.2"),
        ("Corvette", "C6 Z06"),
        ("Dodge", "Viper '03"),
        ("Mercedes", "C63 '12"),
        ("Bentley", "Cont SS")
    ]
    for make, model in fm4_cars:
        if not db.query(models.Car).filter(models.Car.make == make, models.Car.model == model, models.Car.game_id == f4.id).first():
            db.add(models.Car(make=make, model=model, game_id=f4.id))

    db.commit()
    db.close()

if __name__ == "__main__":
    seed_data()
    print("Database expanded and updated!")
