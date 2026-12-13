// Landscape A4 PDF writer. Raster artwork supports browser-rendered fonts.
const encoder = new TextEncoder();
const A4 = [841.89, 595.28];

export function buildCertificatePdf(images) {
  if (!Array.isArray(images) || !images.length || images.length > 25) {
    throw new Error("Choose between 1 and 25 certificates.");
  }
  const chunks = [];
  let length = 0;
  const offsets = [0];
  const add = data => {
    const bytes = typeof data === "string" ? encoder.encode(data) : data;
    chunks.push(bytes);
    length += bytes.length;
  };
  const object = (id, body) => {
    offsets[id] = length;
    add(`${id} 0 obj\n`);
    body();
    add("\nendobj\n");
  };
  const stream = (dict, bytes) => {
    add(`<< ${dict} /Length ${bytes.length} >>\nstream\n`);
    add(bytes);
    add("\nendstream");
  };
  add("%PDF-1.4\n");
  add(Uint8Array.of(37, 226, 227, 207, 211, 10));
  object(1, () => add("<< /Type /Catalog /Pages 2 0 R >>"));
  object(2, () => add(`<< /Type /Pages /Count ${images.length} /Kids [${images.map((_, i) => `${3 + i * 3} 0 R`).join(" ")}] >>`));
  images.forEach(({ bytes, width, height }, i) => {
    if (!(bytes instanceof Uint8Array) || bytes.length < 4 || bytes[0] !== 255 || bytes[1] !== 216 || !Number.isInteger(width) || !Number.isInteger(height) || width <= 0 || height <= 0) throw new Error("Invalid certificate artwork.");
    const page = 3 + i * 3;
    const [w,h] = A4;
    object(page, () => add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${w} ${h}] /Resources << /XObject << /Artwork ${page+1} 0 R >> >> /Contents ${page+2} 0 R >>`));
    object(page+1, () => stream(`/Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode`, bytes));
    object(page+2, () => stream("", encoder.encode(`q\n${w} 0 0 ${h} 0 0 cm\n/Artwork Do\nQ\n`)));
  });
  const start = length;
  add(`xref\n0 ${offsets.length}\n0000000000 65535 f \n`);
  offsets.slice(1).forEach(offset => add(`${String(offset).padStart(10,"0")} 00000 n \n`));
  add(`trailer\n<< /Size ${offsets.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
  return new Blob(chunks, { type: "application/pdf" });
}

export function safeFilename(name) {
  return String(name || "certificate").normalize("NFKC").replace(/[\\/:*?"<>|\u0000-\u001f]/g, "-").trim().replace(/[. ]+$/, "").slice(0,100) || "certificate";
}

function linesFor(ctx, text, maxWidth) {
  const words = String(text || "").trim().split(/\s+/u).filter(Boolean);
  const lines = [];
  let line = "";
  for (const word of words) {
    const next = line ? `${line} ${word}` : word;
    if (line && ctx.measureText(next).width > maxWidth) { lines.push(line); line = word; }
    else line = next;
  }
  if (line) lines.push(line);
  return lines;
}

function fit(ctx, text, {y, maxWidth, size, minSize = 24, rows = 2, family = 'Arial, sans-serif', weight = '400', color = '#26352c', align = 'center', x = 1240}) {
  if (!String(text || "").trim()) return;
  for (let n = size; n >= minSize; n -= 2) {
    ctx.font = `${weight} ${n}px ${family}`;
    const lines = linesFor(ctx, text, maxWidth);
    if (lines.length <= rows && lines.every(line => ctx.measureText(line).width <= maxWidth)) {
      ctx.fillStyle = color; ctx.textAlign = align;
      const step = n * 1.25;
      lines.forEach((line,i) => ctx.fillText(line, x, y + (i-(lines.length-1)/2)*step));
      return;
    }
  }
  throw new Error("Certificate text is too long to fit. Shorten the title, recipient name or description.");
}

export async function renderCertificate(data, logo = null) {
  if (!data?.name?.trim() || !data?.title?.trim()) throw new Error("Recipient and title are required.");
  if (document.fonts?.ready) await document.fonts.ready;
  const canvas = document.createElement("canvas");
  canvas.width = 2480; canvas.height = 1754;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) throw new Error("Canvas is unavailable on this device.");
  ctx.fillStyle = "#fbf8ee"; ctx.fillRect(0,0,2480,1754);
  ctx.fillStyle = "#141a14"; ctx.fillRect(0,0,2480,100); ctx.fillRect(0,1654,2480,100);
  ctx.strokeStyle = "#a97d28"; ctx.lineWidth = 8; ctx.strokeRect(66,66,2348,1622);
  ctx.lineWidth = 2; ctx.strokeRect(91,91,2298,1572);
  // Corner details and central crest. No fabricated signatures or seals.
  for (const [x,y,sx,sy] of [[125,125,1,1],[2355,125,-1,1],[125,1629,1,-1],[2355,1629,-1,-1]]) {
    ctx.strokeStyle="#a97d28"; ctx.lineWidth=6; ctx.beginPath(); ctx.moveTo(x,y+sy*115); ctx.lineTo(x,y); ctx.lineTo(x+sx*115,y); ctx.stroke();
  }
  if (logo?.naturalWidth && logo?.naturalHeight) {
    const scale = Math.min(180/logo.naturalWidth,180/logo.naturalHeight);
    const w=logo.naturalWidth*scale,h=logo.naturalHeight*scale;
    ctx.drawImage(logo,1240-w/2,142+(180-h)/2,w,h);
  }
  const t = (text, opts) => fit(ctx, text, {maxWidth:2080,...opts});
  t("ST. SERVATIUS’ COLLEGE SCOUT ASSOCIATION",{y:385,size:41,rows:1,weight:"700",color:"#405245"});
  t("G.L. GALAPPATHTHI MEMORIAL CHALLENGE TROPHY",{y:452,size:37,rows:1,weight:"700",color:"#405245"});
  ctx.strokeStyle="#b18c40"; ctx.lineWidth=3; ctx.beginPath();ctx.moveTo(450,495);ctx.lineTo(2030,495);ctx.stroke();
  t(data.title,{y:625,size:96,minSize:45,rows:2,family:"Georgia, serif",weight:"700",color:"#141a14"});
  t("PRESENTED TO",{y:770,size:37,rows:1,weight:"700",color:"#876524"});
  t(data.name,{y:920,size:105,minSize:42,rows:2,family:"Georgia, serif",weight:"700",color:"#141a14"});
  t(data.schoolName || "",{y:1052,size:42,minSize:26,rows:2,color:"#405245"});
  t(data.description || "",{y:1185,size:43,minSize:28,rows:3,color:"#405245"});
  ctx.strokeStyle="#89754c"; ctx.lineWidth=3;
  for (const x of [630,1850]) {ctx.beginPath();ctx.moveTo(x-240,1440);ctx.lineTo(x+240,1440);ctx.stroke();}
  t("Event Organiser",{x:630,y:1492,size:32,rows:1,maxWidth:580});
  t("Authorised Signatory",{x:1850,y:1492,size:32,rows:1,maxWidth:580});
  t(data.date ? `Date: ${data.date}` : "",{y:1500,size:29,maxWidth:600,rows:1});
  t(data.reference || "Unrecorded PDF — approval and signatures required",{y:1582,size:27,minSize:22,rows:1,color:"#745d30"});
  const blob=await new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(new Error("Could not render certificate.")),"image/jpeg",0.95));
  return {bytes:new Uint8Array(await blob.arrayBuffer()),width:canvas.width,height:canvas.height,preview:blob};
}

export function downloadCertificate(blob, name) {
  const url=URL.createObjectURL(blob);
  const link=document.createElement("a"); link.href=url; link.download=`${safeFilename(name)}.pdf`;
  document.body.appendChild(link); link.click(); link.remove();
  setTimeout(()=>URL.revokeObjectURL(url),30000);
}
