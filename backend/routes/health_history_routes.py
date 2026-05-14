from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from controllers.health_history_controller import clear_history_recommendations, upsert_history
from database import db
from models import Appointment, Doctor, HealthHistory
from utils.auth import current_user, role_required
from utils.response import error_response, success_response
from utils.upload import save_uploaded_file

health_history_bp = Blueprint("health_history", __name__, url_prefix="/api/health-history")


@health_history_bp.get("")
@jwt_required()
def list_history():
    user = current_user()
    histories = HealthHistory.query.filter_by(user_id=user.id).order_by(HealthHistory.created_at.desc()).all()
    return success_response([history.to_dict() for history in histories])


@health_history_bp.get("/all")
@role_required("doctor", "admin")
def list_all_history():
    user = current_user()
    if user.role == "admin":
        histories = HealthHistory.query.order_by(HealthHistory.created_at.desc()).all()
    else:
        doctor = Doctor.query.filter_by(user_id=user.id).first()
        patient_ids = [appointment.patient_id for appointment in Appointment.query.filter_by(doctor_id=doctor.id).all()] if doctor else []
        histories = HealthHistory.query.filter(HealthHistory.user_id.in_(patient_ids)).order_by(HealthHistory.created_at.desc()).all() if patient_ids else []
    return success_response([history.to_dict() for history in histories])


@health_history_bp.post("")
@jwt_required()
def create_history():
    user = current_user()
    history = upsert_history(None, request.get_json() or {}, user.id)
    return success_response(history.to_dict(), "Health history added", 201)


@health_history_bp.put("/<int:history_id>")
@jwt_required()
def update_history(history_id):
    user = current_user()
    history = HealthHistory.query.filter_by(id=history_id, user_id=user.id).first()
    if not history:
        return error_response("History record not found", 404)
    history = upsert_history(history, request.get_json() or {}, user.id)
    return success_response(history.to_dict(), "Health history updated")


@health_history_bp.delete("/<int:history_id>")
@jwt_required()
def delete_history(history_id):
    user = current_user()
    history = HealthHistory.query.filter_by(id=history_id, user_id=user.id).first()
    if not history:
        return error_response("History record not found", 404)
    clear_history_recommendations(history.id)
    db.session.delete(history)
    db.session.commit()
    return success_response(message="Health history deleted")


@health_history_bp.post("/upload-report")
@jwt_required()
def upload_report():
    file = request.files.get("report")
    if not file:
        return error_response("Report file is required")
    path = save_uploaded_file(file)
    return success_response({"report_file_path": path}, "Report uploaded", 201)
