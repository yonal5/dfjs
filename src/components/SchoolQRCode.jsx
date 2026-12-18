import { useId } from "react";
import { QRCodeSVG } from "qrcode.react";

import {
  Printer,
  Download,
  ShieldCheck
} from "lucide-react";

export default function SchoolQRCode({ school }) {

  const instance = useId();

  const pass = school?.pass;

  if (!pass?.isActive || !pass?.token) {
    return null;
  }

  const qrId = `qr-${school._id}-${instance}`;

  const manualCode =
    /^GLGMCT-[0-9]{3}-[0-9]{3}$/.test(pass.manualCode || "")
      ? pass.manualCode
      : null;

  // DOWNLOAD QR PASS

  const download = () => {

    const svg = document.getElementById(qrId);

    if (!svg) return;

    let printable = svg;

    if (manualCode) {

      const ns = "http://www.w3.org/2000/svg";

      printable = document.createElementNS(ns, "svg");

      printable.setAttribute("viewBox", "0 0 340 300");
      printable.setAttribute("width", "340");
      printable.setAttribute("height", "300");

      const background = document.createElementNS(ns, "rect");

      background.setAttribute("width", "340");
      background.setAttribute("height", "300");
      background.setAttribute("fill", "#ffffff");

      printable.appendChild(background);

      const qr = svg.cloneNode(true);

      qr.removeAttribute("id");
      qr.setAttribute("x", "60");
      qr.setAttribute("y", "10");
      qr.setAttribute("width", "220");
      qr.setAttribute("height", "220");

      printable.appendChild(qr);

      const label = document.createElementNS(ns, "text");

      label.setAttribute("x", "170");
      label.setAttribute("y", "249");
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("font-family", "sans-serif");
      label.setAttribute("font-size", "12");

      label.setAttribute("fill", "#5a4e3d");

      label.textContent = "MANUAL ENTRY CODE";

      printable.appendChild(label);

      const code = document.createElementNS(ns, "text");

      code.setAttribute("x", "170");
      code.setAttribute("y", "276");
      code.setAttribute("text-anchor", "middle");
      code.setAttribute("font-family", "monospace");
      code.setAttribute("font-weight", "bold");
      code.setAttribute("font-size", "21");
      code.setAttribute("fill", "#141a14");

      code.textContent = manualCode;

      printable.appendChild(code);
    }

    const blob = new Blob(
      [new XMLSerializer().serializeToString(printable)],
      { type: "image/svg+xml" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `GLGMCT-${school._id}.svg`;

    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  // PRINT SCHOOL PASS

  const print = () => {

    const card = document.getElementById(
      `pass-${school._id}-${instance}`
    );

    if (!card) return;

    const popup = window.open(
      "",
      "_blank",
      "width=600,height=800"
    );

    if (!popup) {
      window.alert("Please allow popups to print the pass.");
      return;
    }

    popup.document.title = "GLGMCT School Pass";

    const style = popup.document.createElement("style");

    style.textContent = `
      body {
        font-family: Arial, sans-serif;
        padding: 30px;
        text-align: center;
        color: #141a14;
      }

      article {
        max-width: 380px;
        margin: auto;
        padding: 30px;
        border: 2px solid #141a14;
        border-radius: 15px;
      }

      svg {
        max-width: 100%;
      }

      h2 {
        font-size: 22px;
      }

      p {
        overflow-wrap: anywhere;
        margin: 12px 0;
      }

      .manual-code-box {
        border: 1px solid #141a14;
        border-radius: 12px;
        padding: 10px;
        margin: 16px 0;
      }

      .manual-code-text {
        font-family: monospace;
        font-size: 23px;
        font-weight: bold;
        letter-spacing: 1px;
        margin: 8px 0;
      }
    `;

    popup.document.head.appendChild(style);

    popup.document.body.appendChild(
      popup.document.importNode(card, true)
    );

    popup.focus();

    popup.print();
  };

  return (

    <div className="mx-auto w-full max-w-sm space-y-4">

      <article
        id={`pass-${school._id}-${instance}`}
        className="overflow-hidden rounded-2xl border-2 border-scout-primary bg-white p-6 text-center"
      >

        <ShieldCheck
          size={35}
          className="mx-auto text-scout-brown"
        />

        <p className="mt-3 text-xs font-bold tracking-widest text-scout-brown">
          GLGMCT
        </p>

        <h2 className="mt-3 text-xl font-bold text-scout-primary">
          Official School Hike Pass
        </h2>

        <p className="mt-3 font-semibold">
          {school.schoolName}
        </p>

        <p className="mt-1 text-sm text-scout-muted">
          {school.district || "Registered school"}
        </p>

        <div className="my-6 flex justify-center">

          <QRCodeSVG
            id={qrId}
            value={pass.token}
            size={220}
            level="H"
            marginSize={4}
            bgColor="#ffffff"
            fgColor="#141a14"
          />

        </div>

        <p className="text-sm font-semibold">
          {school.participantCount} Registered Scouts
        </p>

        {manualCode ? (

          <div className="manual-code-box mt-4 rounded-xl border border-scout-border bg-scout-background px-3 py-4">

            <p className="text-[10px] font-bold tracking-wide text-scout-brown">
              MANUAL ENTRY CODE
            </p>

            <p
              translate="no"
              className="manual-code-text mt-2 break-words font-mono text-xl font-black tracking-wide text-scout-primary sm:text-2xl"
            >
              {manualCode}
            </p>

            <p className="mt-2 text-xs text-scout-muted">
              Type only the six digits at a checkpoint.
            </p>

          </div>

        ) : (

          <div className="mt-4">

            <p className="text-xs text-scout-muted">
              Refresh the pass list online to get the short manual code.
            </p>

            <p
              translate="no"
              className="mt-2 break-all font-mono text-[10px]"
            >
              {pass.token}
            </p>

          </div>

        )}

        <p className="mt-3 text-xs text-scout-muted">
          Present this pass at every checkpoint.
        </p>

        <p className="mt-5 text-xs font-bold tracking-widest">
          MAKE IT COUNT.
        </p>

      </article>

      <div className="grid grid-cols-2 gap-3">

        <button
          type="button"
          onClick={print}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl bg-scout-primary px-4 py-3 text-sm font-bold text-white hover:opacity-90"
        >
          <Printer size={17} />
          Print pass
        </button>

        <button
          type="button"
          onClick={download}
          className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-scout-border bg-white px-4 py-3 text-sm font-bold hover:bg-scout-surface"
        >
          <Download size={17} />
          Download
        </button>

      </div>

    </div>
  );
}
