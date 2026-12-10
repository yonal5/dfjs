import { useEffect, useState } from "react";
import { Bell, CheckCheck, Send, Smartphone, ShieldCheck, AlertTriangle, Info, RefreshCw } from "lucide-react";
import { useAuth } from "../auth";
import api from "../api";
import Shell from "../components/Shell";

function decodeVapidKey(value) {
  const padding = "=".repeat((4 - value.length % 4) % 4);
  const base64 = (value + padding).replace(/-/g, "+").replace(/_/g, "/");
  const raw = window.atob(base64);
  return Uint8Array.from([...raw].map(char => char.charCodeAt(0)));
}

function timeAgo(value) {
  const date = new Date(value);
  return date.toLocaleString([], { dateStyle: "medium", timeStyle: "short" });
}

export default function NotificationsPage() {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [devices, setDevices] = useState(0);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [permission, setPermission] = useState(
    "Notification" in window ? Notification.permission : "unsupported"
  );
  const [form, setForm] = useState({
    title: "", message: "", priority: "normal", audience: "all-schools",
    schoolProfileId: "", department: "registration", url: ""
  });
  const [schools, setSchools] = useState([]);
  const isMainAdmin = user?.role === "admin" && user?.adminType === "main";

  async function loadNotifications() {
    setLoading(true);
    try {
      const { data } = await api.get("/notifications/me");
      setNotifications(data.notifications || []);
      setUnreadCount(data.unreadCount || 0);
      setDevices(data.subscribedDevices || 0);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not load notifications.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadNotifications();
    if (isMainAdmin) {
      api.get("/admin/clients")
        .then(({ data }) => setSchools(data.profiles || []))
        .catch(() => {});
    }
  }, []);

  async function enablePush() {
    setBusy(true);
    setMessage("");
    try {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        throw new Error("This browser does not support web push notifications.");
      }
      if (!window.isSecureContext) throw new Error("Push notifications require a secure HTTPS connection.");
      const result = await Notification.requestPermission();
      setPermission(result);
      if (result !== "granted") throw new Error("Notification permission was not granted.");

      const { data } = await api.get("/notifications/public-key");
      if (!data.publicKey) throw new Error("Push notifications are not configured on the server yet.");
      const registration = await navigator.serviceWorker.register("/service-worker.js");
      const existing = await registration.pushManager.getSubscription();
      const subscription = existing || await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: decodeVapidKey(data.publicKey)
      });
      await api.post("/notifications/subscribe", {
        subscription: subscription.toJSON(),
        deviceLabel: /Android|iPhone|iPad/i.test(navigator.userAgent) ? "Mobile device" : "Computer"
      });
      setMessage("Notifications enabled on this device.");
      await loadNotifications();
    } catch (error) {
      setMessage(error.response?.data?.message || error.message || "Could not enable notifications.");
    } finally {
      setBusy(false);
    }
  }

  async function disablePush() {
    setBusy(true);
    setMessage("");
    try {
      const registration = await navigator.serviceWorker.getRegistration("/service-worker.js");
      const subscription = await registration?.pushManager.getSubscription();
      if (subscription) {
        await api.delete("/notifications/subscribe", { data: { endpoint: subscription.endpoint } });
        await subscription.unsubscribe();
      }
      setMessage("Push notifications disabled on this device.");
      await loadNotifications();
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not disable notifications.");
    } finally {
      setBusy(false);
    }
  }

  async function markRead(id) {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications(current => current.map(item =>
        item._id === id ? { ...item, readAt: new Date().toISOString() } : item
      ));
      setUnreadCount(count => Math.max(0, count - 1));
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not update notification.");
    }
  }

  async function markAllRead() {
    try {
      await api.patch("/notifications/read-all");
      setNotifications(current => current.map(item => ({ ...item, readAt: item.readAt || new Date().toISOString() })));
      setUnreadCount(0);
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not update notifications.");
    }
  }

  async function sendAnnouncement(event) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const { data } = await api.post("/notifications/send", form);
      setMessage(`Announcement saved for ${data.recipientCount} recipients. Push sent to ${data.pushSent} devices.`);
      setForm({ title: "", message: "", priority: "normal", audience: "all-schools", schoolProfileId: "", department: "registration", url: "" });
    } catch (error) {
      setMessage(error.response?.data?.message || "Could not send announcement.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Shell admin={user?.role === "admin"}>
      <main className="mx-auto w-full max-w-6xl px-5 py-10 sm:px-8">
        <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.25em] text-scout-golden">Stay connected</p>
            <h1 className="font-serif text-3xl font-bold text-scout-primary sm:text-4xl">Notification Centre</h1>
            <p className="mt-2 text-sm text-scout-muted">Announcements, important updates and device alerts.</p>
          </div>
          <button onClick={loadNotifications} className="inline-flex items-center gap-2 rounded-lg border border-scout-border px-4 py-2.5 text-sm font-semibold text-scout-primary hover:bg-white">
            <RefreshCw size={16}/> Refresh
          </button>
        </div>

        {message && <div className="mb-6 rounded-xl border border-scout-border bg-white px-4 py-3 text-sm text-scout-primary">{message}</div>}

        <section className="mb-8 grid gap-4 md:grid-cols-[1.4fr_1fr]">
          <div className="rounded-2xl border border-scout-border bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start gap-4">
              <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-scout-primary text-scout-golden"><Smartphone size={23}/></div>
              <div className="min-w-0 flex-1">
                <h2 className="font-serif text-xl font-bold text-scout-primary">Phone & device notifications</h2>
                <p className="mt-1 text-sm leading-6 text-scout-muted">Enable alerts on this device. Repeat this on each phone or computer where you want to receive notifications.</p>
                <p className="mt-3 text-xs font-semibold text-scout-primary">Enabled devices on this account: {devices}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <button disabled={busy || permission === "unsupported"} onClick={enablePush} className="rounded-lg bg-scout-primary px-4 py-2.5 text-sm font-semibold text-white hover:opacity-90 disabled:opacity-50">
                    Enable on this device
                  </button>
                  <button disabled={busy || devices === 0} onClick={disablePush} className="rounded-lg border border-scout-border px-4 py-2.5 text-sm font-semibold text-scout-primary hover:bg-scout-background disabled:opacity-50">
                    Disable on this device
                  </button>
                </div>
                <p className="mt-3 text-xs text-scout-muted">Browser permission: {permission}. Your browser may need to allow notifications in its site settings.</p>
              </div>
            </div>
          </div>
          <div className="rounded-2xl border border-scout-border bg-scout-primary p-5 text-white sm:p-6">
            <div className="flex items-center gap-2 text-scout-golden"><ShieldCheck size={19}/><span className="text-xs font-bold uppercase tracking-widest">Your account</span></div>
            <p className="mt-4 font-serif text-2xl font-bold">{unreadCount} unread</p>
            <p className="mt-1 text-sm text-white/65">Notifications waiting for your attention.</p>
            <button onClick={markAllRead} disabled={!unreadCount} className="mt-5 inline-flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2.5 text-sm font-semibold text-white hover:bg-white/15 disabled:opacity-40">
              <CheckCheck size={16}/> Mark all as read
            </button>
          </div>
        </section>

        {isMainAdmin && (
          <section className="mb-8 rounded-2xl border border-scout-border bg-white p-5 shadow-sm sm:p-7">
            <div className="mb-5 flex items-center gap-3">
              <div className="grid h-10 w-10 place-items-center rounded-xl bg-scout-background text-scout-primary"><Send size={19}/></div>
              <div><h2 className="font-serif text-xl font-bold text-scout-primary">Send an announcement</h2><p className="text-sm text-scout-muted">Deliver an in-app message and a push alert to subscribed devices.</p></div>
            </div>
            <form onSubmit={sendAnnouncement} className="grid gap-4 md:grid-cols-2">
              <label className="grid gap-1.5 text-sm font-semibold text-scout-primary">Title
                <input required maxLength={120} value={form.title} onChange={e => setForm({...form,title:e.target.value})} className="rounded-lg border border-scout-border px-3 py-3 font-normal outline-none focus:border-scout-golden"/>
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-scout-primary">Priority
                <select value={form.priority} onChange={e => setForm({...form,priority:e.target.value})} className="rounded-lg border border-scout-border bg-white px-3 py-3 font-normal">
                  <option value="normal">Normal</option><option value="important">Important</option><option value="urgent">Urgent</option>
                </select>
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-scout-primary">Send to
                <select value={form.audience} onChange={e => setForm({...form,audience:e.target.value})} className="rounded-lg border border-scout-border bg-white px-3 py-3 font-normal">
                  <option value="all-schools">All schools</option><option value="specific-school">One school</option><option value="all-admins">All administrators</option><option value="department">One admin department</option><option value="everyone">Everyone</option>
                </select>
              </label>
              {form.audience === "specific-school" && <label className="grid gap-1.5 text-sm font-semibold text-scout-primary">Select school
                <select required value={form.schoolProfileId} onChange={e => setForm({...form,schoolProfileId:e.target.value})} className="rounded-lg border border-scout-border bg-white px-3 py-3 font-normal">
                  <option value="">Choose a school</option>{schools.map(school => <option key={school._id} value={school._id}>{school.schoolName}</option>)}
                </select>
              </label>}
              {form.audience === "department" && <label className="grid gap-1.5 text-sm font-semibold text-scout-primary">Admin department
                <select value={form.department} onChange={e => setForm({...form,department:e.target.value})} className="rounded-lg border border-scout-border bg-white px-3 py-3 font-normal">
                  <option value="registration">Registration</option><option value="event">Event</option><option value="checkpoint">Checkpoint</option><option value="main">Main administrators</option>
                </select>
              </label>}
              <label className="grid gap-1.5 text-sm font-semibold text-scout-primary md:col-span-2">Message
                <textarea required maxLength={2000} rows={4} value={form.message} onChange={e => setForm({...form,message:e.target.value})} className="resize-y rounded-lg border border-scout-border px-3 py-3 font-normal outline-none focus:border-scout-golden"/>
              </label>
              <label className="grid gap-1.5 text-sm font-semibold text-scout-primary md:col-span-2">Open page when tapped <span className="font-normal text-scout-muted">(optional, e.g. /portal)</span>
                <input value={form.url} onChange={e => setForm({...form,url:e.target.value})} placeholder="/portal" className="rounded-lg border border-scout-border px-3 py-3 font-normal outline-none focus:border-scout-golden"/>
              </label>
              <div className="md:col-span-2"><button disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-scout-primary px-5 py-3 text-sm font-bold text-white hover:opacity-90 disabled:opacity-50"><Send size={16}/>{busy ? "Sending..." : "Send announcement"}</button></div>
            </form>
          </section>
        )}

        <section className="overflow-hidden rounded-2xl border border-scout-border bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-scout-border px-5 py-4">
            <div><h2 className="font-serif text-xl font-bold text-scout-primary">Recent notifications</h2><p className="text-xs text-scout-muted">Latest 100 notifications</p></div>
            <Bell className="text-scout-golden" size={21}/>
          </div>
          {loading ? <div className="p-8 text-center text-sm text-scout-muted">Loading notifications...</div> :
            notifications.length === 0 ? <div className="p-10 text-center"><Info className="mx-auto mb-3 text-scout-muted" size={28}/><p className="font-semibold text-scout-primary">You're all caught up.</p><p className="mt-1 text-sm text-scout-muted">New announcements will appear here.</p></div> :
            <div className="divide-y divide-scout-border">
              {notifications.map(item => <article key={item._id} className={`flex gap-3 px-5 py-5 ${item.readAt ? "bg-white" : "bg-[#faf8f1]"}`}>
                <div className={`mt-1 grid h-9 w-9 shrink-0 place-items-center rounded-full ${item.priority === "urgent" ? "bg-red-100 text-red-700" : item.priority === "important" ? "bg-amber-100 text-amber-700" : "bg-scout-background text-scout-primary"}`}>
                  {item.priority === "urgent" ? <AlertTriangle size={17}/> : <Bell size={17}/>}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-scout-primary">{item.title}</h3>{!item.readAt && <span className="h-2 w-2 rounded-full bg-scout-golden"/>}<span className="text-[10px] font-bold uppercase tracking-wider text-scout-muted">{item.priority}</span></div>
                  <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-scout-secondary">{item.message}</p>
                  <p className="mt-2 text-xs text-scout-muted">{timeAgo(item.createdAt)}</p>
                  {item.url && <a href={item.url} className="mt-2 inline-block text-xs font-bold text-scout-primary underline">Open related page</a>}
                </div>
                {!item.readAt && <button onClick={() => markRead(item._id)} className="self-start whitespace-nowrap rounded-lg border border-scout-border px-3 py-2 text-xs font-semibold text-scout-primary hover:bg-scout-background">Mark read</button>}
              </article>)}
            </div>
          }
        </section>
      </main>
    </Shell>
  );
}
