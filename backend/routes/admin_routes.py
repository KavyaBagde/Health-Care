from flask import Blueprint
from sqlalchemy import func

from models import Appointment, Doctor, HealthHistory, User
from utils.auth import role_required
from utils.response import success_response

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


@admin_bp.get("/stats")
@role_required("admin")
def stats():
    total_users = User.query.filter_by(role="user").count()
    total_doctors = Doctor.query.count()
    total_appointments = Appointment.query.count()
    total_reports = HealthHistory.query.filter(HealthHistory.report_file_path.isnot(None)).count()
    appointment_status = (
        Appointment.query.with_entities(Appointment.status, func.count(Appointment.id))
        .group_by(Appointment.status)
        .all()
    )
    return success_response(
        {
            "totals": {
                "users": total_users,
                "doctors": total_doctors,
                "appointments": total_appointments,
                "reports": total_reports,
            },
            "appointment_status": [
                {"status": status, "count": count} for status, count in appointment_status
            ],
        }
    )


@admin_bp.get("/users")
@role_required("admin")
def users():
    return success_response([user.to_dict() for user in User.query.order_by(User.created_at.desc()).all()])


@admin_bp.get("/doctors")
@role_required("admin")
def doctors():
    return success_response([doctor.to_dict() for doctor in Doctor.query.all()])


@admin_bp.get("/appointments")
@role_required("admin")
def appointments():
    return success_response([appointment.to_dict() for appointment in Appointment.query.all()])


@admin_bp.get("/health-history")
@role_required("admin")
def health_history():
    return success_response([history.to_dict() for history in HealthHistory.query.order_by(HealthHistory.created_at.desc()).all()])
