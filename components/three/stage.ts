import * as THREE from "three"

/** What an object gets on every frame. */
export type Frame = {
  /** Seconds since the last frame, capped so a stall never causes a jump */
  dt: number
  /** Runs only while the object idles or is hovered; drives the swaying */
  time: number
  /**
   * 0 as the object enters at the bottom, 1 once it has left at the top.
   * Inside a pinned section (`data-track`): 0–1 across the pinned scroll.
   */
  progress: number
  /** 0 while the section's top is on screen, 1 once it has scrolled past */
  exit: number
  /** Half of the visible area, in world units, at the object's depth */
  halfWidth: number
  halfHeight: number
  /** Turn from dragging, in radians; eases back to a full turn */
  spin: number
  /** Mouse position across the window, -1 to 1, smoothed; 0 when at rest */
  lean: { x: number; y: number }
}

export type SceneObject = {
  root: THREE.Object3D
  /** Camera distance: larger makes the object smaller */
  distance: number
  /**
   * How much it moves on its own, 0 to 1. By default it rests, so it never
   * competes with the text next to it, and wakes up under the mouse.
   */
  idle?: number
  /** Resolves once textures are in */
  ready: Promise<unknown>
  update: (frame: Frame) => void
}

type View = {
  canvas: HTMLCanvasElement
  /** The pinned section around the canvas, if any */
  track: Element | null
  context: CanvasRenderingContext2D
  object: SceneObject
  scene: THREE.Scene
  camera: THREE.PerspectiveCamera
  visible: boolean
  ready: boolean
  width: number
  height: number
  time: number
  /** 0 at rest, 1 fully awake; eases between the two */
  energy: number
  hovered: boolean
  spin: number
  velocity: number
  drag: { id: number; x: number } | null
  onFail: () => void
}

const FOV = 28
/** Upper limit for one view's drawing size, in device pixels */
const MAX_PIXELS = 3_400_000

/**
 * Studio lighting as an environment map: dark room, a few soft boxes in the
 * logo colors. It is what the metal and glass reflect.
 */
function studio(renderer: THREE.WebGLRenderer) {
  const room = new THREE.Scene()
  room.background = new THREE.Color("#0b0914")
  const box = (
    color: string,
    intensity: number,
    position: [number, number, number],
    size: [number, number]
  ) => {
    const mesh = new THREE.Mesh(
      new THREE.PlaneGeometry(...size),
      new THREE.MeshBasicMaterial({
        color: new THREE.Color(color).multiplyScalar(intensity),
        side: THREE.DoubleSide,
      })
    )
    mesh.position.set(...position)
    mesh.lookAt(0, 0, 0)
    room.add(mesh)
  }
  box("#ffffff", 9, [0, 7, 2], [7, 2.2])
  box("#ffffff", 5, [2.5, 2, 7], [1.2, 5])
  box("#a855f7", 13, [7, 1, 0], [3, 7])
  box("#60a5fa", 12, [-7, 2, 1], [2.4, 7])
  box("#f0abfc", 8, [-3, -5, 4], [5, 1.6])
  box("#6d3fe0", 6, [0, 0, -8], [10, 5])
  const generator = new THREE.PMREMGenerator(renderer)
  const target = generator.fromScene(room, 0.03)
  generator.dispose()
  room.traverse((o) => {
    if (o instanceof THREE.Mesh) {
      o.geometry.dispose()
      o.material.dispose()
    }
  })
  return target.texture
}

/**
 * The site's only WebGL context. Every 3D object on a page is a view with
 * its own 2D canvas; the stage draws the visible ones and copies each
 * picture over. Views therefore scroll with the page like any other image.
 */
class Stage {
  readonly renderer: THREE.WebGLRenderer
  private environment: THREE.Texture
  private views = new Set<View>()
  private loader = new THREE.TextureLoader()
  private textures = new Map<string, Promise<THREE.Texture>>()
  private pointer = { x: 0, y: 0 }
  private lean = { x: 0, y: 0 }
  private raf = 0
  private last = 0

  constructor() {
    this.renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true })
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.setScissorTest(true)
    this.environment = studio(this.renderer)
    this.renderer.domElement.addEventListener("webglcontextlost", () => {
      for (const view of this.views) view.onFail()
    })
    window.addEventListener(
      "pointermove",
      (e) => {
        if (e.pointerType !== "mouse") return
        this.pointer.x = (e.clientX / window.innerWidth) * 2 - 1
        this.pointer.y = (e.clientY / window.innerHeight) * 2 - 1
      },
      { passive: true }
    )
    document.addEventListener("visibilitychange", () => this.schedule())
  }

  /** Loaded once and shared by every object that shows it. */
  texture(src: string) {
    let texture = this.textures.get(src)
    if (!texture) {
      texture = this.loader.loadAsync(src).then((t) => {
        t.colorSpace = THREE.SRGBColorSpace
        t.anisotropy = this.renderer.capabilities.getMaxAnisotropy()
        // Upload now, so the first time it shows doesn't stutter
        this.renderer.initTexture(t)
        return t
      })
      this.textures.set(src, texture)
    }
    return texture
  }

  add({
    canvas,
    handle,
    object,
    onReady,
    onFail,
  }: {
    canvas: HTMLCanvasElement
    /** Element that can be grabbed to turn the object */
    handle: HTMLElement | null
    object: SceneObject
    onReady: () => void
    onFail: () => void
  }) {
    const scene = new THREE.Scene()
    scene.environment = this.environment
    scene.add(object.root)
    const view: View = {
      canvas,
      track: canvas.closest("[data-track]"),
      context: canvas.getContext("2d")!,
      object,
      scene,
      camera: new THREE.PerspectiveCamera(FOV, 1, 0.1, 60),
      visible: false,
      ready: false,
      width: 0,
      height: 0,
      time: 0,
      energy: object.idle ?? 0,
      hovered: false,
      spin: 0,
      velocity: 0,
      drag: null,
      onFail,
    }
    this.views.add(view)

    const resize = new ResizeObserver(() => this.resize(view))
    resize.observe(canvas)
    this.resize(view)
    const visibility = new IntersectionObserver(([entry]) => {
      view.visible = entry.isIntersecting
      this.schedule()
    })
    visibility.observe(canvas)

    const down = (e: PointerEvent) => {
      if (e.button !== 0) return
      view.drag = { id: e.pointerId, x: e.clientX }
      handle?.setPointerCapture(e.pointerId)
    }
    const move = (e: PointerEvent) => {
      if (view.drag?.id !== e.pointerId) return
      view.velocity = (e.clientX - view.drag.x) * 0.011
      view.spin += view.velocity
      view.drag.x = e.clientX
    }
    const up = () => {
      view.drag = null
    }
    const enter = (e: PointerEvent) => {
      view.hovered = e.pointerType === "mouse"
    }
    const leave = () => {
      view.hovered = false
    }
    handle?.addEventListener("pointerenter", enter)
    handle?.addEventListener("pointerleave", leave)
    handle?.addEventListener("pointerdown", down)
    handle?.addEventListener("pointermove", move)
    handle?.addEventListener("pointerup", up)
    handle?.addEventListener("pointercancel", up)

    let removed = false
    // Shaders compile in the background, so the page never stalls on them
    const prepared = object.ready.then(() =>
      removed ? undefined : this.renderer.compileAsync(scene, view.camera)
    )
    prepared.then(
      () => {
        if (removed) return
        view.ready = true
        this.draw(view, 0)
        this.schedule()
        onReady()
      },
      () => {
        if (!removed) onFail()
      }
    )

    return () => {
      removed = true
      this.views.delete(view)
      resize.disconnect()
      visibility.disconnect()
      handle?.removeEventListener("pointerenter", enter)
      handle?.removeEventListener("pointerleave", leave)
      handle?.removeEventListener("pointerdown", down)
      handle?.removeEventListener("pointermove", move)
      handle?.removeEventListener("pointerup", up)
      handle?.removeEventListener("pointercancel", up)
      object.root.traverse((o) => {
        if (!(o instanceof THREE.Mesh)) return
        o.geometry.dispose()
        for (const m of [o.material].flat()) m.dispose()
      })
    }
  }

  private resize(view: View) {
    const { clientWidth: w, clientHeight: h } = view.canvas
    if (!w || !h) return
    // Always 2, so thin glass edges stay smooth on ordinary monitors too
    const ratio = Math.min(2, Math.sqrt(MAX_PIXELS / (w * h)))
    view.width = Math.round(w * ratio)
    view.height = Math.round(h * ratio)
    view.canvas.width = view.width
    view.canvas.height = view.height
    view.camera.aspect = w / h
    view.camera.position.z = view.object.distance
    view.camera.updateProjectionMatrix()

    // The shared buffer is as large as the largest view
    let width = 1
    let height = 1
    for (const v of this.views) {
      width = Math.max(width, v.width)
      height = Math.max(height, v.height)
    }
    const { domElement } = this.renderer
    if (domElement.width !== width || domElement.height !== height) {
      this.renderer.setSize(width, height, false)
    }
    // Resizing cleared the picture
    if (view.ready) this.draw(view, 0)
  }

  private draw(view: View, dt: number) {
    const { canvas, object, camera, width, height } = view
    if (!width) return
    if (!view.drag) {
      view.spin += view.velocity
      view.velocity *= Math.exp(-4 * dt)
      // Once a throw slows down, ease to the nearest full turn
      if (Math.abs(view.velocity) < 0.02) {
        const front = Math.round(view.spin / (Math.PI * 2)) * Math.PI * 2
        view.spin += (front - view.spin) * (1 - Math.exp(-2.2 * dt))
      }
    }
    const energy = view.hovered || view.drag ? 1 : (object.idle ?? 0)
    view.energy += (energy - view.energy) * (1 - Math.exp(-3 * dt))
    view.time += dt * view.energy
    const rect = canvas.getBoundingClientRect()
    const screen = window.innerHeight
    const pinned = view.track?.getBoundingClientRect()
    const halfHeight =
      Math.tan(THREE.MathUtils.degToRad(FOV / 2)) * object.distance
    object.update({
      dt,
      time: view.time,
      progress: THREE.MathUtils.clamp(
        pinned
          ? -pinned.top / Math.max(1, pinned.height - screen)
          : (screen - rect.top) / (screen + rect.height),
        0,
        1
      ),
      exit: THREE.MathUtils.clamp(-rect.top / rect.height, 0, 1),
      halfHeight,
      halfWidth: halfHeight * camera.aspect,
      spin: view.spin,
      lean: { x: this.lean.x * view.energy, y: this.lean.y * view.energy },
    })
    const { renderer } = this
    renderer.setViewport(0, 0, width, height)
    renderer.setScissor(0, 0, width, height)
    renderer.render(view.scene, camera)
    view.context.clearRect(0, 0, width, height)
    // WebGL's origin is the bottom-left corner of the shared buffer
    view.context.drawImage(
      renderer.domElement,
      0,
      renderer.domElement.height - height,
      width,
      height,
      0,
      0,
      width,
      height
    )
  }

  /** Runs only while something 3D is on screen and the tab is in front. */
  private schedule() {
    const active =
      !document.hidden && [...this.views].some((v) => v.visible && v.ready)
    if (active && !this.raf) {
      this.last = performance.now()
      this.raf = requestAnimationFrame(this.tick)
    } else if (!active && this.raf) {
      cancelAnimationFrame(this.raf)
      this.raf = 0
    }
  }

  private tick = (now: number) => {
    const dt = Math.min((now - this.last) / 1000, 0.05)
    this.last = now
    const follow = 1 - Math.exp(-5 * dt)
    this.lean.x += (this.pointer.x - this.lean.x) * follow
    this.lean.y += (this.pointer.y - this.lean.y) * follow
    for (const view of this.views) {
      if (view.visible && view.ready) this.draw(view, dt)
    }
    this.raf = 0
    if (!document.hidden && [...this.views].some((v) => v.visible && v.ready)) {
      this.raf = requestAnimationFrame(this.tick)
    }
  }
}

let stage: Stage | null = null

/** Throws when the browser can't create a WebGL context. */
export function getStage() {
  stage ??= new Stage()
  return stage
}
