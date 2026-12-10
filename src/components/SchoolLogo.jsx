export default function SchoolLogo() {
  return (
    <div className="flex min-w-0 items-center gap-3">
      <img
        className="h-[65px] w-[65px] shrink-0 object-contain max-sm:h-[50px] max-sm:w-[50px]"
        src="/school-logo.png"
        alt="St. Servatius' College Scout Association"
      />
      <span className="text-sm font-bold text-scout-surface sm:text-lg">
        St. Servatius' College Scout Association
        <br /> G.L.G.M.C.T
      </span>
    </div>
  );
}
