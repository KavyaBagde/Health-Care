from database import db
from models import ExerciseRecommendation, HealthHistory
from services.exercise_service import generate_recommendations_for_user


def upsert_history(history, data, user_id):
    if history is None:
        history = HealthHistory(user_id=user_id)
        db.session.add(history)

    history.cause_name = data["cause_name"]
    history.affected_duration = data["affected_duration"]
    history.diagnosed_by = data["diagnosed_by"]
    history.notes = data.get("notes")
    if data.get("report_file_path") is not None:
        history.report_file_path = data["report_file_path"]
    db.session.commit()

    recommendations = generate_recommendations_for_user(user_id)
    for recommendation in recommendations:
        if recommendation.id is None:
            db.session.add(recommendation)
    db.session.commit()

    return history


def clear_history_recommendations(history_id):
    ExerciseRecommendation.query.filter_by(health_history_id=history_id).delete()
    db.session.commit()
