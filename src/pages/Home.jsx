// src/pages/Home.jsx
import { useMemo, useState } from "react"
import Navbar from "../components/Navbar.jsx"
import PWABadge from "../components/PWABadge.jsx"
import {
  Shell, Card, Label, Input, TextArea, Select,
  Button, Hint, Divider, Callout, PillTabs
} from "../components/ui.jsx"

import { caesarEncrypt, caesarDecrypt } from "../ciphers/caesar"
import { vigenereEncrypt, vigenereDecrypt } from "../ciphers/vigenere"
import { affineEncrypt, affineDecrypt } from "../ciphers/affine"
import { playfairEncrypt, playfairDecrypt, playfairPreviewGrid } from "../ciphers/playfair"
import { enigmaTransform } from "../ciphers/enigma"

// ✅ Hill logic from hill.js (revised)
import {
  parseBlocksMatrix,
  hillEncryptDetailed,
  hillDecryptDetailed,
  hillEncryptFromMatrix,
  hillDecryptFromMatrix,
} from "../ciphers/hill"

// ✅ History storage
import { loadHistory, saveHistory } from "../storage/history.js"

const TABS = [
  { id: "caesar", name: "Caesar" },
  { id: "vigenere", name: "Vigenère" },
  { id: "affine", name: "Affine" },
  { id: "playfair", name: "Playfair" },
  { id: "hill", name: "Hill" },
  { id: "enigma", name: "Enigma" },
]

function identityGrid(n) {
  return Array.from({ length: n }, (_, r) =>
    Array.from({ length: n }, (_, c) => (r === c ? 1 : 0))
  )
}

function safeInt(v) {
  if (v === "" || v === null || typeof v === "undefined") return ""
  const n = Number(v)
  if (!Number.isFinite(n)) return ""
  return Math.trunc(n)
}

function gridToMatrixStr(grid) {
  // "17 17 5; 21 18 21; 2 2 19"
  return grid.map(row => row.join(" ")).join("; ")
}

function vecToPretty(v) {
  return `(${v.join(", ")})`
}

function stepLine(detailsRow) {
  // detailsRow: { terms:[{k,x,term}], sum, mod, char }
  const termsTxt = detailsRow.terms.map(t => `(${t.k}×${t.x})`).join(" + ")
  return `${termsTxt} = ${detailsRow.sum} → mod 26 = ${detailsRow.mod} = ${detailsRow.char}`
}

export default function Home() {
  const [tab, setTab] = useState("hill")
  const [mode, setMode] = useState("encrypt")

  const [text, setText] = useState("HELLOWORLD")
  const [out, setOut] = useState("")
  const [err, setErr] = useState("")

  // Caesar
  const [caesarShift, setCaesarShift] = useState(3)

  // Vigenere / Affine
  const [vigKey, setVigKey] = useState("KEY")
  const [a, setA] = useState(5)
  const [b, setB] = useState(8)

  // Playfair
  const [pfKey, setPfKey] = useState("MONARCHY")
  const grid = useMemo(() => playfairPreviewGrid(pfKey), [pfKey])

  // Hill UI State
  const [hillN, setHillN] = useState(3)
  const [hillGrid, setHillGrid] = useState(() => ([
    [17, 17, 5],
    [21, 18, 21],
    [2, 2, 19],
  ]))
  const [hillPadChar, setHillPadChar] = useState("X")

  // input mode: text or matrix
  const [hillInputMode, setHillInputMode] = useState("text") // "text" | "matrix"
  const [hillTextInput, setHillTextInput] = useState("pay more money")
  const [hillMatrixInput, setHillMatrixInput] = useState("15 0 24; 12 14 17; 4 12 14; 13 4 24")

  // perhitungan to display
  const [hillCalc, setHillCalc] = useState("")

  // Enigma
  const [rotorL, setRotorL] = useState("I")
  const [rotorM, setRotorM] = useState("II")
  const [rotorR, setRotorR] = useState("III")
  const [posL, setPosL] = useState("A")
  const [posM, setPosM] = useState("A")
  const [posR, setPosR] = useState("A")
  const [ringL, setRingL] = useState("A")
  const [ringM, setRingM] = useState("A")
  const [ringR, setRingR] = useState("A")
  const [plugboard, setPlugboard] = useState("AB CD")

  function setHillSize(nextN) {
    const n = Number(nextN)
    setHillN(n)
    setHillGrid(identityGrid(n))
    setHillCalc("")
    setOut("")
    setErr("")
  }

  function updateHillCell(r, c, val) {
    setHillGrid((prev) => {
      const next = prev.map(row => [...row])
      const v = safeInt(val)
      next[r][c] = v === "" ? 0 : v
      return next
    })
  }

  function buildHillCalculationText(encOrDecResult) {
    // encOrDecResult: from hillEncryptDetailed / hillDecryptDetailed
    const isEnc = !!encOrDecResult.ciphertext
    const n = encOrDecResult.n
    const K = encOrDecResult.K
    const blocks = encOrDecResult.blocks
    const P = encOrDecResult.P
    const C = encOrDecResult.C
    const steps = encOrDecResult.steps

    let s = ""
    s += `m = ${n}\n`
    s += `K =\n${K.map(row => row.join(" ")).join("\n")}\n\n`

    if (isEnc) {
      s += `Plaintext blocks: ${blocks.join(" | ")}\n`
      s += `P (angka):\n${P.map(r => r.join(" ")).join("\n")}\n\n`
      s += `Encrypt: C = K · P (mod 26)\n\n`
    } else {
      s += `Ciphertext blocks: ${blocks.join(" | ")}\n`
      s += `C (angka):\n${C.map(r => r.join(" ")).join("\n")}\n\n`
      s += `Decrypt: P = K^-1 · C (mod 26)\n`
      if (encOrDecResult.Kinv) {
        s += `K^-1 =\n${encOrDecResult.Kinv.map(row => row.join(" ")).join("\n")}\n\n`
      }
    }

    // detail per block
    for (const st of steps) {
      const i = st.blockIndex
      const inVec = st.inputVec
      const outVec = st.outputVec
      s += `Block ${i + 1}: ${blocks[i]}  ${vecToPretty(inVec)}\n`
      for (let r = 0; r < n; r++) {
        s += `  row ${r + 1}: ${stepLine(st.details[r])}\n`
      }
      s += `  output: ${vecToPretty(outVec)}\n\n`
    }

    if (isEnc) {
      s += `C (angka):\n${C.map(r => r.join(" ")).join("\n")}\n`
      s += `Ciphertext: ${encOrDecResult.ciphertext}\n`
    } else {
      s += `P (angka):\n${P.map(r => r.join(" ")).join("\n")}\n`
      s += `Plaintext: ${encOrDecResult.plaintext}\n`
    }

    return s
  }

  // ✅ save one history entry
  function pushHistory({ algo, mode, input, output, params }) {
    const now = Date.now()
    const entry = {
      id: globalThis.crypto?.randomUUID?.() || `${now}-${Math.random().toString(16).slice(2)}`,
      algo,
      mode,
      input,
      output,
      params: params ?? {},
      at: now,
    }

    const prev = loadHistory()
    const next = [entry, ...prev].slice(0, 200) // optional limit
    saveHistory(next)
  }

  function run() {
    try {
      setErr("")
      setHillCalc("")
      let result = ""

      if (tab === "caesar") result = mode === "encrypt" ? caesarEncrypt(text, caesarShift) : caesarDecrypt(text, caesarShift)
      if (tab === "vigenere") result = mode === "encrypt" ? vigenereEncrypt(text, vigKey) : vigenereDecrypt(text, vigKey)
      if (tab === "affine") result = mode === "encrypt" ? affineEncrypt(text, a, b) : affineDecrypt(text, a, b)
      if (tab === "playfair") result = mode === "encrypt" ? playfairEncrypt(text, pfKey) : playfairDecrypt(text, pfKey)

      // ✅ Hill uses hill.js as the source of truth
      if (tab === "hill") {
        const keyStr = gridToMatrixStr(hillGrid)

        if (hillInputMode === "text") {
          if (mode === "encrypt") {
            const res = hillEncryptDetailed(hillTextInput, keyStr, hillPadChar)
            setHillCalc(buildHillCalculationText(res))
            result = res.ciphertext
          } else {
            const res = hillDecryptDetailed(hillTextInput, keyStr, hillPadChar)
            setHillCalc(buildHillCalculationText(res))
            result = res.plaintext
          }
        } else {
          // matrix input: user gives P matrix (encrypt) or C matrix (decrypt)
          const n = hillN
          const mat = parseBlocksMatrix(hillMatrixInput, n)

          if (mode === "encrypt") {
            // output text only, but we also want show computed blocks
            const cipher = hillEncryptFromMatrix(mat, keyStr)
            setHillCalc(
              `Encrypt dari matriks angka (P):\n` +
              `${mat.map(r => r.join(" ")).join("\n")}\n\n` +
              `Ciphertext: ${cipher}\n`
            )
            result = cipher
          } else {
            const plain = hillDecryptFromMatrix(mat, keyStr)
            setHillCalc(
              `Decrypt dari matriks angka (C):\n` +
              `${mat.map(r => r.join(" ")).join("\n")}\n\n` +
              `Plaintext: ${plain}\n`
            )
            result = plain
          }
        }
      }

      if (tab === "enigma") result = enigmaTransform(text, { rotorL, rotorM, rotorR, posL, posM, posR, ringL, ringM, ringR, plugboard })

      setOut(result)

      // ✅ SAVE TO HISTORY (biar /history ga kosong)
      const inputText =
        tab === "hill"
          ? (hillInputMode === "text" ? hillTextInput : hillMatrixInput)
          : text

      pushHistory({
        algo: tab,
        mode,
        input: inputText,
        output: result,
        params: {
          ...(tab === "caesar" ? { shift: caesarShift } : {}),
          ...(tab === "vigenere" ? { key: vigKey } : {}),
          ...(tab === "affine" ? { a, b } : {}),
          ...(tab === "playfair" ? { key: pfKey } : {}),
          ...(tab === "hill"
            ? { n: hillN, keyMatrix: hillGrid, padChar: hillPadChar, inputMode: hillInputMode }
            : {}),
          ...(tab === "enigma"
            ? { rotorL, rotorM, rotorR, posL, posM, posR, ringL, ringM, ringR, plugboard }
            : {}),
        },
      })
    } catch (e) {
      setOut("")
      setHillCalc("")
      setErr(e?.message || String(e))
    }
  }

  const alphaOptions = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("")
  const rotorOptions = ["I", "II", "III"]

  return (
    <Shell>
      <div
        className="mb-8 border px-6 py-5"
        style={{
          borderRadius: "var(--r-lg)",
          borderColor: "var(--borderSoft)",
          background: "var(--surfaceBlue)",
          boxShadow: "0 8px 0 var(--shadow2), 0 18px 40px var(--shadow1)",
        }}
      >
        <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[color:var(--text)]">
          CipherKu
        </div>
        <div className="mt-1 text-xl sm:text-2xl font-bold tracking-tight text-[color:var(--primary)]">
          Kalkulator Cipher
        </div>
        <div className="mt-2 max-w-[80ch] text-sm sm:text-base leading-relaxed text-[color:var(--muted)]">
          Eksperimen cepat cipher klasik (Caesar, Vigenère, Affine, Playfair, Hill, Enigma). Semua pemrosesan berjalan lokal di browser.
        </div>
      </div>

      <PillTabs
        items={TABS}
        value={tab}
        onChange={(id) => { setTab(id); setOut(""); setErr(""); setHillCalc("") }}
      />

      <div className="grid gap-6 lg:grid-cols-2" style={{ marginTop: "var(--gap)" }}>
        <Card
          title="Input"
          subtitle="Masukkan parameter cipher."
          right={
            <div className="flex gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setOut(""); setErr(""); setHillCalc("")
                  if (tab === "hill") {
                    setHillN(3)
                    setHillGrid([
                      [17, 17, 5],
                      [21, 18, 21],
                      [2, 2, 19],
                    ])
                    setHillPadChar("X")
                    setHillInputMode("text")
                    setHillTextInput("pay more money")
                    setHillMatrixInput("15 0 24; 12 14 17; 4 12 14; 13 4 24")
                  } else {
                    setText("")
                  }
                }}
              >
                Reset
              </Button>
              <Button variant="primary" onClick={run}>Proses</Button>
            </div>
          }
          tone="blue"
        >
          <div className="grid gap-4">
            <div className="grid gap-2 sm:grid-cols-2">
              <div>
                <Label>Mode</Label>
                <Select value={mode} onChange={(e) => setMode(e.target.value)}>
                  <option value="encrypt">Encrypt</option>
                  <option value="decrypt">Decrypt</option>
                </Select>
              </div>
            </div>

            {/* non-hill text */}
            {tab !== "hill" && (
              <div>
                <Label>Text</Label>
                <TextArea value={text} onChange={(e) => setText(e.target.value)} />
                <Hint>Spasi/simbol diabaikan saat pemrosesan.</Hint>
              </div>
            )}
          </div>

          <Divider />

          {tab === "caesar" && (
            <>
              <Label>Shift (0–25)</Label>
              <Input
                type="number"
                value={caesarShift}
                onChange={(e) => setCaesarShift(safeInt(e.target.value) === "" ? 0 : safeInt(e.target.value))}
              />
            </>
          )}

          {tab === "vigenere" && (
            <>
              <Label>Key (A–Z)</Label>
              <Input value={vigKey} onChange={(e) => setVigKey(e.target.value)} />
            </>
          )}

          {tab === "affine" && (
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>a</Label>
                <Input
                  type="number"
                  value={a}
                  onChange={(e) => setA(safeInt(e.target.value) === "" ? 0 : safeInt(e.target.value))}
                />
                <Hint>a harus coprime 26.</Hint>
              </div>
              <div>
                <Label>b</Label>
                <Input
                  type="number"
                  value={b}
                  onChange={(e) => setB(safeInt(e.target.value) === "" ? 0 : safeInt(e.target.value))}
                />
              </div>
            </div>
          )}

          {tab === "playfair" && (
            <>
              <Label>Key (A–Z)</Label>
              <Input value={pfKey} onChange={(e) => setPfKey(e.target.value)} />
              <Hint>Playfair grid 5×5 dengan I/J digabung.</Hint>

              <div
                className="mt-4 border p-4"
                style={{
                  borderRadius: "var(--r-lg)",
                  borderColor: "var(--borderSoft)",
                  background: "var(--surface)",
                  boxShadow: "0 6px 0 var(--shadow2)",
                }}
              >
                <div className="mb-3 text-sm font-extrabold text-[color:var(--text)]">
                  Preview Grid 5×5 (I/J digabung)
                </div>
                <div className="grid grid-cols-5 gap-2">
                  {grid.flat().map((ch, i) => (
                    <div
                      key={i}
                      className="border p-2 text-center text-sm font-extrabold"
                      style={{
                        borderRadius: "var(--r-sm)",
                        borderColor: "var(--borderSoft)",
                        background: "var(--surface2)",
                        color: "var(--text)",
                      }}
                    >
                      {ch === "I" ? "I/J" : ch}
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}

          {/* ✅ HILL UI */}
          {tab === "hill" && (
            <>
              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <Label>Ukuran Matriks (m × m)</Label>
                  <Select value={hillN} onChange={(e) => setHillSize(e.target.value)}>
                    <option value={2}>2 × 2</option>
                    <option value={3}>3 × 3</option>
                    <option value={4}>4 × 4</option>
                  </Select>
                </div>

                <div>
                  <Label>Input Mode</Label>
                  <Select value={hillInputMode} onChange={(e) => setHillInputMode(e.target.value)}>
                    <option value="text">Input Teks (otomatis jadi matriks)</option>
                    <option value="matrix">Input Matriks Angka (P/C)</option>
                  </Select>
                </div>
              </div>

              <div className="grid gap-3 sm:grid-cols-2 mt-2">
                <div>
                  <Label>Padding Char</Label>
                  <Input
                    value={hillPadChar}
                    onChange={(e) => setHillPadChar((e.target.value || "X").slice(0, 1).toUpperCase())}
                  />
                  <Hint>Dipakai jika panjang teks tidak kelipatan m. Default: X.</Hint>
                </div>

                <div>
                  <Label>Aksi Cepat</Label>
                  <div className="flex flex-wrap gap-2 mt-1">
                    <Button variant="secondary" onClick={() => setHillGrid(identityGrid(hillN))}>
                      Reset (Identity)
                    </Button>
                    <Button
                      variant="secondary"
                      onClick={() => {
                        setHillN(3)
                        setHillGrid([
                          [17, 17, 5],
                          [21, 18, 21],
                          [2, 2, 19],
                        ])
                        setHillInputMode("text")
                        setHillTextInput("pay more money")
                        setHillMatrixInput("15 0 24; 12 14 17; 4 12 14; 13 4 24")
                      }}
                    >
                      Contoh (Slide)
                    </Button>
                  </div>
                </div>
              </div>

              <div
                className="mt-4 border p-4"
                style={{
                  borderRadius: "var(--r-lg)",
                  borderColor: "var(--borderSoft)",
                  background: "var(--surface)",
                  boxShadow: "0 6px 0 var(--shadow2)",
                }}
              >
                <div className="mb-3 text-sm font-extrabold text-[color:var(--text)]">
                  Matriks K ({hillN}×{hillN})
                </div>

                <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${hillN}, minmax(0, 1fr))` }}>
                  {hillGrid.map((row, r) =>
                    row.map((val, c) => (
                      <Input
                        key={`${r}-${c}`}
                        type="number"
                        value={val}
                        onChange={(e) => updateHillCell(r, c, e.target.value)}
                        className="text-center"
                      />
                    ))
                  )}
                </div>

                <Divider />

                {hillInputMode === "text" ? (
                  <div className="grid gap-2">
                    <Label>{mode === "encrypt" ? "Plaintext (teks)" : "Ciphertext (teks)"}</Label>
                    <TextArea
                      value={hillTextInput}
                      onChange={(e) => setHillTextInput(e.target.value)}
                      className="min-h-[90px]"
                    />
                    <Hint>Spasi diabaikan. Teks diubah jadi matriks P/C (0–25) otomatis.</Hint>
                  </div>
                ) : (
                  <div className="grid gap-2">
                    <Label>{mode === "encrypt" ? "Matrix P (angka 0–25)" : "Matrix C (angka 0–25)"}</Label>
                    <TextArea
                      value={hillMatrixInput}
                      onChange={(e) => setHillMatrixInput(e.target.value)}
                      className="min-h-[90px]"
                      placeholder="mis: 15 0 24; 12 14 17; 4 12 14; 13 4 24"
                    />
                    <Hint>Tiap baris = 1 blok (panjang m). Output tetap teks.</Hint>
                  </div>
                )}
              </div>

              {/* Perhitungan Hill (step-by-step) */}
              {hillCalc && (
                <div
                  className="mt-4 border p-4"
                  style={{
                    borderRadius: "var(--r-lg)",
                    borderColor: "var(--borderSoft)",
                    background: "var(--surface2)",
                    boxShadow: "0 6px 0 var(--shadow2)",
                  }}
                >
                  <div className="mb-2 text-sm font-extrabold text-[color:var(--text)]">
                    Perhitungan (seperti slide)
                  </div>
                  <pre
                    className="text-xs sm:text-sm whitespace-pre-wrap"
                    style={{ color: "var(--text)", margin: 0 }}
                  >
                    {hillCalc}
                  </pre>
                </div>
              )}
            </>
          )}

          {tab === "enigma" && (
            <>
              <Callout title="Catatan Enigma" tone="blue">
                Enigma di CipherKu adalah simulasi edukasi rotor 26 huruf. Decrypt = jalankan lagi dengan setting yang sama.
              </Callout>

              <div className="mt-4 grid grid-cols-3 gap-4">
                <div><Label>Rotor L</Label><Select value={rotorL} onChange={(e) => setRotorL(e.target.value)}>{rotorOptions.map(r => <option key={r} value={r}>{r}</option>)}</Select></div>
                <div><Label>Rotor M</Label><Select value={rotorM} onChange={(e) => setRotorM(e.target.value)}>{rotorOptions.map(r => <option key={r} value={r}>{r}</option>)}</Select></div>
                <div><Label>Rotor R</Label><Select value={rotorR} onChange={(e) => setRotorR(e.target.value)}>{rotorOptions.map(r => <option key={r} value={r}>{r}</option>)}</Select></div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-4">
                <div><Label>Pos L</Label><Select value={posL} onChange={(e) => setPosL(e.target.value)}>{alphaOptions.map(c => <option key={c} value={c}>{c}</option>)}</Select></div>
                <div><Label>Pos M</Label><Select value={posM} onChange={(e) => setPosM(e.target.value)}>{alphaOptions.map(c => <option key={c} value={c}>{c}</option>)}</Select></div>
                <div><Label>Pos R</Label><Select value={posR} onChange={(e) => setPosR(e.target.value)}>{alphaOptions.map(c => <option key={c} value={c}>{c}</option>)}</Select></div>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-4">
                <div><Label>Ring L</Label><Select value={ringL} onChange={(e) => setRingL(e.target.value)}>{alphaOptions.map(c => <option key={c} value={c}>{c}</option>)}</Select></div>
                <div><Label>Ring M</Label><Select value={ringM} onChange={(e) => setRingM(e.target.value)}>{alphaOptions.map(c => <option key={c} value={c}>{c}</option>)}</Select></div>
                <div><Label>Ring R</Label><Select value={ringR} onChange={(e) => setRingR(e.target.value)}>{alphaOptions.map(c => <option key={c} value={c}>{c}</option>)}</Select></div>
              </div>

              <div className="mt-4">
                <Label>Plugboard (mis: AB CD EF)</Label>
                <Input value={plugboard} onChange={(e) => setPlugboard(e.target.value)} />
              </div>
            </>
          )}
        </Card>

        <Card title="Output" subtitle="Hasil proses." tone="pink">
          {err ? (
            <Callout title="Error" tone="pink">{err}</Callout>
          ) : (
            <>
              <Label>Hasil (Teks)</Label>
              <TextArea value={out} readOnly />
              <Hint>Hill output selalu teks hasil konversi angka 0–25 → A–Z.</Hint>
            </>
          )}

          <Divider />

          <div className="flex flex-wrap gap-2">
            <Button
              variant="ghost"
              onClick={async () => { if (!out) return; try { await navigator.clipboard.writeText(out) } catch { } }}
            >
              Copy Output
            </Button>
          </div>
        </Card>
      </div>

      <Navbar cipherId={tab} />
      <PWABadge />
    </Shell>
  )
}