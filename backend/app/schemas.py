from pydantic import BaseModel, EmailStr
from typing import Optional, List
from datetime import datetime

# User Schemas
class UserBase(BaseModel):
    username: str
    email: EmailStr

class UserCreate(UserBase):
    password: str

class User(UserBase):
    id: int
    avatar_url: Optional[str] = None
    is_active: bool
    is_admin: bool
    is_public: bool
    language: str
    created_at: datetime

class UserUpdate(BaseModel):
    username: Optional[str] = None
    email: Optional[str] = None
    is_public: Optional[bool] = None
    language: Optional[str] = None

class PasswordChange(BaseModel):
    old_password: Optional[str] = None # Optional for admins
    new_password: str

    class Config:
        from_attributes = True

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenData(BaseModel):
    username: Optional[str] = None

# Game Schemas
class GameBase(BaseModel):
    name: str

class Game(GameBase):
    id: int
    class Config:
        from_attributes = True

# Track Schemas
class TrackBase(BaseModel):
    name: str
    layout: Optional[str] = None
    image_url: Optional[str] = None
    game_id: int

class Track(TrackBase):
    id: int
    class Config:
        from_attributes = True

# Car Schemas
class CarBase(BaseModel):
    make: str
    model: str
    game_id: int

class Car(CarBase):
    id: int
    class Config:
        from_attributes = True

# Class Schemas
class CarClassBase(BaseModel):
    name: str

class CarClass(CarClassBase):
    id: int
    class Config:
        from_attributes = True

# Comment Schemas
class CommentBase(BaseModel):
    content: str

class CommentCreate(CommentBase):
    lap_id: int

class Comment(CommentBase):
    id: int
    user_id: int
    lap_id: int
    created_at: datetime
    username: Optional[str] = None # Added via router

    class Config:
        from_attributes = True

# Vote Schemas
class VoteBase(BaseModel):
    lap_id: int
    vote_type: str # upvote, report

class VoteCreate(VoteBase):
    pass

class Vote(VoteBase):
    id: int
    user_id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Lap Schemas
class LapBase(BaseModel):
    track_id: int
    car_id: int
    class_id: int
    lap_time: int
    lap_time_str: str
    type: str
    notes: Optional[str] = None
    screenshot_url: Optional[str] = None
    video_url: Optional[str] = None

class LapCreate(LapBase):
    pass

class Lap(LapBase):
    id: int
    user_id: int
    status: str
    is_highlighted: bool
    date: datetime
    created_at: datetime
    
    user: User
    track: Track
    car: Car
    car_class: CarClass
    comments: List[Comment] = []
    upvotes_count: int = 0
    reports_count: int = 0

    class Config:
        from_attributes = True

class RankingEntry(BaseModel):
    rank: int
    lap_id: int
    user_id: int
    username: str
    lap_time: int
    lap_time_str: str
    car_make: str
    car_model: str
    track_name: Optional[str] = None
    track_layout: Optional[str] = None
    video_url: Optional[str] = None
    status: str
    date: datetime
    medal: Optional[str] = None # gold, silver, bronze
    diff_to_first: Optional[str] = None

# Notification Schemas
class NotificationBase(BaseModel):
    title: str
    content: str
    link: Optional[str] = None

class Notification(NotificationBase):
    id: int
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

# Stats Schemas
class UserStats(BaseModel):
    total_laps: int
    best_lap_time: Optional[int]
    favorite_track: Optional[str]
    favorite_car: Optional[str]
    evolution_data: List[dict]
    medals_count: dict = {"gold": 0, "silver": 0, "bronze": 0}
    achievements: List[str] = []
