import * as THREE from "three"

import type { SceneObject } from "../stage"
import { glassBackdrop, glassTriangle } from "./logo"
import { buildPhone, slideshow } from "./phone"

type Orbit = {
  index: 0 | 1 | 2
  size: number
  /** Share of the visible half-width / half-height */
  x: number
  y: number
  z: number
  /** Direction the triangle leaves in while the hero scrolls away */
  away: [number, number, number]
  turn: [number, number]
}

// One in front of the phone, two behind it
const orbits: Orbit[] = [
  {
    index: 0,
    size: 0.62,
    x: -0.54,
    y: 0.64,
    z: -1.6,
    away: [-1.6, 1.4, -1],
    turn: [0.35, 0.5],
  },
  {
    index: 1,
    size: 0.78,
    x: -0.31,
    y: -0.5,
    z: 1.5,
    away: [-1.8, 0.4, 2],
    turn: [0.28, -0.4],
  },
  {
    index: 2,
    size: 0.7,
    x: 0.42,
    y: -0.24,
    z: 0.6,
    away: [1.9, 1.1, 1.4],
    turn: [-0.3, 0.45],
  },
]

/** Phone running our apps, with the logo's three triangles around it. */
export function createHero(
  loadTexture: (src: string) => Promise<THREE.Texture>,
  screens: string[]
): SceneObject {
  const root = new THREE.Group()
  const phone = buildPhone()
  root.add(phone.root)
  const violet = new THREE.PointLight("#a855f7", 50)
  violet.position.set(4, 1.5, 2)
  const blue = new THREE.PointLight("#60a5fa", 40)
  blue.position.set(-4, 2.5, 1.5)
  root.add(violet, blue, glassBackdrop())

  const triangles = orbits.map((orbit) => {
    const mesh = glassTriangle(orbit.index, orbit.size)
    root.add(mesh)
    return mesh
  })

  let play: ((dt: number) => void) | undefined
  const ready = Promise.all(screens.map(loadTexture)).then((textures) => {
    play = slideshow(phone.screens, textures)
  })

  return {
    root,
    distance: 10.2,
    idle: 0.4,
    ready,
    update({ dt, time, exit, halfWidth, halfHeight, spin, lean }) {
      play?.(dt)
      const p = phone.root
      p.rotation.y =
        spin - 0.32 + Math.sin(time * 0.6) * 0.3 + lean.x * 0.3 + exit * 0.7
      p.rotation.x = 0.04 + lean.y * 0.12 + exit * 0.25
      p.rotation.z = 0.07
      p.position.y = Math.sin(time * 0.9) * 0.06

      // On a narrow screen the triangles stay near the edges of the phone
      const reach = Math.min(halfWidth, 3.9)
      triangles.forEach((mesh, i) => {
        const o = orbits[i]
        const bob = Math.sin(time * 0.7 + i * 2.1) * 0.12
        mesh.position.set(
          o.x * reach + o.away[0] * exit + lean.x * o.z * 0.12,
          o.y * halfHeight + bob + o.away[1] * exit - lean.y * o.z * 0.1,
          o.z + o.away[2] * exit
        )
        mesh.rotation.set(
          Math.sin(time * o.turn[0] + i) * 0.5 + exit * 1.2,
          time * o.turn[1] + spin * 0.5 + exit * 2,
          Math.sin(time * 0.4 + i * 1.3) * 0.2
        )
      })
    },
  }
}

type Pose = { x: number; y: number; z: number; turn: number; tilt: number }

const duo: Pose[] = [
  { x: -0.75, y: -0.1, z: 0.5, turn: 0, tilt: 0.06 },
  { x: 0.95, y: 0.2, z: -0.9, turn: 0, tilt: -0.12 },
]
const trio: Pose[] = [
  { x: 0, y: 0, z: 0.7, turn: 0, tilt: 0 },
  { x: -2.15, y: -0.2, z: -0.6, turn: 0.42, tilt: 0.07 },
  { x: 2.15, y: -0.2, z: -0.6, turn: -0.42, tilt: -0.07 },
]

/** Two or three phones showing one app; they fan out as they appear. */
export function createPhones(
  loadTexture: (src: string) => Promise<THREE.Texture>,
  screens: string[]
): SceneObject {
  const root = new THREE.Group()
  const group = new THREE.Group()
  const three = screens.length > 2
  const poses = three ? trio : duo
  const phones = screens.map(() => {
    const phone = buildPhone()
    group.add(phone.root)
    return phone
  })
  const violet = new THREE.PointLight("#a855f7", 50)
  violet.position.set(4, 1.5, 2)
  root.add(group, violet)
  let age = 0
  return {
    root,
    distance: 11.4,
    ready: Promise.all(screens.map(loadTexture)).then((textures) =>
      textures.forEach((map, i) => {
        phones[i].screens[0].map = map
        phones[i].screens[0].needsUpdate = true
      })
    ),
    update({ dt, time, halfWidth, spin, lean }) {
      age += dt
      const open = 1 - Math.exp(-2.4 * age)
      group.scale.setScalar(Math.min(1, halfWidth / (three ? 3.5 : 2.2)))
      group.rotation.y =
        spin +
        (three ? 0 : -0.3) +
        Math.sin(time * 0.5) * (three ? 0.1 : 0.16) +
        lean.x * 0.25
      group.rotation.x = 0.06 + lean.y * 0.1
      phones.forEach((phone, i) => {
        const pose = poses[i]
        phone.root.position.set(
          pose.x * open,
          pose.y + Math.sin(time * 0.8 + i * 1.8) * 0.07,
          pose.z
        )
        phone.root.rotation.set(0, pose.turn * open, pose.tilt * open)
      })
    },
  }
}
