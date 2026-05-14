from database import db


class MedicineReminder(db.Model):
    __tablename__ = "medicine_reminders"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    medicine_name = db.Column(db.String(120), nullable=False)
    dose_amount = db.Column(db.String(80), nullable=False)
    meal_timing = db.Column(db.String(20), nullable=False)
    time_of_day = db.Column(db.String(120), nullable=False)
    repeat_type = db.Column(db.String(30), nullable=False)
    custom_days = db.Column(db.String(120))
    start_date = db.Column(db.String(20), nullable=False)
    end_date = db.Column(db.String(20))
    is_active = db.Column(db.Boolean, default=True, nullable=False)

    def to_dict(self):
        times = [item.strip() for item in (self.time_of_day or "").split(",") if item.strip()]
        return {
            "id": self.id,
            "user_id": self.user_id,
            "medicine_name": self.medicine_name,
            "dose_amount": self.dose_amount,
            "meal_timing": self.meal_timing,
            "time_of_day": times,
            "repeat_type": self.repeat_type,
            "custom_days": self.custom_days,
            "start_date": self.start_date,
            "end_date": self.end_date,
            "is_active": self.is_active,
        }
