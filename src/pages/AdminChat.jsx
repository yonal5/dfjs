import { useEffect, useRef, useState } from "react";
import { MessageCircle, Users, Send, RefreshCw, ArrowLeft, ChevronLeft, ChevronRight, AlertTriangle } from "lucide-react";
import Shell from "../components/Shell";
import { useAuth } from "../auth";
import api from "../api";

const roles = { main: "Main Administrator", registration: "Registration Centre", event: "Event Organiser", checkpoint: "Checkpoint Assessor" };
const button = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-4 py-2.5 text-sm font-semibold text-scout-primary transition hover:bg-scout-surface disabled:cursor-not-allowed disabled:opacity-50";
const errorText = err => err?.response?.data?.message || err?.message || "Connection failed.";
const stamp = value => new Date(value).toLocaleString("en-LK", { timeZone: "Asia/Colombo", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });

export default function AdminChat() {
  const { user, offlineSession } = useAuth();
  if (user?.role !== "admin" || !roles[user.adminType]) return <Shell><div className="mx-auto p-8 text-scout-primary">Department administrator access required.</div></Shell>;
  return <Shell><ChatWorkspace key={String(user._id || user.id)} owner={String(user._id || user.id)} offlineSession={offlineSession} /></Shell>;
}

function ChatWorkspace({ owner, offlineSession }) {
  const [contacts, setContacts] = useState([]);
  const [unread, setUnread] = useState({});
  const [peer, setPeer] = useState("all");
  const [mobileChat, setMobileChat] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [online, setOnline] = useState(navigator.onLine);
  const reload = useRef(() => {});
  useEffect(() => {
    const update = () => setOnline(navigator.onLine);
    window.addEventListener("online", update);
    window.addEventListener("offline", update);
    return () => { window.removeEventListener("online", update); window.removeEventListener("offline", update); };
  }, []);
  const connected = online && !offlineSession;
  useEffect(() => {
    let active = true, busy = false;
    const controller = new AbortController();
    async function load() {
      if (!active || busy || !connected || document.hidden) return;
      busy = true;
      try {
        const { data } = await api.get("/admin-chat/contacts", { signal: controller.signal, timeout: 15000 });
        if (active) { setContacts(data.contacts || []); setUnread(data.unread || {}); setError(""); setLoading(false); }
      } catch (err) { if (active) { setError(errorText(err)); setLoading(false); if ([401,403].includes(err.response?.status)) { setContacts([]); setUnread({}); } } }
      finally { busy = false; }
    }
    reload.current = load;
    load();
    const interval = setInterval(load, 15000);
    document.addEventListener("visibilitychange", load);
    window.addEventListener("focus", load);
    return () => { active = false; controller.abort(); clearInterval(interval); document.removeEventListener("visibilitychange", load); window.removeEventListener("focus", load); reload.current = () => {}; };
  }, [connected]);
  const selected = contacts.find(contact => String(contact._id) === peer);
  const total = Object.values(unread).reduce((a,b) => a + (Number(b) || 0), 0);
  const open = id => { setPeer(id); setMobileChat(true); };
  const rooms = [{ _id: "all", name: "All Administrators", adminType: "all" }, ...contacts];
  return <main className="mx-auto w-full max-w-[1500px] flex-1 space-y-5 px-4 py-6 sm:px-6 lg:py-10">
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-scout-primary p-6 text-white shadow-sm">
      <div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-scout-accent"><MessageCircle size={16}/> GLGMCT · Staff communications</p><h1 className="mt-3 text-2xl font-bold sm:text-4xl">Admin Chat</h1><p className="mt-2 text-sm text-white/70">Private department messaging · {total} unread</p></div>
      <button type="button" className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm hover:bg-white/10" onClick={() => reload.current()} disabled={!connected}><RefreshCw size={16}/> Refresh directory</button>
    </section>
    <p className="rounded-xl border border-scout-border bg-scout-surface px-4 py-3 text-xs text-scout-secondary">Staff chat is not an emergency dispatch channel. For urgent incidents use Emergency SOS and radio/telephone. Do not share passwords or unnecessary scout personal information.</p>
    {(!connected || error) && <div role="status" className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle size={18} className="shrink-0"/>{!connected ? "Offline: sending is disabled; displayed messages may be outdated." : `Directory refresh failed: ${error}`}</div>}
    <section className="grid min-h-[560px] overflow-hidden rounded-2xl border border-scout-border bg-white shadow-sm md:grid-cols-[280px_minmax(0,1fr)]">
      <aside className={`${mobileChat ? "hidden md:block" : "block"} border-scout-border bg-scout-surface md:border-r`}>
        <div className="border-b border-scout-border p-4"><h2 className="font-bold text-scout-primary">Conversations</h2><p className="mt-1 text-xs text-scout-muted">{contacts.length} other active accounts</p></div>
        {loading && connected && <p className="p-4 text-xs text-scout-muted">Loading directory…</p>}
        <div className="max-h-[650px] space-y-1 overflow-y-auto p-2">{rooms.map(room => { const id = String(room._id), count = Number(unread[id]) || 0; return <button key={id} type="button" onClick={() => open(id)} className={`flex w-full items-center gap-3 rounded-xl p-3 text-left ${peer === id ? "bg-scout-primary text-white" : "text-scout-primary hover:bg-white"}`}><span className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${peer === id ? "bg-white/10 text-scout-accent" : "bg-white text-scout-brown"}`}>{id === "all" ? <Users size={20}/> : <span className="font-bold">{room.name?.slice(0,1).toUpperCase()}</span>}</span><span className="min-w-0 flex-1"><span className="block truncate text-sm font-bold">{room.name}</span><span className={`block truncate text-xs ${peer === id ? "text-white/60" : "text-scout-muted"}`}>{id === "all" ? "Shared staff channel" : roles[room.adminType]}</span></span>{count > 0 && <span className="rounded-full bg-scout-accent px-2 py-1 text-xs font-bold text-scout-primary">{count > 99 ? "99+" : count}</span>}</button>; })}</div>
      </aside>
      <div className={`${mobileChat ? "flex" : "hidden md:flex"} min-w-0 flex-col`}>
        <Conversation key={peer} owner={owner} peer={peer} title={peer === "all" ? "All Administrators" : selected?.name || "Administrator"} subtitle={peer === "all" ? "Visible to all four administrator departments" : roles[selected?.adminType] || "Direct message"} connected={connected} canSend={peer === "all" || Boolean(selected)} onRead={() => reload.current()} onBack={() => setMobileChat(false)}/>
      </div>
    </section>
  </main>;
}

function Conversation({ owner, peer, title, subtitle, connected, canSend, onRead, onBack }) {
  const [messages, setMessages] = useState([]);
  const [cursors, setCursors] = useState([null]);
  const [more, setMore] = useState(false);
  const [text, setText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sendError, setSendError] = useState("");
  const [sending, setSending] = useState(false);
  const retry = useRef(null), busySend = useRef(false), bottom = useRef(null), scroller = useRef(null), refresh = useRef(() => {}), onReadRef = useRef(onRead);
  const cursor = cursors[cursors.length - 1];
  onReadRef.current = onRead;
  useEffect(() => {
    let active = true, busy = false;
    const controller = new AbortController();
    const load = async () => {
      if (!active || busy || !connected || document.hidden) return;
      busy = true;
      try {
        const { data } = await api.get("/admin-chat/messages", { params: { peer, ...(cursor ? { before: cursor } : {}) }, signal: controller.signal, timeout: 15000 });
        if (!active) return;
        const rows = data.messages || [];
        setMessages(rows); setMore(Boolean(data.hasMore)); setLoading(false); setError("");
        if (!document.hidden && scroller.current?.getClientRects().length) {
          const ids = rows.filter(row => String(row.sender) !== owner).map(row => String(row._id));
          if (ids.length) { await api.post("/admin-chat/read", { peer, ids }, { signal: controller.signal, timeout: 15000 }); if (active) onReadRef.current(); }
        }
      } catch (err) { if (active) { setLoading(false); setError(errorText(err)); if ([401,403].includes(err.response?.status)) setMessages([]); } }
      finally { busy = false; }
    };
    refresh.current = load;
    load();
    const timer = setInterval(load, 15000);
    document.addEventListener("visibilitychange", load);
    window.addEventListener("focus", load);
    return () => { active = false; controller.abort(); clearInterval(timer); document.removeEventListener("visibilitychange", load); window.removeEventListener("focus", load); refresh.current = () => {}; };
  }, [peer, owner, cursor, connected]);
  const lastId = messages[messages.length - 1]?._id;
  useEffect(() => { if (!cursor && scroller.current) scroller.current.scrollTop = scroller.current.scrollHeight; }, [lastId, cursor]);
  function page(next) { setMessages([]); setMore(false); setLoading(true); setError(""); setCursors(next); }
  async function send(event) {
    event.preventDefault();
    const value = text.trim();
    if (busySend.current || !connected || !canSend || !value || value.length > 2000 || cursor) return;
    busySend.current = true; setSending(true); setSendError("");
    try {
      if (!retry.current || retry.current.text !== value) retry.current = { text: value, clientId: crypto.randomUUID() };
      const { data } = await api.post("/admin-chat/messages", { peer, ...retry.current }, { timeout: 15000 });
      const message = data.message;
      if (message?._id) setMessages(old => old.some(row => row._id === message._id) ? old : [...old, message].slice(-100));
      retry.current = null; setText(""); refresh.current();
    } catch (err) { setSendError(`${errorText(err)} If delivery is uncertain, retry the same text to avoid duplicates.`); }
    finally { busySend.current = false; setSending(false); }
  }
  return <>
    <header className="flex items-center gap-3 border-b border-scout-border p-4 sm:p-5"><button type="button" onClick={onBack} className={`${button} md:hidden`} aria-label="Back to conversations"><ArrowLeft size={18}/></button><div className="min-w-0 flex-1"><h2 className="truncate font-bold text-scout-primary sm:text-lg">{title}</h2><p className="text-xs text-scout-muted">{subtitle}</p></div><button type="button" aria-label="Refresh messages" className={button} disabled={!connected} onClick={() => refresh.current()}><RefreshCw size={16}/></button></header>
    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-scout-border px-4 py-2 text-xs text-scout-muted"><span>{cursor ? "Older messages" : "Latest messages · Refreshes every 15s"}</span><div className="flex gap-2"><button type="button" className={button} disabled={!more || loading || !connected || sending} onClick={() => page([...cursors, messages[0]._id])}><ChevronLeft size={14}/> Older</button><button type="button" className={button} disabled={!cursor || loading || !connected || sending} onClick={() => page(cursors.slice(0,-1))}>Newer <ChevronRight size={14}/></button></div></div>
    {error && <p role="status" className="bg-amber-50 p-3 text-xs text-amber-900">Messages may be stale: {error}</p>}
    <div ref={scroller} className="h-[430px] flex-1 space-y-4 overflow-y-auto bg-scout-background/50 p-4 sm:p-6" aria-label="Chat messages">
      {loading && <p className="text-center text-sm text-scout-muted">{connected ? "Loading messages…" : "Connect to the internet to load messages."}</p>}
      {!loading && !messages.length && !error && <div className="py-16 text-center text-scout-muted"><MessageCircle size={36} className="mx-auto mb-3"/><p className="font-semibold">No messages yet</p><p className="mt-1 text-xs">Start a staff conversation below.</p></div>}
      {messages.map(row => { const mine = String(row.sender) === owner; return <article key={String(row._id)} className={`flex ${mine ? "justify-end" : "justify-start"}`}><div className={`max-w-[88%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[75%] ${mine ? "bg-scout-primary text-white" : "border border-scout-border bg-white text-scout-primary"}`}><div className={`flex flex-wrap gap-x-2 gap-y-1 text-xs ${mine ? "text-scout-accent" : "text-scout-brown"}`}><span className="font-bold">{mine ? "You" : row.senderName}</span><span>{roles[row.senderDepartment]}</span></div><p className="mt-1 whitespace-pre-wrap break-words text-sm leading-relaxed [overflow-wrap:anywhere]">{row.text}</p><p className={`mt-2 text-right text-[10px] ${mine ? "text-white/60" : "text-scout-muted"}`}>{stamp(row.createdAt)}</p></div></article>; })}
      <div ref={bottom}/>
    </div>
    <form onSubmit={send} className="space-y-2 border-t border-scout-border p-4">
      {sendError && <p role="alert" className="text-xs text-red-700">{sendError}</p>}
      {cursor && <p className="text-xs text-scout-muted">Return to the latest messages to send.</p>}
      {!canSend && <p className="text-xs text-scout-muted">This administrator is no longer available.</p>}
      <label htmlFor="admin-chat-text" className="sr-only">Message</label>
      <div className="flex items-end gap-2"><textarea id="admin-chat-text" value={text} onChange={event => setText(event.target.value)} maxLength={2000} rows={2} placeholder="Write a message…" disabled={sending || !connected || !canSend || Boolean(cursor)} className="min-w-0 flex-1 resize-y rounded-xl border border-scout-border p-3 text-sm text-scout-primary outline-none focus:ring-2 focus:ring-scout-accent disabled:bg-scout-surface"/><button type="submit" disabled={sending || !connected || !canSend || Boolean(cursor) || !text.trim()} className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-scout-accent px-4 py-3 text-sm font-bold text-scout-primary hover:brightness-105 disabled:cursor-not-allowed disabled:opacity-50"><Send size={17}/><span>{sending ? "Sending…" : "Send"}</span></button></div>
      <p className="text-right text-[10px] text-scout-muted">{text.length}/2000</p>
    </form>
  </>;
}
