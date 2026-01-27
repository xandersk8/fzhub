from sqlalchemy import Column, Integer, String, Float, ForeignKey, DateTime, Boolean, Text
from sqlalchemy.orm import relationship
from sqlalchemy.sql import func
from .database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    username = Column(String, unique=True, index=True)
    email = Column(String, unique=True, index=True)
    hashed_password = Column(String)
    avatar_url = Column(String, nullable=True)
    is_active = Column(Boolean, default=True)
    is_admin = Column(Boolean, default=False)
    is_public = Column(Boolean, default=True)
    language = Column(String, default="pt-br")
    xp = Column(Integer, default=0)
    level = Column(Integer, default=1)
    title = Column(String, default="Piloto Estreante")
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    laps = relationship("Lap", back_populates="user")
    garage_items = relationship("GarageItem", back_populates="user")

class Game(Base):
    __tablename__ = "games"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True)
    
    tracks = relationship("Track", back_populates="game")
    cars = relationship("Car", back_populates="game")

class Track(Base):
    __tablename__ = "tracks"

    id = Column(Integer, primary_key=True, index=True)
    game_id = Column(Integer, ForeignKey("games.id"))
    name = Column(String)
    layout = Column(String, nullable=True)
    image_url = Column(String, nullable=True)
    target_gold = Column(Integer, nullable=True) # in ms
    target_silver = Column(Integer, nullable=True)
    target_bronze = Column(Integer, nullable=True)

    game = relationship("Game", back_populates="tracks")
    laps = relationship("Lap", back_populates="track")

class CarClass(Base):
    __tablename__ = "car_classes"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True) # D, C, B, A, S, R...

    laps = relationship("Lap", back_populates="car_class")

class Car(Base):
    __tablename__ = "cars"

    id = Column(Integer, primary_key=True, index=True)
    game_id = Column(Integer, ForeignKey("games.id"))
    make = Column(String)
    model = Column(String)

    game = relationship("Game", back_populates="cars")
    laps = relationship("Lap", back_populates="car")

class Lap(Base):
    __tablename__ = "laps"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    track_id = Column(Integer, ForeignKey("tracks.id"))
    car_id = Column(Integer, ForeignKey("cars.id"))
    class_id = Column(Integer, ForeignKey("car_classes.id"))
    
    lap_time = Column(Integer) # in milliseconds
    lap_time_str = Column(String) # e.g. 1:23.456
    
    type = Column(String) # Hotlap, Time Attack
    date = Column(DateTime(timezone=True), server_default=func.now())
    notes = Column(Text, nullable=True)
    screenshot_url = Column(String, nullable=True)
    video_url = Column(String, nullable=True)
    
    status = Column(String, default="pending") # pending, validated, rejected
    is_highlighted = Column(Boolean, default=False)
    setup_data = Column(Text, nullable=True) # JSON or descriptive text
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="laps")
    track = relationship("Track", back_populates="laps")
    car = relationship("Car", back_populates="laps")
    car_class = relationship("CarClass", back_populates="laps")
    comments = relationship("Comment", back_populates="lap")
    votes = relationship("Vote", back_populates="lap")

class Comment(Base):
    __tablename__ = "comments"

    id = Column(Integer, primary_key=True, index=True)
    lap_id = Column(Integer, ForeignKey("laps.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    content = Column(Text)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    lap = relationship("Lap", back_populates="comments")
    user = relationship("User")

class Vote(Base):
    __tablename__ = "votes"

    id = Column(Integer, primary_key=True, index=True)
    lap_id = Column(Integer, ForeignKey("laps.id"))
    user_id = Column(Integer, ForeignKey("users.id"))
    vote_type = Column(String) # upvote, report
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    lap = relationship("Lap", back_populates="votes")
    user = relationship("User")

class Notification(Base):
    __tablename__ = "notifications"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    title = Column(String)
    content = Column(Text)
    link = Column(String, nullable=True) # e.g. /laps/45
    is_read = Column(Boolean, default=False)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")

class Activity(Base):
    __tablename__ = "activities"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    type = Column(String) # lap_posted, medal_earned, record_broken
    content = Column(String)
    lap_id = Column(Integer, ForeignKey("laps.id"), nullable=True)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User")
    lap = relationship("Lap")

class GarageItem(Base):
    __tablename__ = "garage_items"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"))
    car_id = Column(Integer, ForeignKey("cars.id"))
    description = Column(String, nullable=True)
    image_url = Column(String)
    created_at = Column(DateTime(timezone=True), server_default=func.now())

    user = relationship("User", back_populates="garage_items")
    car = relationship("Car")

class Event(Base):
    __tablename__ = "events"

    id = Column(Integer, primary_key=True, index=True)
    track_id = Column(Integer, ForeignKey("tracks.id"))
    class_id = Column(Integer, ForeignKey("car_classes.id"))
    title = Column(String)
    description = Column(Text)
    start_date = Column(DateTime(timezone=True))
    end_date = Column(DateTime(timezone=True))
    is_active = Column(Boolean, default=True)

    track = relationship("Track")
    car_class = relationship("CarClass")
