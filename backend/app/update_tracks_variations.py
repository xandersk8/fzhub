from .database import SessionLocal, engine
from . import models, auth

def seed_data():
    db = SessionLocal()
    
    # Add Games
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

    # Add Tracks for FM4 with local images
    fm4_tracks = [
        ("Suzuka Circuit", "Full Circuit", "/static/tracks/suzuka.png"),
        ("Nürburgring Nordschleife", "Full Circuit", "/static/tracks/nurburgring.png"),
        ("Mazda Raceway Laguna Seca", "Full Circuit", "/static/tracks/laguna_seca.png"),
        ("Tsukuba Circuit", "Full Circuit", "/static/tracks/tsukuba.png"),
        ("Mugello Circuit", "Full Circuit", "/static/tracks/mugello.png"),
        ("Mount Panorama Circuit", "Bathurst", "/static/tracks/bathurst.png"),
    ]
    
    # Update all tracks that match the name (to handle variations like Full/Short/etc)
    for name, layout, img in fm4_tracks:
        all_variations = db.query(models.Track).filter(models.Track.name == name, models.Track.game_id == f4.id).all()
        for track in all_variations:
            track.image_url = img
            
    db.commit()
    db.close()

if __name__ == "__main__":
    seed_data()
    print("Tracks variations updated with images!")
