// src/components/Navbar.jsx
import { NavLink, useNavigate, useLocation } from "react-router-dom"

function IconHome({ active }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 10.5 12 3l9 7.5V21a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1V10.5Z"
        stroke={active ? "var(--surface)" : "var(--text)"}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconDoc({ active }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M7 3h7l3 3v15a1 1 0 0 1-1 1H7a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
        stroke={active ? "var(--surface)" : "var(--text)"}
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="M9 11h6M9 15h6"
        stroke={active ? "var(--surface)" : "var(--text)"}
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  )
}

function IconHistory({ active }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M3 12a9 9 0 1 0 3-6.7"
        stroke={active ? "var(--surface)" : "var(--text)"}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M3 4v4h4"
        stroke={active ? "var(--surface)" : "var(--text)"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 7v6l4 2"
        stroke={active ? "var(--surface)" : "var(--text)"}
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  )
}

function IconUser({ active }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none">
      <path
        d="M20 21a8 8 0 0 0-16 0"
        stroke={active ? "var(--surface)" : "var(--text)"}
        strokeWidth="2"
        strokeLinecap="round"
      />
      <path
        d="M12 12a4 4 0 1 0-4-4 4 4 0 0 0 4 4Z"
        stroke={active ? "var(--surface)" : "var(--text)"}
        strokeWidth="2"
        strokeLinejoin="round"
      />
    </svg>
  )
}

export default function Navbar({ cipherId = "vigenere" }) {
  const navigate = useNavigate()
  const location = useLocation()

  const isDocs = location.pathname.startsWith("/docs")
  const isHistory = location.pathname.startsWith("/history")

  const pill = (isActive) => ({
    width: 36,
    height: 36,
    borderRadius: 999,
    border: `1px solid ${isActive ? "var(--primary)" : "var(--borderSoft)"}`,
    background: isActive ? "var(--primary)" : "var(--surface)",
    display: "grid",
    placeItems: "center",
    transition: "0.15s",
  })

  return (
    <>
      {/* Wrapper fixed: navbar + footer di bawahnya */}
      <div
        className="fixed inset-x-0 z-50 flex flex-col items-center px-4"
        style={{ bottom: 50 }}
      >
        {/* Navbar */}
        <div
          className="border px-2.5 py-2.5"
          style={{
            borderRadius: 999,
            borderColor: "var(--border)",
            background: "var(--surface)",
            boxShadow: "0 6px 14px var(--shadow1)", // shadow tipis
          }}
        >
          <div className="flex items-center justify-center gap-2.5">
            <NavLink to="/" style={({ isActive }) => pill(isActive)} aria-label="Kalku">
              {({ isActive }) => <IconHome active={isActive} />}
            </NavLink>

            <button
              type="button"
              style={pill(isDocs)}
              aria-label="Deskripsi"
              onClick={() => navigate(`/docs/${cipherId}`)}
            >
              <IconDoc active={isDocs} />
            </button>

            {/* ✅ NEW: History */}
            <NavLink
              to="/history"
              style={({ isActive }) => pill(isActive || isHistory)}
              aria-label="History"
            >
              {({ isActive }) => <IconHistory active={isActive || isHistory} />}
            </NavLink>

            <NavLink to="/about" style={({ isActive }) => pill(isActive)} aria-label="About">
              {({ isActive }) => <IconUser active={isActive} />}
            </NavLink>
          </div>
        </div>
      </div>
    </>
  )
}