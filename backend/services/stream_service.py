from flask import current_app

from models import Appointment, Doctor, User

try:
    from getstream import Stream
    from getstream.models import ChannelInput, ChannelMemberRequest, UserRequest
except ImportError:  # pragma: no cover
    Stream = None
    ChannelInput = None
    ChannelMemberRequest = None
    UserRequest = None


def _stream_enabled():
    return bool(
        current_app.config.get("STREAM_API_KEY")
        and current_app.config.get("STREAM_API_SECRET")
        and Stream is not None
    )


def get_stream_client():
    if not _stream_enabled():
        return None
    return Stream(
        api_key=current_app.config["STREAM_API_KEY"],
        api_secret=current_app.config["STREAM_API_SECRET"],
    )


def stream_user_id(user):
    return f"user-{user.id}"


def upsert_stream_users(users):
    client = get_stream_client()
    if not client:
        return False
    payload = [
        UserRequest(id=stream_user_id(user), name=user.name)
        for user in users
    ]
    client.upsert_users(*payload)
    return True


def ensure_stream_channel(appointment, patient_user, doctor_user):
    client = get_stream_client()
    if not client:
        return None

    upsert_stream_users([patient_user, doctor_user])
    channel = client.chat.channel(
        current_app.config["STREAM_CHAT_TYPE"],
        f"appointment-{appointment.id}",
    )
    try:
        channel.get_or_create(
            data=ChannelInput(
                created_by_id=stream_user_id(patient_user),
                members=[
                    ChannelMemberRequest(user_id=stream_user_id(patient_user)),
                    ChannelMemberRequest(user_id=stream_user_id(doctor_user)),
                ],
            )
        )
    except Exception:
        channel.update(
            add_members=[
                ChannelMemberRequest(user_id=stream_user_id(patient_user)),
                ChannelMemberRequest(user_id=stream_user_id(doctor_user)),
            ]
        )
    return {
        "id": f"appointment-{appointment.id}",
        "type": current_app.config["STREAM_CHAT_TYPE"],
    }


def build_stream_session(appointment, user):
    client = get_stream_client()
    if not client:
        return None

    doctor_profile = Doctor.query.get(appointment.doctor_id)
    patient_user = User.query.get(appointment.patient_id)
    doctor_user = User.query.get(doctor_profile.user_id) if doctor_profile else None
    if not patient_user or not doctor_user:
        return None

    channel = ensure_stream_channel(appointment, patient_user, doctor_user)
    stream_id = stream_user_id(user)

    return {
        "apiKey": current_app.config["STREAM_API_KEY"],
        "chatToken": client.create_token(user_id=stream_id),
        "videoToken": client.create_call_token(
            user_id=stream_id,
            expiration=3600,
            call_cids=[f"{current_app.config['STREAM_CALL_TYPE']}:{appointment.meeting_room_id}"],
        ),
        "chatChannel": channel,
        "call": {
            "id": appointment.meeting_room_id,
            "type": current_app.config["STREAM_CALL_TYPE"],
        },
        "user": {
            "id": stream_id,
            "name": user.name,
            "image": f"https://ui-avatars.com/api/?name={user.name.replace(' ', '+')}&background=0f172a&color=fff",
        },
    }
