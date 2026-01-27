from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
import os
from .database import engine, Base
from .seeder import seed_data
from .migrate import migrate
from .routers import auth, laps, metadata, comments, stats, votes, admin, notifications, activities, garage, events

app = FastAPI(title="Forza Time Attack Hub API")

# Setup database and migrations on startup
@app.on_event("startup")
def startup_event():
    print("🎬 App starting up...")
    Base.metadata.create_all(bind=engine)
    migrate()
    seed_data()
    print("✅ Database is ready.")

# Configure CORS
origins = os.getenv("ALLOWED_ORIGINS", "http://localhost:3000,http://127.0.0.1:3000").split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static files
app.mount("/static", StaticFiles(directory="static"), name="static")

# Include routers
app.include_router(auth.router, prefix="/auth", tags=["Authentication"])
app.include_router(laps.router, prefix="/laps", tags=["Laps"])
app.include_router(metadata.router, prefix="/metadata", tags=["Metadata"])
app.include_router(comments.router, prefix="/comments", tags=["Comments"])
app.include_router(stats.router, prefix="/stats", tags=["Statistics"])
app.include_router(votes.router, prefix="/votes", tags=["Community Validation"])
app.include_router(notifications.router, prefix="/notifications", tags=["User Notifications"])
app.include_router(activities.router, prefix="/activities", tags=["Social Activity"])
app.include_router(garage.router, prefix="/garage", tags=["User Garage"])
app.include_router(events.router, prefix="/events", tags=["Season Events"])
app.include_router(admin.router, prefix="/admin", tags=["Administrator Content Management"])

@app.get("/")
async def root():
    return {"message": "Welcome to Forza Time Attack Hub API", "version": "1.0.0"}
