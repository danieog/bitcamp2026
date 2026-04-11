from fastapi import FastAPI
from pydantic import BaseModel, Field

app = FastAPI()

# This is our temporary "database" (just a list for now)
users = []

# This defines what data we expect from the frontend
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
# generates for you. Since you don't have a frontend built yet, 
# this lets you:
    # See all your routes in one place
    # Send test data manually
    # Check if your backend is working correctly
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
# traits1 and traits2 are dictionaries of Big Five scores (e.g. {"openness": 0.8, ...})
def compatibility_score(traits1, traits2):
    total = 0  # start with 0 difference

    # Loop through each trait (openness, conscientiousness, etc.)
    for key in traits1:
        # abs() makes the difference always positive
        # e.g. 0.8 - 0.3 = 0.5, or 0.3 - 0.8 = -0.5 → abs gives 0.5
        total += abs(traits1[key] - traits2[key])

    # Divide total difference by number of traits to get average difference
    # Max possible difference per trait is 20 (-10 to 10)
    return 1 - (total / (len(traits1) * 20))


# This route takes a user_id in the URL
# e.g. visiting /match/1 will try to find a match for user with id 1
@app.get("/match/{user_id}")
def find_match(user_id: int):  # int means we expect a whole number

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

# This defines what data we expect for a meetup
class Meetup(BaseModel):
    user_id: int        # the person requesting the meetup
    match_id: int       # the person they were matched with
    location: str       # where they're meeting
    time: str           # when they're meeting

# This route creates a meetup between two matched users
@app.post("/meetup")
def create_meetup(meetup: Meetup):

    # Make sure both users actually exist
    user = None
    match = None
    for u in users:
        if u["id"] == meetup.user_id:
            user = u
        if u["id"] == meetup.match_id:
            match = u

    # If either user doesn't exist, return an error
    if user is None or match is None:
        return {"error": "One or both users not found"}

    # Create the meetup
    new_meetup = {
        "id": len(meetups) + 1,
        "user": user["name"],
        "match": match["name"],
        "location": meetup.location,
        "time": meetup.time,
        "verified": False   # starts as unverified until they actually meet
    }

    meetups.append(new_meetup)
    return {"message": "Meetup scheduled!", "meetup": new_meetup}