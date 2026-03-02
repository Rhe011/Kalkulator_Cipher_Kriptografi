// src/ciphers/caesar.js
import { onlyAZ } from "./utils"

function mod(n, m) {
  return ((n % m) + m) % m
}

function shiftText(text, shift) {
  const t = onlyAZ(text)
  const s = mod(Number(shift) || 0, 26)

  let out = ""
  for (const ch of t) {
    const x = ch.charCodeAt(0) - 65
    const y = mod(x + s, 26)
    out += String.fromCharCode(65 + y)
  }
  return out
}

export function caesarEncrypt(plaintext, shift) {
  return shiftText(plaintext, shift)
}

export function caesarDecrypt(ciphertext, shift) {
  // decrypt = shift left
  return shiftText(ciphertext, -Number(shift || 0))
}