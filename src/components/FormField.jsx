export default function FormField({
  label,
  name,
  value,
  onChange,
  type = "text",
  required = false,
  placeholder = "",
  wide = false,
  options = []
}) {
  const controlClass = "w-full min-w-0 rounded-sm border border-scout-border bg-scout-surface px-3.5 py-3 text-[13px] text-scout-secondary outline-none focus:border-scout-accent focus:ring-2 focus:ring-scout-accent/20";

  return (
    <label className={`${wide ? "col-span-full" : ""} grid gap-2 text-[11px] font-semibold text-scout-brown`}>
      {label}{required ? " *" : ""}

      {options.length > 0 ? (
        <select className={controlClass} name={name} value={value ?? ""} onChange={onChange}>
          <option value="">Select</option>
          {options.map(option => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea
          className={`${controlClass} resize-y`}
          name={name}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          rows="3"
          placeholder={placeholder}
        />
      ) : (
        <input
          className={controlClass}
          name={name}
          type={type}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          min={type === "number" ? "0" : undefined}
          placeholder={placeholder}
        />
      )}
    </label>
  );
}

