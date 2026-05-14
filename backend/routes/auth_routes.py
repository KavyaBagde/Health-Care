from flask import Blueprint, request
from flask_jwt_extended import get_jwt_identity, jwt_required

from controllers.auth_controller import build_auth_payload, register_user
from models import Doctor, User
from utils.response import error_response, success_response

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")


@auth_bp.post("/register")
def register():
    data = request.get_json() or {}
    required = ["name", "email", "password"]
    if any(not data.get(field) for field in required):
        return error_response("Name, email, and password are required")

    if User.query.filter_by(email=data["email"].lower()).first():
        return error_response("Email already registered", 409)

    user = register_user(data)
    return success_response(build_auth_payload(user), "Registered successfully", 201)


@auth_bp.post("/login")
def login():
    data = request.get_json() or {}
    user = User.query.filter_by(email=(data.get("email") or "").lower()).first()
    if not user or not user.check_password(data.get("password", "")):
        return error_response("Invalid email or password", 401)

    if user.role == "doctor":
        doctor = Doctor.query.filter_by(user_id=user.id).first()
        if doctor and doctor.status != "approved":
            return error_response("Doctor account is awaiting admin approval", 403)

    return success_response(build_auth_payload(user), "Login successful")


@auth_bp.get("/me")
@jwt_required()
def me():
    user = User.query.get(int(get_jwt_identity()))
    return success_response(user.to_dict())
