import { useState, type InputHTMLAttributes, type ReactNode, type SelectHTMLAttributes, type TextareaHTMLAttributes } from "react";

type Common = { label: string; name: string; error?: string; hint?: string; wrapperClassName?: string };

function Wrap({ label, name, error, hint, wrapperClassName = "", children, required, labelClassName = "label" }: Common & { children: ReactNode; required?: boolean; labelClassName?: string }) {
  return (
    <div className={wrapperClassName}>
      <label htmlFor={name} className={labelClassName}>
        {label}
        {required && <span className="text-red-600" aria-hidden> *</span>}
      </label>
      {children}
      {hint && !error && <p id={`${name}-hint`} className="mt-1 text-xs text-slate-500">{hint}</p>}
      {error && <p id={`${name}-err`} role="alert" className="mt-1 text-xs font-medium text-red-600">{error}</p>}
    </div>
  );
}

const describe = (name: string, error?: string, hint?: string) => (error ? `${name}-err` : hint ? `${name}-hint` : undefined);

export function TextField({
  label,
  name,
  error,
  hint,
  wrapperClassName,
  labelClassName,
  leadingIcon,
  className,
  ...rest
}: Common & InputHTMLAttributes<HTMLInputElement> & { labelClassName?: string; leadingIcon?: ReactNode }) {
  const [showPassword, setShowPassword] = useState(false);
  const isPassword = rest.type === "password" || rest.type === "text" && name.toLowerCase().includes("password");
  const inputType = isPassword && rest.type === "password" ? (showPassword ? "text" : "password") : rest.type;

  return (
    <Wrap label={label} name={name} error={error} hint={hint} wrapperClassName={wrapperClassName} required={rest.required} labelClassName={labelClassName}>
      <div className={isPassword || leadingIcon ? "relative" : undefined}>
        {leadingIcon && (
          <span className="pointer-events-none absolute inset-y-0 start-3 flex items-center text-slate-500">
            {leadingIcon}
          </span>
        )}
        <input
          id={name}
          name={name}
          className={`input ${isPassword ? "pr-12" : ""} ${leadingIcon ? "pl-10" : ""} ${className ?? ""}`}
          aria-invalid={error ? true : undefined}
          aria-describedby={describe(name, error, hint)}
          {...rest}
          type={inputType}
        />
        {rest.type === "password" && (
          <button
            type="button"
            onClick={() => setShowPassword((visible) => !visible)}
            className="absolute inset-y-0 end-2 my-auto flex size-8 items-center justify-center rounded-md text-slate-500 hover:bg-slate-100 hover:text-slate-800"
            aria-label={showPassword ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          >
            {showPassword ? (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5" aria-hidden="true">
                <path d="M3 3l18 18M10.6 10.6a2 2 0 102.8 2.8" />
                <path d="M9.9 4.24A10.4 10.4 0 0121 12c-.9 2.2-2.7 4.1-5 5.3M6.2 6.2C4.3 7.5 3 9.4 3 12c1.2 3.1 4.9 6 9 6 1.1 0 2.1-.2 3-.5" />
              </svg>
            ) : (
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="size-5" aria-hidden="true">
                <path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            )}
          </button>
        )}
      </div>
    </Wrap>
  );
}

export function SelectField({ label, name, error, hint, wrapperClassName, children, ...rest }: Common & SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <Wrap label={label} name={name} error={error} hint={hint} wrapperClassName={wrapperClassName} required={rest.required}>
      <select id={name} name={name} className="input" aria-invalid={error ? true : undefined} aria-describedby={describe(name, error, hint)} {...rest}>
        {children}
      </select>
    </Wrap>
  );
}

export function TextAreaField({ label, name, error, hint, wrapperClassName, ...rest }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Wrap label={label} name={name} error={error} hint={hint} wrapperClassName={wrapperClassName} required={rest.required}>
      <textarea id={name} name={name} rows={4} className="input" aria-invalid={error ? true : undefined} aria-describedby={describe(name, error, hint)} {...rest} />
    </Wrap>
  );
}
