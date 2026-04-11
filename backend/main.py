from fastapi import FastAPI, WebSocket, WebSocketDisconnect
from fastapi.middleware.cors import CORSMiddleware
from pydantic import BaseModel, Field
from datetime import datetime
import math

app = FastAPI()
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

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

# ─── Temporary databases ────────────────────────────────────────────────────

users = []
meetups = []
rooms: dict = {}

# ─── Models ─────────────────────────────────────────────────────────────────

# Defines what data we expect from the frontend for a user
class User(BaseModel):
    name: str
    openness: float = Field(ge=-10, le=10)
    conscientiousness: float = Field(ge=-10, le=10)
    extraversion: float = Field(ge=-10, le=10)
    agreeableness: float = Field(ge=-10, le=10)
    neuroticism: float = Field(ge=-10, le=10)

# Defines what data we expect from the frontend for a meetup
class Meetup(BaseModel):
    user1_id: int       # the person requesting the meetup
    user2_id: int       # the person they were matched with
    location: str       # where they're meeting
    time: datetime      # when they're meeting

# ─── Helper functions ────────────────────────────────────────────────────────

# Calculates how compatible two users are
# Returns a number between 0 and 1 (1 = perfect match, 0 = total opposite)
def compatibility_score(traits1, traits2):
    total = 0
    for key in traits1:
        total += abs(traits1[key] - traits2[key])
    # Max possible difference per trait is 20 (-10 to 10)
    return 1 - (total / (len(traits1) * 20))

# ─── Routes ─────────────────────────────────────────────────────────────────

# Health check — confirms the backend is running
@app.get("/")
def read_root():
    return {"message": "Moot backend is running!"}

# Create a new user with Big Five traits
@app.post("/users")
def create_user(user: User):
    new_user = {
        "id": len(users) + 1,
        "name": user.name,
        "traits": {
            "openness": user.openness,
            "conscientiousness": user.conscientiousness,
            "extraversion": user.extraversion,
            "agreeableness": user.agreeableness,
            "neuroticism": user.neuroticism
        }
    }
    users.append(new_user)
    return {"message": "User created!", "user": new_user}

# Get a single user's profile by ID
@app.get("/users/{user_id}")
def get_user(user_id: int):
    for u in users:
        if u["id"] == user_id:
            return u
    return {"error": "User not found"}

# Get all users in the system
@app.get("/users")
def get_all_users():
    if len(users) == 0:
        return {"message": "No users yet!"}
    return users

# Find the best match for a user by ID
@app.get("/match/{user_id}")
def find_match(user_id: int):

    # Find the user
    user = None
    for u in users:
        if u["id"] == user_id:
            user = u
            break

    if user is None:
        return {"error": "User not found"}
    if len(users) < 2:
        return {"error": "Not enough users to match"}

    # Compare against all other users
    best_match = None
    best_score = -1

    for other in users:
        if other["id"] == user_id:
            continue
        score = compatibility_score(user["traits"], other["traits"])
        if score > best_score:
            best_score = score
            best_match = other

    return {
        "matched_with": best_match["name"],
        "matched_id": best_match["id"],
        "compatibility": round(best_score * 100, 1)
    }

# Schedule a meetup between two matched users
@app.post("/meetup")
def create_meetup(meetup_data: Meetup):

    user1 = None
    user2 = None
    for u in users:
        if u["id"] == meetup_data.user1_id:
            user1 = u
        if u["id"] == meetup_data.user2_id:
            user2 = u

    if user1 is None or user2 is None:
        return {"error": "One or both users not found"}

    new_meetup = {
        "id": len(meetups) + 1,
        "user1_id": meetup_data.user1_id,
        "user2_id": meetup_data.user2_id,
        "user1": user1["name"],
        "user2": user2["name"],
        "location": meetup_data.location,
        "time": meetup_data.time,
        "verified": False
    }

    meetups.append(new_meetup)
    return {"message": "Meetup scheduled!", "meetup": new_meetup}

# Get all meetups for a specific user by ID
@app.get("/meetup/{user_id}")
def get_meetups(user_id: int):
    user_meetups = []
    for m in meetups:
        # Now correctly comparing IDs to IDs (not names to IDs)
        if m["user1_id"] == user_id or m["user2_id"] == user_id:
            user_meetups.append(m)
    return user_meetups

# Verify that two users actually met in person
# Flips verified to True which triggers the face reveal
@app.post("/meetup/{meetup_id}/verify")
def verify_meetup(meetup_id: int):
    for meetup in meetups:
        if meetup["id"] == meetup_id:
            if meetup["verified"]:
                return {"message": "Meetup already verified!"}
            meetup["verified"] = True
            return {
                "message": "Meetup verified! Faces unlocked!",
                "meetup": meetup
            }
    return {"error": "Meetup not found"}

# ─── Chat (WebSocket) ────────────────────────────────────────────────────────

@app.websocket("/chat/{room_id}")
async def chat(websocket: WebSocket, room_id: str):
    await websocket.accept()

    # Add this connection to the room
    if room_id not in rooms:
        rooms[room_id] = []
    rooms[room_id].append(websocket)

    try:
        while True:
            # Wait for a message from this user
            data = await websocket.receive_text()

            # Send it to everyone else in the room
            for connection in rooms[room_id]:
                if connection != websocket:
                    await connection.send_text(data)
    except WebSocketDisconnect:
        # Remove this connection when they leave
        rooms[room_id].remove(websocket)