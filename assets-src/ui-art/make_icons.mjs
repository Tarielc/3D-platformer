// Builds the site icons from one drawing: a floating isle with a star, above the cloud sea.
//
//   node assets-src/ui-art/make_icons.mjs
//
// Writes src/app/icon.svg (browsers that take SVG), src/app/favicon.ico (16/32/48 px)
// and src/app/apple-icon.png (180 px, full-bleed: iOS rounds the corners itself).
import { writeFileSync } from "node:fs"
import sharp from "sharp"

const star = (cx, cy, outer, inner) =>
    Array.from({ length: 10 }, (_, k) => {
        const a = ((-90 + 36 * k) * Math.PI) / 180
        const r = k % 2 ? inner : outer
        return `${(cx + r * Math.cos(a)).toFixed(2)},${(cy + r * Math.sin(a)).toFixed(2)}`
    }).join(" ")

function draw({ rounded }) {
    const frame = rounded ? `rx="14"` : ""
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#1e5bb0"/>
      <stop offset="0.5" stop-color="#5f9de6"/>
      <stop offset="0.82" stop-color="#ffc9a0"/>
      <stop offset="1" stop-color="#ffb27a"/>
    </linearGradient>
    <radialGradient id="glow" cx="0.5" cy="0.3" r="0.45">
      <stop offset="0" stop-color="#fff1c9" stop-opacity="0.75"/>
      <stop offset="1" stop-color="#fff1c9" stop-opacity="0"/>
    </radialGradient>
    <clipPath id="frame"><rect width="64" height="64" ${frame}/></clipPath>
  </defs>
  <g clip-path="url(#frame)">
    <rect width="64" height="64" fill="url(#sky)"/>
    <rect width="64" height="64" fill="url(#glow)"/>
    <!-- rock underside of the isle -->
    <path d="M14 36 L50 36 L45 44 L38 48 L32 57 L27 48 L19 44 Z" fill="#b77a45"/>
    <path d="M32 36 L50 36 L45 44 L38 48 L32 57 Z" fill="#8f5a30"/>
    <!-- grass top -->
    <rect x="11" y="28" width="42" height="11" rx="5.5" fill="#2a7a45"/>
    <rect x="11" y="28" width="42" height="8" rx="4" fill="#3ba55c"/>
    <rect x="16" y="30" width="15" height="2.6" rx="1.3" fill="#8be29c" opacity="0.8"/>
    <!-- cloud sea -->
    <g fill="#f4d9be">
      <circle cx="4" cy="62" r="9"/><circle cx="17" cy="61" r="8"/>
      <circle cx="47" cy="61" r="8"/><circle cx="60" cy="61" r="9"/>
    </g>
    <g fill="#fff8ec">
      <circle cx="4" cy="64" r="9"/><circle cx="17" cy="63.5" r="7.5"/><circle cx="30" cy="66" r="7"/>
      <circle cx="44" cy="63.5" r="7.5"/><circle cx="59" cy="64" r="9"/>
    </g>
    <!-- star -->
    <polygon points="${star(32, 15.5, 11, 4.8)}" fill="#ffc23d" stroke="#c2801a" stroke-width="2.2" stroke-linejoin="round"/>
    <polygon points="${star(30.6, 13.6, 3.2, 1.4)}" fill="#fff1c9" opacity="0.85"/>
  </g>
</svg>
`
}

const out = new URL("../../src/app/", import.meta.url)
const iconSvg = draw({ rounded: true })
writeFileSync(new URL("icon.svg", out), iconSvg)

const png = (svg, size) =>
    sharp(Buffer.from(svg), { density: (72 * size) / 64 * 4 }).resize(size, size).png().toBuffer()

writeFileSync(new URL("apple-icon.png", out), await png(draw({ rounded: false }), 180))

// .ico holding PNG entries (supported by every browser that still asks for favicon.ico).
const sizes = [16, 32, 48]
const images = await Promise.all(sizes.map((s) => png(iconSvg, s)))
const header = Buffer.alloc(6 + 16 * sizes.length)
header.writeUInt16LE(0, 0)
header.writeUInt16LE(1, 2)
header.writeUInt16LE(sizes.length, 4)
let offset = header.length
sizes.forEach((s, i) => {
    const e = 6 + 16 * i
    header.writeUInt8(s, e)
    header.writeUInt8(s, e + 1)
    header.writeUInt16LE(1, e + 4)
    header.writeUInt16LE(32, e + 6)
    header.writeUInt32LE(images[i].length, e + 8)
    header.writeUInt32LE(offset, e + 12)
    offset += images[i].length
})
writeFileSync(new URL("favicon.ico", out), Buffer.concat([header, ...images]))
console.log("wrote icon.svg, favicon.ico, apple-icon.png")
