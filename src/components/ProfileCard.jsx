// src/components/ProfileCard.jsx
import { Card } from "./ui.jsx"

export default function ProfileCard() {
  return (
    <Card
      title="Profil Pembuat"
      subtitle="Identitas pembuat aplikasi untuk kebutuhan dokumentasi."
    >
      <div className="grid gap-2 text-sm text-[color:var(--muted)]">
        <div><span className="font-semibold text-[color:var(--text)]">Nama:</span> Rhea Alya Khaerunnisa</div>
        <div><span className="font-semibold text-[color:var(--text)]">NIM:</span> 21120123130088</div>
        <div><span className="font-semibold text-[color:var(--text)]">Kelas:</span> Kriptografi - C</div>
      </div>
    </Card>
  )
}