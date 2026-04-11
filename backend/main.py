from fastapi import FastAPI
from pydantic import BaseModel

app = FastAPI()

# This is our temporary "database" (just a list for now)
users = []

# This defines what data we expect from the frontend
class User(BaseModel):
    name: str
    openness: float
    conscientiousness: float
    extraversion: float
    agreeableness: float
    neuroticism: float

@app.get("/")
def read_root():
    return {"message": "Moot backend is running!"}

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