from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from sqlalchemy import create_engine, Column, Integer, String, Float, DateTime
from sqlalchemy.orm import DeclarativeBase, Session, sessionmaker
from datetime import datetime
import math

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
    name = Column(String, nullable=False)
    openness = Column(Float, nullable=False)
    conscientiousness = Column(Float, nullable=False)
    extraversion = Column(Float, nullable=False)
    agreeableness = Column(Float, nullable=False)
    neuroticism = Column(Float, nullable=False)


class MeetupModel(Base):
    __tablename__ = "meetups"

    id = Column(Integer, primary_key=True, index=True)
    user1_id = Column(Integer, nullable=False)
    user2_id = Column(Integer, nullable=False)
    location = Column(String, nullable=False)
    time = Column(DateTime, nullable=False)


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
    openness: float = Field(ge=-10, le=10)
    conscientiousness: float = Field(ge=-10, le=10)
    extraversion: float = Field(ge=-10, le=10)
    agreeableness: float = Field(ge=-10, le=10)
    neuroticism: float = Field(ge=-10, le=10)

# What we send back when returning a user
class UserResponse(BaseModel):
    id: int
    name: str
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
    location: str
    time: datetime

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


@app.get("/")
def read_root():
    return {"message": "Moot backend is running!"}


# =========================================================
# USER ROUTES
# =========================================================

@app.post("/users", response_model=UserResponse)
def create_user(user: UserCreate, db: Session = Depends(get_db)):
    """Create a new user and save them to the database."""
    db_user = UserModel(
        name=user.name,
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


@app.get("/users", response_model=list[UserResponse])
def get_all_users(db: Session = Depends(get_db)):
    """Return all users in the database."""
    users = db.query(UserModel).all()
    if not users:
        return []
    return users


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
        location=meetup_data.location,
        time=meetup_data.time,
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

    meetups = db.query(MeetupModel).filter(
        (MeetupModel.user1_id == user_id) | (MeetupModel.user2_id == user_id)
    ).all()
    return meetups