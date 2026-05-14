from database import db
from models import MedicineReminder


def upsert_medicine(medicine, data, user_id):
    if medicine is None:
        medicine = MedicineReminder(user_id=user_id)
        db.session.add(medicine)

    time_of_day = data["time_of_day"]
    if isinstance(time_of_day, list):
        time_of_day = ",".join(time_of_day)

    medicine.medicine_name = data["medicine_name"]
    medicine.dose_amount = data["dose_amount"]
    medicine.meal_timing = data["meal_timing"]
    medicine.time_of_day = time_of_day
    medicine.repeat_type = data["repeat_type"]
    medicine.custom_days = data.get("custom_days")
    medicine.start_date = data["start_date"]
    medicine.end_date = data.get("end_date")
    medicine.is_active = bool(data.get("is_active", True))
    db.session.commit()
    return medicine
