import api from "../api.js";

export const getToken = () => {
  try { return localStorage.getItem("scout_token") || ""; }
  catch { return ""; }
};

// Never submit credentials, contact addresses, URLs, ID-like strings, or
// input values. The API also checks lengths and rejects obvious secrets.
export function eligible(value) {
  if (typeof value !== "string") return false;
  const s = value.trim();
  return s.length >= 2 && s.length <= 1500 && /[a-z]/i.test(s) &&
    !/[\u0D80-\u0DFF]/.test(s) &&
    !/(?:https?:\/\/|www\.|\b\S+@\S+|\b[\da-f]{24,}\b|\b[A-Za-z0-9_-]{24,}\b|\+?\d[\d\s().-]{7,}\d|(?:bearer|password|secret|token)\s*[:=])/i.test(s) &&
    !/^[/#\\]/.test(s);
}

// Cache only in memory, only for the current verified login session.
// Changing account or turning off the mode discards pending and cached text.
export function createOnlineStore(onChange) {
  let owner = "", active = false, revision = 0, timer = null;
  let busy = false, blockedUntil = 0;
  const cache = new Map(), pending = new Set(), inflight = new Set();
  let abort = null;
  let status = "idle";
  const publish = next => { status = next; onChange(status); };
  function reset(token = "", enabled = false) {
    revision++;
    if (timer) clearTimeout(timer);
    timer = null;
    abort?.abort(); abort = null;
    owner = token; active = enabled; busy = false; blockedUntil = 0;
    cache.clear(); pending.clear(); inflight.clear();
    status = "idle";
  }
  function valid(token, run) {
    return active && getToken() === owner && owner === token && revision === run;
  }
  function schedule(delay = 120) {
    if (timer || busy || !pending.size || !active || Date.now() < blockedUntil) return;
    timer = setTimeout(() => { timer = null; void flush(); }, delay);
  }
  async function flush() {
    if (busy || !active || !owner || getToken() !== owner || !pending.size) return;
    const token = owner, run = revision;
    const texts = [];
    let chars = 0;
    for (const t of pending) {
      if (texts.length >= 32 || chars + t.length > 3500) break;
      texts.push(t); chars += t.length; pending.delete(t); inflight.add(t);
    }
    if (!texts.length) return;
    busy = true;
    abort = new AbortController();
    publish("translating");
    try {
      const { data } = await api.post("/translate", { texts }, {
        expectedToken: token, signal: abort.signal, timeout: 18000
      });
      if (!valid(token, run)) return;
      if (!Array.isArray(data?.translations) || data.translations.length !== texts.length || data.translations.some(t => typeof t !== "string")) throw new Error("Invalid translation response");
      for (let i=0; i<texts.length; i++) {
        if (cache.size >= 2500) { blockedUntil = Infinity; pending.clear(); break; }
        cache.set(texts[i], data.translations[i] || texts[i]);
      }
      publish("ready");
    } catch (e) {
      if (!valid(token, run)) return;
      pending.clear();
      blockedUntil = Infinity; // Stop until user explicitly switches the mode again.
      publish(e.response?.status === 429 ? "limit" : "unavailable");
    } finally {
      if (valid(token, run)) { busy = false; abort = null; inflight.clear(); schedule(200); }
    }
  }
  return {
    reset,
    get status() { return status; },
    get(value) { return active && getToken() === owner ? cache.get(value) : undefined; },
    enqueue(values) {
      if (!active || !owner || getToken() !== owner || Date.now() < blockedUntil) return;
      for (const value of values) if (eligible(value) && !cache.has(value) && !pending.has(value) && !inflight.has(value) && pending.size < 1200) pending.add(value);
      schedule();
    }
  };
}
