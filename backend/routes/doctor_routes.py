from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from controllers.auth_controller import build_auth_payload, register_user
from database import db
from models import Doctor, User
from utils.auth import role_required
from utils.response import error_response, success_response

doctor_bp = Blueprint("doctors", __name__, url_prefix="/api/doctors")


@doctor_bp.get("")
@jwt_required(optional=True)
def list_doctors():
    specialization = request.args.get("specialization")
    query = Doctor.query.filter_by(status="approved")
    if specialization:
        query = query.filter(Doctor.specialization.ilike(f"%{specialization}%"))
    doctors = query.all()
    return success_response([doctor.to_dict() for doctor in doctors])


@doctor_bp.get("/<int:doctor_id>")
@jwt_required(optional=True)
def get_doctor(doctor_id):
    doctor = Doctor.query.get_or_404(doctor_id)
    return success_response(doctor.to_dict())


@doctor_bp.post("/register")
def register_doctor():
    data = request.get_json() or {}
    if User.query.filter_by(email=(data.get("email") or "").lower()).first():
        return error_response("Email already registered", 409)
    user = register_user(data, role="doctor")
    doctor = Doctor(
        user_id=user.id,
        specialization=data["specialization"],
        experience=data["experience"],
        availability=data["availability"],
        consultation_fee=float(data.get("consultation_fee", 0)),
        status="pending",
    )
    db.session.add(doctor)
    db.session.commit()
    return success_response(
        {
            **build_auth_payload(user),
            "doctor": doctor.to_dict(),
        },
        "Doctor registered successfully",
        201,
    )


@doctor_bp.post("/admin-create")
@role_required("admin")
def admin_create_doctor():
    data = request.get_json() or {}
    if User.query.filter_by(email=(data.get("email") or "").lower()).first():
        return error_response("Email already registered", 409)

    user = register_user(data, role="doctor")
    doctor = Doctor(
        user_id=user.id,
        specialization=data["specialization"],
        experience=data["experience"],
        availability=data["availability"],
        consultation_fee=float(data.get("consultation_fee", 0)),
        status=data.get("status", "approved"),
    )
    db.session.add(doctor)
    db.session.commit()
    return success_response({"user": user.to_dict(), "doctor": doctor.to_dict()}, "Doctor created", 201)


@doctor_bp.put("/<int:doctor_id>/status")
@role_required("admin")
def update_doctor_status(doctor_id):
    doctor = Doctor.query.get_or_404(doctor_id)
    status = (request.get_json() or {}).get("status")
    if status not in {"approved", "rejected", "pending"}:
        return error_response("Invalid doctor status")
    doctor.status = status
    db.session.commit()
    return success_response(doctor.to_dict(), "Doctor status updated")
