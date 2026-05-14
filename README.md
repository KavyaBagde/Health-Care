# Healthcare Platform

Full-stack healthcare management platform with:

- `backend/`: Flask + SQLite + JWT + Socket.IO
- `user-frontend/`: React/Vite patient portal
- `doctor-frontend/`: React/Vite doctor portal
- `admin-frontend/`: React/Vite admin portal

## Seed Accounts

- Admin: `admin@healthcare.com` / `admin123`
- User: `user@healthcare.com` / `user123`
- Doctor: `doctor@healthcare.com` / `doctor123`

## Backend Setup

```bash
cd backend
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
copy ..\.env.example .env
flask --app app init-db
flask --app app seed-db
python app.py
```

Backend runs on `http://localhost:5000`.

## Frontend Setup

Run each frontend in its own terminal:

```bash
cd user-frontend
npm install
npm run dev
```

```bash
cd doctor-frontend
npm install
npm run dev
```

```bash
cd admin-frontend
npm install
npm run dev
```

Default frontend ports:

- User: `http://localhost:5173`
- Doctor: `http://localhost:5174`
- Admin: `http://localhost:5175`

If needed, add `.env` files in each frontend with:

```bash
VITE_API_URL=http://localhost:5000
```

## Feature Notes

- JWT auth with role-aware protected routes
- Rule-based exercise recommendations from health history
- Secure health report uploads stored in `backend/uploads/`
- Appointment booking and doctor approval workflow
- Stream-powered chat and video session bootstrap from backend-issued tokens
- Flask-SocketIO is configured in `threading` mode for better Windows/local development compatibility
- Gemini chatbot integration via backend-only API key usage

## Stream Setup

Add these values to your backend `.env`:

```bash
STREAM_API_KEY=your_stream_api_key
STREAM_API_SECRET=your_stream_api_secret
STREAM_CHAT_TYPE=messaging
STREAM_CALL_TYPE=default
```

Frontend packages now use:

```bash
npm install stream-chat stream-chat-react @stream-io/video-react-sdk
```

Backend example session endpoint:

```http
GET /api/stream/appointments/1/session
Authorization: Bearer <jwt>
```

Example response shape:

```json
{
  "message": "Success",
  "data": {
    "apiKey": "stream_api_key",
    "chatToken": "chat_jwt",
    "videoToken": "video_jwt",
    "chatChannel": {
      "id": "appointment-1",
      "type": "messaging"
    },
    "call": {
      "id": "room-123abc",
      "type": "default"
    },
    "user": {
      "id": "user-2",
      "name": "Rahul Patient"
    }
  }
}
```

React video example adapted from Stream's docs:

```jsx
import {
  CallControls,
  SpeakerLayout,
  StreamCall,
  StreamTheme,
  StreamVideo,
  StreamVideoClient
} from "@stream-io/video-react-sdk";

const client = new StreamVideoClient({ apiKey, user, token });
const call = client.call("default", callId);
await call.join({ create: true });
```

React chat example adapted from Stream's docs:

```jsx
import { StreamChat } from "stream-chat";
import { Chat, Channel, Window, ChannelHeader, MessageList, MessageComposer } from "stream-chat-react";

const client = StreamChat.getInstance(apiKey);
await client.connectUser(user, token);
const channel = client.channel("messaging", "appointment-1");
await channel.watch();
```

## Suggested Next Improvements

- Add database migrations with Flask-Migrate
- Add profile edit endpoints and richer doctor onboarding
- Add live chat updates through Socket.IO
- Add TURN/STUN config for more reliable WebRTC across networks
- Add tests for API contracts and React flows
