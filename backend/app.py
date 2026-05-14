import os

from flask import Flask, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from flask_socketio import SocketIO, emit, join_room, leave_room

from config import Config
from database import db
from models import AIChat, Appointment, ChatMessage, Doctor, ExerciseRecommendation, HealthHistory, MedicineReminder, User
from routes.admin_routes import admin_bp
from routes.appointment_routes import appointment_bp
from routes.auth_routes import auth_bp
from routes.chat_routes import chat_bp
from routes.chatbot_routes import chatbot_bp
from routes.doctor_routes import doctor_bp
from routes.exercise_routes import exercise_bp
from routes.health_history_routes import health_history_bp
from routes.medicine_routes import medicine_bp
from routes.stream_routes import stream_bp

socketio = SocketIO(cors_allowed_origins="*", async_mode="threading")
jwt = JWTManager()


def create_app():
    app = Flask(__name__)
    app.config.from_object(Config)
    os.makedirs(app.config["UPLOAD_FOLDER"], exist_ok=True)

    db.init_app(app)
    jwt.init_app(app)
    CORS(app, resources={r"/api/*": {"origins": "*"}})
    socketio.init_app(app)

    app.register_blueprint(auth_bp)
    app.register_blueprint(medicine_bp)
    app.register_blueprint(health_history_bp)
    app.register_blueprint(exercise_bp)
    app.register_blueprint(doctor_bp)
    app.register_blueprint(appointment_bp)
    app.register_blueprint(chat_bp)
    app.register_blueprint(chatbot_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(stream_bp)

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
        else:
            admin = User.query.filter_by(email="admin@healthcare.com").first()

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
                    time_of_day="morning",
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

        if not User.query.filter_by(email="doctor@healthcare.com").first():
            doctor_user = User(name="Dr. Meera Kapoor", email="doctor@healthcare.com", role="doctor", age=41, gender="Female", phone="7777777777")
            doctor_user.set_password("doctor123")
            db.session.add(doctor_user)
            db.session.flush()
            db.session.add(
                Doctor(
                    user_id=doctor_user.id,
                    specialization="Orthopedics",
                    experience="12 years",
                    availability="Mon-Fri, 10 AM - 5 PM",
                    consultation_fee=600,
                    status="approved",
                )
            )

        db.session.commit()
        print("Seed data created.")

    return app


app = create_app()


@socketio.on("join-room")
def handle_join(data):
    room_id = data["roomId"]
    join_room(room_id)
    emit("user-joined", {"socketId": data.get("socketId")}, room=room_id, include_self=False)


@socketio.on("leave-room")
def handle_leave(data):
    leave_room(data["roomId"])


@socketio.on("webrtc-signal")
def handle_signal(data):
    emit("webrtc-signal", data, room=data["roomId"], include_self=False)


if __name__ == "__main__":
    with app.app_context():
        db.create_all()
    socketio.run(app, debug=True, host="0.0.0.0", port=5000)
