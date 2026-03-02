// src/pages/CipherDocs.jsx
import { useParams, Link, useNavigate } from "react-router-dom"
import { useEffect, useState } from "react"
import Navbar from "../components/Navbar.jsx"
import { Shell, Card, Button, Divider, Callout, Select } from "../components/ui.jsx"

const DOCS = {
  caesar: {
    title: "Caesar Cipher",
    tagline: "Cipher substitusi paling sederhana: geser huruf dengan shift k.",
    overview:
      "Caesar mengenkripsi dengan menggeser setiap huruf sejauh k posisi (mod 26). Karena pola pergeserannya konstan, cipher ini mudah dipecahkan dengan brute force (coba 26 kemungkinan).",
    how: [
      "Bersihkan plaintext/ciphertext ke A–Z (uppercase).",
      "Pilih shift k (0–25).",
      "Encrypt: C = (P + k) mod 26.",
      "Decrypt: P = (C − k) mod 26.",
    ],
    examples: [
      { type: "Encrypt", q: "Plaintext: HELLOWORLD, Shift: 3", hint: "H→K, E→H, L→O, ..." },
      { type: "Decrypt", q: "Ciphertext: KHOOR, Shift: 3", hint: "K→H, H→E, O→L, ..." },
      { type: "Encrypt", q: "Plaintext: CRYPTO, Shift: 13", hint: "Shift 13 = ROT13." },
    ],
  },

  vigenere: {
    title: "Vigenère Cipher",
    tagline: "Cipher polialfabetik klasik berbasis key berulang.",
    overview:
      "Vigenère mengenkripsi teks dengan menggeser tiap huruf berdasarkan key yang diulang. Dibanding Caesar, pola frekuensi huruf tunggal jadi lebih tersebar.",
    how: [
      "Bersihkan plaintext & key ke A–Z (uppercase).",
      "Ulangi key sepanjang plaintext.",
      "Konversi A–Z → 0–25.",
      "Encrypt: Cᵢ = (Pᵢ + Kᵢ) mod 26.",
      "Decrypt: Pᵢ = (Cᵢ − Kᵢ) mod 26.",
    ],
    examples: [
      { type: "Encrypt", q: "Plaintext: HELLOWORLD, Key: KEY", hint: "Ulangi key: KEYKEYKEYK." },
      { type: "Decrypt", q: "Ciphertext: RIJVSUYVJN, Key: KEY", hint: "Decrypt untuk cek balik." },
      { type: "Encrypt", q: "Plaintext: ATTACKATDAWN, Key: LEMON", hint: "Key diulang." },
    ],
  },

  affine: {
    title: "Affine Cipher",
    tagline: "Substitusi linear E(x)=(a·x+b) mod 26 (a harus invertible).",
    overview:
      "Affine memetakan huruf ke angka lalu menerapkan transformasi linear. a harus coprime dengan 26 agar ada invers modular untuk dekripsi.",
    how: [
      "Bersihkan plaintext ke A–Z.",
      "Ubah huruf → angka x (0–25).",
      "Encrypt: y = (a·x + b) mod 26.",
      "Cari invers modular a⁻¹ (mod 26).",
      "Decrypt: x = a⁻¹·(y − b) mod 26.",
    ],
    examples: [
      { type: "Encrypt", q: "Plaintext: HELLO, a=5, b=8", hint: "gcd(5,26)=1." },
      { type: "Decrypt", q: "Ciphertext: RCLLA, a=5, b=8", hint: "Gunakan a⁻¹." },
      { type: "Encrypt", q: "Plaintext: CRYPTOGRAPHY, a=11, b=3", hint: "a valid jika gcd=1." },
    ],
  },

  playfair: {
    title: "Playfair Cipher (grid 5×5, I/J digabung)",
    tagline: "Cipher digraf: enkripsi pasangan huruf dengan grid kunci.",
    overview:
      "Playfair memproses pasangan huruf (digraf). Untuk membuat grid 5×5, huruf I dan J digabung (J dianggap I). Ini membantu mengurangi pola frekuensi huruf tunggal dibanding substitusi biasa.",
    how: [
      "Normalisasi teks: A–Z, dan ganti J → I.",
      "Buat grid 5×5: isi key unik dulu (tanpa duplikat), lalu sisa alfabet (tanpa J).",
      "Bagi plaintext jadi digraf; jika ada pasangan huruf sama, sisipkan X.",
      "Jika jumlah huruf ganjil, tambahkan X di akhir.",
      "Encrypt: baris → geser kanan; kolom → geser bawah; persegi → tukar kolom.",
      "Decrypt kebalikan: geser kiri/atas.",
    ],
    examples: [
      { type: "Encrypt", q: "Key: MONARCHY, Plaintext: HELLO", hint: "Digraf: HE LX LO. (J dianggap I jika muncul)" },
      { type: "Encrypt", q: "Key: SECURITY, Plaintext: MEETMEATNOON", hint: "Perhatikan padding X saat ada huruf kembar." },
      { type: "Decrypt", q: "Ciphertext: (hasil kamu), Key sama", hint: "Decrypt pakai aturan kebalikan." },
    ],
  },

  hill: {
    title: "Hill Cipher",
    tagline: "Cipher matriks: blok huruf sebagai vektor, dikalikan matriks (mod 26).",
    overview:
      "Hill cipher memakai aljabar linear. Dekripsi membutuhkan invers matriks modulo 26.",
    how: [
      "Pilih matriks kunci K ukuran n×n (mod 26).",
      "Bersihkan plaintext A–Z dan bagi blok ukuran n; pad X bila perlu.",
      "Encrypt: C = K·P (mod 26).",
      "Decrypt: P = K⁻¹·C (mod 26).",
      "Syarat: det(K) coprime 26 agar invertible.",
    ],
    examples: [
      { type: "Encrypt", q: "Plaintext: ACT, Matrix: 6 24 1; 13 16 10; 20 17 15", hint: "Matriks 3×3 klasik." },
      { type: "Decrypt", q: "Ciphertext: POH, Matrix sama", hint: "Butuh invers mod 26." },
      { type: "Encrypt", q: "Plaintext: HELLOWORLD, Matrix invertible", hint: "Pad X jika tidak pas blok." },
    ],
  },

  enigma: {
    title: "Enigma (Simulasi Rotor)",
    tagline: "Simulasi edukasi rotor & reflector (simetris).",
    overview:
      "Enigma memakai rotor yang berputar dan reflector, sehingga substitusi berubah tiap huruf. Implementasi CipherKu fokus pada konsep inti.",
    how: [
      "Set rotor, posisi awal, ring setting, dan plugboard.",
      "Rotor melangkah tiap huruf.",
      "Huruf melewati plugboard → rotor → reflector → rotor balik → plugboard.",
      "Simetris: encrypt/decrypt sama selama setting sama.",
    ],
    examples: [
      { type: "Encrypt", q: "HELLOWORLD, Rotors I-II-III, Pos A-A-A, Plug AB CD", hint: "Catat setting." },
      { type: "Decrypt", q: "Ciphertext kamu, setting sama persis", hint: "Transform ulang." },
      { type: "Encrypt", q: "CRYPTOGRAPHY, Rotors III-II-I, Pos M-C-K", hint: "Ubah posisi untuk variasi." },
    ],
  },
}

const OPTIONS = [
  { id: "caesar", label: "Caesar" }, // ✅ new
  { id: "vigenere", label: "Vigenère" },
  { id: "affine", label: "Affine" },
  { id: "playfair", label: "Playfair" },
  { id: "hill", label: "Hill" },
  { id: "enigma", label: "Enigma" },
]

export default function CipherDocs() {
  const { cipherId } = useParams()
  const navigate = useNavigate()

  const initial = DOCS[cipherId] ? cipherId : "caesar"
  const [navCipher, setNavCipher] = useState(initial)

  useEffect(() => {
    if (cipherId && DOCS[cipherId]) setNavCipher(cipherId)
  }, [cipherId])

  const doc = DOCS[navCipher]

  return (
    <Shell>
      <div className="mb-7 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <div className="text-4xl sm:text-5xl font-extrabold tracking-tight text-[color:var(--textOnDark)]">
            Dokumentasi Cipher
          </div>
          <div className="mt-2 text-sm sm:text-base text-[color:var(--mutedOnDark)]">
            Pilih cipher di sini tanpa perlu balik ke halaman utama.
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="min-w-[190px]">
            <Select
              value={navCipher}
              onChange={(e) => {
                const id = e.target.value
                setNavCipher(id)
                navigate(`/docs/${id}`)
              }}
            >
              {OPTIONS.map(o => <option key={o.id} value={o.id}>{o.label}</option>)}
            </Select>
          </div>

          <Link to="/">
            <Button variant="secondary">Kembali</Button>
          </Link>
        </div>
      </div>

      <Card title={doc.title} subtitle={doc.tagline} tone="blue">
        <Callout title="Ringkasan" tone="blue">{doc.overview}</Callout>

        <Divider />

        <div className="grid gap-6 lg:grid-cols-2">
          <Card title="Cara kerja (high-level)" subtitle="Langkah inti." className="p-4" tone="neutral">
            <ol className="list-decimal pl-5 text-sm text-[color:var(--muted)] space-y-2">
              {doc.how.map((s, i) => <li key={i}>{s}</li>)}
            </ol>
          </Card>

          <Card title="Contoh soal (3)" subtitle="Coba di kalkulator." className="p-4" tone="neutral">
            <div className="grid gap-4">
              {doc.examples.map((ex, i) => (
                <div
                  key={i}
                  className="border p-4"
                  style={{
                    borderRadius: "var(--r-md)",
                    borderColor: "var(--borderSoft)",
                    background: "var(--surface2)"
                  }}
                >
                  <div className="text-xs font-extrabold text-[color:var(--muted2)]">{ex.type}</div>
                  <div className="mt-1 text-sm font-semibold text-[color:var(--text)]">{ex.q}</div>
                  <div className="mt-2 text-xs text-[color:var(--muted2)]">{ex.hint}</div>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </Card>

      <Navbar cipherId={navCipher} />
    </Shell>
  )
}