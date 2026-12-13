import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { MapPin, Map as MapIcon, RefreshCw, Plus, Save, Trash2, Crosshair, AlertTriangle, School } from 'lucide-react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import api from '../api';
import Shell from '../components/Shell';
import { useAuth } from '../auth';

const card = 'rounded-2xl border border-scout-border bg-white p-5 shadow-sm';
const input = 'w-full rounded-xl border border-scout-border bg-white px-3 py-2.5 text-sm outline-none focus:ring-2 focus:ring-scout-accent';
const button = 'inline-flex items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-2.5 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-50';
const secondary = 'inline-flex items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-3 py-2.5 text-sm font-semibold disabled:opacity-50';
const colors = {start:'#15803d', checkpoint:'#a16207', finish:'#1d4ed8', medical:'#b91c1c', assistance:'#7e22ce', water:'#0891b2'};
const names = {start:'Start',checkpoint:'Checkpoint',finish:'Finish',medical:'Medical',assistance:'Assistance',water:'Water'};
const when = value => value && Number.isFinite(Date.parse(value)) ? new Date(value).toLocaleString() : 'No recorded time';
const id = value => String(value?._id ?? value ?? '');
const validPoint = p => Number.isFinite(p?.latitude) && Math.abs(p.latitude)<=85.05112878 && Number.isFinite(p?.longitude) && Math.abs(p.longitude)<=180;

function MapPanel({ points, selected, onPick, basemap }) {
  const host=useRef(null), map=useRef(null), layer=useRef(null), pick=useRef(onPick), previous=useRef('');
  const [tileError,setTileError]=useState(false);
  pick.current=onPick;
  useEffect(()=>{
    const m=L.map(host.current,{zoomControl:true,attributionControl:true,maxZoom:19}).setView([0,0],2);
    map.current=m;
    layer.current=L.layerGroup().addTo(m);
    m.on('click',e=>pick.current(e.latlng));
    const observer=typeof ResizeObserver==='function' ? new ResizeObserver(()=>m.invalidateSize()) : null;
    observer?.observe(host.current);
    return ()=>{observer?.disconnect();m.remove();map.current=null;layer.current=null;previous.current='';};
  },[]);
  useEffect(()=>{
    const m=map.current;
    setTileError(false);
    if(!m||!basemap)return;
    const tiles=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{maxZoom:19,attribution:'&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap contributors</a>'});
    tiles.on('tileerror',()=>setTileError(true));
    tiles.addTo(m);
    return ()=>{tiles.off();tiles.remove();};
  },[basemap]);
  const fit=useCallback(()=>{
    const m=map.current;
    if(m&&points.length)m.fitBounds(points.map(p=>[p.latitude,p.longitude]),{padding:[35,35],maxZoom:16});
  },[points]);
  useEffect(()=>{
    const m=map.current,g=layer.current;
    if(!m||!g)return;
    g.clearLayers();
    const route=points.filter(p=>p.checkpointId).sort((a,b)=>a.order-b.order);
    // Only join consecutive mapped checkpoints. Never bridge a missing pin.
    for(let i=1;i<route.length;i++)if(route[i].routeIndex===route[i-1].routeIndex+1){
      L.polyline([route[i-1],route[i]].map(p=>[p.latitude,p.longitude]),{color:'#5a4e3d',weight:3,dashArray:'7 8',interactive:false}).addTo(g);
    }
    for(const p of points){
      const marker=L.circleMarker([p.latitude,p.longitude],{radius:p.key===selected?13:9,color:p.key===selected?'#141a14':'#ffffff',weight:p.key===selected?4:2,fillColor:colors[p.type]||colors.checkpoint,fillOpacity:1,bubblingMouseEvents:false}).addTo(g);
      // Text nodes, not interpolated HTML: checkpoint names may be user supplied.
      const content=document.createElement('div');
      const heading=document.createElement('strong'); heading.textContent=p.name;content.append(heading);
      const info=document.createElement('p');info.textContent=`${names[p.type]||'Point'}${p.checkpointId?` · ${p.count} last recorded groups`:''}`;content.append(info);
      if(p.notes){const notes=document.createElement('p');notes.textContent=p.notes;content.append(notes);}
      marker.bindPopup(content);
    }
    const signature=JSON.stringify(points.map(p=>[p.key,p.latitude,p.longitude]));
    if(signature!==previous.current){previous.current=signature;fit();}
  },[points,selected,fit]);
  return <div className="space-y-2">
    <div className="relative isolate overflow-hidden rounded-xl border border-scout-border bg-scout-background">
      <div ref={host} className="h-[360px] w-full bg-[#e7efef] sm:h-[520px]" aria-label="Interactive hike map" />
    </div>
    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-scout-muted">
      <span>{!points.length?'No pins configured. Enable the background and zoom to the hike area, or enter coordinates.':'Dashed lines connect checkpoints; they are not verified walking routes.'}</span>
      <button type="button" className={secondary} onClick={fit} disabled={!points.length}><Crosshair size={15}/> Fit all pins</button>
    </div>
    {tileError&&basemap&&<p className="text-xs text-amber-800">Map background unavailable. Saved pins still appear. Use your verified event route plan.</p>}
  </div>;
}

export default function HikeRouteMap(){
  const {user}=useAuth();
  return <Shell admin><MapWorkspace key={String(user?._id || user?.id || "")}/></Shell>;
}
function MapWorkspace(){
  const [snapshot,setSnapshot]=useState(null), [error,setError]=useState(''),[notice,setNotice]=useState('');
  const [busy,setBusy]=useState(false),[draft,setDraft]=useState(null),[query,setQuery]=useState(''),[selectedSchool,setSelectedSchool]=useState('');
  const [background,setBackground]=useState(false),[online,setOnline]=useState(navigator.onLine),[clock,setClock]=useState(Date.now());
  const running=useRef(false), live=useRef(false), controller=useRef(null), saving=useRef(false), revision=useRef(0);
  const load=useCallback(async()=>{
    if(!live.current||running.current||!navigator.onLine)return;
    const epoch=revision.current;
    running.current=true;const ac=new AbortController();controller.current=ac;
    try{
      const config={timeout:15000,signal:ac.signal};
      const [p,c,t]=await Promise.all([api.get('/hike-map/points',config),api.get('/hike/checkpoints',config),api.get('/hike/tracking',config)]);
      if(!Array.isArray(p.data.points)||!Array.isArray(c.data.checkpoints)||!Array.isArray(t.data.tracking))throw new Error('Unexpected map API response.');
      if(live.current&&!ac.signal.aborted&&epoch===revision.current){setSnapshot({points:p.data.points,checkpoints:c.data.checkpoints,tracking:t.data.tracking,updatedAt:Date.now()});setError('');}
    }catch(e){if(live.current&&!ac.signal.aborted&&epoch===revision.current){if([401,403].includes(e.response?.status))setSnapshot(null);setError(e.response?.data?.message||e.message||'Map update failed.');}}
    finally{if(controller.current===ac){running.current=false;controller.current=null;}}
  },[]);
  useEffect(()=>{
    live.current=true;load();
    const timer=setInterval(load,15000), tick=setInterval(()=>setClock(Date.now()),1000);
    const connection=()=>{setOnline(navigator.onLine);if(navigator.onLine)load();};
    window.addEventListener('online',connection);window.addEventListener('offline',connection);window.addEventListener('focus',load);
    return()=>{live.current=false;controller.current?.abort();controller.current=null;running.current=false;clearInterval(timer);clearInterval(tick);window.removeEventListener('online',connection);window.removeEventListener('offline',connection);window.removeEventListener('focus',load);};
  },[load]);
  const checkpoints=useMemo(()=>(snapshot?.checkpoints||[]).filter(p=>p.isActive!==false).sort((a,b)=>a.order-b.order||String(a.name).localeCompare(String(b.name))),[snapshot]);
  const tracking=snapshot?.tracking||[];
  const pins=snapshot?.points||[];
  const school=tracking.find(s=>id(s.schoolId)===selectedSchool);
  const selected=school?.lastScan?.checkpoint ? `checkpoint:${id(school.lastScan.checkpoint)}` : '';
  const points=useMemo(()=>{
    const byId=new Map((snapshot?.points||[]).filter(validPoint).map(p=>[p._id,p]));
    const counts=new Map();for(const s of snapshot?.tracking||[]){const cp=id(s.lastScan?.checkpoint);if(cp)counts.set(cp,(counts.get(cp)||0)+1);}
    const mapped=checkpoints.flatMap((c,index)=>{const p=byId.get(`checkpoint:${c._id}`);return p?[{...p,key:p._id,checkpointId:id(c),name:c.name,type:c.kind,order:c.order,routeIndex:index,count:counts.get(id(c))||0,notes:c.location}]:[];});
    const support=(snapshot?.points||[]).filter(p=>p.kind!=='checkpoint'&&validPoint(p)).map(p=>({...p,key:p._id,type:p.kind}));
    return [...mapped,...support];
  },[snapshot,checkpoints]);
  const stale=!online||!!error||!snapshot||clock-snapshot.updatedAt>45000;
  const editCheckpoint=c=>{const p=pins.find(p=>p._id===`checkpoint:${c._id}`);setDraft({type:'checkpoint',id:c._id,name:c.name,latitude:p?.latitude??'',longitude:p?.longitude??''});setNotice('');};
  const editSupport=p=>{setDraft({type:'support',id:p?._id.slice(8)||crypto.randomUUID(),name:p?.name||'',kind:p?.kind||'medical',notes:p?.notes||'',latitude:p?.latitude??'',longitude:p?.longitude??''});setNotice('');};
  const update=(k,v)=>setDraft(d=>d?{...d,[k]:v}:d);
  const pick=({lat,lng})=>{if(!saving.current)setDraft(d=>d?{...d,latitude:lat.toFixed(6),longitude:lng.toFixed(6)}:d);};
  async function mutate(remove=false){
    if(!draft||saving.current||!online)return;
    if(remove&&!window.confirm('Remove this map pin? Existing checkpoint scans will not be changed.'))return;
    if(!remove&&(!String(draft.latitude).trim()||!String(draft.longitude).trim()||!validPoint({latitude:Number(draft.latitude),longitude:Number(draft.longitude)}))){setNotice('Enter valid latitude and longitude.');return;}
    const path=`/hike-map/${draft.type==='checkpoint'?'checkpoints':'support'}/${draft.id}`;
    saving.current=true;setBusy(true);setNotice('');
    try{
      if(remove)await api.delete(path,{timeout:15000});else await api.put(path,{...draft,latitude:Number(draft.latitude),longitude:Number(draft.longitude)},{timeout:15000});
      if(!live.current)return;
      revision.current++;controller.current?.abort();controller.current=null;running.current=false;
      setDraft(null);setNotice(remove?'Map pin removed.':'Map pin saved.');await load();
    }catch(e){if(live.current)setNotice(e.response?.data?.message||'Save not confirmed. Refresh and retry with the same pin.');}
    finally{saving.current=false;if(live.current)setBusy(false);}
  }
  const mappedCount=points.filter(p=>p.checkpointId).length;
  return <main className="mx-auto w-full max-w-[1500px] space-y-5 px-4 py-6 sm:px-6">
    <section className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-scout-primary p-6 text-white sm:p-8"><div><p className="text-xs font-bold tracking-widest text-scout-accent">GLGMCT · EVENT CONTROL</p><h1 className="mt-2 text-3xl font-bold">Hike Route Map</h1><p className="mt-2 text-sm text-white/70">Checkpoint positions, support stations and last recorded school check-ins.</p></div><MapIcon size={42} className="text-scout-accent"/></section>
    <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[['Mapped checkpoints',`${mappedCount}/${checkpoints.length}`],['Support stations',points.length-mappedCount],['Schools on trail',tracking.filter(s=>s.status==='On trail').length],['Finished',tracking.filter(s=>s.status==='Finished').length]].map(([label,value])=><div key={label} className={card}><p className="text-xs text-scout-muted">{label}</p><p className="mt-1 text-2xl font-bold text-scout-primary">{snapshot?value:'—'}</p></div>)}</div>
    <div className="flex flex-wrap items-center gap-3"><span className={`rounded-full px-3 py-1 text-xs font-bold ${stale?'bg-amber-100 text-amber-900':'bg-green-100 text-green-800'}`}>{stale?'Data unavailable or stale':'Tracking connected'}</span><span className="text-xs text-scout-muted">Last successful refresh: {when(snapshot?.updatedAt ? new Date(snapshot.updatedAt).toISOString():null)}</span><button type="button" className={secondary} onClick={load} disabled={!online}><RefreshCw size={16}/> Refresh</button></div>
    {stale&&<div role="status" className="flex items-start gap-2 rounded-xl bg-amber-50 p-3 text-sm text-amber-900"><AlertTriangle size={18} className="shrink-0"/><span>{error||(!online?'Offline. No new scans or edits can be confirmed.':'Waiting for tracking data.')} Last displayed positions are not live GPS; verify progress through radio/telephone.</span></div>}
    <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_350px]">
      <section className={card+ ' min-w-0 space-y-3'}><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="font-bold">Route overview</h2><label className="flex items-center gap-2 text-xs font-semibold"><input type="checkbox" checked={background} onChange={e=>setBackground(e.target.checked)}/> Online street map</label></div><p className="text-xs text-scout-muted">Optional map background uses OpenStreetMap tiles online; no offline tile downloads. {draft?'Click on the map to set the selected pin coordinates.':'Choose a pin to configure it.'}</p><MapPanel points={points} selected={selected} onPick={pick} basemap={background&&online}/><div className="flex flex-wrap gap-3 text-xs">{Object.entries(names).map(([k,v])=><span key={k} className="flex items-center gap-1.5"><span className="h-3 w-3 rounded-full" style={{backgroundColor:colors[k]}}/>{v}</span>)}</div></section>
      <section className={card+' space-y-4'}><h2 className="flex items-center gap-2 font-bold"><MapPin size={18}/> Configure map pins</h2><p className="text-xs text-scout-muted">Create checkpoints in Hike Scanner first. Removing a pin never deletes scan history.</p>{checkpoints.map(c=><button key={c._id} type="button" disabled={busy} onClick={()=>editCheckpoint(c)} className="flex w-full items-center justify-between gap-2 rounded-xl border border-scout-border p-3 text-left text-sm"><span>{c.code} · {c.name}</span><span className="text-xs text-scout-muted">{pins.some(p=>p._id===`checkpoint:${c._id}`)?'Edit':'Set pin'}</span></button>)}<h3 className="text-sm font-bold">Support stations</h3>{points.filter(p=>!p.checkpointId).map(p=><button key={p.key} type="button" disabled={busy} onClick={()=>editSupport(p)} className="flex w-full items-center justify-between rounded-xl border border-scout-border p-3 text-left text-sm"><span>{p.name}</span><span className="text-xs text-scout-muted">{names[p.type]}</span></button>)}<button type="button" className={secondary+' w-full'} onClick={()=>editSupport()} disabled={busy||!snapshot}><Plus size={16}/> Add support station</button>
      {draft&&<form onSubmit={e=>{e.preventDefault();mutate();}} className="space-y-3 rounded-xl bg-scout-surface p-3"><h3 className="font-bold">{draft.type==='checkpoint'?draft.name:'Support station'}</h3>{draft.type==='support'&&<><label className="block text-xs">Name<input className={input} required maxLength={100} value={draft.name} disabled={busy} onChange={e=>update('name',e.target.value)}/></label><label className="block text-xs">Type<select className={input} value={draft.kind} disabled={busy} onChange={e=>update('kind',e.target.value)}><option value="medical">Medical</option><option value="assistance">Assistance</option><option value="water">Water</option></select></label><label className="block text-xs">Notes<textarea className={input} maxLength={300} value={draft.notes} disabled={busy} onChange={e=>update('notes',e.target.value)}/></label></>}
      <label className="block text-xs">Latitude<input className={input} type="number" step="any" min="-85.05112878" max="85.05112878" required value={draft.latitude} disabled={busy} onChange={e=>update('latitude',e.target.value)}/></label><label className="block text-xs">Longitude<input className={input} type="number" step="any" min="-180" max="180" required value={draft.longitude} disabled={busy} onChange={e=>update('longitude',e.target.value)}/></label><button className={button+' w-full'} disabled={busy||!online}><Save size={16}/>{busy?'Saving…':'Save pin'}</button><div className="flex gap-2"><button type="button" className={secondary+' flex-1'} disabled={busy} onClick={()=>setDraft(null)}>Cancel</button>{pins.some(p=>p._id===`${draft.type==='checkpoint'?'checkpoint':'support'}:${draft.id}`)&&<button type="button" className={secondary+' text-red-700'} disabled={busy||!online} onClick={()=>mutate(true)}><Trash2 size={16}/> Remove</button>}</div></form>}{notice&&<p role="status" className="text-sm text-scout-secondary">{notice}</p>}</section>
    </div>
    <section className={card+' space-y-3'}><h2 className="flex items-center gap-2 font-bold"><School size={20}/> Last recorded school locations</h2><p className="text-xs text-scout-muted">A school may already be travelling away from the recorded checkpoint. Device timestamps may be inaccurate. Select a school to highlight its last mapped checkpoint.</p><input className={input} placeholder="Search schools…" aria-label="Search schools" value={query} onChange={e=>setQuery(e.target.value)}/><div className="grid gap-2 md:grid-cols-2">{tracking.filter(s=>String(s.schoolName||'').toLowerCase().includes(query.toLowerCase())).map(s=>{const cp=s.lastScan?.checkpoint;const plotted=points.some(p=>p.checkpointId===id(cp));return <button type="button" key={id(s.schoolId)} onClick={()=>setSelectedSchool(id(s.schoolId))} aria-pressed={selectedSchool===id(s.schoolId)} className={`rounded-xl border p-3 text-left ${selectedSchool===id(s.schoolId)?'border-scout-accent bg-scout-surface':'border-scout-border'}`}><p className="font-bold">{s.schoolName}</p><p className="mt-1 text-sm">{s.status} · {cp?.name||'No check-in'}</p><p className="text-xs text-scout-muted">{when(s.lastScan?.scannedAt)}{s.lastScan?.timeSource==='device'?' · Device time — unverified':''}{cp&&!plotted?' · Pin not configured':''}</p></button>;})}</div>{snapshot&&!tracking.length&&<p className="text-sm text-scout-muted">No school passes found.</p>}</section>
  </main>;
}
