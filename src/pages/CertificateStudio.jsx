import { useEffect, useMemo, useRef, useState } from "react";
import { Award, Download, Eye, RefreshCw, AlertTriangle, FileCheck, Users } from "lucide-react";
import Shell from "../components/Shell";
import api from "../api";
import { useAuth } from "../auth";
import { buildCertificatePdf, renderCertificate, downloadCertificate } from "../utils/certificatePdf";

const field="w-full rounded-xl border border-scout-border bg-white px-3 py-3 text-sm text-scout-primary focus:outline-none focus:ring-2 focus:ring-scout-accent";
const panel="rounded-2xl border border-scout-border bg-white p-5 shadow-sm sm:p-6";
const primary="inline-flex items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white hover:bg-scout-secondary disabled:cursor-not-allowed disabled:opacity-50";
const secondary="inline-flex items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-4 py-3 text-sm font-semibold text-scout-primary hover:bg-scout-surface disabled:cursor-not-allowed disabled:opacity-50";
const id=value=>String(value?._id ?? value ?? "");
const displayDate=value=>{if(!value)return "";const d=new Date(value);return Number.isNaN(d.getTime())?"":d.toLocaleDateString("en-GB",{timeZone:"Asia/Colombo",day:"2-digit",month:"long",year:"numeric"});};
const today=()=>new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Colombo",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
const templates={school:"Certificate of Participation",scout:"Certificate of Participation",leader:"Certificate of Appreciation",winner:"Certificate of Achievement"};

function loadLogo(){return new Promise(resolve=>{const image=new Image();const timer=setTimeout(()=>resolve(null),5000);image.onload=()=>{clearTimeout(timer);resolve(image);};image.onerror=()=>{clearTimeout(timer);resolve(null);};image.src="/school-logo.png";});}
function Field({label,children}){return <label className="flex min-w-0 flex-col gap-2 text-sm font-semibold text-scout-primary">{label}{children}</label>;}

export default function CertificateStudio(){
  const {user,offlineSession}=useAuth();
  const [data,setData]=useState(null);
  const [loading,setLoading]=useState(true);
  const [revision,setRevision]=useState(0);
  const [error,setError]=useState("");
  const [notice,setNotice]=useState("");
  const [mode,setMode]=useState("record");
  const [recordId,setRecordId]=useState("");
  const [schoolId,setSchoolId]=useState("");
  const [recipientId,setRecipientId]=useState("");
  const [title,setTitle]=useState(templates.school);
  const [description,setDescription]=useState("");
  const [date,setDate]=useState(today);
  const [confirmed,setConfirmed]=useState(false);
  const [busy,setBusy]=useState(false);
  const [preview,setPreview]=useState(null);
  const owner=id(user?._id || user?.id);
  const sessionGuard=useRef(null);
  const onlineUser=user?.role==="admin"&&user?.adminType==="main"&&!offlineSession;

  useEffect(()=>{
    const marker={owner};sessionGuard.current=onlineUser?marker:null;
    return ()=>{sessionGuard.current=null;};
  },[owner,onlineUser]);

  useEffect(()=>{
    let alive=true;
    const controller=new AbortController();
    setLoading(true);setError("");setData(null);setConfirmed(false);
    if(!onlineUser){setLoading(false);return ()=>controller.abort();}
    const opts={signal:controller.signal,timeout:20000};
    Promise.all([api.get("/admin/certificates",opts),api.get("/admin/clients",opts),api.get("/admin/participants",opts),api.get("/admin/leaderboard",opts)])
      .then(([c,s,p,l])=>{if(!alive)return;
        const payload={records:c.data.certificates,schools:s.data.profiles,scouts:p.data.participants,rankings:l.data.leaderboard};
        if(!Object.values(payload).every(Array.isArray))throw new Error("Unexpected certificate source response.");
        setData({...payload,owner});
      }).catch(err=>{if(alive)setError(err.response?.data?.message||err.message||"Could not load certificate records.");})
      .finally(()=>{if(alive)setLoading(false);});
    return ()=>{alive=false;controller.abort();};
  },[owner,onlineUser,revision]);

  const current=data?.owner===owner&&onlineUser?data:null;
  const school=current?.schools.find(s=>id(s)===schoolId);
  const record=current?.records.find(c=>id(c)===recordId);
  const scouts=useMemo(()=>current?.scouts.filter(s=>id(s.school)===schoolId&&s.reviewStatus==="Approved")||[],[current,schoolId]);
  const leaders=useMemo(()=>school?.leaders?.filter(l=>l.fullName?.trim())||[],[school]);
  const winners=useMemo(()=>current?.rankings.filter(r=>Number(r.rank)>=1&&Number(r.rank)<=3&&Number(r.scoreEntries)>0)||[],[current]);
  const winner=winners.find(r=>id(r.schoolId)===schoolId);
  const selectedScout=scouts.find(s=>id(s)===recipientId);
  const selectedLeader=leaders.find((l,i)=>String(i)===recipientId);

  useEffect(()=>{setConfirmed(false);setNotice("");setPreview(null);},[owner,onlineUser,mode,recordId,schoolId,recipientId,title,description,date,revision]);
  useEffect(()=>()=>{if(preview?.url)URL.revokeObjectURL(preview.url);},[preview]);

  function changeMode(next){setMode(next);setSchoolId("");setRecipientId("");setRecordId("");setTitle(templates[next]||templates.scout);setDescription("");}
  function payloads(batch=false){
    if(!current||!onlineUser||!navigator.onLine)throw new Error("Connect and refresh the records before exporting.");
    if(mode==="record"){
      if(!record)throw new Error("Choose an existing certificate.");
      const schoolName=record.school?.schoolName;
      const recipient=record.recipientType==="participant"?record.participant?.fullName:schoolName;
      if(!recipient||!schoolName)throw new Error("The saved recipient or school is missing.");
      return [{name:recipient,title:record.title,schoolName:record.recipientType==="participant"?schoolName:"",description:record.description,date:displayDate(record.issuedDate),reference:`Record: ${record.certificateNumber||id(record)}`}];
    }
    if(!school?.schoolName||!title.trim()||!date)throw new Error("Select a school and enter a title and date.");
    const common={title:title.trim(),date:displayDate(`${date}T12:00:00+05:30`),reference:"Unrecorded PDF — approval and signatures required"};
    const make=(name,details,schoolName=school.schoolName)=>({...common,name,schoolName,description:description.trim()||details});
    if(mode==="school")return [make(school.schoolName,"In recognition of participation in the Scout Hike Programme.","")];
    if(mode==="scout"){
      const selected=batch?scouts:selectedScout?[selectedScout]:[];
      if(!selected.length)throw new Error("Choose an approved scout.");
      return selected.map(s=>make(s.fullName,"In recognition of participation in the Scout Hike Programme."));
    }
    if(mode==="leader"){
      if(!selectedLeader)throw new Error("Choose a registered leader.");
      return [make(selectedLeader.fullName,"In appreciation of leadership and support for the Scout Hike Programme.")];
    }
    if(mode==="winner"){
      if(!winner)throw new Error("Choose a school from the current top-three rankings.");
      return [make(school.schoolName,`Overall leaderboard position ${winner.rank} — ${winner.points} points (administrator-confirmed results).`,"")];
    }
    throw new Error("Unknown certificate template.");
  }

  async function generate(action,batch=false){
    const session=sessionGuard.current;
    setError("");setNotice("");setBusy(true);
    try{
      const items=payloads(batch);
      if(action!=="preview"&&!confirmed)throw new Error("Confirm the recipient and details first.");
      if(items.length>25)throw new Error("Export at most 25 certificates at a time.");
      const logo=await loadLogo();
      const art=[];
      for(const item of items)art.push(await renderCertificate(item,logo));
      if(!session||sessionGuard.current!==session||!navigator.onLine)throw new Error("Session changed or connection lost. Export cancelled.");
      if(action==="preview"){
        setPreview({url:URL.createObjectURL(art[0].preview),name:items[0].name});
      }else{
        downloadCertificate(buildCertificatePdf(art),batch?`${school.schoolName}-scout-certificates`:`GLGMCT-${items[0].name}-${items[0].title}`);
        setNotice(`PDF prepared: ${items.length} certificate${items.length===1?"":"s"}. No certificate records or points were changed.`);
      }
    }catch(err){setError(err.message||"Certificate generation failed.");}
    finally{setBusy(false);}
  }

  return <Shell admin>
    <main className="mx-auto w-full max-w-7xl space-y-5 px-4 py-6 sm:px-6 lg:py-10">
      <section className="rounded-2xl bg-scout-primary p-6 text-white sm:p-8">
        <div className="flex flex-wrap items-center justify-between gap-4"><div><p className="flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-scout-accent"><Award size={18}/> GLGMCT · Recognition</p><h1 className="mt-3 text-3xl font-bold sm:text-4xl">Certificate Studio</h1><p className="mt-2 max-w-2xl text-sm text-white/70">Create personalised A4 landscape certificates from your existing event records.</p></div><button type="button" disabled={loading||busy} onClick={()=>setRevision(v=>v+1)} className="inline-flex items-center gap-2 rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold hover:bg-white/10 disabled:opacity-50"><RefreshCw size={17}/> Refresh records</button></div>
      </section>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">{[["Saved certificates",current?.records.length],["Schools",current?.schools.length],["Approved scouts",current?.scouts.filter(s=>s.reviewStatus==="Approved").length],["Ranking candidates",winners.length]].map(([label,value])=><div key={label} className={panel}><p className="text-xs text-scout-muted">{label}</p><p className="mt-2 text-2xl font-bold text-scout-primary">{current?value:"—"}</p></div>)}</div>
      {error&&<div role="alert" className="flex gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800"><AlertTriangle className="shrink-0" size={18}/>{error}</div>}
      {notice&&<div role="status" className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-800">{notice}</div>}
      {!onlineUser&&<p className="rounded-xl bg-amber-50 p-4 text-sm text-amber-900">An online main administrator session is required.</p>}
      {loading?<p className={panel}>Loading certificate records…</p>:current&&<div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <section className={panel}>
          <h2 className="mb-4 flex items-center gap-2 text-xl font-bold text-scout-primary"><FileCheck size={21}/> Certificate details</h2>
          <fieldset disabled={busy} className="space-y-4 disabled:opacity-70">
            <Field label="Certificate source"><select className={field} value={mode} onChange={e=>changeMode(e.target.value)}><option value="record">Existing saved certificate</option><option value="school">School participation</option><option value="scout">Approved scout</option><option value="leader">Registered leader</option><option value="winner">Overall ranking winner</option></select></Field>
            {mode==="record"?<Field label="Saved certificate"><select className={field} value={recordId} onChange={e=>setRecordId(e.target.value)}><option value="">Choose certificate</option>{current.records.map(c=><option key={id(c)} value={id(c)}>{c.title} — {c.participant?.fullName||c.school?.schoolName||"Unknown recipient"}</option>)}</select></Field>:<>
              <Field label={mode==="winner"?"Current ranking candidate":"School"}><select className={field} value={schoolId} onChange={e=>{setSchoolId(e.target.value);setRecipientId("");}}><option value="">Choose school</option>{mode==="winner"?winners.map(r=><option key={id(r.schoolId)} value={id(r.schoolId)}>#{r.rank} — {r.schoolName} ({r.points} pts)</option>):current.schools.map(s=><option key={id(s)} value={id(s)}>{s.schoolName||"Unnamed school"}</option>)}</select></Field>
              {mode==="scout"&&<Field label="Approved scout"><select className={field} value={recipientId} onChange={e=>setRecipientId(e.target.value)}><option value="">Choose scout</option>{scouts.map(s=><option key={id(s)} value={id(s)}>{s.fullName}</option>)}</select></Field>}
              {mode==="leader"&&<Field label="Registered leader"><select className={field} value={recipientId} onChange={e=>setRecipientId(e.target.value)}><option value="">Choose leader</option>{leaders.map((l,i)=><option key={id(l._id)||String(i)} value={String(i)}>{l.fullName}</option>)}</select></Field>}
              <Field label="Certificate title"><input className={field} value={title} maxLength={120} onChange={e=>setTitle(e.target.value)}/></Field>
              <Field label="Optional personalised description"><textarea className={field} rows={3} maxLength={240} value={description} placeholder="Leave blank to use the template wording" onChange={e=>setDescription(e.target.value)}/></Field>
              <Field label="Certificate date"><input type="date" className={field} value={date} onChange={e=>setDate(e.target.value)}/></Field>
              <p className="rounded-xl bg-scout-surface p-3 text-xs leading-relaxed text-scout-secondary">New PDFs are not issued into the database. They require approval and signatures. Use existing Admin Dashboard certificate management to record school or scout certificates and any associated points.</p>
              {mode==="winner"&&<p className="rounded-xl bg-amber-50 p-3 text-xs text-amber-900">Rankings can change and ties are retained. Refresh and verify final results before exporting. This does not declare winners automatically.</p>}
            </>}
            <label className="flex items-start gap-3 rounded-xl border border-scout-border p-3 text-sm text-scout-secondary"><input className="mt-1 h-4 w-4 accent-scout-primary" type="checkbox" checked={confirmed} onChange={e=>setConfirmed(e.target.checked)}/><span>I have verified the recipients and certificate details{mode==="winner"?", including final ranking results":""}.</span></label>
            <div className="flex flex-wrap gap-2"><button type="button" className={secondary} onClick={()=>generate("preview")}><Eye size={17}/> Preview</button><button type="button" className={primary} disabled={!confirmed} onClick={()=>generate("download")}><Download size={17}/> Download PDF</button>{mode==="scout"&&scouts.length>0&&<button type="button" className={secondary} disabled={!confirmed} onClick={()=>generate("download",true)}><Users size={17}/> All {scouts.length} approved scouts</button>}</div>
          </fieldset>
        </section>
        <section className={panel}><h2 className="mb-4 text-xl font-bold text-scout-primary">Certificate preview</h2>{busy?<div role="status" className="rounded-xl bg-scout-surface p-8 text-center text-sm text-scout-muted">Preparing certificate artwork…</div>:preview?<img className="w-full rounded-lg border border-scout-border" src={preview.url} alt={`Certificate preview for ${preview.name}`}/>:<div className="flex min-h-64 flex-col items-center justify-center gap-3 rounded-xl border border-dashed border-scout-border bg-scout-surface p-8 text-center"><Award size={48} className="text-scout-golden"/><p className="font-semibold text-scout-primary">Landscape A4</p><p className="text-sm text-scout-muted">Choose a recipient and select Preview.</p></div>}<p className="mt-4 text-xs leading-relaxed text-scout-muted">High-resolution printable PDFs with blank signature lines. Text is rendered as artwork using the device’s available fonts. No signatures are generated.</p></section>
      </div>}
    </main>
  </Shell>;
}
