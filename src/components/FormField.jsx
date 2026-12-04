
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
  return (
    <label className={wide ? "wide" : ""}>
      {label}{required ? " *" : ""}

      {options.length > 0 ? (
        <select name={name} value={value ?? ""} onChange={onChange}>
          <option value="">Select</option>
          {options.map(option => (
            <option key={option} value={option}>{option}</option>
          ))}
        </select>
      ) : type === "textarea" ? (
        <textarea
          name={name}
          value={value ?? ""}
          onChange={onChange}
          required={required}
          rows="3"
          placeholder={placeholder}
        />
      ) : (
        <input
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

