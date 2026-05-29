import { useEffect, useMemo, useRef, useState } from "react";
import api from "../../lib/api";
import { formatReminderTime, getReminderTimes, isReminderScheduledForDate } from "./reminderUtils";

const ACK_STORAGE_KEY = "medimate-reminder-acknowledged";

const getAckMap = () => {
  try {
    return JSON.parse(localStorage.getItem(ACK_STORAGE_KEY) || "{}");
  } catch {
    return {};
  }
};

const setAckMap = (value) => {
  localStorage.setItem(ACK_STORAGE_KEY, JSON.stringify(value));
};

const getMinuteKey = (date = new Date()) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  const hours = String(date.getHours()).padStart(2, "0");
  const minutes = String(date.getMinutes()).padStart(2, "0");
  return `${year}-${month}-${day}T${hours}:${minutes}`;
};

const buildDueItems = (reminders, now) => {
  const minuteKey = getMinuteKey(now);
  const ackMap = getAckMap();

  return reminders
    .filter((item) => isReminderScheduledForDate(item, now))
    .flatMap((item) =>
      getReminderTimes(item)
        .filter((time) => time === `${String(now.getHours()).padStart(2, "0")}:${String(now.getMinutes()).padStart(2, "0")}`)
        .map((time) => ({
          alertKey: `${item.id}-${minuteKey}-${time}`,
          time,
          reminder: item,
        }))
    )
    .filter((item) => !ackMap[item.alertKey]);
};

const playAlertTone = () => {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return;

  const context = new AudioContextClass();
  const oscillator = context.createOscillator();
  const gain = context.createGain();
  oscillator.type = "square";
  oscillator.frequency.value = 880;
  gain.gain.value = 0.03;
  oscillator.connect(gain);
  gain.connect(context.destination);
  oscillator.start();
  oscillator.stop(context.currentTime + 1.2);
};

export default function ReminderAlertSystem() {
  const [items, setItems] = useState([]);
  const [dueItems, setDueItems] = useState([]);
  const [permission, setPermission] = useState(typeof Notification === "undefined" ? "unsupported" : Notification.permission);
  const lastAlertSignature = useRef("");

  const loadReminders = async () => {
    try {
      const { data } = await api.get("/api/medicines");
      setItems(data.data || []);
    } catch {
      setItems([]);
    }
  };

  const checkDueReminders = () => {
    const now = new Date();
    const due = buildDueItems(items, now);
    setDueItems(due);

    if (!due.length) {
      lastAlertSignature.current = "";
      return;
    }

    const signature = due.map((item) => item.alertKey).join("|");
    if (lastAlertSignature.current === signature) return;
    lastAlertSignature.current = signature;

    try {
      playAlertTone();
    } catch {
      // Ignore autoplay and audio-context errors.
    }

    if (permission === "granted") {
      const names = due.map((item) => item.reminder.medicine_name).join(", ");
      new Notification("Medicine reminder due", {
        body: `Time to take ${names}.`,
      });
    }
  };

  useEffect(() => {
    loadReminders();
  }, []);

  useEffect(() => {
    checkDueReminders();
  }, [items]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      checkDueReminders();
    }, 15000);

    const refreshInterval = window.setInterval(() => {
      loadReminders();
    }, 60000);

    const onVisibility = () => {
      if (!document.hidden) {
        loadReminders();
        checkDueReminders();
      }
    };

    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      window.clearInterval(interval);
      window.clearInterval(refreshInterval);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [items, permission]);

  const acknowledge = () => {
    const ackMap = getAckMap();
    dueItems.forEach((item) => {
      ackMap[item.alertKey] = true;
    });
    setAckMap(ackMap);
    setDueItems([]);
  };

  const requestNotifications = async () => {
    if (typeof Notification === "undefined") return;
    const result = await Notification.requestPermission();
    setPermission(result);
  };

  const alertSummary = useMemo(() => {
    if (!dueItems.length) return "";
    return dueItems.map((item) => item.reminder.medicine_name).join(", ");
  }, [dueItems]);

  return (
    <>
      {permission === "default" ? (
        <button
          type="button"
          onClick={requestNotifications}
          className="fixed bottom-4 right-4 z-40 rounded-full bg-slate-950 px-4 py-3 text-sm font-semibold text-white shadow-xl"
        >
          Enable browser alerts
        </button>
      ) : null}

      {dueItems.length ? (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/90 p-4">
          <div className="w-full max-w-4xl rounded-[2rem] border border-white/10 bg-white p-8 shadow-2xl md:p-12">
            <p className="text-sm font-semibold uppercase tracking-[0.35em] text-rose-500">Dose Due Now</p>
            <h2 className="mt-4 text-4xl font-extrabold text-slate-950 md:text-6xl">Take your medicine</h2>
            <p className="mt-4 max-w-2xl text-lg text-slate-600">
              {alertSummary} {dueItems.length > 1 ? "are" : "is"} scheduled for this moment. Review the dose details below before acknowledging.
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2">
              {dueItems.map(({ alertKey, reminder, time }) => (
                <div key={alertKey} className="rounded-3xl border border-slate-200 bg-slate-50 p-5">
                  <p className="text-sm font-semibold uppercase tracking-[0.2em] text-cyan-700">{formatReminderTime(time)}</p>
                  <h3 className="mt-3 text-2xl font-bold text-slate-950">{reminder.medicine_name}</h3>
                  <p className="mt-2 text-slate-600">{reminder.dose_amount}</p>
                  <p className="mt-1 text-sm text-slate-500">Meal timing: {reminder.meal_timing.replace("_", " ")}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <button type="button" onClick={acknowledge} className="rounded-2xl bg-slate-950 px-6 py-3 font-semibold text-white">
                Mark alert as seen
              </button>
              <button type="button" onClick={loadReminders} className="rounded-2xl border border-slate-200 px-6 py-3 font-semibold text-slate-700">
                Refresh reminders
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}
