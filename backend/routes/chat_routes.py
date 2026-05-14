from flask import Blueprint, request
from flask_jwt_extended import jwt_required
from sqlalchemy import or_

from database import db
from models import ChatMessage
from utils.auth import current_user
from utils.response import success_response

chat_bp = Blueprint("chat", __name__, url_prefix="/api/chat")


@chat_bp.get("/<int:receiver_id>")
@jwt_required()
def get_messages(receiver_id):
    user = current_user()
    messages = (
        ChatMessage.query.filter(
            or_(
                (ChatMessage.sender_id == user.id) & (ChatMessage.receiver_id == receiver_id),
                (ChatMessage.sender_id == receiver_id) & (ChatMessage.receiver_id == user.id),
            )
        )
        .order_by(ChatMessage.created_at.asc())
        .all()
    )
    return success_response([message.to_dict() for message in messages])


@chat_bp.post("/send")
@jwt_required()
def send_message():
    user = current_user()
    data = request.get_json() or {}
    message = ChatMessage(
        sender_id=user.id,
        receiver_id=data["receiver_id"],
        message=data["message"],
    )
    db.session.add(message)
    db.session.commit()
    return success_response(message.to_dict(), "Message sent", 201)
