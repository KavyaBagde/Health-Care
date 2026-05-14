from models import ExerciseRecommendation, HealthHistory


RULES = {
    "back pain": [
        {
            "exercise_title": "Gentle Stretching",
            "description": "Daily lower back and hamstring stretching to reduce stiffness.",
            "best_practices": "Move slowly, maintain posture, and stop if pain increases.",
            "difficulty_level": "Easy",
            "duration": "15 min",
        },
        {
            "exercise_title": "Posture Correction Yoga",
            "description": "Simple yoga poses focused on spine alignment and mobility.",
            "best_practices": "Use a mat, avoid jerky movement, and breathe evenly.",
            "difficulty_level": "Moderate",
            "duration": "20 min",
        },
    ],
    "diabetes": [
        {
            "exercise_title": "Brisk Walking",
            "description": "Improves blood sugar control and daily activity levels.",
            "best_practices": "Walk after meals, wear supportive footwear, and stay hydrated.",
            "difficulty_level": "Easy",
            "duration": "30 min",
        }
    ],
    "obesity": [
        {
            "exercise_title": "Light Cardio Routine",
            "description": "Beginner cardio focused on sustainable calorie burn.",
            "best_practices": "Start gradually, combine with food tracking, and monitor breathing.",
            "difficulty_level": "Moderate",
            "duration": "25 min",
        }
    ],
    "stress": [
        {
            "exercise_title": "Breathing and Meditation",
            "description": "Guided breathing exercises and short mindfulness practice.",
            "best_practices": "Practice in a quiet place and keep a steady rhythm.",
            "difficulty_level": "Easy",
            "duration": "10 min",
        }
    ],
    "heart issue": [
        {
            "exercise_title": "Low Intensity Walking",
            "description": "A gentle walk plan designed for low exertion recovery support.",
            "best_practices": "Only proceed with medical approval and stop with chest discomfort.",
            "difficulty_level": "Easy",
            "duration": "15 min",
        }
    ],
}


def generate_recommendations_for_user(user_id):
    histories = HealthHistory.query.filter_by(user_id=user_id).all()
    recommendations = []

    for history in histories:
        cause_lower = history.cause_name.lower()
        for rule, entries in RULES.items():
            if rule in cause_lower:
                for entry in entries:
                    exists = ExerciseRecommendation.query.filter_by(
                        user_id=user_id,
                        health_history_id=history.id,
                        exercise_title=entry["exercise_title"],
                    ).first()
                    if exists:
                        recommendations.append(exists)
                        continue
                    recommendation = ExerciseRecommendation(
                        user_id=user_id,
                        health_history_id=history.id,
                        **entry,
                    )
                    recommendations.append(recommendation)
    return recommendations
