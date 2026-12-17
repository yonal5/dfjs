import { Globe } from "lucide-react";
import { useLanguage } from "./language";

export default function LanguageButton() {
  const { language, setLanguage } = useLanguage();
  const sinhala = language === "si";

  return (
    <button
      type="button"
      translate="no"
      aria-label={sinhala ? "Switch to English" : "සිංහල භාෂාවට මාරු වන්න"}
      title={sinhala ? "Switch to English" : "Switch to Sinhala"}
      aria-pressed={sinhala}
      onClick={() => setLanguage(sinhala ? "en" : "si")}
      className="inline-flex h-10 shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl border border-scout-accent/30 bg-scout-accent/10 px-2 font-semibold text-scout-accent transition-colors hover:border-scout-accent hover:bg-scout-accent/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-scout-accent sm:gap-2 sm:px-4"
    >
      <Globe size={17} className="shrink-0" aria-hidden="true" />
      <span className="hidden text-xs sm:inline">
        {sinhala ? "English" : "සිංහල"}
      </span>
      <span className="text-xs sm:hidden">
        {sinhala ? "EN" : "සිං"}
      </span>
    </button>
  );
}
