from datetime import datetime

from database import db


class ExerciseRecommendation(db.Model):
    __tablename__ = "exercise_recommendations"

    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey("users.id"), nullable=False)
    health_history_id = db.Column(db.Integer, db.ForeignKey("health_history.id"))
    exercise_title = db.Column(db.String(120), nullable=False)
    description = db.Column(db.Text, nullable=False)
    best_practices = db.Column(db.Text, nullable=False)
    difficulty_level = db.Column(db.String(50), nullable=False)
    duration = db.Column(db.String(50), nullable=False)
    created_at = db.Column(db.DateTime, default=datetime.utcnow, nullable=False)

    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "health_history_id": self.health_history_id,
            "exercise_title": self.exercise_title,
            "description": self.description,
            "best_practices": self.best_practices,
            "difficulty_level": self.difficulty_level,
            "duration": self.duration,
            "created_at": self.created_at.isoformat(),
        }
