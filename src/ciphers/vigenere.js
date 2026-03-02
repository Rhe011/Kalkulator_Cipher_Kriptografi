// src/ciphers/vigenere.js
import { onlyAZ, charToNum, numToChar, mod } from './utils'

export function vigenereEncrypt(plaintext, key) {
  const p = onlyAZ(plaintext)
  const k = onlyAZ(key)
  if (!k.length) throw new Error('Key Vigenere tidak boleh kosong (A-Z).')

  let out = ''
  for (let i = 0; i < p.length; i++) {
    const pi = charToNum(p[i])
    const ki = charToNum(k[i % k.length])
    out += numToChar(mod(pi + ki, 26))
  }
  return out
}

export function vigenereDecrypt(ciphertext, key) {
  const c = onlyAZ(ciphertext)
  const k = onlyAZ(key)
  if (!k.length) throw new Error('Key Vigenere tidak boleh kosong (A-Z).')

  let out = ''
  for (let i = 0; i < c.length; i++) {
    const ci = charToNum(c[i])
    const ki = charToNum(k[i % k.length])
    out += numToChar(mod(ci - ki, 26))
  }
  return out
}