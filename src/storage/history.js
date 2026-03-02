// src/storage/history.js
const KEY = 'cipher-crypto-rhea:history:v1'

export function loadHistory() {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? JSON.parse(raw) : []
  } catch {
    return []
  }
}

export function saveHistory(items) {
  try {
    localStorage.setItem(KEY, JSON.stringify(items))
  } catch {}
}

export function clearHistory() {
  try {
    localStorage.removeItem(KEY)
  } catch {}
}