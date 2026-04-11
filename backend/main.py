from fastapi import FastAPI
from pydantic import BaseModel, Field
import socketio

# Create the socket server (handles real-time chat)
sio = socketio.AsyncServer(async_mode="asgi", cors_allowed_origins="*")

# Wrap FastAPI with socket server
socket_app = socketio.ASGIApp(sio)

"""
There are the testing values we will be using
to see if everything runs/functions correctly.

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
  "user_id": 1,
  "match_id": 2,
  "location": "Campus Center",
  "time": "7:00 PM"
}
"""

app = FastAPI()
app.mount("/ws", socket_app)  # chat lives at /ws

# This is our temporary "database" (just a list for now)
users = []

# This defines what data we expect from the frontend (traits and values b/w -10 to 10)
class User(BaseModel):
    name: str
    openness: float = Field(ge=-10, le=10)
    conscientiousness: float = Field(ge=-10, le=10)
    extraversion: float = Field(ge=-10, le=10)
    agreeableness: float = Field(ge=-10, le=10)
    neuroticism: float = Field(ge=-10, le=10)

# For http://localhost:8000 
# This is the actual API
# it's what the frontend talks to.
# When the app sends data, it goes here.
@app.get("/")
def read_root():
    return {"message": "Moot backend is running!"}

# For http://localhost:8000/docs
# This is a testing playground that FastAPI automatically 
# generates. Since we don't have a frontend built yet, 
# this lets us:
    # See all our routes in one place
    # Send test data manually
    # Check if our backend is working correctly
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






import math  # math library (not used yet but useful later)

# This function calculates how compatible two users are
def compatibility_score(traits1, traits2):
    total = 0

    for key in traits1:
        total += abs(traits1[key] - traits2[key])

    # The max possible difference per trait is 20
    # because the range is -10 to 10
    # Multiplying by the number of traits gives the worst possible total score
    # Dividing by that keeps the result between 0 and 1
    # Subtracting from 1 flips it so 1.0 = perfect match, 0.0 = total opposite
    # This will be converted to a percentage
    return 1 - (total / (len(traits1) * 20))


# This route takes a user_id in the URL
# e.g. visiting /match/1 will try to find a match for user with id 1
@app.get("/match/{user_id}")
def find_match(user_id: int): 

    # Step 1 — Find the user with the matching id
    user = None  # start with nothing
    for u in users:  # loop through every user in our list
        if u["id"] == user_id:  # if this user's id matches what we're looking for
            user = u  # save them
            break  # stop looping, we found them

    # If we looped through everyone and found nobody, return an error
    if user is None:
        return {"error": "User not found"}

    # If there's only 1 user in the system, nobody to match with
    if len(users) < 2:
        return {"error": "Not enough users to match"}

    # Step 2 — Compare this user against everyone else
    best_match = None   # will hold the best match we find
    best_score = -1     # start with impossible score so any real score beats it

    for other in users:  # loop through every user again
        if other["id"] == user_id:  # skip yourself
            continue

        # Calculate compatibility between our user and this other person
        score = compatibility_score(user["traits"], other["traits"])

        # If this person is a better match than whoever we found before, save them
        if score > best_score:
            best_score = score
            best_match = other

    # Step 3 — Return the best match
    return {
        "matched_with": best_match["name"],
        # round to 1 decimal, multiply by 100 to show as percentage
        # e.g. 0.876 → 87.6%
        "compatibility": round(best_score * 100, 1)
    }





# This route returns a single user's profile by their ID
# e.g. visiting /users/1 returns Alex's profile
@app.get("/users/{user_id}")
def get_user(user_id: int):  # int means we expect a whole number

    # Loop through all users to find the one with the matching ID
    for u in users:
        if u["id"] == user_id:
            return u  # found them, send back their profile

    # If we looped through everyone and found nobody, return an error
    return {"error": "User not found"}





# This route returns ALL users in the system
# e.g. visiting /users returns everyone's profile
@app.get("/users")
def get_all_users():
    
    # If there are no users yet, return a helpful message
    if len(users) == 0:
        return {"message": "No users yet!"}
    
    # Otherwise return the whole list
    return users





# This stores all meetups
meetups = []

from datetime import datetime

# This defines what data we expect for a meetup
class Meetup(BaseModel):
    user1_id: int       # the person requesting the meetup
    user2_id: int       # the person they were matched with
    location: str       # where they're meeting
    time: datetime      # when they're meeting (proper date and time format)

# This route creates a meetup between two matched users
@app.post("/meetup")
def create_meetup(meetup_data: Meetup):

    # Make sure both users actually exist
    user1 = None
    user2 = None
    for u in users:
        if u["id"] == meetup_data.user1_id:
            user1 = u
        if u["id"] == meetup_data.user2_id:
            user2 = u

    # If either user doesn't exist, return an error
    if user1 is None or user2 is None:
        return {"error": "One or both users not found"}

    # Create the meetup
    new_meetup = {
        "id": len(meetups) + 1,
        "user1": user1["name"],
        "user2": user2["name"],
        "location": meetup_data.location,
        "time": meetup_data.time,
        "verified": False   # starts as unverified until they actually meet
    }

    meetups.append(new_meetup)
    return {"message": "Meetup scheduled!", "meetup": new_meetup}

# This route returns all meetups for a specific user
# e.g. visiting /meetup/1 returns all meetups for user with id 1
@app.get("/meetup/{user_id}")
def get_meetups(user_id: int):
    user_meetups = []

    # Check user1_id and user2_id from the original meetup data
    for m in meetups:
        if m["user1"] == user_id or m["user2"] == user_id:
            user_meetups.append(m)
    return user_meetups

# This route verifies that two users actually met in person
# e.g. visiting /meetup/1/verify will verify meetup with id 1
@app.post("/meetup/{meetup_id}/verify")
def verify_meetup(meetup_id: int):

    for meetup in meetups:
        if meetup["id"] == meetup_id:

            # Check if it's already verified
            if meetup["verified"]:
                return {"message": "Meetup already verified!"}

            # Flip verified to True
            meetup["verified"] = True

            return {
                "message": "Meetup verified! Faces unlocked!",
                "meetup": meetup
            }

    return {"error": "Meetup not found"}







# This stores all chat messages
messages = []

# When a user connects to chat
@sio.event
async def connect(sid, environ):
    print(f"User connected: {sid}")

# When a user joins a match's chat room
@sio.event
async def join_room(sid, data):
    # data should contain match_id e.g. {"match_id": 1}
    room = str(data["match_id"])
    await sio.enter_room(sid, room)
    await sio.emit("status", {"message": "Joined chat room!"}, to=sid)

# When a user sends a message
@sio.event
async def send_message(sid, data):
    # data should contain match_id, sender name, and message
    # e.g. {"match_id": 1, "sender": "Alex", "message": "Hey!"}
    room = str(data["match_id"])
    
    # Save the message
    new_message = {
        "sender": data["sender"],
        "message": data["message"],
        "match_id": data["match_id"]
    }
    messages.append(new_message)

    # Send message to everyone in the room
    await sio.emit("receive_message", new_message, room=room)

# When a user disconnects
@sio.event
async def disconnect(sid):
    print(f"User disconnected: {sid}")