import type {
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
  TextareaHTMLAttributes,
} from "react";

type BaseProps = {
  label: string;
  hint?: string;
  error?: string;
  rightSlot?: ReactNode;
};

export const AdminFieldLabel = ({
  children,
  required,
}: {
  children: ReactNode;
  required?: boolean;
}) => (
  <label className="mb-2 block text-[13px] font-medium text-[var(--text-main)]">
    {children}
    {required ? (
      <span className="mr-1 text-[var(--danger)]">*</span>
    ) : null}
  </label>
);

export const AdminHint = ({ children }: { children: ReactNode }) => (
  <p className="mt-2 text-[11px] text-[var(--muted)]">{children}</p>
);

export const AdminError = ({ children }: { children: ReactNode }) => (
  <p className="mt-2 text-[11px] text-[var(--danger)]">{children}</p>
);

export const AdminInput = ({
  label,
  hint,
  error,
  rightSlot,
  className = "",
  required,
  id,
  ...rest
}: BaseProps &
  InputHTMLAttributes<HTMLInputElement>) => {
  const inputId = id ?? rest.name;
  return (
    <div>
      {label ? (
        <AdminFieldLabel required={required}>
          {label}
        </AdminFieldLabel>
      ) : null}
      <div className="relative">
        <input
          id={inputId}
          className={`
            block w-full rounded-[var(--radius-md)] border
            bg-white px-4 py-3 text-[14px] text-[var(--text-main)]
            placeholder:text-[var(--muted-light)]
            transition-all duration-150
            focus:outline-none focus:ring-0
            ${
              error
                ? "border-[var(--danger)] focus:border-[var(--danger)] focus:shadow-[0_0_0_4px_rgba(214,60,60,0.12)]"
                : "border-[var(--border)] hover:border-[var(--border-strong)] focus:border-[var(--primary)] focus:shadow-[0_0_0_4px_rgba(10,102,255,0.12)]"
            }
            ${rightSlot ? "pl-11" : ""}
            ${className}
          `}
          {...rest}
        />
        {rightSlot ? (
          <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3.5 text-[var(--muted)]">
            {rightSlot}
          </div>
        ) : null}
      </div>
      {hint && !error ? <AdminHint>{hint}</AdminHint> : null}
      {error ? <AdminError>{error}</AdminError> : null}
    </div>
  );
};

export const AdminTextarea = ({
  label,
  hint,
  error,
  className = "",
  required,
  id,
  ...rest
}: BaseProps &
  TextareaHTMLAttributes<HTMLTextAreaElement>) => {
  const inputId = id ?? rest.name;
  return (
    <div>
      {label ? (
        <AdminFieldLabel required={required}>
          {label}
        </AdminFieldLabel>
      ) : null}
      <textarea
        id={inputId}
        className={`
          block w-full rounded-[var(--radius-md)] border bg-white
          px-4 py-3 text-[14px] text-[var(--text-main)]
          placeholder:text-[var(--muted-light)]
          transition-all duration-150
          focus:outline-none focus:ring-0
          ${
            error
              ? "border-[var(--danger)] focus:border-[var(--danger)] focus:shadow-[0_0_0_4px_rgba(214,60,60,0.12)]"
              : "border-[var(--border)] hover:border-[var(--border-strong)] focus:border-[var(--primary)] focus:shadow-[0_0_0_4px_rgba(10,102,255,0.12)]"
          }
          ${className}
        `}
        {...rest}
      />
      {hint && !error ? <AdminHint>{hint}</AdminHint> : null}
      {error ? <AdminError>{error}</AdminError> : null}
    </div>
  );
};
export const AdminSelect = ({
  label,
  hint,
  error,
  rightSlot,
  className = "",
  required,
  id,
  children,
  ...rest
}: BaseProps &
  SelectHTMLAttributes<HTMLSelectElement> & {
    children: ReactNode;
  }) => {
  const inputId = id ?? rest.name;

  return (
    <div>
      {label ? (
        <AdminFieldLabel required={required}>
          {label}
        </AdminFieldLabel>
      ) : null}

      <div className="relative">
        <select
          id={inputId}
          className={`
            block w-full
            rounded-[var(--radius-md)]
            border bg-white
            px-4 py-3
            text-[14px]
            text-[var(--text-main)]
            transition-all duration-150

            focus:outline-none
            focus:ring-0

            ${
              error
                ? `
                  border-[var(--danger)]
                  focus:border-[var(--danger)]
                  focus:shadow-[0_0_0_4px_rgba(214,60,60,0.12)]
                `
                : `
                  border-[var(--border)]
                  hover:border-[var(--border-strong)]
                  focus:border-[var(--primary)]
                  focus:shadow-[0_0_0_4px_rgba(10,102,255,0.12)]
                `
            }

            ${rightSlot ? "pl-11" : ""}
            ${className}
          `}
          {...rest}
        >
          {children}
        </select>

        {rightSlot ? (
          <div
            className="
              pointer-events-none
              absolute
              inset-y-0
              start-0
              flex
              items-center
              ps-3.5
              text-[var(--muted)]
            "
          >
            {rightSlot}
          </div>
        ) : null}
      </div>

      {hint && !error ? (
        <AdminHint>{hint}</AdminHint>
      ) : null}

      {error ? (
        <AdminError>{error}</AdminError>
      ) : null}
    </div>
  );
};

export const AdminSwitch = ({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (next: boolean) => void;
}) => (
  <label
    className="
      flex items-start justify-between gap-5
      rounded-[var(--radius-md)] border border-[var(--border)]
      bg-white p-4
    "
  >
    <div>
      <div className="text-[14px] font-medium text-[var(--text-main)]">
        {label}
      </div>
      {description ? (
        <div className="mt-1 text-[12px] text-[var(--muted)]">
          {description}
        </div>
      ) : null}
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className={`
        relative inline-flex h-6 w-11 shrink-0 items-center
        rounded-full border border-transparent transition-colors
        duration-200 ease-in-out focus:outline-none
        focus:ring-4
        ${
          checked
            ? "bg-[var(--primary)] focus:ring-[var(--primary)]/20"
            : "bg-[var(--border)] focus:ring-[var(--muted-light)]/30"
        }
      `}
    >
      <span
        aria-hidden="true"
        className={`
          pointer-events-none inline-block h-5 w-5 transform rounded-full
          bg-white shadow ring-0 transition duration-200 ease-in-out
          ${checked ? "translate-x-[-20px]" : "translate-x-[-2px]"}
        `}
      />
    </button>
  </label>
);
