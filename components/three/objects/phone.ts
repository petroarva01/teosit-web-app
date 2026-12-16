import * as THREE from "three"

import { panel, slab, triangleRing } from "../shapes"

export const PHONE = { width: 2, height: 4.24, radius: 0.32, depth: 0.2 }

const { width: W, height: H, radius: R, depth: D } = PHONE
const FRONT = D / 2

export const logoColors = ["#60a5fa", "#a855f7", "#f0abfc"] as const

/** How long each app stays on screen, and the cross-fade between two */
const HOLD_SECONDS = 4
const FADE_SECONDS = 0.7

/** Phone with the logomark on its back. Screens start empty (black). */
export function buildPhone() {
  const root = new THREE.Group()
  const back = new THREE.Group()
  back.rotation.y = Math.PI
  root.add(back)
  const add = (
    parent: THREE.Group,
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0
  ) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    parent.add(mesh)
    return mesh
  }

  const metal = new THREE.MeshStandardMaterial({
    color: "#a99bdc",
    metalness: 1,
    roughness: 0.22,
  })
  add(root, slab(W, H, R, D), metal)

  // Power and volume buttons
  const button = (h: number) => new THREE.BoxGeometry(0.04, h, 0.07)
  add(root, button(0.5), metal, W / 2 + 0.008, 0.7)
  add(root, button(0.32), metal, -W / 2 - 0.008, 0.95)
  add(root, button(0.32), metal, -W / 2 - 0.008, 0.52)

  // Front: black glass, two stacked screens for the cross-fade, camera pill
  const black = new THREE.MeshBasicMaterial({ color: "#050409" })
  add(root, panel(W - 0.07, H - 0.07, R - 0.035), black, 0, 0, FRONT + 0.002)
  const screenGeometry = panel(W - 0.17, H - 0.17, R - 0.085)
  const screens = [0, 1].map((i) => {
    const material = new THREE.MeshBasicMaterial({
      transparent: i > 0,
      opacity: 1 - i,
      toneMapped: false,
    })
    add(root, screenGeometry, material, 0, 0, FRONT + 0.005 + i * 0.002)
    return material
  })
  const pill = add(
    root,
    panel(0.5, 0.135, 0.067),
    new THREE.MeshBasicMaterial({ color: "#050409", transparent: true }),
    0,
    H / 2 - 0.22,
    FRONT + 0.01
  )
  pill.renderOrder = 1

  // Back: matte glass, cameras and the logomark
  const glass = new THREE.MeshPhysicalMaterial({
    color: "#2a2058",
    metalness: 0.4,
    roughness: 0.45,
    clearcoat: 1,
    clearcoatRoughness: 0.12,
  })
  add(back, panel(W - 0.08, H - 0.08, R - 0.04), glass, 0, 0, FRONT + 0.002)
  const lens = new THREE.MeshPhysicalMaterial({
    color: "#07060d",
    roughness: 0.08,
    clearcoat: 1,
  })
  const rim = new THREE.CylinderGeometry(0.23, 0.23, 0.07, 48)
  rim.rotateX(Math.PI / 2)
  for (const y of [1.6, 1.05]) {
    add(back, rim, metal, -0.58, y, FRONT + 0.03)
    add(
      back,
      new THREE.CircleGeometry(0.185, 48),
      lens,
      -0.58,
      y,
      FRONT + 0.067
    )
  }
  const mark = new THREE.ShapeGeometry(triangleRing(0.3, 0.025))
  const spots = [
    [0, 0.16],
    [-0.29, -0.34],
    [0.29, -0.34],
  ]
  spots.forEach(([x, y], i) => {
    const material = new THREE.MeshBasicMaterial({
      color: logoColors[i],
      toneMapped: false,
    })
    add(back, mark, material, x, y, FRONT + 0.004)
  })

  return { root, screens }
}

/** Cross-fades through a list of screens, one every few seconds. */
export function slideshow(
  [bottom, top]: THREE.MeshBasicMaterial[],
  textures: THREE.Texture[]
) {
  let current = 0
  let held = 0
  bottom.map = textures[0]
  top.map = textures[1 % textures.length]
  bottom.needsUpdate = true
  top.needsUpdate = true
  return (dt: number) => {
    held += dt
    const fade = THREE.MathUtils.clamp(
      (held - HOLD_SECONDS) / FADE_SECONDS,
      0,
      1
    )
    top.opacity = fade
    if (fade < 1) return
    current = (current + 1) % textures.length
    held = 0
    bottom.map = textures[current]
    top.map = textures[(current + 1) % textures.length]
    top.opacity = 0
  }
}
