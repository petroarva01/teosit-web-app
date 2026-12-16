import * as THREE from "three"

import { drawing, panel } from "../shapes"
import type { SceneObject } from "../stage"
import { buildPhone, logoColors, PHONE } from "./phone"

const PW = 512
const PH = 1085

type Context = CanvasRenderingContext2D

function box(
  c: Context,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  c.beginPath()
  c.roundRect(x, y, w, h, r)
}

/** The app's screen as a rough pencil sketch. */
function sketch(c: Context) {
  c.fillStyle = "rgba(20,14,46,0.82)"
  c.fillRect(0, 0, PW, PH)
  c.strokeStyle = "#cbb8ff"
  c.lineCap = "round"
  c.lineJoin = "round"
  // Every line is drawn twice, slightly off, like a quick hand
  const wobble = (i: number) => Math.sin(i * 12.9898) * 2.6
  const line = (...points: number[]) => {
    for (const pass of [0, 1]) {
      c.lineWidth = pass ? 2 : 3.5
      c.beginPath()
      for (let i = 0; i < points.length; i += 2) {
        c.lineTo(
          points[i] + wobble(points[i] + pass * 7 + i),
          points[i + 1] + wobble(points[i + 1] + pass * 3 + i)
        )
      }
      c.stroke()
    }
  }
  const rect = (x: number, y: number, w: number, h: number) =>
    line(x, y, x + w, y, x + w, y + h, x, y + h, x, y)
  rect(28, 90, 456, 505)
  line(52, 135, 210, 135)
  line(52, 165, 150, 165)
  rect(345, 115, 115, 42)
  for (const [radius, width] of [
    [172, 4],
    [138, 3],
  ]) {
    c.lineWidth = width
    for (const offset of [0, 3]) {
      c.beginPath()
      c.ellipse(256 + offset, 375, radius, radius - offset, 0.2, 0, 6.5)
      c.stroke()
    }
  }
  c.fillStyle = "#cbb8ff"
  c.font = "italic 54px 'Comic Sans MS', 'Bradley Hand', cursive"
  c.textAlign = "center"
  c.fillText("540 €", 256, 392)
  for (let i = 0; i < 3; i++) {
    const y = 680 + i * 92
    rect(28, y, 456, 74)
    rect(46, y + 18, 38, 38)
    line(104, y + 28, 260, y + 28)
    line(104, y + 50, 190, y + 50)
    line(380, y + 38, 460, y + 38)
  }
  rect(28, 972, 456, 74)
  for (let i = 0; i < 5; i++) rect(56 + i * 88, 990, 38, 38)
  // An arrow from one idea to the next
  line(190, 640, 330, 640, 312, 626)
  line(330, 640, 312, 654)
}

/** The same screen as a finished design, with frames and handles. */
function design(c: Context) {
  c.fillStyle = "rgba(245,242,255,0.94)"
  c.fillRect(0, 0, PW, PH)
  c.fillStyle = "#ffffff"
  box(c, 20, 80, 472, 520, 26)
  c.fill()
  c.fillStyle = "#1e1838"
  box(c, 46, 118, 170, 22, 8)
  c.fill()
  box(c, 345, 108, 118, 42, 12)
  c.fill()
  c.fillStyle = "#c9c2e2"
  box(c, 46, 152, 110, 14, 6)
  c.fill()
  const arc = (radius: number, color: string, end: number) => {
    c.lineCap = "round"
    c.lineWidth = 18
    c.strokeStyle = "#ece8f8"
    c.beginPath()
    c.arc(256, 370, radius, 0, Math.PI * 2)
    c.stroke()
    c.strokeStyle = color
    c.beginPath()
    c.arc(256, 370, radius, -Math.PI / 2, end, true)
    c.stroke()
  }
  arc(172, logoColors[1], Math.PI * 0.8)
  arc(142, logoColors[0], Math.PI * 0.68)
  c.fillStyle = "#1e1838"
  box(c, 166, 345, 180, 42, 12)
  c.fill()
  c.fillStyle = "#c9c2e2"
  box(c, 196, 402, 120, 14, 6)
  c.fill()
  for (let i = 0; i < 3; i++) {
    const y = 680 + i * 92
    c.fillStyle = "#ffffff"
    box(c, 20, y, 472, 78, 18)
    c.fill()
    c.fillStyle = logoColors[i]
    box(c, 40, y + 18, 42, 42, 12)
    c.fill()
    c.fillStyle = "#4b4468"
    box(c, 102, y + 20, 160, 15, 6)
    c.fill()
    c.fillStyle = "#c9c2e2"
    box(c, 102, y + 46, 90, 12, 6)
    c.fill()
    c.fillStyle = "#1e1838"
    box(c, 380, y + 28, 90, 20, 8)
    c.fill()
  }
  // The frame being edited
  c.strokeStyle = "#7c4dff"
  c.lineWidth = 4
  c.strokeRect(20, 80, 472, 520)
  for (const x of [20, 492]) {
    for (const y of [80, 600]) {
      c.fillStyle = "#ffffff"
      c.fillRect(x - 9, y - 9, 18, 18)
      c.strokeRect(x - 9, y - 9, 18, 18)
    }
  }
}

const code = [
  ["kw", "export function", "fn", " Budget", "tx", "() {"],
  ["kw", "  const", "tx", " { left, days } ="],
  ["fn", "    useBudget", "tx", "()"],
  [],
  ["kw", "  return", "tx", " ("],
  ["tx", "    <", "tag", "Screen", "tx", ">"],
  ["tx", "      <", "tag", "Header"],
  ["at", "        title", "tx", "=", "st", '"Budget"'],
  ["tx", "      />"],
  ["tx", "      <", "tag", "Ring"],
  ["at", "        value", "tx", "={left}"],
  ["at", "        days", "tx", "={days}"],
  ["at", "        animated"],
  ["tx", "      />"],
  ["tx", "      <", "tag", "Transactions"],
  ["at", "        onPress", "tx", "={open}"],
  ["tx", "      />"],
  ["tx", "    </", "tag", "Screen", "tx", ">"],
  ["tx", "  )"],
  ["tx", "}"],
  [],
  ["cm", "// ✓ 128 tests passed"],
]
const codeColors: Record<string, string> = {
  kw: "#c792ff",
  fn: "#7cc0ff",
  tx: "#d9d2f5",
  tag: "#f0abfc",
  at: "#8fb8ff",
  st: "#a5e8c0",
  cm: "#7fdca4",
}

function source(c: Context) {
  c.fillStyle = "rgba(10,7,24,0.9)"
  c.fillRect(0, 0, PW, PH)
  c.font = "600 24px ui-monospace, Menlo, Consolas, monospace"
  code.forEach((parts, row) => {
    let x = 34
    for (let i = 0; i < parts.length; i += 2) {
      c.fillStyle = codeColors[parts[i]]
      c.fillText(parts[i + 1], x, 110 + row * 42)
      x += c.measureText(parts[i + 1]).width
    }
  })
}

const { smoothstep, lerp } = THREE.MathUtils

/**
 * "How we work" in one object. Over the pinned scroll: a sketch, then the
 * design over it, then code and hardware behind, then it all closes into a
 * working phone.
 */
export function createLayers(
  loadTexture: (src: string) => Promise<THREE.Texture>,
  screen: string
): SceneObject {
  const root = new THREE.Group()
  const model = new THREE.Group()
  root.add(model)
  const phone = buildPhone()
  const [app, spare] = phone.screens
  app.transparent = true
  app.opacity = 0
  spare.opacity = 0
  model.add(phone.root)

  const geometry = panel(
    PHONE.width - 0.12,
    PHONE.height - 0.12,
    PHONE.radius - 0.06
  )
  const layer = (draw: (c: Context) => void, order: number) => {
    const map = drawing(PW, PH, draw)
    const material = new THREE.MeshBasicMaterial({
      map,
      transparent: true,
      side: THREE.DoubleSide,
      depthWrite: false,
      toneMapped: false,
    })
    material.addEventListener("dispose", () => map.dispose())
    const mesh = new THREE.Mesh(geometry, material)
    mesh.renderOrder = order
    model.add(mesh)
    return mesh
  }
  const codeLayer = layer(source, 2)
  const sketchLayer = layer(sketch, 3)
  const designLayer = layer(design, 4)

  const violet = new THREE.PointLight("#a855f7", 50)
  violet.position.set(4, 1.5, 3)
  const blue = new THREE.PointLight("#60a5fa", 40)
  blue.position.set(-4, 2.5, 2)
  root.add(violet, blue)

  // Follows the scroll with a little weight instead of jumping
  let p = -1
  return {
    root,
    distance: 13.4,
    ready: loadTexture(screen).then((map) => {
      app.map = map
      app.needsUpdate = true
    }),
    update({ dt, time, progress, halfWidth, spin, lean }) {
      p = p < 0 ? progress : p + (progress - p) * (1 - Math.exp(-9 * dt))
      const designed = smoothstep(p, 0.2, 0.36)
      const built = smoothstep(p, 0.44, 0.62)
      const closed = smoothstep(p, 0.72, 0.88)
      const live = smoothstep(p, 0.84, 0.92)
      const front = PHONE.depth / 2 + 0.02

      const place = (
        mesh: THREE.Mesh<THREE.BufferGeometry, THREE.MeshBasicMaterial>,
        z: number,
        shown: number,
        order: number
      ) => {
        mesh.position.z = lerp(z, front + order * 0.01, closed)
        mesh.material.opacity = shown * (1 - live)
        mesh.visible = mesh.material.opacity > 0.01
      }
      place(designLayer, lerp(3.2, 0.95 + built * 0.45, designed), designed, 3)
      place(sketchLayer, lerp(0, 0.5, built), 1, 2)
      place(codeLayer, lerp(-2.6, -0.45, built), built, 1)
      phone.root.visible = built > 0.01
      phone.root.scale.setScalar(Math.max(0.001, lerp(0.55, 1, built)))
      phone.root.position.z = lerp(lerp(-5, -1.45, built), 0, closed)
      app.opacity = live

      // Seen from the side while the layers are apart
      const apart = Math.max(designed * 0.7, built) * (1 - closed)
      model.rotation.y =
        spin -
        lerp(0.22, 0.78, apart) +
        closed * 0.02 +
        Math.sin(time * 0.6) * 0.07 +
        lean.x * 0.16
      model.rotation.x = lerp(0.05, 0.22, apart) + lean.y * 0.08
      model.rotation.z = lerp(0.04, 0, apart)
      model.position.y = Math.sin(time * 0.9) * 0.05
      model.position.x = -apart * 0.25
      model.scale.setScalar(Math.min(1.15, halfWidth / 1.9))
    },
  }
}
