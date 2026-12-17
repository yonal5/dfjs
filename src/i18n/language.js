import React, { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import { createOnlineStore, getToken } from "./online.js";
const KEY = "scout_language";
const LanguageContext = createContext({ language: "en", online: false, status: "idle", setLanguage: () => {}, store: null });
function initialLanguage() {
  try { return localStorage.getItem(KEY) === "si" ? "si" : "en"; }
  catch { return "en"; }
}
export function LanguageProvider({ children }) {
  const [language, update] = useState(initialLanguage);
  const [online, setOnline] = useState(false);
  const [revision, bump] = useState(0);
  const [status, setStatus] = useState("idle");
  const token = useRef("");
  const [store] = useState(() => createOnlineStore(next => { setStatus(next); bump(v => v + 1); }));
  const setLanguage = useCallback((value, allowOnline = false) => {
    const next = value === "si" ? "si" : "en";
    const current = getToken();
    const enabled = next === "si" && allowOnline && !!current;
    token.current = current;
    store.reset(current, enabled);
    setStatus("idle");
    setOnline(enabled);
    update(next);
    bump(v => v + 1);
  }, [store]);
  useEffect(() => {
    document.documentElement.lang = language;
    try { localStorage.setItem(KEY, language); } catch {}
  }, [language]);
  useEffect(() => {
    const check = () => {
      if (token.current !== getToken()) {
        token.current = getToken();
        store.reset();
        setOnline(false);
        setStatus("idle");
        bump(v => v + 1);
      }
    };
    window.addEventListener("storage", check);
    window.addEventListener("focus", check);
    const id = setInterval(check, 1000);
    return () => { clearInterval(id); window.removeEventListener("storage", check); window.removeEventListener("focus", check); store.reset(); };
  }, [store]);
  const value = useMemo(() => ({ language, online, status, setLanguage, store, revision }), [language, online, status, setLanguage, store, revision]);
  return React.createElement(LanguageContext.Provider, { value }, children);
}
export function useLanguage() { return useContext(LanguageContext); }
