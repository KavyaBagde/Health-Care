from flask import Blueprint
from flask_jwt_extended import jwt_required

from models import Appointment, Doctor
from services.stream_service import build_stream_session
from utils.auth import current_user
from utils.response import error_response, success_response

stream_bp = Blueprint("stream", __name__, url_prefix="/api/stream")


@stream_bp.get("/appointments/<int:appointment_id>/session")
@jwt_required()
def appointment_stream_session(appointment_id):
    user = current_user()
    appointment = Appointment.query.get_or_404(appointment_id)

    if user.role == "doctor":
        doctor = Doctor.query.filter_by(user_id=user.id).first()
        if not doctor or doctor.id != appointment.doctor_id:
            return error_response("Access denied", 403)
    elif user.role == "user":
        if appointment.patient_id != user.id:
            return error_response("Access denied", 403)
    elif user.role != "admin":
        return error_response("Access denied", 403)

    if appointment.status not in {"accepted", "completed"}:
        return error_response("Stream session is only available for accepted or completed appointments", 400)

    session = build_stream_session(appointment, user)
    if not session:
        return error_response("Stream is not configured on the backend. Add STREAM_API_KEY and STREAM_API_SECRET.", 503)
    return success_response(session)
