import * as THREE from "three"

/** Rounded rectangle outline, centered on the origin. */
export function roundedRect(w: number, h: number, r: number) {
  const s = new THREE.Shape()
  const x = -w / 2
  const y = -h / 2
  s.moveTo(x + r, y)
  s.lineTo(x + w - r, y)
  s.absarc(x + w - r, y + r, r, -Math.PI / 2, 0)
  s.lineTo(x + w, y + h - r)
  s.absarc(x + w - r, y + h - r, r, 0, Math.PI / 2)
  s.lineTo(x + r, y + h)
  s.absarc(x + r, y + h - r, r, Math.PI / 2, Math.PI)
  s.lineTo(x, y + r)
  s.absarc(x + r, y + r, r, Math.PI, Math.PI * 1.5)
  return s
}

/** Flat rounded panel whose texture coordinates run 0–1 across it. */
export function panel(w: number, h: number, r: number) {
  const geometry = new THREE.ShapeGeometry(roundedRect(w, h, r), 16)
  const position = geometry.attributes.position
  const uv = geometry.attributes.uv
  for (let i = 0; i < position.count; i++) {
    uv.setXY(i, position.getX(i) / w + 0.5, position.getY(i) / h + 0.5)
  }
  return geometry
}

/** Solid rounded slab with soft edges, centered on the origin. */
export function slab(w: number, h: number, r: number, depth: number) {
  const bevel = Math.min(0.045, depth * 0.23)
  const geometry = new THREE.ExtrudeGeometry(
    roundedRect(w - bevel * 2, h - bevel * 2, Math.max(r - bevel, 0.01)),
    {
      depth: depth - bevel * 2,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 8,
      curveSegments: 24,
    }
  )
  geometry.center()
  return geometry
}

/** Triangle with rounded corners, `size` from the center to each corner. */
function triangle<T extends THREE.Path>(path: T, size: number, round: number) {
  const corners = [90, 210, 330].map((deg) => {
    const a = THREE.MathUtils.degToRad(deg)
    return new THREE.Vector2(Math.cos(a) * size, Math.sin(a) * size)
  })
  corners.forEach((corner, i) => {
    const previous = corners[(i + 2) % 3]
    const next = corners[(i + 1) % 3]
    const from = corner.clone().lerp(previous, round)
    const to = corner.clone().lerp(next, round)
    if (i === 0) path.moveTo(from.x, from.y)
    else path.lineTo(from.x, from.y)
    path.quadraticCurveTo(corner.x, corner.y, to.x, to.y)
  })
  path.closePath()
  return path
}

/** Hollow triangle, the building block of the logomark. */
export function triangleRing(size: number, thickness: number) {
  const shape = triangle(new THREE.Shape(), size, 0.06)
  // The inner corner sits twice the edge thickness from the outer one
  shape.holes.push(triangle(new THREE.Path(), size - thickness * 2, 0.04))
  return shape
}

/** Texture drawn on a 2D canvas. */
export function drawing(
  width: number,
  height: number,
  draw: (context: CanvasRenderingContext2D) => void
) {
  const canvas = document.createElement("canvas")
  canvas.width = width
  canvas.height = height
  draw(canvas.getContext("2d")!)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.anisotropy = 8
  return texture
}
