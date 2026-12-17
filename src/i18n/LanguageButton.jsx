import { Globe, LoaderCircle, AlertCircle } from "lucide-react";
import { useLanguage } from "./language.js";
import { getToken } from "./online.js";
export default function LanguageButton() {
  const { language, online, status, setLanguage } = useLanguage();
  const si = language === "si";
  const canOnline = !!getToken();
  const switchLanguage = () => {
    if (si) { setLanguage("en"); return; }
    if (!canOnline) { setLanguage("si"); return; }
    const accept = window.confirm("Translate additional page text online? Rendered school records, names and messages may be sent to Microsoft Azure Translator. Enable only if your school has approved this use. Cancel uses the private offline dictionary only.");
    setLanguage("si", accept);
  };
  const extra = () => {
    if (!canOnline) return;
    const accept = window.confirm("Enable Microsoft Azure online translation for additional page text, including school records and messages? Only enable with your school's approval.");
    if (accept) setLanguage("si", true);
  };
  const failed = status === "unavailable" || status === "limit";
  return (
    <div translate="no" className="flex shrink-0 flex-col items-center gap-0.5">
      <button type="button" onClick={switchLanguage} aria-label={si ? "Switch to English" : "සිංහලට මාරු වන්න"} className="inline-flex h-10 items-center gap-1.5 rounded-xl border border-scout-accent/30 bg-scout-accent/10 px-2 text-xs font-semibold text-scout-accent hover:bg-scout-accent/20 focus-visible:outline-2 focus-visible:outline-scout-accent sm:px-4">
        <Globe size={17} aria-hidden="true" />
        <span className="hidden sm:inline">{si ? "English" : "සිංහල"}</span>
        <span className="sm:hidden">{si ? "EN" : "සිං"}</span>
        {online && status === "translating" && <LoaderCircle size={13} className="animate-spin" />}
        {si && online && failed && <AlertCircle size={13} />}
      </button>
      {si && canOnline && (!online || failed) && <button type="button" onClick={extra} className="max-w-[104px] text-center text-[9px] text-scout-accent underline sm:max-w-none">{failed ? "Online unavailable · retry" : "Translate more online"}</button>}
      {si && online && !failed && <span aria-live="polite" className="text-[9px] text-scout-accent">{status === "translating" ? "Translating…" : "Online"}</span>}
    </div>
  );
}
