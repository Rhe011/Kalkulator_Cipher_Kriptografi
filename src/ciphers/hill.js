// src/ciphers/hill.js
import { onlyAZ, charToNum, numToChar, mod, gcd, modInverse } from "./utils"

// =========================
// Helpers: parsing & blocks
// =========================

// Parse square matrix key from string: "6 24 1; 13 16 10; 20 17 15"
export function parseMatrix(s) {
  const rows = (s || "")
    .split(";")
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => r.split(/[\s,]+/).filter(Boolean).map(Number))

  if (!rows.length) throw new Error("Matrix key kosong.")
  const n = rows.length
  if (!rows.every((r) => r.length === n && r.every(Number.isFinite))) {
    throw new Error("Matrix harus persegi n×n dan berisi angka.")
  }
  return rows.map((r) => r.map((x) => mod(Math.trunc(x), 26)))
}

// Parse block-matrix (rectangular) for P or C.
// Format: "15 0 24; 12 14 17; 4 12 14; 13 4 24"  (each row = 1 block, length n)
export function parseBlocksMatrix(s, n) {
  const rows = (s || "")
    .split(";")
    .map((r) => r.trim())
    .filter(Boolean)
    .map((r) => r.split(/[\s,]+/).filter(Boolean).map(Number))

  if (!rows.length) throw new Error("Matrix blok kosong.")
  if (!rows.every((r) => r.length === n && r.every(Number.isFinite))) {
    throw new Error(`Setiap baris harus berisi tepat ${n} angka (0–25).`)
  }
  return rows.map((r) => r.map((x) => mod(Math.trunc(x), 26)))
}

// Chunk text into blocks of length n with padding (default X)
export function textToBlocks(text, n, padChar = "X") {
  const t = onlyAZ(text)
  const blocks = []
  for (let i = 0; i < t.length; i += n) {
    let block = t.slice(i, i + n)
    while (block.length < n) block += padChar
    blocks.push(block)
  }
  return blocks
}

// Convert blocks of letters -> blocks of numbers
export function blocksToNums(blocks) {
  return blocks.map((b) => [...b].map(charToNum))
}

// Convert blocks of numbers -> text (concat)
export function numsBlocksToText(numBlocks) {
  return numBlocks.map((row) => row.map(numToChar).join("")).join("")
}

// Convert blocks of numbers -> blocks of letters
export function numsBlocksToBlocks(numBlocks) {
  return numBlocks.map((row) => row.map(numToChar).join(""))
}

// Convert text -> matrix (numbers) with block size n
export function textToMatrix(text, n, padChar = "X") {
  const blocks = textToBlocks(text, n, padChar)
  const matrix = blocksToNums(blocks)
  return { blocks, matrix }
}

// Convert number-block matrix -> text
export function matrixToText(blockMatrix) {
  return numsBlocksToText(blockMatrix)
}

// =========================
// Linear algebra mod 26
// =========================

function det2(m) {
  return mod(m[0][0] * m[1][1] - m[0][1] * m[1][0], 26)
}

function minor(m, row, col) {
  return m
    .filter((_, r) => r !== row)
    .map((r) => r.filter((_, c) => c !== col))
}

function det(m) {
  const n = m.length
  if (n === 1) return mod(m[0][0], 26)
  if (n === 2) return det2(m)
  let sum = 0
  for (let c = 0; c < n; c++) {
    const sign = c % 2 === 0 ? 1 : -1
    sum += sign * m[0][c] * det(minor(m, 0, c))
  }
  return mod(sum, 26)
}

function adjugate(m) {
  const n = m.length
  const cof = Array.from({ length: n }, () => Array(n).fill(0))
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      const sign = (r + c) % 2 === 0 ? 1 : -1
      cof[r][c] = mod(sign * det(minor(m, r, c)), 26)
    }
  }
  // transpose cofactor -> adj
  const adj = Array.from({ length: n }, () => Array(n).fill(0))
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) adj[r][c] = cof[c][r]
  }
  return adj
}

export function invMatrix(m) {
  const n = m.length
  const d = det(m)
  if (gcd(d, 26) !== 1) {
    throw new Error(`Determinant mod 26 = ${d}. Tidak invertible (gcd(det,26) harus 1).`)
  }
  const dInv = modInverse(d, 26)
  if (dInv === null) throw new Error("Tidak ada invers determinant pada mod 26.")
  const adj = adjugate(m)

  const inv = Array.from({ length: n }, () => Array(n).fill(0))
  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) inv[r][c] = mod(dInv * adj[r][c], 26)
  }
  return inv
}

function mulMatVec(m, v) {
  const n = m.length
  const out = Array(n).fill(0)
  for (let r = 0; r < n; r++) {
    let s = 0
    for (let c = 0; c < n; c++) s += m[r][c] * v[c]
    out[r] = mod(s, 26)
  }
  return out
}

// For UI detail like slide:
// - terms: [kij*pj]
// - sum: raw sum
// - mod: sum mod 26
// - char: mapped letter
function mulMatVecDetailed(K, v) {
  const n = K.length
  const details = []
  const out = Array(n).fill(0)
  for (let r = 0; r < n; r++) {
    const terms = []
    let sum = 0
    for (let c = 0; c < n; c++) {
      const term = K[r][c] * v[c]
      terms.push({ k: K[r][c], x: v[c], term })
      sum += term
    }
    const m = mod(sum, 26)
    out[r] = m
    details.push({ row: r, terms, sum, mod: m, char: numToChar(m) })
  }
  return { out, details }
}

// =========================
// Core APIs (text input/output)
// =========================

// Encrypt plaintext (text) -> ciphertext (text)
export function hillEncrypt(plaintext, matrixStr, padChar = "X") {
  const K = parseMatrix(matrixStr)
  const n = K.length
  const { matrix: P } = textToMatrix(plaintext, n, padChar)

  const C = P.map((vec) => mulMatVec(K, vec))
  return numsBlocksToText(C)
}

// Decrypt ciphertext (text) -> plaintext (text)
export function hillDecrypt(ciphertext, matrixStr, padChar = "X") {
  const K = parseMatrix(matrixStr)
  const n = K.length
  const Kinv = invMatrix(K)
  const { matrix: C } = textToMatrix(ciphertext, n, padChar)

  const P = C.map((vec) => mulMatVec(Kinv, vec))
  return numsBlocksToText(P)
}

// =========================
// Extra APIs for your UI (numbers in, text out)
// =========================

// Encrypt from numeric P-matrix (array of row vectors) -> ciphertext text
export function hillEncryptFromMatrix(Pmatrix, matrixStr) {
  const K = parseMatrix(matrixStr)
  const n = K.length
  if (!Array.isArray(Pmatrix) || !Pmatrix.length) throw new Error("P matrix kosong.")
  if (!Pmatrix.every((row) => Array.isArray(row) && row.length === n)) {
    throw new Error(`P matrix harus punya ${n} kolom per baris (sesuai ukuran K).`)
  }

  const P = Pmatrix.map((row) => row.map((x) => mod(Math.trunc(x), 26)))
  const C = P.map((vec) => mulMatVec(K, vec))
  return numsBlocksToText(C)
}

// Decrypt from numeric C-matrix -> plaintext text
export function hillDecryptFromMatrix(Cmatrix, matrixStr) {
  const K = parseMatrix(matrixStr)
  const n = K.length
  const Kinv = invMatrix(K)
  if (!Array.isArray(Cmatrix) || !Cmatrix.length) throw new Error("C matrix kosong.")
  if (!Cmatrix.every((row) => Array.isArray(row) && row.length === n)) {
    throw new Error(`C matrix harus punya ${n} kolom per baris (sesuai ukuran K).`)
  }

  const C = Cmatrix.map((row) => row.map((x) => mod(Math.trunc(x), 26)))
  const P = C.map((vec) => mulMatVec(Kinv, vec))
  return numsBlocksToText(P)
}

// =========================
// Detailed APIs (for step-by-step display)
// =========================

// Encrypt detailed: plaintext -> (P matrix) -> (C matrix) -> ciphertext
export function hillEncryptDetailed(plaintext, matrixStr, padChar = "X") {
  const K = parseMatrix(matrixStr)
  const n = K.length
  const { blocks, matrix: P } = textToMatrix(plaintext, n, padChar)

  const perBlock = P.map((vec) => mulMatVecDetailed(K, vec))
  const C = perBlock.map((x) => x.out)

  return {
    n,
    K,
    blocks, // e.g. ["pay","mor",...]
    P,      // matrix numbers
    C,      // matrix numbers
    ciphertext: numsBlocksToText(C),
    steps: perBlock.map((x, i) => ({
      blockIndex: i,
      inputVec: P[i],
      outputVec: x.out,
      details: x.details, // per row terms/sum/mod/char
    })),
  }
}

// Decrypt detailed: ciphertext -> (C matrix) -> (P matrix) -> plaintext
export function hillDecryptDetailed(ciphertext, matrixStr, padChar = "X") {
  const K = parseMatrix(matrixStr)
  const n = K.length
  const Kinv = invMatrix(K)
  const { blocks, matrix: C } = textToMatrix(ciphertext, n, padChar)

  const perBlock = C.map((vec) => mulMatVecDetailed(Kinv, vec))
  const P = perBlock.map((x) => x.out)

  return {
    n,
    K,
    Kinv,
    blocks, // blocks dari ciphertext
    C,      // matrix numbers
    P,      // matrix numbers
    plaintext: numsBlocksToText(P),
    steps: perBlock.map((x, i) => ({
      blockIndex: i,
      inputVec: C[i],
      outputVec: x.out,
      details: x.details,
    })),
  }
}