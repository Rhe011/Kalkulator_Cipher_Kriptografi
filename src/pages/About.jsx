// src/pages/About.jsx
import { useEffect, useMemo, useState } from "react"
import Navbar from "../components/Navbar.jsx"
import { Shell, Card, Divider } from "../components/ui.jsx"

function pick(map, key, fallback = "") {
  const v = map.get(key)
  return v ? String(v).trim() : fallback
}

function normalizeColor(s) {
  if (!s) return ""
  return String(s).trim()
}

function isDarkColor(color) {
  const c = normalizeColor(color)
  if (!c.startsWith("#") || (c.length !== 7 && c.length !== 4)) return false

  let r, g, b
  if (c.length === 4) {
    r = parseInt(c[1] + c[1], 16)
    g = parseInt(c[2] + c[2], 16)
    b = parseInt(c[3] + c[3], 16)
  } else {
    r = parseInt(c.slice(1, 3), 16)
    g = parseInt(c.slice(3, 5), 16)
    b = parseInt(c.slice(5, 7), 16)
  }

  const lum = (0.2126 * r + 0.7152 * g + 0.0722 * b) / 255
  return lum < 0.45
}

function Swatch({ color, label }) {
  const dark = isDarkColor(color)
  return (
    <div className="grid gap-2">
      <div
        className="border p-4"
        style={{
          borderRadius: "10px",
          borderColor: "var(--border)",
          background: color || "transparent",
          minHeight: 92,
          display: "flex",
          alignItems: "flex-end",
          justifyContent: "flex-start",
        }}
      >
        <div
          className="text-sm font-extrabold"
          style={{
            color: dark ? "#FFFFFF" : "var(--text)",
            background: dark ? "rgba(0,0,0,0.25)" : "rgba(255,255,255,0.65)",
            padding: "6px 10px",
            borderRadius: 12,
            border: "1px solid rgba(0,0,0,0.12)",
            backdropFilter: "blur(2px)",
          }}
        >
          {color || "(not set)"}
        </div>
      </div>

      <div className="text-sm font-semibold text-[color:var(--text)]">{label}</div>
      {/* ✅ varName dihapus */}
    </div>
  )
}

export default function About() {
  const [cssVars, setCssVars] = useState(new Map())

  useEffect(() => {
    const styles = getComputedStyle(document.documentElement)
    const keys = [
      "--bgTop",
      "--bgBottom",
      "--text",
      "--textOnDark",
      "--muted",
      "--muted2",
      "--mutedOnDark",
      "--surface",
      "--surface2",
      "--surface3",
      "--surfaceBlue",
      "--surfacePink",
      "--surfaceAccent",
      "--border",
      "--borderSoft",
      "--shadow1",
      "--shadow2",
      "--primary",
      "--secondary",
      "--danger",
      "--focus",
      "--accent",
      "--accentText",
      "--primaryHover",
      "--secondaryHover",
      "--dangerHover",
      "--ghostHover",
    ]

    const m = new Map()
    keys.forEach((k) => {
      const v = styles.getPropertyValue(k)
      if (v && v.trim()) m.set(k, v.trim())
    })
    setCssVars(m)
  }, [])

  const palette = useMemo(() => {
    const fallback = {
      primary: "#443C5E",
      secondary: "#A99FBF",
      surface: "#F7F0EE",
      surface2: "#EEDAD5",
      accent: "#BF7185",
      text: "#3D2B27",
      muted: "#4E3E57",
    }

    const primary = pick(cssVars, "--primary", fallback.primary)
    const secondary = pick(cssVars, "--secondary", fallback.secondary)
    const surface = pick(cssVars, "--surface", fallback.surface)
    const surface2 = pick(cssVars, "--surface2", fallback.surface2)
    const accent = pick(cssVars, "--surfaceAccent") || pick(cssVars, "--danger") || fallback.accent
    const text = pick(cssVars, "--text", fallback.text)
    const muted = pick(cssVars, "--muted", fallback.muted)

    // ✅ 6 kotak aja biar clean
    return [
      { label: "Primary", color: primary },
      { label: "Secondary", color: secondary },
      { label: "Surface", color: surface },
      { label: "Surface Alt", color: surface2 },
      { label: "Accent", color: accent },
      { label: "Text", color: text },
      // kalau mau muted juga, tinggal tambahin satu lagi:
      // { label: "Muted Text", color: muted },
    ]
  }, [cssVars])

  return (
    <Shell>
      <div className="mb-7 text-center">
        <div className="text-5xl sm:text-6xl font-extrabold tracking-tight text-[color:var(--textOnDark)]">
          About
        </div>
        <div className="mt-2 text-sm sm:text-base text-[color:var(--mutedOnDark)]">
          Informasi pembuat dan deskripsi website <b>CipherKu</b>.
        </div>
      </div>

      <div className="flex justify-center">
        <Card className="w-full max-w-[900px]">
          <div className="grid gap-0.5">
            <div className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[color:var(--text)]">
              Rhea Alya Khaerunnisa
            </div>
            <div className="text-sm sm:text-base font-bold text-[color:var(--muted2)]">
              NIM 21120123130088
            </div>
            <div className="text-sm sm:text-base font-bold text-[color:var(--primary)]">
              Kriptografi C
            </div>
          </div>

          <Divider />

          <div className="grid gap-2">
            <div className="text-sm font-extrabold text-[color:var(--text)]">Tentang Aplikasi</div>
            <p
              className="text-sm sm:text-base leading-relaxed text-[color:var(--muted)]"
              style={{ textAlign: "justify" }}
            >
              Website <b>CipherKu</b> dibuat untuk memenuhi penugasan mata kuliah kriptografi dan sebagai media latihan
              untuk memahami konsep cipher klasik. Aplikasi menyediakan kalkulator untuk Caesar, Vigenère, Affine, Playfair,
              Hill, dan Enigma, lengkap dengan dokumentasi singkat agar pengguna bisa mencoba proses enkripsi/dekripsi secara cepat
              langsung di browser.
            </p>
          </div>

          <Divider />

          <div className="grid gap-3">
            <div className="text-sm font-extrabold text-[color:var(--text)]">Palette</div>
            <div className="mt-2 grid gap-4 sm:grid-cols-3">
              {palette.map((p) => (
                <Swatch key={p.label} color={p.color} label={p.label} />
              ))}
            </div>
          </div>
        </Card>
        
      </div>

      <Navbar cipherId="vigenere" />
    </Shell>
  )
}