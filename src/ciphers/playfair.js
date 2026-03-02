// src/ciphers/playfair.js
import { onlyAZ } from "./utils"

// Playfair classic: 5x5 with I/J merged (J treated as I)
const PF_ALPHABET = "ABCDEFGHIKLMNOPQRSTUVWXYZ" // no J

function normalizeIJ(s) {
  return onlyAZ(s).replace(/J/g, "I")
}

function buildGrid(key) {
  const k = normalizeIJ(key)
  const seen = new Set()
  const seq = []

  for (const ch of k) {
    if (!seen.has(ch) && PF_ALPHABET.includes(ch)) {
      seen.add(ch)
      seq.push(ch)
    }
  }
  for (const ch of PF_ALPHABET) {
    if (!seen.has(ch)) {
      seen.add(ch)
      seq.push(ch)
    }
  }

  const rows = 5,
    cols = 5
  const grid = Array.from({ length: rows }, () => Array(cols).fill(""))
  const pos = new Map()

  let idx = 0
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const ch = seq[idx++]
      grid[r][c] = ch
      pos.set(ch, { r, c })
    }
  }

  // Map J to same position as I for convenience
  if (pos.has("I")) pos.set("J", pos.get("I"))

  return { grid, pos, rows, cols }
}

function makeDigraphs(text) {
  const t = normalizeIJ(text)
  const pairs = []
  let i = 0
  while (i < t.length) {
    const a = t[i]
    let b = t[i + 1] || "X"

    // If same letter in a pair, insert X and advance by 1
    if (a === b) {
      b = "X"
      i += 1
    } else {
      i += 2
    }

    pairs.push([a, b])
  }
  return pairs
}

function playfairCore(text, key, dir) {
  const { grid, pos, rows, cols } = buildGrid(key)
  const pairs = makeDigraphs(text)

  const shift = dir === "enc" ? 1 : -1
  let out = ""

  for (const [a0, b0] of pairs) {
    const a = a0 === "J" ? "I" : a0
    const b = b0 === "J" ? "I" : b0

    const pa = pos.get(a)
    const pb = pos.get(b)
    if (!pa || !pb) throw new Error("Karakter tidak valid untuk Playfair.")

    // same row
    if (pa.r === pb.r) {
      out += grid[pa.r][(pa.c + shift + cols) % cols]
      out += grid[pb.r][(pb.c + shift + cols) % cols]
    }
    // same column
    else if (pa.c === pb.c) {
      out += grid[(pa.r + shift + rows) % rows][pa.c]
      out += grid[(pb.r + shift + rows) % rows][pb.c]
    }
    // rectangle
    else {
      out += grid[pa.r][pb.c]
      out += grid[pb.r][pa.c]
    }
  }

  return out
}

export function playfairEncrypt(plaintext, key) {
  if (!normalizeIJ(key).length) throw new Error("Key Playfair tidak boleh kosong.")
  return playfairCore(plaintext, key, "enc")
}

export function playfairDecrypt(ciphertext, key) {
  if (!normalizeIJ(key).length) throw new Error("Key Playfair tidak boleh kosong.")
  return playfairCore(ciphertext, key, "dec")
}

export function playfairPreviewGrid(key) {
  const { grid } = buildGrid(key)
  return grid
}