import { useState } from "react";
import api from "../../lib/api";

export default function ChatbotPage() {
  const [message, setMessage] = useState("");
  const [conversation, setConversation] = useState([]);
  const [loading, setLoading] = useState(false);

  const ask = async () => {
    if (!message.trim()) return;
    setLoading(true);
    const current = message;
    setMessage("");
    try {
      const { data } = await api.post("/api/chatbot/ask", { message: current });
      setConversation((prev) => [...prev, { message: current, reply: data.data.reply }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card min-h-[70vh] p-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-2xl font-bold">AI Health Chatbot</h2>
        <p className="mt-2 text-sm text-amber-700">
          Safe disclaimer: this chatbot is not a replacement for professional medical advice.
        </p>
      </div>
      <div className="mt-6 space-y-4">
        {conversation.map((entry, index) => (
          <div key={index} className="space-y-2">
            <div className="rounded-2xl bg-blue-50 p-4 text-sm text-blue-900">{entry.message}</div>
            <div className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-700">{entry.reply}</div>
          </div>
        ))}
      </div>
      <div className="mt-6 flex gap-3">
        <textarea className="input min-h-24" placeholder="Ask about symptoms, healthy habits, or general wellness guidance..." value={message} onChange={(e) => setMessage(e.target.value)} />
        <button className="btn-primary h-fit" onClick={ask}>{loading ? "Thinking..." : "Ask"}</button>
      </div>
    </div>
  );
}
