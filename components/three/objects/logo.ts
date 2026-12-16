import * as THREE from "three"

import { triangleRing } from "../shapes"
import type { SceneObject } from "../stage"
import { logoColors } from "./phone"

/** Tinted glass that bends whatever is behind it. */
export function glass(color: string) {
  return new THREE.MeshPhysicalMaterial({
    color: "#ffffff",
    roughness: 0.04,
    transmission: 1,
    thickness: 0.45,
    ior: 1.5,
    attenuationColor: color,
    attenuationDistance: 1.3,
    iridescence: 1,
    iridescenceIOR: 1.3,
    iridescenceThicknessMinimum: 120,
    iridescenceThicknessMaximum: 420,
    clearcoat: 1,
    clearcoatRoughness: 0.03,
    envMapIntensity: 2.2,
    specularIntensity: 1,
  })
}

/** One hollow glass triangle from the logomark, in its logo color. */
export function glassTriangle(index: 0 | 1 | 2, size = 1) {
  const bevel = 0.055 * size
  const geometry = new THREE.ExtrudeGeometry(triangleRing(size, 0.12 * size), {
    depth: 0.2 * size,
    bevelThickness: bevel,
    bevelSize: bevel,
    bevelSegments: 6,
    curveSegments: 12,
  })
  // Center the depth only: the shape already turns around its middle
  geometry.translate(0, 0, -0.1 * size)
  return new THREE.Mesh(geometry, glass(logoColors[index]))
}

/**
 * What the glass sees behind it. On a transparent canvas three.js bends
 * plain white, which turns glass into pastel plastic. This plane is drawn
 * only into that "behind the glass" picture and never on the canvas itself.
 */
export function glassBackdrop() {
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = 256
  const context = canvas.getContext("2d")!
  context.fillStyle = "#4a3a8c"
  context.fillRect(0, 0, 256, 256)
  context.filter = "blur(7px)"
  // Streaks of light, like the page's own rays
  logoColors.forEach((color, i) => {
    context.fillStyle = color
    for (let x = 14 + i * 28; x < 256; x += 84) {
      context.globalAlpha = 0.95
      context.save()
      context.translate(x, 128)
      context.rotate(0.35 - i * 0.3)
      context.fillRect(-9, -190, 18, 380)
      context.restore()
    }
  })
  const map = new THREE.CanvasTexture(canvas)
  map.colorSpace = THREE.SRGBColorSpace
  const material = new THREE.MeshBasicMaterial({
    map,
    depthWrite: false,
    toneMapped: false,
  })
  const mesh = new THREE.Mesh(new THREE.PlaneGeometry(20, 20), material)
  mesh.position.z = -5
  mesh.renderOrder = -1
  mesh.onBeforeRender = (renderer) => {
    material.colorWrite = renderer.getRenderTarget() !== null
  }
  material.addEventListener("dispose", () => map.dispose())
  return mesh
}

const logoSpots = [
  [0, 0.98],
  [-0.98, -0.72],
  [0.98, -0.72],
] as const

/** The whole logomark in glass, slowly turning. */
export function createLogo(): SceneObject {
  const root = new THREE.Group()
  const mark = new THREE.Group()
  const triangles = logoSpots.map(([x, y], i) => {
    const mesh = glassTriangle(i as 0 | 1 | 2, 1.02)
    mesh.position.set(x, y, 0)
    mark.add(mesh)
    return mesh
  })
  const violet = new THREE.PointLight("#a855f7", 40)
  violet.position.set(4, 1, 3)
  root.add(mark, violet, glassBackdrop())
  return {
    root,
    distance: 9.4,
    ready: Promise.resolve(),
    update({ time, halfWidth, progress, spin, lean }) {
      mark.scale.setScalar(Math.min(1, halfWidth / 2.2))
      mark.rotation.y =
        spin + Math.sin(time * 0.5) * 0.55 + lean.x * 0.3 + (0.5 - progress)
      mark.rotation.x = 0.1 + Math.sin(time * 0.37) * 0.12 + lean.y * 0.15
      mark.position.y = -0.05 + Math.sin(time * 0.8) * 0.06
      // The three parts breathe in and out of the mark
      triangles.forEach((mesh, i) => {
        mesh.position.z = Math.sin(time * 0.6 + i * 2.1) * 0.22
      })
    },
  }
}

/** Three triangles circling together, joined by links: one team. */
export function createTeam(): SceneObject {
  const root = new THREE.Group()
  const ring = new THREE.Group()
  const RADIUS = 1.28
  const triangles = [0, 1, 2].map((i) => {
    const mesh = glassTriangle(i as 0 | 1 | 2, 0.86)
    const angle = (i / 3) * Math.PI * 2
    mesh.position.set(Math.cos(angle) * RADIUS, 0, Math.sin(angle) * RADIUS)
    ring.add(mesh)
    return mesh
  })
  const pulse = new THREE.SphereGeometry(0.075, 20, 14)
  const links = triangles.map((from, i) => {
    const to = triangles[(i + 1) % 3]
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(
        new THREE.LineCurve3(from.position, to.position),
        1,
        0.018,
        8
      ),
      new THREE.MeshBasicMaterial({ color: "#8f7bd6", toneMapped: false })
    )
    const light = new THREE.Mesh(
      pulse,
      new THREE.MeshBasicMaterial({ color: "#ffffff", toneMapped: false })
    )
    ring.add(tube, light)
    return { from: from.position, to: to.position, light }
  })
  const violet = new THREE.PointLight("#a855f7", 40)
  violet.position.set(4, 1, 3)
  root.add(ring, violet, glassBackdrop())
  return {
    root,
    distance: 9.6,
    ready: Promise.resolve(),
    update({ time, halfWidth, spin, lean }) {
      ring.scale.setScalar(Math.min(1, halfWidth / 2.3))
      const turn = spin + time * 0.35 + lean.x * 0.3
      ring.rotation.set(0.5 + lean.y * 0.15, turn, 0, "XYZ")
      // Each one keeps facing the visitor while the ring turns
      triangles.forEach((mesh, i) => {
        mesh.rotation.y = -turn + Math.sin(time * 0.6 + i * 2) * 0.45
      })
      links.forEach(({ from, to, light }, i) =>
        light.position.lerpVectors(
          from,
          to,
          0.5 - Math.cos(time * 1.1 + i * 1.4) * 0.5
        )
      )
    },
  }
}
