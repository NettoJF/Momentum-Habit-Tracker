// Gera resources/icon.png e build/icon.png (alvo em tons de chocolate) sem dependências.
import { mkdirSync, writeFileSync } from 'node:fs'
import { crc32, deflateSync } from 'node:zlib'

const SIZE = 512
const SAMPLES = 3
const hex = (value) => [1, 3, 5].map((i) => parseInt(value.slice(i, i + 2), 16))
const [dark, cream, orange] = ['#38240d', '#fdfbd4', '#c05800'].map(hex)

function colorAt(x, y) {
  const dx = Math.max(Math.abs(x - 0.5) - 0.28, 0)
  const dy = Math.max(Math.abs(y - 0.5) - 0.28, 0)
  if (Math.hypot(dx, dy) > 0.2) return null
  const r = Math.hypot(x - 0.5, y - 0.5)
  if (r < 0.1) return orange
  if (r < 0.17) return dark
  if (r < 0.235) return cream
  if (r < 0.295) return dark
  if (r < 0.36) return cream
  return dark
}

const raw = Buffer.alloc((SIZE * 4 + 1) * SIZE)
for (let y = 0; y < SIZE; y++) {
  for (let x = 0; x < SIZE; x++) {
    const sum = [0, 0, 0]
    let hits = 0
    for (let sy = 0; sy < SAMPLES; sy++) {
      for (let sx = 0; sx < SAMPLES; sx++) {
        const color = colorAt((x + (sx + 0.5) / SAMPLES) / SIZE, (y + (sy + 0.5) / SAMPLES) / SIZE)
        if (!color) continue
        hits++
        color.forEach((channel, i) => (sum[i] += channel))
      }
    }
    const offset = y * (SIZE * 4 + 1) + 1 + x * 4
    if (hits) sum.forEach((channel, i) => (raw[offset + i] = Math.round(channel / hits)))
    raw[offset + 3] = Math.round((hits / SAMPLES ** 2) * 255)
  }
}

function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type), data])
  const length = Buffer.alloc(4)
  length.writeUInt32BE(data.length)
  const crc = Buffer.alloc(4)
  crc.writeUInt32BE(crc32(body))
  return Buffer.concat([length, body, crc])
}
const header = Buffer.alloc(13)
header.writeUInt32BE(SIZE, 0)
header.writeUInt32BE(SIZE, 4)
header.set([8, 6, 0, 0, 0], 8)
const png = Buffer.concat([
  Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
  chunk('IHDR', header),
  chunk('IDAT', deflateSync(raw)),
  chunk('IEND', Buffer.alloc(0))
])
for (const folder of ['resources', 'build']) {
  mkdirSync(folder, { recursive: true })
  writeFileSync(`${folder}/icon.png`, png)
}
