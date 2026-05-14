import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  CallControls,
  SpeakerLayout,
  StreamCall,
  StreamTheme,
  StreamVideo,
  StreamVideoClient
} from "@stream-io/video-react-sdk";
import api from "../../lib/api";

export default function VideoRoomPage() {
  const { roomId: appointmentId } = useParams();
  const [client, setClient] = useState(null);
  const [call, setCall] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let activeClient;
    let activeCall;

    const setup = async () => {
      try {
        const { data } = await api.get(`/api/stream/appointments/${appointmentId}/session`);
        const session = data.data;
        activeClient = new StreamVideoClient({
          apiKey: session.apiKey,
          user: session.user,
          token: session.videoToken
        });
        activeCall = activeClient.call(session.call.type, session.call.id);
        await activeCall.join({ create: true });
        setClient(activeClient);
        setCall(activeCall);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to initialize Stream video.");
      }
    };

    setup();
    return () => {
      activeCall?.leave();
      activeClient?.disconnectUser();
    };
  }, [appointmentId]);

  if (error) return <div className="glass-card p-6 text-rose-600">{error}</div>;
  if (!client || !call) return <div className="glass-card p-6 text-slate-500">Connecting Stream video...</div>;

  return (
    <StreamVideo client={client}>
      <StreamCall call={call}>
        <StreamTheme>
          <div className="glass-card p-4">
            <h2 className="text-2xl font-bold">Stream Consultation Room</h2>
            <p className="mt-2 text-sm text-slate-500">Appointment #{appointmentId}</p>
          </div>
          <div className="mt-4 overflow-hidden rounded-3xl border border-slate-200 bg-slate-950">
            <SpeakerLayout />
          </div>
          <div className="mt-4 glass-card p-4">
            <CallControls />
          </div>
        </StreamTheme>
      </StreamCall>
    </StreamVideo>
  );
}
