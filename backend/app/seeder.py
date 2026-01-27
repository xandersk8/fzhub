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
    
    # Add Tracks for FM4
    fm4_tracks = [
        ("Suzuka Circuit", "Full Circuit"),
        ("Nürburgring Nordschleife", "Full Circuit"),
        ("Mazda Raceway Laguna Seca", "Full Circuit"),
        ("Tsukuba Circuit", "Full Circuit"),
        ("Mugello Circuit", "Full Circuit"),
        ("Mount Panorama Circuit", "Bathurst"),
        ("Silverstone Circuit", "Grand Prix Circuit"),
        ("Circuit de la Sarthe", "Full Circuit"),
        ("Hockenheimring", "Full Circuit"),
        ("Road Atlanta", "Full Circuit"),
        ("Maple Valley Raceway", "Full Circuit"),
        ("Bernese Alps", "Festival Circuit"),
        ("Camino Viejo de Montserrat", "Full Circuit"),
        ("Iberian International Circuit", "Full Circuit"),
        ("Ladera Test Track", "Full Circuit"),
        ("Infineon Raceway", "Full Circuit"),
        ("Sebring International Raceway", "Full Circuit"),
        ("Fujimi Kaido", "Full Circuit"),
        ("Twin Ring Motegi", "Full Circuit"),
        ("Indianapolis Motor Speedway", "Full Circuit"),
        ("Road America", "Full Circuit"),
    ]
    
    # Sort tracks alphabetically
    fm4_tracks.sort()

    for name, layout in fm4_tracks:
        track = db.query(models.Track).filter(models.Track.name == name, models.Track.game_id == f4.id).first()
        if not track:
            db.add(models.Track(name=name, layout=layout, game_id=f4.id))
            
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
        if not db.query(models.Track).filter(models.Track.name == name, models.Track.game_id == game_id).first():
            db.add(models.Track(name=name, layout=layout, game_id=game_id))
            
    # Add Cars from FM4
    fm4_cars = [
        ("Ferrari", "F430"),
        ("Lotus", "2-Eleven"),
        ("Porsche", "997 RS"),
        ("Audi", "R8 4.2"),
        ("Corvette", "C6 Z06"),
        ("Dodge", "Viper '03"),
        ("Mercedes", "C63 '12"),
        ("Bentley", "Cont SS"),
        ("BMW", "M3 E92"),
        ("Nissan", "GT-R R35"),
        ("Mazda", "RX-7 FD"),
        ("Toyota", "Supra RZ"),
        ("Mitsubishi", "Lancer Evo X"),
        ("Subaru", "Impreza STI '08"),
        ("Ford", "GT '05"),
        ("Lamborghini", "Murcielago LP670"),
        ("Aston Martin", "DBS"),
        ("McLaren", "MP4-12C"),
        ("Pagani", "Zonda Cinque"),
        ("Koenigsegg", "Agera"),
    ]
    
    # Sort cars alphabetically by Make then Model
    fm4_cars.sort()

    for make, model in fm4_cars:
        if not db.query(models.Car).filter(models.Car.make == make, models.Car.model == model, models.Car.game_id == f4.id).first():
            db.add(models.Car(make=make, model=model, game_id=f4.id))

    db.commit()
    db.close()

if __name__ == "__main__":
    seed_data()
    print("Database expanded and updated!")
