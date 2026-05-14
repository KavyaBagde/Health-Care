import os
import uuid

from flask import current_app
from werkzeug.utils import secure_filename


def save_uploaded_file(file_storage):
    filename = secure_filename(file_storage.filename)
    ext = os.path.splitext(filename)[1]
    saved_name = f"{uuid.uuid4().hex}{ext}"
    upload_path = os.path.join(current_app.config["UPLOAD_FOLDER"], saved_name)
    os.makedirs(current_app.config["UPLOAD_FOLDER"], exist_ok=True)
    file_storage.save(upload_path)
    return saved_name
