// src/components/Footer.jsx
export default function Footer() {
  return (
    <footer
      className="mt-10 pb-6 text-center text-xs"
      style={{ color: "var(--mutedOnDark)" }}
    >
      © {new Date().getFullYear()} Rhea Alya Khaerunnisa
    </footer>
  )
}