
import { useId } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Printer, Download, ShieldCheck } from "lucide-react";

export default function SchoolQRCode({ school }) {
  const instance = useId();
  const pass = school?.pass;

  if (!pass?.isActive || !pass?.token) {
    return null;
  }

  const qrId = `qr-${school._id}-${instance}`;

  const download = () => {
    const svg = document.getElementById(qrId);

    if (!svg) return;

    const blob = new Blob(
      [new XMLSerializer().serializeToString(svg)],
      { type: "image/svg+xml" }
    );

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = `GLGMCT-${school._id}.svg`;
    link.click();

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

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
          G.L.G.M.C.T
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

        <p className="mt-2 break-all text-[10px] font-mono">{pass.token}</p>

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
