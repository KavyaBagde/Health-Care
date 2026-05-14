from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from database import db
from models import AIChat
from services.gemini_service import ask_gemini
from utils.auth import current_user
from utils.response import error_response, success_response

chatbot_bp = Blueprint("chatbot", __name__, url_prefix="/api/chatbot")


@chatbot_bp.post("/ask")
@jwt_required()
def ask_chatbot():
    user = current_user()
    message = (request.get_json() or {}).get("message", "").strip()
    if not message:
        return error_response("Message is required")

    reply = ask_gemini(message)
    record = AIChat(user_id=user.id, message=message, response=reply)
    db.session.add(record)
    db.session.commit()
    return success_response({"reply": reply, "chat": record.to_dict()})


@chatbot_bp.get("/history")
@jwt_required()
def chatbot_history():
    user = current_user()
    chats = (
        AIChat.query.filter_by(user_id=user.id)
        .order_by(AIChat.created_at.desc())
        .limit(6)
        .all()
    )
    return success_response([chat.to_dict() for chat in chats])
