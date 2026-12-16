import * as THREE from "three"

import { drawing, panel, slab, triangleRing } from "../shapes"
import type { SceneObject } from "../stage"
import { buildPhone, logoColors } from "./phone"

const W = 3.4
const D = 2.3
const LID = 2.2
const CLOSED = Math.PI / 2
const OPEN = -0.28

/** Keyboard and trackpad, drawn as one picture over the whole deck. */
function deckTexture() {
  return drawing(1020, 690, (c) => {
    c.fillStyle = "#211a3d"
    c.fillRect(0, 0, 1020, 690)
    c.fillStyle = "#0d0a1a"
    c.beginPath()
    c.roundRect(70, 60, 880, 345, 18)
    c.fill()
    const rows = [14, 14, 13, 12]
    const key = (x: number, y: number, w: number) => {
      c.fillStyle = "#2b2350"
      c.beginPath()
      c.roundRect(x, y, w, 54, 9)
      c.fill()
    }
    rows.forEach((count, row) => {
      const w = (860 - (count - 1) * 8) / count
      for (let i = 0; i < count; i++) key(80 + i * (w + 8), 72 + row * 65, w)
    })
    let x = 80
    for (const w of [62, 62, 62, 74, 324, 74, 62, 84]) {
      key(x, 332, w)
      x += w + 8
    }
    c.fillStyle = "#191331"
    c.strokeStyle = "#3b3166"
    c.lineWidth = 2
    c.beginPath()
    c.roundRect(340, 435, 340, 215, 16)
    c.fill()
    c.stroke()
  })
}

/** Laptop whose lid is set with `open`: 0 is shut, 1 is open. */
export function buildLaptop() {
  const root = new THREE.Group()
  const metal = new THREE.MeshStandardMaterial({
    color: "#9d90cf",
    metalness: 1,
    roughness: 0.3,
  })
  const base = new THREE.Mesh(slab(W, D, 0.16, 0.12), metal)
  base.rotation.x = -Math.PI / 2
  const deckMap = deckTexture()
  const deck = new THREE.Mesh(
    panel(W - 0.06, D - 0.06, 0.14),
    new THREE.MeshStandardMaterial({
      map: deckMap,
      metalness: 0.35,
      roughness: 0.55,
    })
  )
  deck.material.addEventListener("dispose", () => deckMap.dispose())
  deck.rotation.x = -Math.PI / 2
  deck.position.y = 0.062

  const lid = new THREE.Group()
  lid.position.set(0, 0.085, -D / 2 + 0.03)
  const shell = new THREE.Mesh(slab(W, LID, 0.16, 0.07), metal)
  shell.position.y = LID / 2
  const bezel = new THREE.Mesh(
    panel(W - 0.04, LID - 0.04, 0.14),
    new THREE.MeshBasicMaterial({ color: "#050409" })
  )
  bezel.position.set(0, LID / 2, 0.037)
  const screen = new THREE.Mesh(
    panel(3.2, 2, 0.07),
    new THREE.MeshBasicMaterial({ color: "#000000", toneMapped: false })
  )
  screen.position.set(0, LID / 2 + 0.02, 0.041)
  lid.add(shell, bezel, screen)

  const mark = new THREE.ShapeGeometry(triangleRing(0.22, 0.02))
  ;[
    [0, 0.12],
    [-0.21, -0.25],
    [0.21, -0.25],
  ].forEach(([x, y], i) => {
    const mesh = new THREE.Mesh(
      mark,
      new THREE.MeshBasicMaterial({ color: logoColors[i], toneMapped: false })
    )
    mesh.rotation.y = Math.PI
    mesh.position.set(x, LID / 2 + y, -0.038)
    lid.add(mesh)
  })
  root.add(base, deck, lid)

  return {
    root,
    show(map: THREE.Texture) {
      screen.material.map = map
      screen.material.needsUpdate = true
    },
    open(amount: number) {
      lid.rotation.x = THREE.MathUtils.lerp(CLOSED, OPEN, amount)
      // The display wakes up once the lid is halfway
      screen.material.color.setScalar(
        THREE.MathUtils.smoothstep(amount, 0.35, 0.85)
      )
    },
  }
}

/** Laptop that opens while its section scrolls into view. */
export function createLaptop(
  loadTexture: (src: string) => Promise<THREE.Texture>,
  src: string,
  /** Already open, for small spaces */
  alwaysOpen = false
): SceneObject {
  const root = new THREE.Group()
  const laptop = buildLaptop()
  root.add(laptop.root)
  const light = new THREE.PointLight("#a855f7", 40)
  light.position.set(3.5, 3, 2.5)
  root.add(light)
  return {
    root,
    distance: alwaysOpen ? 9.6 : 8.6,
    ready: loadTexture(src).then(laptop.show),
    update({ time, progress, halfWidth, spin, lean }) {
      laptop.open(
        alwaysOpen ? 1 : THREE.MathUtils.smoothstep(progress, 0.12, 0.42)
      )
      const l = laptop.root
      l.scale.setScalar(Math.min(1, halfWidth / 2.2))
      l.position.y = -0.85 + Math.sin(time * 0.8) * 0.04
      l.rotation.y =
        spin -
        0.38 +
        Math.sin(time * 0.45) * 0.1 +
        lean.x * 0.2 +
        (alwaysOpen ? 0 : (0.5 - progress) * 0.5)
      l.rotation.x = 0.24 + lean.y * 0.08
    },
  }
}

/** Laptop that opens on its own, with the mobile version next to it. */
export function createLaptopAndPhone(
  loadTexture: (src: string) => Promise<THREE.Texture>,
  laptopScreen: string,
  phoneScreen: string
): SceneObject {
  const root = new THREE.Group()
  const group = new THREE.Group()
  const laptop = buildLaptop()
  laptop.root.position.set(-0.55, -1, 0)
  laptop.root.scale.setScalar(1.25)
  const phone = buildPhone()
  phone.root.scale.setScalar(0.52)
  phone.root.rotation.set(0, -0.25, -0.05)
  group.add(laptop.root, phone.root)
  const light = new THREE.PointLight("#a855f7", 40)
  light.position.set(3.5, 3, 2.5)
  root.add(group, light)
  let age = 0
  return {
    root,
    distance: 9.2,
    ready: Promise.all([
      loadTexture(laptopScreen).then(laptop.show),
      loadTexture(phoneScreen).then((map) => {
        phone.screens[0].map = map
        phone.screens[0].needsUpdate = true
      }),
    ]),
    update({ dt, time, halfWidth, spin, lean }) {
      age += dt
      laptop.open(THREE.MathUtils.smoothstep(age, 0.3, 1.9))
      group.scale.setScalar(Math.min(1, halfWidth / 3))
      group.rotation.y =
        spin + 0.12 + Math.sin(time * 0.45) * 0.1 + lean.x * 0.2
      group.rotation.x = 0.2 + lean.y * 0.08
      phone.root.position.set(1.95, -0.12 + Math.sin(time * 0.9) * 0.06, 1.15)
    },
  }
}
