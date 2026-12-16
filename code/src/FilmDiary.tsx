import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react"
import { gsap } from "gsap"
import { Draggable } from "gsap/Draggable"
import { memories, type Memory } from "./memoryData"

type FilmDiaryProps = {
  onBack: () => void
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max)

export default function FilmDiary({ onBack }: FilmDiaryProps) {
  const [activeIndex, setActiveIndex] = useState(0)
  const [previewPhoto, setPreviewPhoto] = useState<string | null>(null)
  const [reducedMotion, setReducedMotion] = useState(() =>
    typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  )
  const activeIndexRef = useRef(0)
  const trackRef = useRef<HTMLDivElement>(null)
  const viewportRef = useRef<HTMLDivElement>(null)
  const draggableRef = useRef<Draggable[] | null>(null)
  const snapPointsRef = useRef<number[]>([])
  const dragSampleRef = useRef({ x: 0, time: 0, velocity: 0 })
  const previewTriggerRef = useRef<HTMLButtonElement | null>(null)
  const previewCloseRef = useRef<HTMLButtonElement>(null)
  const previewDialogRef = useRef<HTMLDivElement>(null)

  const getDuration = useCallback(() => (reducedMotion ? 0 : 0.38), [reducedMotion])

  const getNearestIndex = useCallback((x: number) => {
    const points = snapPointsRef.current
    if (!points.length) return 0

    return points.reduce(
      (nearest, point, index) =>
        Math.abs(point - x) < Math.abs(points[nearest] - x) ? index : nearest,
      0,
    )
  }, [])

  const goTo = useCallback(
    (requestedIndex: number) => {
      const index = clamp(requestedIndex, 0, memories.length - 1)
      const targetX = snapPointsRef.current[index] ?? 0
      const track = trackRef.current

      activeIndexRef.current = index
      setActiveIndex(index)
      if (track) {
        const draggable = draggableRef.current?.[0]
        gsap.to(track, {
          x: targetX,
          duration: getDuration(),
          ease: "power2.out",
          overwrite: true,
          onUpdate: () => draggable?.update(),
          onComplete: () => draggable?.update(),
        })
      }
    },
    [getDuration],
  )

  const settleDrag = useCallback(() => {
    const draggable = draggableRef.current?.[0]
    const x = draggable?.x ?? 0
    const now = performance.now()
    const sample = dragSampleRef.current
    const elapsed = now - sample.time
    const releaseVelocity = elapsed > 4 ? (x - sample.x) / (elapsed / 1000) : 0
    const velocity = !reducedMotion && elapsed < 120
      ? Math.abs(releaseVelocity) > 5 ? releaseVelocity : sample.velocity
      : 0
    const projectedX = x + velocity * (reducedMotion ? 0 : 0.18)
    const minX = Math.min(...snapPointsRef.current)
    const index = getNearestIndex(clamp(projectedX, minX, 0))
    goTo(index)
  }, [getNearestIndex, goTo, reducedMotion])

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)")
    const updateMotionPreference = () => setReducedMotion(mediaQuery.matches)

    updateMotionPreference()
    mediaQuery.addEventListener("change", updateMotionPreference)
    return () => mediaQuery.removeEventListener("change", updateMotionPreference)
  }, [])

  useLayoutEffect(() => {
    const track = trackRef.current
    const viewport = viewportRef.current
    if (!track || !viewport) return

    const calculateSnapPoints = () => {
      const viewportWidth = viewport.clientWidth
      const trackWidth = track.scrollWidth
      const minX = Math.min(0, viewportWidth - trackWidth)
      const frames = Array.from(track.querySelectorAll<HTMLElement>("[data-index]"))

      snapPointsRef.current = frames.map((frame) => {
        const centeredX = viewportWidth / 2 - (frame.offsetLeft + frame.offsetWidth / 2)
        return clamp(centeredX, minX, 0)
      })

      draggableRef.current?.[0]?.applyBounds({ minX, maxX: 0 })
      goTo(activeIndexRef.current)
    }

    const draggableOptions: Draggable.Vars = {
      type: "x",
      bounds: { minX: 0, maxX: 0 },
      allowNativeTouchScrolling: false,
      edgeResistance: 0.85,
      onDragStart: () => {
        const x = draggableRef.current?.[0]?.x ?? 0
        dragSampleRef.current = { x, time: performance.now(), velocity: 0 }
      },
      onDrag: () => {
        const x = draggableRef.current?.[0]?.x ?? 0
        const now = performance.now()
        const sample = dragSampleRef.current
        const elapsed = now - sample.time
        if (elapsed > 0) {
          dragSampleRef.current = {
            x,
            time: now,
            velocity: (x - sample.x) / (elapsed / 1000),
          }
        }
      },
      onDragEnd: settleDrag,
    }

    gsap.registerPlugin(Draggable)
    draggableRef.current = Draggable.create(track, draggableOptions)
    calculateSnapPoints()

    const resizeObserver = new ResizeObserver(calculateSnapPoints)
    resizeObserver.observe(viewport)
    resizeObserver.observe(track)

    return () => {
      resizeObserver.disconnect()
      draggableRef.current?.forEach((instance) => instance.kill())
      draggableRef.current = null
      gsap.killTweensOf(track)
    }
  }, [getNearestIndex, goTo, settleDrag])

  useEffect(() => {
    if (!previewPhoto) return

    const focusDialog = () => previewCloseRef.current?.focus()
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setPreviewPhoto(null)
        window.requestAnimationFrame(() => previewTriggerRef.current?.focus())
        return
      }

      if (event.key !== "Tab") return
      const dialog = previewDialogRef.current
      if (!dialog) return

      const focusable = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])',
        ),
      )
      if (!focusable.length) return

      const first = focusable[0]
      const last = focusable[focusable.length - 1]
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault()
        last.focus()
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault()
        first.focus()
      }
    }

    document.addEventListener("keydown", handleKeyDown)
    window.requestAnimationFrame(focusDialog)
    return () => document.removeEventListener("keydown", handleKeyDown)
  }, [previewPhoto])

  const openPreview = (photo: string, trigger: HTMLButtonElement) => {
    previewTriggerRef.current = trigger
    setPreviewPhoto(photo)
  }

  const closePreview = () => {
    setPreviewPhoto(null)
    window.requestAnimationFrame(() => previewTriggerRef.current?.focus())
  }

  const activeMemory: Memory = memories[activeIndex]

  return (
    <section className="film-diary" aria-label="我们的胶卷回忆日记">
      <div className="film-leak" aria-hidden="true" />
      <div className="film-dust" aria-hidden="true" />
      <header className="film-diary-header">
        <div>
          <p className="film-diary-eyebrow">ONE YEAR, FRAME BY FRAME</p>
          <h1>Our Story ♡</h1>
          <p className="film-diary-subtitle">— 记录我们的日常胶卷 —</p>
        </div>
        <button className="film-diary-back" type="button" onClick={onBack}>
          <span aria-hidden="true">←</span> 回到信笺
        </button>
      </header>

      <div className="film-diary-main">
        <div className="film-camera" aria-hidden="true">
          <img
            className="film-camera-asset"
            src="/assets/film-camera-roll.png"
            alt=""
            draggable={false}
          />
        </div>

        <div className="film-viewport" ref={viewportRef} aria-label="月份回忆胶卷">
          <div className="film-track" ref={trackRef}>
            <div className="film-sprockets film-sprockets-top" aria-hidden="true" />
            {memories.map((memory, index) => (
              <article className={`film-frame ${index === activeIndex ? "is-active" : ""}`} data-index={index} key={memory.month}>
                <button
                  className="film-frame-button"
                  type="button"
                  onClick={(event) => openPreview(memory.photos[0], event.currentTarget)}
                  aria-label={`查看${memory.month}${memory.title}的照片`}
                >
                  <span className="film-frame-mount">
                    <img
                      className="film-frame-image"
                      src={memory.photos[0]}
                      alt={`${memory.month}，${memory.title}`}
                      draggable={false}
                    />
                  </span>
                  <span className="film-frame-caption">{memory.month}</span>
                </button>
              </article>
            ))}
            <div className="film-sprockets film-sprockets-bottom" aria-hidden="true" />
          </div>
        </div>

        <aside className="film-diary-note" key={activeMemory.month} aria-live="polite">
          <p className="film-note-kicker">{activeMemory.month}</p>
          <h2>{activeMemory.title}</h2>
          <p className="film-note-copy">{activeMemory.note}</p>
          <p className="film-note-meta">
            {activeMemory.date && <span>{activeMemory.date}</span>}
            {activeMemory.location && <span>{activeMemory.location}</span>}
          </p>
        </aside>
      </div>

      <nav className="film-diary-navigation" aria-label="回忆月份导航">
        <button type="button" onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} aria-label="上一个月">
          ← 上一格
        </button>
        <div className="film-diary-dots">
          {memories.map((memory, index) => (
            <button
              className={index === activeIndex ? "is-active" : ""}
              type="button"
              key={memory.month}
              onClick={() => goTo(index)}
              aria-label={`跳转到${memory.month}`}
              aria-current={index === activeIndex ? "step" : undefined}
            />
          ))}
        </div>
        <button type="button" onClick={() => goTo(activeIndex + 1)} disabled={activeIndex === memories.length - 1} aria-label="下一个月">
          下一格 →
        </button>
      </nav>

      {previewPhoto && (
        <div className="film-photo-preview" role="dialog" aria-modal="true" aria-label="照片预览" onClick={closePreview}>
          <div className="film-photo-preview-card" ref={previewDialogRef} onClick={(event) => event.stopPropagation()}>
            <button className="film-photo-preview-close" ref={previewCloseRef} type="button" onClick={closePreview} aria-label="关闭照片预览">
              ×
            </button>
            <img src={previewPhoto} alt={`${activeMemory.month}，${activeMemory.title}`} />
          </div>
        </div>
      )}
    </section>
  )
}
