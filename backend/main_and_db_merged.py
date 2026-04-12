from fastapi import FastAPI, Depends, HTTPException, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime, Boolean
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from datetime import datetime
import hashlib
import math

"""
Testing values:

{
  "name": "Alex",
  "openness": 8,
  "conscientiousness": 6,
  "extraversion": -4,
  "agreeableness": 7,
  "neuroticism": -3
}

{
  "name": "Jordan",
  "openness": 7,
  "conscientiousness": -5,
  "extraversion": 5,
  "agreeableness": 8,
  "neuroticism": 2
}

{
  "user1_id": 1,
  "user2_id": 2,
  "location": "Campus Center",
  "time": "2026-04-11T19:00:00"
}
"""

# =========================================================
# DATABASE SETUP
# =========================================================

# This creates (or connects to) a local file called moot.db
# The file will appear in the same folder you run this from
DATABASE_URL = "sqlite:///./moot.db"

engine = create_engine(
    DATABASE_URL,
    connect_args={"check_same_thread": False}  # needed for SQLite + FastAPI
)

# SessionLocal is a factory that creates database sessions
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base is the parent class all our database models inherit from
class Base(DeclarativeBase):
    pass


# =========================================================
# DATABASE MODELS (these define your actual tables)
# =========================================================

class UserModel(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, nullable=False)               # display name shown to others
    username = Column(String, unique=True, nullable=True)  # unique login handle
    password = Column(String, nullable=True)            # sha256 hash of password
    openness = Column(Float, nullable=False)
    conscientiousness = Column(Float, nullable=False)
    extraversion = Column(Float, nullable=False)
    agreeableness = Column(Float, nullable=False)
    neuroticism = Column(Float, nullable=False)

# NOTE: If you're upgrading from a schema without username/password, delete moot.db
# and let this file recreate it. SQLite won't add columns to existing tables.


class MeetupModel(Base):
    __tablename__ = "meetups"

    id = Column(Integer, primary_key=True, index=True)
    user1_id = Column(Integer, nullable=False)
    user2_id = Column(Integer, nullable=False)
    user1_name = Column(String, nullable=False)     # stored for quick display without extra lookup
    user2_name = Column(String, nullable=False)
    location = Column(String, nullable=False)
    time = Column(DateTime, nullable=False)
    verified = Column(Boolean, default=False)       # flips to True after in-person meetup — triggers face reveal


# This creates the tables in moot.db if they don't exist yet
# Safe to call every time — it won't overwrite existing data
Base.metadata.create_all(bind=engine)


# =========================================================
# DEPENDENCY: gives each request its own DB session,
# and closes it cleanly when the request is done
# =========================================================

def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


# =========================================================
# PYDANTIC SCHEMAS (used for request/response validation)
# =========================================================

# What we expect when creating a user
class UserCreate(BaseModel):
    name: str
    username: str
    password: str
    openness: float = Field(ge=-10, le=10)
    conscientiousness: float = Field(ge=-10, le=10)
    extraversion: float = Field(ge=-10, le=10)
    agreeableness: float = Field(ge=-10, le=10)
    neuroticism: float = Field(ge=-10, le=10)

# What we expect when logging in
class LoginRequest(BaseModel):
    username: str
    password: str

# What we send back when returning a user
class UserResponse(BaseModel):
    id: int
    name: str
    username: str | None = None
    openness: float
    conscientiousness: float
    extraversion: float
    agreeableness: float
    neuroticism: float

    class Config:
        from_attributes = True  # lets Pydantic read SQLAlchemy model fields

# What we expect when creating a meetup
class MeetupCreate(BaseModel):
    user1_id: int
    user2_id: int
    location: str
    time: datetime

# What we send back when returning a meetup
class MeetupResponse(BaseModel):
    id: int
    user1_id: int
    user2_id: int
    user1_name: str
    user2_name: str
    location: str
    time: datetime
    verified: bool

    class Config:
        from_attributes = True


# =========================================================
# COMPATIBILITY LOGIC
# =========================================================

def get_traits(user: UserModel) -> dict:
    """Pull Big Five scores from a UserModel into a plain dict."""
    return {
        "openness": user.openness,
        "conscientiousness": user.conscientiousness,
        "extraversion": user.extraversion,
        "agreeableness": user.agreeableness,
        "neuroticism": user.neuroticism,
    }

def compatibility_score(traits1: dict, traits2: dict) -> float:
    """
    Calculates how compatible two users are based on Big Five traits.
    Returns a score from 0.0 (totally incompatible) to 1.0 (perfect match).
    Each trait ranges from -10 to 10, so max difference per trait is 20.
    """
    total = 0
    for key in traits1:
        total += abs(traits1[key] - traits2[key])
    return 1 - (total / (len(traits1) * 20))


# =========================================================
# APP
# =========================================================

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

# In-memory store for active WebSocket chat connections
# Keys are room_id strings, values are lists of connected WebSockets
# This does not need to be in the database — connections only exist while the server is running
rooms: dict = {}


@app.get("/")
def read_root():
    return {"message": "Moot backend is running!"}


# =========================================================
# USER ROUTES
# =========================================================

@app.post("/users", response_model=UserResponse)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    """Create a new user and save them to the database."""
    # Check for duplicate username
    if db.query(UserModel).filter(UserModel.username == user.username).first():
        raise HTTPException(status_code=409, detail="Username already taken")

    hashed_pw = hashlib.sha256(user.password.encode()).hexdigest()
    db_user = UserModel(
        name=user.name,
        username=user.username,
        password=hashed_pw,
        openness=user.openness,
        conscientiousness=user.conscientiousness,
        extraversion=user.extraversion,
        agreeableness=user.agreeableness,
        neuroticism=user.neuroticism,
    )
    db.add(db_user)       # stage the new user
    db.commit()           # write to the database
    db.refresh(db_user)   # reload so we get the auto-generated id
    return db_user


@app.post("/login", response_model=UserResponse)
def login(req: LoginRequest, db: Session = Depends(get_db)):
    """Authenticate a user by username and password."""
    hashed_pw = hashlib.sha256(req.password.encode()).hexdigest()
    user = db.query(UserModel).filter(
        UserModel.username == req.username,
        UserModel.password == hashed_pw,
    ).first()
    if not user:
        raise HTTPException(status_code=401, detail="Invalid username or password")
    return user


@app.get("/users", response_model=list[UserResponse])
def get_all_users(db: Session = Depends(get_db)):
    """Return all users in the database."""
    return db.query(UserModel).all()


@app.get("/users/{user_id}", response_model=UserResponse)
def get_user(user_id: int, db: Session = Depends(get_db)):
    """Return a single user's profile by their ID."""
    user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# =========================================================
# MATCHING ROUTE
# =========================================================

@app.get("/match/{user_id}")
def find_match(user_id: int, db: Session = Depends(get_db)):
    """
    Find the best friendship match for a given user
    based on Big Five personality compatibility.
    """
    user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    others = db.query(UserModel).filter(UserModel.id != user_id).all()
    if not others:
        return {"error": "Not enough users to match"}

    user_traits = get_traits(user)
    best_match = None
    best_score = -1

    for other in others:
        score = compatibility_score(user_traits, get_traits(other))
        if score > best_score:
            best_score = score
            best_match = other

    return {
        "matched_with": best_match.name,
        "matched_id": best_match.id,
        "compatibility": round(best_score * 100, 1)
    }


# =========================================================
# MEETUP ROUTES
# =========================================================

@app.post("/meetup", response_model=MeetupResponse)
def create_meetup(meetup_data: MeetupCreate, db: Session = Depends(get_db)):
    """Schedule a meetup between two users."""
    # Make sure both users actually exist
    user1 = db.query(UserModel).filter(UserModel.id == meetup_data.user1_id).first()
    user2 = db.query(UserModel).filter(UserModel.id == meetup_data.user2_id).first()

    if not user1:
        raise HTTPException(status_code=404, detail=f"User {meetup_data.user1_id} not found")
    if not user2:
        raise HTTPException(status_code=404, detail=f"User {meetup_data.user2_id} not found")

    new_meetup = MeetupModel(
        user1_id=meetup_data.user1_id,
        user2_id=meetup_data.user2_id,
        user1_name=user1.name,      # store names directly so they're easy to display
        user2_name=user2.name,
        location=meetup_data.location,
        time=meetup_data.time,
        verified=False,             # unverified until both users confirm they met
    )
    db.add(new_meetup)
    db.commit()
    db.refresh(new_meetup)
    return new_meetup


@app.get("/meetup/{user_id}", response_model=list[MeetupResponse])
def get_meetups(user_id: int, db: Session = Depends(get_db)):
    """Return all meetups involving a given user."""
    user = db.query(UserModel).filter(UserModel.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")

    return db.query(MeetupModel).filter(
        (MeetupModel.user1_id == user_id) | (MeetupModel.user2_id == user_id)
    ).all()


@app.post("/meetup/{meetup_id}/verify", response_model=MeetupResponse)
def verify_meetup(meetup_id: int, db: Session = Depends(get_db)):
    """
    Mark a meetup as verified after both users have met in person.
    This triggers the face reveal on the frontend.
    """
    meetup = db.query(MeetupModel).filter(MeetupModel.id == meetup_id).first()

    if not meetup:
        raise HTTPException(status_code=404, detail="Meetup not found")
    if meetup.verified:
        return meetup   # already verified, just return it — no need to error

    meetup.verified = True
    db.commit()
    db.refresh(meetup)
    return meetup


# =========================================================
# CHAT (WebSocket)
# =========================================================

@app.websocket("/chat/{room_id}")
async def chat(websocket: WebSocket, room_id: str):
    """
    Real-time chat between two matched users.
    room_id should be a unique identifier for the pair — e.g. "1-2" for users 1 and 2.
    Messages are broadcast to everyone else in the same room.
    """
    await websocket.accept()

    # Add this connection to the room
    if room_id not in rooms:
        rooms[room_id] = []
    rooms[room_id].append(websocket)

    try:
        while True:
            # Wait for a message from this user
            data = await websocket.receive_text()

            # Broadcast it to everyone else in the room
            for connection in rooms[room_id]:
                if connection != websocket:
                    await connection.send_text(data)

    except WebSocketDisconnect:
        # Clean up when the user disconnects
        rooms[room_id].remove(websocket)

        # If the room is now empty, remove it entirely
        if not rooms[room_id]:
            del rooms[room_id]
