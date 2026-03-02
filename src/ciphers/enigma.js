// src/ciphers/enigma.js
import { ALPHABET, onlyAZ, mod } from './utils'

// Rotor wirings (classic-style)
const ROTORS = {
  I:   { wiring: "EKMFLGDQVZNTOWYHXUSPAIBRCJ", notch: "Q" },
  II:  { wiring: "AJDKSIRUXBLHWTMCQGZNPYFVOE", notch: "E" },
  III: { wiring: "BDFHJLCPRTXVZNYEIWGAKMUSQO", notch: "V" },
}

const REFLECTOR_B = "YRUHQSLDPXNGOKMIEBFZCWVJAT"

function idx(c) { return ALPHABET.indexOf(c) }

function step(pos, rotor) {
  // returns {pos, turnover}
  const next = mod(pos + 1, 26)
  const turnover = ALPHABET[next] === rotor.notch
  return { next, turnover }
}

function applyPlugboard(ch, plugPairs) {
  const pairs = (plugPairs || '').toUpperCase().replace(/[^A-Z]/g, '')
  // pairs in format: "AB CD EF" -> we read in twos
  const map = new Map()
  for (let i = 0; i + 1 < pairs.length; i += 2) {
    const a = pairs[i], b = pairs[i+1]
    if (a === b) continue
    map.set(a, b); map.set(b, a)
  }
  return map.get(ch) || ch
}

function forwardRotor(c, rotor, pos, ring) {
  // ring: 0..25 (A=0)
  const p = mod(idx(c) + pos - ring, 26)
  const wired = rotor.wiring[p]
  const out = mod(idx(wired) - pos + ring, 26)
  return ALPHABET[out]
}

function backwardRotor(c, rotor, pos, ring) {
  const p = mod(idx(c) + pos - ring, 26)
  const wiredIndex = rotor.wiring.indexOf(ALPHABET[p])
  const out = mod(wiredIndex - pos + ring, 26)
  return ALPHABET[out]
}

export function enigmaTransform(text, {
  rotorL = 'I',
  rotorM = 'II',
  rotorR = 'III',
  posL = 'A',
  posM = 'A',
  posR = 'A',
  ringL = 'A',
  ringM = 'A',
  ringR = 'A',
  plugboard = ''
} = {}) {
  const t = onlyAZ(text)

  const L = ROTORS[rotorL], M = ROTORS[rotorM], R = ROTORS[rotorR]
  if (!L || !M || !R) throw new Error('Rotor harus salah satu: I, II, III')

  let pL = idx(posL), pM = idx(posM), pR = idx(posR)
  const rL = idx(ringL), rM = idx(ringM), rR = idx(ringR)

  let out = ''

  for (const ch0 of t) {
    // stepping (simple): right rotor always steps; middle steps on turnover; left steps if middle turns over
    const sR = step(pR, R); pR = sR.next
    if (sR.turnover) {
      const sM = step(pM, M); pM = sM.next
      if (sM.turnover) {
        const sL = step(pL, L); pL = sL.next
      }
    }

    // plugboard in
    let ch = applyPlugboard(ch0, plugboard)

    // forward through rotors (R -> M -> L)
    ch = forwardRotor(ch, R, pR, rR)
    ch = forwardRotor(ch, M, pM, rM)
    ch = forwardRotor(ch, L, pL, rL)

    // reflector
    ch = REFLECTOR_B[idx(ch)]

    // backward (L -> M -> R)
    ch = backwardRotor(ch, L, pL, rL)
    ch = backwardRotor(ch, M, pM, rM)
    ch = backwardRotor(ch, R, pR, rR)

    // plugboard out
    ch = applyPlugboard(ch, plugboard)

    out += ch
  }

  return out
}