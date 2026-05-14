from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from controllers.appointment_controller import create_appointment
from database import db
from models import Appointment, Doctor
from utils.auth import current_user
from utils.response import error_response, success_response

appointment_bp = Blueprint("appointments", __name__, url_prefix="/api/appointments")


@appointment_bp.get("")
@jwt_required()
def list_appointments():
    user = current_user()
    if user.role == "doctor":
        doctor = Doctor.query.filter_by(user_id=user.id).first()
        appointments = Appointment.query.filter_by(doctor_id=doctor.id).all() if doctor else []
    elif user.role == "admin":
        appointments = Appointment.query.all()
    else:
        appointments = Appointment.query.filter_by(patient_id=user.id).all()
    return success_response([appointment.to_dict() for appointment in appointments])


@appointment_bp.post("")
@jwt_required()
def add_appointment():
    user = current_user()
    data = request.get_json() or {}
    doctor = Doctor.query.get(data.get("doctor_id"))
    if not doctor or doctor.status != "approved":
        return error_response("Doctor is not available for booking", 400)
    appointment = create_appointment(data, user.id)
    return success_response(appointment.to_dict(), "Appointment booked", 201)


@appointment_bp.put("/<int:appointment_id>/status")
@jwt_required()
def update_status(appointment_id):
    user = current_user()
    appointment = Appointment.query.get_or_404(appointment_id)
    if user.role == "doctor":
        doctor = Doctor.query.filter_by(user_id=user.id).first()
        if not doctor or appointment.doctor_id != doctor.id:
            return error_response("Access denied", 403)
    elif user.role != "admin":
        return error_response("Access denied", 403)

    status = (request.get_json() or {}).get("status")
    if status not in {"pending", "accepted", "rejected", "completed"}:
        return error_response("Invalid status")
    appointment.status = status
    db.session.commit()
    return success_response(appointment.to_dict(), "Appointment status updated")
