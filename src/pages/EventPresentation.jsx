import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, Maximize, Minimize, Play, Pause, RotateCcw, Eye, EyeOff, Monitor, Trophy, Clock, Megaphone, Plus, Trash2 } from "lucide-react";
import Shell from "../components/Shell";
import { useAuth } from "../auth";

const initialSlides = [
  { id: 1, type: "welcome", title: "Welcome to GLGMCT", body: "Explore with purpose. Return with stories.", recipient: "" },
  { id: 2, type: "countdown", title: "Adventure starts in", body: "Get ready for the hike!", recipient: "" },
  { id: 3, type: "announcement", title: "Event announcement", body: "Please listen to the instructions from the event organisers.", recipient: "" },
  { id: 4, type: "award", title: "Challenge Trophy Winner", body: "Congratulations on your achievement!", recipient: "" },
  { id: 5, type: "closing", title: "Thank you!", body: "See you on the next adventure.", recipient: "" }
];
const types = { welcome: "Welcome", countdown: "Countdown", announcement: "Announcement", award: "Winner reveal", closing: "Closing" };
const field = "w-full rounded-xl border border-scout-border bg-white px-3 py-2.5 text-sm text-scout-primary focus:outline-none focus:ring-2 focus:ring-scout-accent";
const button = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-3 py-2.5 text-sm font-semibold text-scout-primary hover:bg-scout-surface disabled:cursor-not-allowed disabled:opacity-40";
const primary = "inline-flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white hover:bg-scout-secondary disabled:cursor-not-allowed disabled:opacity-40";
const panel = "rounded-2xl border border-scout-border bg-white p-4 shadow-sm sm:p-6";

function formatTime(ms) {
  const seconds = Math.max(0, Math.ceil(ms / 1000));
  return `${String(Math.floor(seconds / 60)).padStart(2, "0")}:${String(seconds % 60).padStart(2, "0")}`;
}

export default function EventPresentation() {
  const { user, offlineSession } = useAuth();
  // Local state only: no public route, results endpoint, or persisted winner data.
  const allowed = user?.role === "admin" && user?.adminType === "main" && !offlineSession;
  if (!allowed) return <Shell><div className="mx-auto max-w-3xl p-6 text-scout-primary">Sign in online as the main administrator to use Presentation Mode.</div></Shell>;
  return <Presentation key={String(user._id || user.id || user.email || "main")} />;
}

function Presentation() {
  const [slides, setSlides] = useState(() => initialSlides.map(s => ({ ...s })));
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [black, setBlack] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [auto, setAuto] = useState(false);
  const [intervalSeconds, setIntervalSeconds] = useState(10);
  const [minutes, setMinutes] = useState(5);
  const [remaining, setRemaining] = useState(300000);
  const [deadline, setDeadline] = useState(null);
  const [error, setError] = useState("");
  const stage = useRef(null);
  const nextId = useRef(6);
  const slide = slides[index];
  const canReveal = slide.type === "award" && Boolean(slide.recipient.trim());
  const blocked = slide.type === "award" || slide.type === "countdown";

  function go(next) {
    if (next < 0 || next >= slides.length) return;
    setIndex(next);
    setRevealed(false);
    if (["award", "countdown"].includes(slides[next].type) || next === slides.length - 1) setAuto(false);
  }
  function edit(patch) {
    setAuto(false);
    setRevealed(false);
    setSlides(old => old.map((s, i) => i === index ? { ...s, ...patch } : s));
  }
  function addSlide() {
    if (slides.length >= 30) return;
    setAuto(false); setRevealed(false);
    const id = nextId.current++;
    setSlides(old => [...old, { id, type: "announcement", title: "New announcement", body: "", recipient: "" }]);
    setIndex(slides.length);
  }
  function removeSlide() {
    if (slides.length <= 1) return;
    setAuto(false); setRevealed(false);
    setSlides(old => old.filter((_, i) => i !== index));
    setIndex(Math.min(index, slides.length - 2));
  }
  function toggleCountdown() {
    if (deadline !== null) {
      setRemaining(Math.max(0, deadline - Date.now()));
      setDeadline(null);
    } else if (remaining > 0) {
      setDeadline(Date.now() + remaining);
    }
  }
  function resetCountdown(value = minutes) {
    setDeadline(null); setRemaining(value * 60000);
  }
  useEffect(() => {
    if (deadline === null) return;
    function tick() {
      const left = Math.max(0, deadline - Date.now());
      setRemaining(left);
      if (left === 0) setDeadline(null);
    }
    tick();
    const timer = window.setInterval(tick, 200);
    return () => window.clearInterval(timer);
  }, [deadline]);
  useEffect(() => {
    if (!auto || black || blocked || index >= slides.length - 1) return;
    const timer = window.setTimeout(() => go(index + 1), intervalSeconds * 1000);
    return () => window.clearTimeout(timer);
  }, [auto, black, blocked, index, slides, intervalSeconds]);
  useEffect(() => {
    const element = stage.current;
    const update = () => { setFullscreen(document.fullscreenElement === element); if (!document.fullscreenElement) setAuto(false); };
    document.addEventListener("fullscreenchange", update);
    return () => {
      document.removeEventListener("fullscreenchange", update);
      if (document.fullscreenElement === element && document.exitFullscreen) document.exitFullscreen().catch(() => {});
    };
  }, []);
  async function toggleFullscreen() {
    setError("");
    try {
      if (document.fullscreenElement === stage.current) await document.exitFullscreen();
      else if (stage.current?.requestFullscreen) { await stage.current.requestFullscreen(); stage.current?.focus(); }
      else throw new Error("Fullscreen is not supported in this browser. Use browser fullscreen or a projector window.");
    } catch (err) { setError(err.message || "Unable to enter fullscreen."); }
  }
  function toggleBlack() { setBlack(v => !v); setAuto(false); }
  useEffect(() => {
    function onKey(e) {
      if (document.fullscreenElement !== stage.current || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
      if (e.target?.closest?.("input, textarea, select, button, [contenteditable]")) return;
      const k = e.key.toLowerCase();
      if (!["arrowleft", "arrowright", "b", "r", "c"].includes(k)) return;
      e.preventDefault();
      if (k === "arrowleft") go(index - 1);
      if (k === "arrowright") go(index + 1);
      if (k === "b") toggleBlack();
      if (k === "r" && canReveal && !black) setRevealed(v => !v);
      if (k === "c" && slide.type === "countdown") toggleCountdown();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [index, slides, black, canReveal, deadline, remaining]);

  return <Shell>
    <main className="mx-auto w-full max-w-[1600px] flex-1 space-y-5 px-4 py-6 sm:px-6">
      <header className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-scout-primary p-5 text-white sm:p-7">
        <div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-scout-accent"><Monitor size={16}/> GLGMCT · Event control</p><h1 className="mt-2 text-2xl font-bold sm:text-3xl">Event Presentation Mode</h1><p className="mt-2 text-sm text-white/70">Private operator console · Manual winner reveals</p></div>
        <button type="button" onClick={toggleFullscreen} className="inline-flex items-center gap-2 rounded-xl bg-scout-accent px-4 py-3 font-bold text-scout-primary hover:bg-[#e8b83b]"><Maximize size={18}/> Present fullscreen</button>
      </header>
      {error && <p role="alert" className="rounded-xl border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">{error}</p>}
      <div className="grid min-w-0 gap-5 xl:grid-cols-[260px_minmax(0,1fr)]">
        <section className={panel}>
          <div className="mb-4 flex items-center justify-between gap-2"><h2 className="font-bold text-scout-primary">Slide deck</h2><button type="button" onClick={addSlide} disabled={slides.length >= 30} className={button}><Plus size={16}/> Add</button></div>
          <div className="space-y-2">{slides.map((s,i) => <button type="button" key={s.id} onClick={() => {setAuto(false); go(i);}} aria-current={i===index ? "true" : undefined} className={`flex w-full items-center gap-3 rounded-xl border p-3 text-left ${i===index ? "border-scout-accent bg-scout-accent/15" : "border-scout-border hover:bg-scout-surface"}`}><span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-scout-primary text-xs font-bold text-scout-accent">{i+1}</span><span className="min-w-0"><span className="block truncate text-sm font-bold text-scout-primary">{s.title || "Untitled"}</span><span className="text-xs text-scout-muted">{types[s.type]}</span></span></button>)}</div>
        </section>
        <div className="min-w-0 space-y-5">
          <section className="overflow-hidden rounded-2xl border border-scout-border bg-scout-primary shadow-sm">
            <div ref={stage} tabIndex={-1} className={`relative flex w-full flex-col overflow-hidden bg-[#141a14] text-white outline-none ${fullscreen ? "h-screen" : "aspect-video min-h-[290px]"}`}>
              {black ? <div className="absolute inset-0 bg-black"/> : <>
                <div aria-hidden="true" className="pointer-events-none absolute inset-3 rounded-sm border border-[#d9a621]/40 sm:inset-6"/>
                <div className="relative z-10 flex min-h-0 flex-1 flex-col items-center justify-center gap-[1.5vh] overflow-auto p-7 text-center sm:p-10">
                  <img src="/school-logo.png" alt="School logo" className={`${fullscreen ? "h-[12vh]" : "h-12 sm:h-16"} max-h-28 w-auto object-contain`} />
                  <p className={`${fullscreen ? "text-[clamp(12px,1.7vw,28px)]" : "text-[10px] sm:text-xs"} font-bold uppercase tracking-[0.15em] text-[#d9a621]`}>St. Servatius’ College Scout Association</p>
                  <div className="h-px w-20 bg-[#d9a621]/60"/>
                  <h2 className={`${fullscreen ? "text-[clamp(24px,4vw,90px)]" : "text-[clamp(20px,3vw,48px)]"} max-w-full break-words font-bold leading-tight`}>{slide.title || "Untitled slide"}</h2>
                  {slide.type === "countdown" && <div className={`${fullscreen ? "text-[clamp(60px,12vw,240px)]" : "text-[clamp(48px,8vw,100px)]"} font-bold leading-none tabular-nums text-[#d9a621]`}>{remaining === 0 ? "GO!" : formatTime(remaining)}</div>}
                  {slide.type === "award" && <div className="flex max-w-full flex-col items-center gap-2"><Trophy className="h-10 w-10 text-[#d9a621] sm:h-14 sm:w-14"/>{revealed && canReveal ? <div className={`${fullscreen ? "text-[clamp(30px,5vw,100px)]" : "text-[clamp(24px,4vw,55px)]"} max-w-full break-words font-bold leading-tight text-[#d9a621]`} key={slide.id}>{slide.recipient}</div> : <p className="font-semibold text-[#d9a621]">Winner reveal coming up</p>}</div>}
                  {(slide.type !== "award" || revealed) && <p className={`${fullscreen ? "text-[clamp(14px,2.1vw,40px)]" : "text-sm sm:text-lg"} max-w-[85%] whitespace-pre-wrap break-words text-white/80`}>{slide.body}</p>}
                  <p className="text-xs font-bold tracking-[0.22em] text-[#d9a621]">G.L.G.M.C.T · 2027</p>
                </div>
              </>}
              {fullscreen && <div className="absolute inset-x-0 bottom-0 z-20 flex flex-wrap items-center justify-center gap-2 bg-black/85 p-2 text-xs opacity-0 transition-opacity hover:opacity-100 focus-within:opacity-100" aria-label="Presentation controls">
                <button type="button" className="rounded border border-white/30 px-3 py-2 disabled:opacity-30" disabled={index===0} onClick={()=>go(index-1)}>Previous</button>
                <button type="button" className="rounded border border-white/30 px-3 py-2 disabled:opacity-30" disabled={index===slides.length-1} onClick={()=>go(index+1)}>Next</button>
                {slide.type==="award" && <button type="button" disabled={!canReveal || black} className="rounded border border-white/30 px-3 py-2 disabled:opacity-30" onClick={()=>setRevealed(v=>!v)}>{revealed?"Hide winner":"Reveal winner"}</button>}
                {slide.type==="countdown" && <button type="button" className="rounded border border-white/30 px-3 py-2" onClick={toggleCountdown}>{deadline!==null?"Pause timer":"Start timer"}</button>}
                <button type="button" className="rounded border border-white/30 px-3 py-2" onClick={toggleBlack}>{black?"Show slide":"Black screen"}</button>
                <button type="button" className="rounded border border-white/30 px-3 py-2" onClick={toggleFullscreen}><Minimize size={15} className="inline"/> Exit</button>
              </div>}
            </div>
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-white/10 p-3 text-white"><span className="text-sm font-semibold">Slide {index+1} of {slides.length}</span><span className="text-xs text-white/70">Fullscreen: ← / → navigate · B black · R reveal · C timer · Esc exit</span></div>
          </section>
          <section className={panel}>
            <h2 className="mb-3 font-bold text-scout-primary">Presentation controls</h2>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={button} disabled={index===0} onClick={()=>go(index-1)}><ArrowLeft size={17}/> Previous</button>
              <button type="button" className={button} disabled={index===slides.length-1} onClick={()=>go(index+1)}>Next <ArrowRight size={17}/></button>
              <button type="button" className={button} onClick={toggleBlack}>{black?<Eye size={17}/>:<EyeOff size={17}/>} {black?"Show slide":"Black screen"}</button>
              <button type="button" className={button} disabled={blocked || black || index===slides.length-1} onClick={()=>setAuto(v=>!v)}>{auto?<Pause size={17}/>:<Play size={17}/>} {auto?"Pause autoplay":"Autoplay"}</button>
              <label className="flex items-center gap-2 text-xs text-scout-muted">Interval <select className="rounded-lg border border-scout-border bg-white p-2" value={intervalSeconds} onChange={e=>setIntervalSeconds(Number(e.target.value))}>{[5,10,15,20,30].map(n=><option key={n} value={n}>{n}s</option>)}</select></label>
            </div>
            <p className="mt-3 text-xs text-scout-muted">Autoplay stops at countdowns, winner reveals and the final slide. Winner names are never revealed automatically.</p>
          </section>
          <section className={panel}>
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><h2 className="flex items-center gap-2 font-bold text-scout-primary"><Megaphone size={18}/> Edit current slide</h2><button type="button" className={button} onClick={removeSlide} disabled={slides.length<=1}><Trash2 size={16}/> Remove slide</button></div>
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-2 text-sm font-semibold text-scout-primary">Slide type<select className={field} value={slide.type} onChange={e=>edit({type:e.target.value})}>{Object.entries(types).map(([value,label])=><option key={value} value={value}>{label}</option>)}</select></label>
              <label className="space-y-2 text-sm font-semibold text-scout-primary">Heading<input className={field} maxLength={100} value={slide.title} onChange={e=>edit({title:e.target.value})}/></label>
              <label className="space-y-2 text-sm font-semibold text-scout-primary sm:col-span-2">Message<textarea className={field} rows={3} maxLength={400} value={slide.body} onChange={e=>edit({body:e.target.value})}/></label>
              {slide.type==="award" && <div className="space-y-3 rounded-xl border border-scout-border bg-scout-surface p-4 sm:col-span-2"><label className="block space-y-2 text-sm font-semibold text-scout-primary">Confirmed winner name (type manually)<input className={field} maxLength={120} value={slide.recipient} onChange={e=>edit({recipient:e.target.value})}/></label><button type="button" className={primary} disabled={!canReveal || black} onClick={()=>setRevealed(v=>!v)}>{revealed?<EyeOff size={18}/>:<Trophy size={18}/>} {revealed?"Hide winner":"Reveal confirmed winner"}</button><p className="text-xs text-scout-muted">Verify final results before revealing. This does not publish or modify rankings.</p></div>}
              {slide.type==="countdown" && <div className="space-y-3 rounded-xl border border-scout-border bg-scout-surface p-4 sm:col-span-2"><label className="block space-y-2 text-sm font-semibold text-scout-primary">Countdown minutes<select className={field} value={minutes} onChange={e=>{const value=Number(e.target.value);setMinutes(value);resetCountdown(value);}}>{[1,2,3,5,10,15,20,30,45,60,90,120].map(n=><option key={n} value={n}>{n} minutes</option>)}</select></label><div className="flex flex-wrap gap-2"><button type="button" className={primary} onClick={toggleCountdown} disabled={remaining===0}>{deadline!==null?<Pause size={18}/>:<Clock size={18}/>} {deadline!==null?"Pause":"Start countdown"}</button><button type="button" className={button} onClick={()=>resetCountdown()}><RotateCcw size={17}/> Reset</button></div></div>}
            </div>
            <p className="mt-4 text-xs text-scout-muted">Slides are temporary and stay in this tab only. Reloading or leaving this page resets the deck. The projector displays the fullscreen stage, not a separate remote screen.</p>
          </section>
        </div>
      </div>
    </main>
  </Shell>;
}
