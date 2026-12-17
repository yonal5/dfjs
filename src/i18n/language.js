import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState
} from "react";

const KEY = "scout_language";
const LanguageContext = createContext({
  language: "en",
  setLanguage: () => {}
});

function initialLanguage() {
  try {
    return localStorage.getItem(KEY) === "si" ? "si" : "en";
  } catch {
    return "en";
  }
}

export function LanguageProvider({ children }) {
  const [language, update] = useState(initialLanguage);
  const setLanguage = useCallback(value => {
    update(value === "si" ? "si" : "en");
  }, []);

  useEffect(() => {
    document.documentElement.lang = language;
    try {
      localStorage.setItem(KEY, language);
    } catch {
      // The page still works when storage is blocked.
    }
  }, [language]);

  const value = useMemo(
    () => ({ language, setLanguage }),
    [language, setLanguage]
  );
  return React.createElement(LanguageContext.Provider, { value }, children);
}

export function useLanguage() {
  return useContext(LanguageContext);
}
