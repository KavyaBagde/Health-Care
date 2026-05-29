import os

from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager

from config import Config
from database import db
from models import AIChat, ExerciseRecommendation, HealthHistory, MedicineReminder, User
from routes.admin_routes import admin_bp
from routes.auth_routes import auth_bp
from routes.chatbot_routes import chatbot_bp
from routes.exercise_routes import exercise_bp
from routes.health_history_routes import health_history_bp
from routes.medicine_routes import medicine_bp

jwt = JWTManager()


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    db.init_app(app)
    jwt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    app.register_blueprint(auth_bp)
    app.register_blueprint(medicine_bp)
    app.register_blueprint(health_history_bp)
    app.register_blueprint(exercise_bp)
    app.register_blueprint(chatbot_bp)
    app.register_blueprint(admin_bp)

    @app.get("/uploads/<path:filename>")
    def uploaded_file(filename):
        return send_from_directory(app.config["UPLOAD_FOLDER"], filename)

    @app.cli.command("init-db")
    def init_db():
        db.create_all()
        print("Database initialized.")

    @app.cli.command("seed-db")
    def seed_db():
        db.create_all()

        if not User.query.filter_by(email="admin@healthcare.com").first():
            admin = User(name="System Admin", email="admin@healthcare.com", role="admin", age=35, gender="Female", phone="9999999999")
            admin.set_password("admin123")
            db.session.add(admin)

        if not User.query.filter_by(email="user@healthcare.com").first():
            user = User(name="Rahul Patient", email="user@healthcare.com", role="user", age=29, gender="Male", phone="8888888888")
            user.set_password("user123")
            db.session.add(user)
            db.session.flush()

            db.session.add(
                MedicineReminder(
                    user_id=user.id,
                    medicine_name="Vitamin D",
                    dose_amount="1 tablet",
                    meal_timing="after_meal",
                    time_of_day="09:00,21:00",
                    repeat_type="daily",
                    start_date="2026-05-14",
                    end_date="2026-06-14",
                    is_active=True,
                )
            )
            db.session.add(
                HealthHistory(
                    user_id=user.id,
                    cause_name="Back pain",
                    affected_duration="3 months",
                    diagnosed_by="Dr. Sharma",
                    notes="Pain increases after long sitting hours.",
                )
            )

        db.session.commit()
        print("Seed data created.")

    return app


app = create_app()


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    app.run(debug=True, host="127.0.0.1", port=5000)
