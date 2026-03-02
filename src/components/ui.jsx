// src/components/ui.jsx
const cls = (...s) => s.filter(Boolean).join(" ")

export function Shell({ children }) {
  return (
    <div className="min-h-screen flex flex-col">
      {/* ✅ pb diset pas utk navbar fixed */}
      <div className="mx-auto w-full max-w-[1100px] px-4 pt-10 pb-24 flex-1">
        {children}
      </div>
    </div>
  )
}

/* Title helper (dipakai History, dll) */
export function SectionTitle({ title, desc, right }) {
  return (
    <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <div className="text-3xl sm:text-4xl font-extrabold tracking-tight text-[color:var(--text)]">
          {title}
        </div>
        {desc && (
          <div className="mt-2 text-sm sm:text-base leading-relaxed text-[color:var(--muted)]">
            {desc}
          </div>
        )}
      </div>
      {right && <div className="shrink-0">{right}</div>}
    </div>
  )
}

export function Card({ title, subtitle, right, children, className, tone = "neutral" }) {
  const bg =
    tone === "pink" ? "var(--surfacePink)" :
    tone === "blue" ? "var(--surfaceBlue)" :
    "var(--surface)"

  const border =
    tone === "danger" ? "var(--danger)" :
    tone === "blue" ? "var(--primary)" :
    "var(--borderSoft)"

  return (
    <div
      className={cls("border p-5 sm:p-6", className)}
      style={{
        borderRadius: "var(--r-lg)",
        borderColor: border,
        background: bg,
        boxShadow: "0 10px 22px var(--shadow1)",
      }}
    >
      {(title || subtitle || right) && (
        <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
          <div>
            {title && (
              <div className="text-lg sm:text-xl font-extrabold tracking-tight text-[color:var(--text)]">
                {title}
              </div>
            )}
            {subtitle && (
              <div className="mt-1 text-sm leading-relaxed text-[color:var(--muted)]">
                {subtitle}
              </div>
            )}
          </div>
          {right && <div className="shrink-0">{right}</div>}
        </div>
      )}
      {children}
    </div>
  )
}

export function Label({ children }) {
  return <div className="mb-1 text-sm font-semibold text-[color:var(--text)]">{children}</div>
}

export function Hint({ children }) {
  return <div className="mt-1 text-xs leading-relaxed text-[color:var(--muted2)]">{children}</div>
}

const baseField =
  "w-full border px-3 py-2 text-sm outline-none transition"

export function Input({ className, ...props }) {
  return (
    <input
      {...props}
      className={cls(baseField, className)}
      style={{
        borderRadius: "var(--r-md)",
        background: "var(--surface2)",
        borderColor: "var(--borderSoft)",
        color: "var(--text)",
      }}
      onFocus={(e) => { e.currentTarget.style.borderColor = "var(--primary)" }}
      onBlur={(e) => { e.currentTarget.style.borderColor = "var(--borderSoft)" }}
    />
  )
}

export function TextArea({ className, ...props }) {
  return (
    <textarea
      {...props}
      className={cls("w-full min-h-[120px] border px-3 py-2 text-sm outline-none transition", className)}
      style={{
        borderRadius: "var(--r-md)",
        background: "var(--surface3)",
        borderColor: "var(--borderSoft)",
        color: "var(--text)",
      }}
      onFocus={(e) => { e.currentTarget.style.borderColor = "var(--primary)" }}
      onBlur={(e) => { e.currentTarget.style.borderColor = "var(--borderSoft)" }}
    />
  )
}

export function Select({ className, ...props }) {
  return (
    <select
      {...props}
      className={cls(baseField, className)}
      style={{
        borderRadius: "var(--r-md)",
        background: "var(--surface2)",
        borderColor: "var(--borderSoft)",
        color: "var(--text)",
      }}
      onFocus={(e) => { e.currentTarget.style.borderColor = "var(--primary)" }}
      onBlur={(e) => { e.currentTarget.style.borderColor = "var(--borderSoft)" }}
    />
  )
}

export function Button({ variant = "primary", className, ...props }) {
  const base =
    "border px-4 py-2 text-sm font-semibold active:scale-[0.99] disabled:opacity-60 disabled:cursor-not-allowed"

  const styles = {
    primary:  { background: "var(--primary)",   borderColor: "var(--border)", color: "#FFFFFF" },
    secondary:{ background: "var(--danger)",    borderColor: "var(--border)", color: "#FFFFFF" },
    danger:   { background: "var(--danger)",    borderColor: "var(--border)", color: "#FFFFFF" },
    success:  { background: "var(--secondary)", borderColor: "var(--border)", color: "#FFFFFF" },
    ghost:    { background: "#FFFFFF",          borderColor: "var(--border)", color: "var(--text)" },
  }

  const vClass =
    variant === "primary" ? "btnPrimary" :
    variant === "secondary" ? "btnSecondary" :
    variant === "danger" ? "btnDanger" :
    variant === "success" ? "btnSuccess" :
    "btnGhost"

  return (
    <button
      {...props}
      className={cls(base, "btnBase", vClass, className)}
      style={{ ...styles[variant] }}
    />
  )
}

export function Divider() {
  return <div className="my-5 h-px w-full" style={{ background: "var(--borderSoft)" }} />
}

export function Callout({ title, children, tone = "blue" }) {
  const bg = tone === "pink" ? "var(--surface2)" : "var(--surfaceBlue)"
  const border = tone === "pink" ? "var(--danger)" : "var(--primary)"

  return (
    <div
      className="border p-4"
      style={{
        borderRadius: "var(--r-lg)",
        borderColor: border,
        background: bg,
        boxShadow: "0 8px 18px var(--shadow1)",
      }}
    >
      {title && <div className="mb-1 text-sm font-extrabold text-[color:var(--text)]">{title}</div>}
      <div className="text-sm leading-relaxed text-[color:var(--muted)]">{children}</div>
    </div>
  )
}

export function PillTabs({ items, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      {items.map((t) => {
        const active = value === t.id
        return (
          <button
            key={t.id}
            onClick={() => onChange(t.id)}
            className={`px-4 py-2 text-sm font-semibold pilltab ${active ? "pilltabActive" : ""}`}
          >
            {t.name}
          </button>
        )
      })}
    </div>
  )
}