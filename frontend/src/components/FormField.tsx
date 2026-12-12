interface FormFieldProps {
  id: string;
  label: string;
  type?: "text" | "email" | "password";
  value: string;
  onChange: (value: string) => void;
  errors?: string[];
  autoComplete?: string;
}

export default function FormField({
  id,
  label,
  type = "text",
  value,
  onChange,
  errors,
  autoComplete,
}: FormFieldProps) {
  const hasError = errors !== undefined && errors.length > 0;
  return (
    <div style={{ marginBottom: "1rem", textAlign: "left" }}>
      <label htmlFor={id} style={{ display: "block", marginBottom: 4 }}>
        {label}
      </label>
      <input
        id={id}
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        autoComplete={autoComplete}
        aria-invalid={hasError}
        aria-describedby={hasError ? `${id}-error` : undefined}
        style={{
          width: "100%",
          padding: "0.5rem",
          fontSize: "1rem",
          boxSizing: "border-box",
          borderColor: hasError ? "#d64545" : undefined,
        }}
      />
      {hasError && (
        <div
          id={`${id}-error`}
          role="alert"
          style={{ color: "#d64545", fontSize: "0.9rem" }}
        >
          {errors.map((msg) => (
            <div key={msg}>{msg}</div>
          ))}
        </div>
      )}
    </div>
  );
}
