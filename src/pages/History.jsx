// src/pages/History.jsx
import { useMemo, useState } from "react"
import Navbar from "../components/Navbar.jsx"
import { Shell, Button, Input, Select, Divider } from "../components/ui.jsx"
import { loadHistory, saveHistory, clearHistory } from "../storage/history.js"

const CIPHERS = ["all", "caesar", "vigenere", "affine", "playfair", "hill", "enigma"]
const MODES = ["all", "encrypt", "decrypt"]

export default function HistoryPage() {
  const [items, setItems] = useState(() => loadHistory())
  const [q, setQ] = useState("")
  const [fCipher, setFCipher] = useState("all")
  const [fMode, setFMode] = useState("all")

  const filtered = useMemo(() => {
    const qq = q.trim().toLowerCase()
    return items.filter((h) => {
      if (fCipher !== "all" && h.algo !== fCipher) return false
      if (fMode !== "all" && h.mode !== fMode) return false
      if (!qq) return true
      const blob = `${h.algo} ${h.mode} ${h.input} ${h.output}`.toLowerCase()
      return blob.includes(qq)
    })
  }, [items, q, fCipher, fMode])

  function removeOne(id) {
    const next = items.filter((x) => x.id !== id)
    setItems(next)
    saveHistory(next)
  }

  function removeAll() {
    clearHistory()
    setItems([])
  }

  return (
    <Shell>
      {/* ✅ HEADER gaya “docs”: card + teks putih kebaca */}
      <div
        className="border p-5"
        style={{
          borderRadius: "var(--r-xl, 24px)",
          borderColor: "var(--border)",
          background: "var(--surface)",
          boxShadow: "0 10px 24px var(--shadow)",
          marginBottom: "var(--gap)",
        }}
      >
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <div className="text-3xl font-extrabold text-[color:var(--text)]">History</div>
            <div className="mt-1 text-sm text-[color:var(--muted2)]">
              Riwayat tersimpan di perangkat kamu (localStorage).
            </div>
          </div>

          <Button variant="danger" onClick={removeAll}>
            Hapus Semua
          </Button>
        </div>

        <Divider />

        <div className="grid gap-3 sm:grid-cols-3">
          <div>
            <div className="text-sm font-semibold text-[color:var(--text)] mb-1">Cipher</div>
            <Select value={fCipher} onChange={(e) => setFCipher(e.target.value)}>
              {CIPHERS.map((c) => (
                <option key={c} value={c}>{c}</option>
              ))}
            </Select>
          </div>

          <div>
            <div className="text-sm font-semibold text-[color:var(--text)] mb-1">Mode</div>
            <Select value={fMode} onChange={(e) => setFMode(e.target.value)}>
              {MODES.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </Select>
          </div>

          <div>
            <div className="text-sm font-semibold text-[color:var(--text)] mb-1">Search</div>
            <Input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Cari input/output..."
            />
          </div>
        </div>
      </div>

      <div className="grid gap-4">
        {filtered.length === 0 ? (
          <div className="text-sm text-[color:var(--muted2)]">
            Belum ada history atau filter terlalu ketat.
          </div>
        ) : (
          filtered.map((h) => (
            <div
              key={h.id}
              className="border p-4"
              style={{
                borderRadius: "var(--r-lg)",
                borderColor: "var(--border)",
                background: "#FFFFFF",
                boxShadow: "0 10px 20px var(--shadow)",
              }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="text-sm font-extrabold text-[color:var(--text)]">
                  {String(h.algo).toUpperCase()} • {h.mode}
                </div>

                <div className="flex items-center gap-2">
                  <div className="text-xs text-[color:var(--muted2)]">
                    {h.at ? new Date(h.at).toLocaleString() : "-"}
                  </div>
                  <Button variant="ghost" onClick={() => removeOne(h.id)}>Hapus</Button>
                </div>
              </div>

              <Divider />

              <div className="grid gap-3 md:grid-cols-2">
                <div
                  className="border p-3"
                  style={{
                    borderRadius: "var(--r-md)",
                    borderColor: "var(--border)",
                    background: "var(--surface2)",
                  }}
                >
                  <div className="text-xs font-semibold text-[color:var(--muted2)]">Input</div>
                  <div className="mt-1 text-sm break-words">{h.input}</div>
                </div>

                <div
                  className="border p-3"
                  style={{
                    borderRadius: "var(--r-md)",
                    borderColor: "var(--border)",
                    background: "var(--surface2)",
                  }}
                >
                  <div className="text-xs font-semibold text-[color:var(--muted2)]">Output</div>
                  <div className="mt-1 text-sm break-words">{h.output}</div>
                </div>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  variant="secondary"
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(h.output || "") } catch {}
                  }}
                >
                  Copy Output
                </Button>

                <Button
                  variant="success"
                  onClick={async () => {
                    try { await navigator.clipboard.writeText(JSON.stringify(h.params ?? {}, null, 2)) } catch {}
                  }}
                >
                  Copy Params
                </Button>
              </div>
            </div>
          ))
        )}
      </div>

      <Navbar cipherId="vigenere" />
    </Shell>
  )
}