// src/components/BrandHeader.jsx
export default function BrandHeader() {
  return (
    <div
      className="border p-5"
      style={{
        borderRadius: "var(--r-lg)",
        borderColor: "var(--border)",
        background: "rgba(209,209,214,0.04)",
        boxShadow: "0 14px 34px rgba(0,0,0,0.28)",
      }}
    >
      <div className="text-2xl font-extrabold tracking-tight text-[color:var(--ash)]">
        CipherKu
      </div>
      <div className="mt-1 text-sm text-[color:var(--muted2)]">
        classic cipher toolkit — Vigenère, Affine, Playfair, Hill, Enigma
      </div>
    </div>
  )
}