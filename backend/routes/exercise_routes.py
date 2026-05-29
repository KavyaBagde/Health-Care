from flask import Blueprint
from flask_jwt_extended import jwt_required

from models import ExerciseRecommendation
from utils.auth import current_user
from utils.response import success_response

exercise_bp = Blueprint("exercises", __name__, url_prefix="/api/exercises")


@exercise_bp.get("/recommended")
@jwt_required()
def recommended_exercises():
    user = current_user()
    recommendations = ExerciseRecommendation.query.filter_by(user_id=user.id).order_by(
        ExerciseRecommendation.created_at.desc()
    )
    data = [recommendation.to_dict() for recommendation in recommendations]
    return success_response(
        {
            "items": data,
            "warning": "Follow your care plan and start gently before any new exercise.",
        }
    )
