// src/ciphers/affine.js
import { onlyAZ, charToNum, numToChar, mod, gcd, modInverse } from './utils'

export function affineEncrypt(plaintext, a, b) {
  const p = onlyAZ(plaintext)
  a = Number(a); b = Number(b)
  if (!Number.isInteger(a) || !Number.isInteger(b)) throw new Error('a dan b harus integer.')
  if (gcd(a, 26) !== 1) throw new Error('Nilai a harus relatif prima dengan 26 (gcd(a,26)=1).')

  let out = ''
  for (let i = 0; i < p.length; i++) {
    const x = charToNum(p[i])
    out += numToChar(mod(a * x + b, 26))
  }
  return out
}

export function affineDecrypt(ciphertext, a, b) {
  const c = onlyAZ(ciphertext)
  a = Number(a); b = Number(b)
  if (gcd(a, 26) !== 1) throw new Error('Nilai a harus relatif prima dengan 26 (gcd(a,26)=1).')

  const aInv = modInverse(a, 26)
  if (aInv === null) throw new Error('Tidak ada invers modular untuk a pada mod 26.')

  let out = ''
  for (let i = 0; i < c.length; i++) {
    const y = charToNum(c[i])
    out += numToChar(mod(aInv * (y - b), 26))
  }
  return out
}