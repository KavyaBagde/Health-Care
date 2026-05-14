from datetime import datetime

from database import db


class HealthHistory(db.Model):
    __tablename__ = "health_history"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    cause_name = db.Column(db.String(120), nullable=False)
    affected_duration = db.Column(db.String(120), nullable=False)
    diagnosed_by = db.Column(db.String(120), nullable=False)
    report_file_path = db.Column(db.String(255))
    notes = db.Column(db.Text)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "cause_name": self.cause_name,
            "affected_duration": self.affected_duration,
            "diagnosed_by": self.diagnosed_by,
            "report_file_path": self.report_file_path,
            "notes": self.notes,
            "created_at": self.created_at.isoformat(),
        }
