// src/ciphers/utils.js
export const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'

export function onlyAZ(text) {
  return (text || '').toUpperCase().replace(/[^A-Z]/g, '')
}

export function mod(n, m) {
  return ((n % m) + m) % m
}

export function charToNum(c) {
  return ALPHABET.indexOf(c)
}

export function numToChar(n) {
  return ALPHABET[mod(n, 26)]
}

export function gcd(a, b) {
  a = Math.abs(a); b = Math.abs(b)
  while (b !== 0) {
    const t = a % b
    a = b
    b = t
  }
  return a
}

export function modInverse(a, m) {
  a = mod(a, m)
  for (let x = 1; x < m; x++) {
    if (mod(a * x, m) === 1) return x
  }
  return null
}