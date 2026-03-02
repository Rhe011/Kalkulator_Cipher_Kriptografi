// src/App.jsx
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import Home from "./pages/Home.jsx"
import CipherDocs from "./pages/CipherDocs.jsx"
import HistoryPage from "./pages/History.jsx"
import About from "./pages/About.jsx"
import Footer from "./components/Footer.jsx"

function AppLayout({ children }) {
  return (
    <>
      {children}
      <Footer />
    </>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AppLayout>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/docs/:cipherId" element={<CipherDocs />} />
          <Route path="/history" element={<HistoryPage />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AppLayout>
    </BrowserRouter>
  )
}