from functools import wraps

from flask_jwt_extended import get_jwt_identity, verify_jwt_in_request

from models import User
from utils.response import error_response


def current_user():
    identity = get_jwt_identity()
    return User.query.get(identity) if identity else None


def role_required(*roles):
    def decorator(fn):
        @wraps(fn)
        def wrapper(*args, **kwargs):
            verify_jwt_in_request()
            user = current_user()
            if not user or user.role not in roles:
                return error_response("Access denied", 403)
            return fn(*args, **kwargs)

        return wrapper

    return decorator
