from flask import jsonify


def success_response(data=None, message="Success", status=200):
    payload = {"message": message}
    if data is not None:
        payload["data"] = data
    return jsonify(payload), status


def error_response(message="Something went wrong", status=400):
    return jsonify({"message": message}), status
