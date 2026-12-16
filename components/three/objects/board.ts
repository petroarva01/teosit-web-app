import * as THREE from "three"

import { drawing, panel, slab, triangleRing } from "../shapes"
import type { SceneObject } from "../stage"
import { logoColors } from "./phone"

const SIZE = 3.3
const PIXELS = 1024

type Point = [number, number]

/** Tracks from the chip to the edge, in board units: out, diagonal, out. */
function tracks() {
  const list: Point[][] = []
  for (let side = 0; side < 4; side++) {
    for (let i = -4; i <= 4; i++) {
      const start = i * 0.1
      const end = i * 0.31
      const bend = 0.72 + (4 - Math.abs(i)) * 0.06
      const reach = [1.5, 1.25, 1.42][Math.abs(i * 2 + side) % 3]
      const points: Point[] = [
        [0.5, start],
        [bend, start],
        [bend + Math.abs(end - start), end],
        [Math.max(reach, bend + Math.abs(end - start) + 0.08), end],
      ]
      list.push(
        points.map(([x, y]) => {
          const angle = (side * Math.PI) / 2
          return [
            x * Math.cos(angle) - y * Math.sin(angle),
            x * Math.sin(angle) + y * Math.cos(angle),
          ]
        })
      )
    }
  }
  return list
}

/** Point at `t` (0–1) along a track. */
function along(points: Point[], t: number): Point {
  const lengths = points
    .slice(1)
    .map(([x, y], i) => Math.hypot(x - points[i][0], y - points[i][1]))
  let rest = t * lengths.reduce((a, b) => a + b, 0)
  for (let i = 0; i < lengths.length; i++) {
    if (rest <= lengths[i] || i === lengths.length - 1) {
      const k = Math.min(1, rest / lengths[i])
      const [ax, ay] = points[i]
      const [bx, by] = points[i + 1]
      return [ax + (bx - ax) * k, ay + (by - ay) * k]
    }
    rest -= lengths[i]
  }
  return points[0]
}

/** Circuit board with a glowing chip; light runs from it along the tracks. */
export function createBoard(): SceneObject {
  const root = new THREE.Group()
  // Everything is laid out flat in x/y, then tipped back
  const board = new THREE.Group()
  root.add(board)
  const paths = tracks()

  const map = drawing(PIXELS, PIXELS, (c) => {
    c.fillStyle = "#120d29"
    c.fillRect(0, 0, PIXELS, PIXELS)
    const px = (v: number) => (v / SIZE + 0.5) * PIXELS
    paths.forEach((points, i) => {
      c.strokeStyle = logoColors[i % 3]
      c.globalAlpha = 0.6
      c.lineWidth = 5
      c.lineJoin = "round"
      c.beginPath()
      for (const [x, y] of points) c.lineTo(px(x), PIXELS - px(y))
      c.stroke()
      const [x, y] = points[points.length - 1]
      c.globalAlpha = 0.9
      c.beginPath()
      c.arc(px(x), PIXELS - px(y), 9, 0, Math.PI * 2)
      c.stroke()
    })
  })
  const add = (
    geometry: THREE.BufferGeometry,
    material: THREE.Material,
    x = 0,
    y = 0,
    z = 0
  ) => {
    const mesh = new THREE.Mesh(geometry, material)
    mesh.position.set(x, y, z)
    board.add(mesh)
    return mesh
  }
  const metal = new THREE.MeshStandardMaterial({
    color: "#b3a5e6",
    metalness: 1,
    roughness: 0.25,
  })
  const dark = new THREE.MeshPhysicalMaterial({
    color: "#1b1438",
    metalness: 0.4,
    roughness: 0.3,
    clearcoat: 1,
  })
  add(slab(SIZE, SIZE, 0.22, 0.14), metal)
  const face = new THREE.MeshPhysicalMaterial({
    map,
    emissiveMap: map,
    emissive: "#ffffff",
    emissiveIntensity: 0.45,
    roughness: 0.4,
    clearcoat: 1,
    clearcoatRoughness: 0.2,
  })
  face.addEventListener("dispose", () => map.dispose())
  add(panel(SIZE - 0.06, SIZE - 0.06, 0.19), face, 0, 0, 0.072)

  // Small parts in the corners, where no track runs
  const part = slab(0.34, 0.2, 0.03, 0.1)
  const tall = new THREE.CylinderGeometry(0.1, 0.1, 0.24, 28)
  tall.rotateX(Math.PI / 2)
  for (const [sx, sy] of [
    [1, 1],
    [-1, 1],
    [-1, -1],
    [1, -1],
  ]) {
    add(part, dark, sx * 1.36, sy * 1.42, 0.12)
    add(tall, metal, sx * 1.02, sy * 1.42, 0.19)
  }

  // The chip: metal carrier, dark lid and the logomark lit from inside
  add(slab(1.06, 1.06, 0.08, 0.12), metal, 0, 0, 0.13)
  add(slab(0.92, 0.92, 0.07, 0.16), dark, 0, 0, 0.22)
  const mark = new THREE.ShapeGeometry(triangleRing(0.19, 0.02))
  const marks = [
    [0, 0.12],
    [-0.18, -0.2],
    [0.18, -0.2],
  ].map(([x, y], i) => {
    const material = new THREE.MeshBasicMaterial({
      color: logoColors[i],
      toneMapped: false,
    })
    add(mark, material, x, y, 0.305)
    return material
  })
  const base = logoColors.map((color) => new THREE.Color(color))

  // Pulses of light, one per track
  const glow = drawing(64, 64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32)
    g.addColorStop(0, "rgba(255,255,255,1)")
    g.addColorStop(0.25, "rgba(255,255,255,0.7)")
    g.addColorStop(1, "rgba(255,255,255,0)")
    c.fillStyle = g
    c.fillRect(0, 0, 64, 64)
  })
  const dot = new THREE.PlaneGeometry(0.26, 0.26)
  const pulses = paths.map((points, i) => {
    const material = new THREE.MeshBasicMaterial({
      map: glow,
      color: logoColors[i % 3],
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      toneMapped: false,
    })
    material.addEventListener("dispose", () => glow.dispose())
    return { points, material, mesh: add(dot, material, 0, 0, 0.09) }
  })

  const violet = new THREE.PointLight("#a855f7", 30)
  violet.position.set(3, 2, 3)
  const blue = new THREE.PointLight("#60a5fa", 25)
  blue.position.set(-3, 2.5, 2)
  root.add(violet, blue)

  return {
    root,
    distance: 9.6,
    ready: Promise.resolve(),
    update({ time, halfWidth, spin, lean }) {
      board.scale.setScalar(Math.min(1, halfWidth / 2.2))
      root.rotation.set(
        -0.85 + lean.y * 0.12,
        0,
        0.6 + spin + Math.sin(time * 0.4) * 0.15 + lean.x * 0.2
      )
      board.position.z = Math.sin(time * 0.8) * 0.05
      pulses.forEach(({ points, material, mesh }, i) => {
        const t = (time * 0.35 + ((i * 7) % 11) / 11) % 1
        const [x, y] = along(points, t)
        mesh.position.x = x
        mesh.position.y = y
        material.opacity = Math.sin(t * Math.PI)
      })
      marks.forEach((material, i) =>
        material.color
          .copy(base[i])
          .multiplyScalar(1.05 + Math.sin(time * 2 + i * 2.1) * 0.25)
      )
    },
  }
}
