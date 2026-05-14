import uuid

from database import db
from models import Appointment


def create_appointment(data, patient_id):
    appointment = Appointment(
        patient_id=patient_id,
        doctor_id=data["doctor_id"],
        appointment_date=data["appointment_date"],
        appointment_time=data["appointment_time"],
        status="pending",
        meeting_room_id=f"room-{uuid.uuid4().hex[:10]}",
    )
    db.session.add(appointment)
    db.session.commit()
    return appointment
