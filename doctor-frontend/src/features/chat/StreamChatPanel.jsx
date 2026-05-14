import { useEffect, useState } from "react";
import {
  Channel,
  ChannelHeader,
  Chat,
  MessageInput,
  MessageList,
  Thread,
  Window
} from "stream-chat-react";
import { StreamChat } from "stream-chat";
import api from "../../lib/api";

export default function StreamChatPanel({ appointmentId }) {
  const [client, setClient] = useState(null);
  const [channel, setChannel] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let activeClient;

    const setup = async () => {
      if (!appointmentId) return;
      setError("");
      setChannel(null);
      setClient(null);
      try {
        const { data } = await api.get(`/api/stream/appointments/${appointmentId}/session`);
        const session = data.data;
        activeClient = StreamChat.getInstance(session.apiKey);
        await activeClient.connectUser(session.user, session.chatToken);
        const nextChannel = activeClient.channel(session.chatChannel.type, session.chatChannel.id);
        await nextChannel.watch();
        setClient(activeClient);
        setChannel(nextChannel);
      } catch (err) {
        setError(err.response?.data?.message || "Unable to initialize Stream chat.");
      }
    };

    setup();
    return () => {
      activeClient?.disconnectUser();
    };
  }, [appointmentId]);

  if (error) return <div className="glass-card min-h-[520px] p-4 text-sm text-rose-600">{error}</div>;
  if (!appointmentId) return <div className="glass-card min-h-[520px] p-4 text-sm text-slate-500">Select an accepted or completed appointment to start Stream chat.</div>;
  if (!client || !channel) return <div className="glass-card min-h-[520px] p-4 text-sm text-slate-500">Connecting Stream chat...</div>;

  return (
    <div className="glass-card min-h-[520px] overflow-hidden p-4">
      <Chat client={client}>
        <Channel channel={channel}>
          <Window>
            <ChannelHeader />
            <MessageList />
            <MessageInput />
          </Window>
          <Thread />
        </Channel>
      </Chat>
    </div>
  );
}
