from flask import Blueprint

from models import HealthHistory, MedicineReminder, User
from utils.auth import role_required
from utils.response import success_response

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")


@admin_bp.get("/stats")
@role_required("admin")
def stats():
    total_users = User.query.filter_by(role="user").count()
    total_reminders = MedicineReminder.query.count()
    active_reminders = MedicineReminder.query.filter_by(is_active=True).count()
    total_reports = HealthHistory.query.filter(HealthHistory.report_file_path.isnot(None)).count()

    return success_response(
        {
            "totals": {
                "users": total_users,
                "reminders": total_reminders,
                "active_reminders": active_reminders,
                "reports": total_reports,
            },
            "reminder_status": [
                {"status": "active", "count": active_reminders},
                {"status": "inactive", "count": max(total_reminders - active_reminders, 0)},
            ],
        }
    )


@admin_bp.get("/users")
@role_required("admin")
def users():
    items = User.query.filter_by(role="user").order_by(User.created_at.desc()).all()
    return success_response([user.to_dict() for user in items])


@admin_bp.get("/medicines")
@role_required("admin")
def medicines():
    reminders = MedicineReminder.query.order_by(MedicineReminder.start_date.desc(), MedicineReminder.id.desc()).all()
    payload = []
    for reminder in reminders:
        item = reminder.to_dict()
        user = User.query.get(reminder.user_id)
        item["user"] = user.to_dict() if user else None
        payload.append(item)
    return success_response(payload)


@admin_bp.get("/health-history")
@role_required("admin")
def health_history():
    histories = HealthHistory.query.order_by(HealthHistory.created_at.desc()).all()
    return success_response([history.to_dict() for history in histories])
