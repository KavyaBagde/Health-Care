from database import db


class Doctor(db.Model):
    __tablename__ = "doctors"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), unique=True, nullable=False)
    specialization = db.Column(db.String(120), nullable=False)
    experience = db.Column(db.String(120), nullable=False)
    availability = db.Column(db.String(255), nullable=False)
    consultation_fee = db.Column(db.Float, nullable=False, default=0)
    status = db.Column(db.String(20), nullable=False, default="pending")

    user = db.relationship("User", back_populates="doctor_profile")

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "specialization": self.specialization,
            "experience": self.experience,
            "availability": self.availability,
            "consultation_fee": self.consultation_fee,
            "status": self.status,
            "user": self.user.to_dict() if self.user else None,
        }
