from flask_jwt_extended import create_access_token

from database import db
from models import User


def register_user(data, role="user"):
    user = User(
        name=data["name"],
        email=data["email"].lower(),
        age=data.get("age"),
        gender=data.get("gender"),
        phone=data.get("phone"),
        role=role,
    )
    user.set_password(data["password"])
    db.session.add(user)
    db.session.commit()
    return user


def build_auth_payload(user):
    token = create_access_token(identity=str(user.id))
    return {"token": token, "user": user.to_dict()}
