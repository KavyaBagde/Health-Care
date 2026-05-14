from flask import Blueprint, request
from flask_jwt_extended import jwt_required

from controllers.medicine_controller import upsert_medicine
from database import db
from models import MedicineReminder
from utils.auth import current_user
from utils.response import error_response, success_response

medicine_bp = Blueprint("medicines", __name__, url_prefix="/api/medicines")


@medicine_bp.get("")
@jwt_required()
def list_medicines():
    user = current_user()
    medicines = MedicineReminder.query.filter_by(user_id=user.id).all()
    return success_response([medicine.to_dict() for medicine in medicines])


@medicine_bp.post("")
@jwt_required()
def create_medicine():
    user = current_user()
    medicine = upsert_medicine(None, request.get_json() or {}, user.id)
    return success_response(medicine.to_dict(), "Medicine reminder created", 201)


@medicine_bp.put("/<int:medicine_id>")
@jwt_required()
def update_medicine(medicine_id):
    user = current_user()
    medicine = MedicineReminder.query.filter_by(id=medicine_id, user_id=user.id).first()
    if not medicine:
        return error_response("Medicine reminder not found", 404)
    medicine = upsert_medicine(medicine, request.get_json() or {}, user.id)
    return success_response(medicine.to_dict(), "Medicine reminder updated")


@medicine_bp.delete("/<int:medicine_id>")
@jwt_required()
def delete_medicine(medicine_id):
    user = current_user()
    medicine = MedicineReminder.query.filter_by(id=medicine_id, user_id=user.id).first()
    if not medicine:
        return error_response("Medicine reminder not found", 404)
    db.session.delete(medicine)
    db.session.commit()
    return success_response(message="Medicine reminder deleted")
