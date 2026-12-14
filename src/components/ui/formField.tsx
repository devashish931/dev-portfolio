import cn from "@/lib/utils";
import { Field } from "formik";

export function FormField({
  name,
  label,
  placeholder,
  type = "text",
  as = "input",
  error,
  touched,
}: {
  name: string;
  label: string;
  placeholder: string;
  type?: string;
  as?: "input" | "textarea";
  error?: string;
  touched?: boolean;
}) {
  const showError = Boolean(error && touched);
  const errorId = `${name}-error`;

  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={name} className="text-sm font-semibold text-heading">
        {label}
      </label>

      <Field
        id={name}
        name={name}
        type={type}
        as={as}
        rows={as === "textarea" ? 5 : undefined}
        placeholder={placeholder}
        aria-invalid={showError || undefined}
        aria-describedby={showError ? errorId : undefined}
        className={cn(
          "bg-background/70 placeholder:text-primary-text/60 focus:border-accent w-full border px-4 py-3 text-heading outline-hidden transition-colors",
          showError ? "border-danger" : "border-brand/40",
        )}
      />

      {showError && (
        <span id={errorId} role="alert" className="text-sm text-danger">
          {error}
        </span>
      )}
    </div>
  );
}
