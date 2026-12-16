import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react"
import FilmDiary from "./FilmDiary"

const TRANSITION_MS = 4100
const LETTER_MESSAGE = ["今天是，", "我们在一起", "一周年。"]

type PetalStyle = CSSProperties & Record<`--${string}`, string>

function seeded(seed: number) {
  return () => {
    seed = (seed * 16807) % 2147483647
    return (seed - 1) / 2147483646
  }
}

function createPetals(): PetalStyle[] {
  const random = seeded(20251)
  const colors = ["#f7cfd1", "#efb7bd", "#fce3de", "#e9a4ad", "#f8d8d4"]

  return Array.from({ length: 34 }, (_, index) => {
    const fromLeft = index % 2 === 0
    const x0 = fromLeft ? -12 : 112
    const x1 = fromLeft ? 112 : -12
    const y0 = -8 + random() * 65
    const y1 = y0 + 35 + random() * 48

    return {
      "--x0": `${x0}cqw`,
      "--y0": `${y0}cqh`,
      "--xm": `${44 + random() * 18}cqw`,
      "--ym": `${(y0 + y1) / 2 + (random() - 0.5) * 16}cqh`,
      "--x1": `${x1}cqw`,
      "--y1": `${y1}cqh`,
      "--size": `${8 + random() * 9}px`,
      "--delay": `${550 + index * 58 + random() * 420}ms`,
      "--duration": `${1800 + random() * 1200}ms`,
      "--rotate": `${random() * 180}deg`,
      "--color": colors[index % colors.length],
    }
  })
}

function HeartIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M12 20.2 3.9 12.7C-.5 8.5 5.8 2.1 10 6.5L12 8.6l2-2.1c4.2-4.4 10.5 2 6.1 6.2Z" />
    </svg>
  )
}

function MusicIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M9 17.6a3.1 3.1 0 1 1-2-2.9V6.2l11-2.4v10.8a3.1 3.1 0 1 1-2-2.9V7.5L9 9Z" />
    </svg>
  )
}

function DogRabbitMark() {
  return (
    <img
      className="envelope-pets"
      src="/assets/dog-rabbit-lineart.png"
      alt=""
      aria-hidden="true"
      draggable={false}
    />
  )
}

export default function App() {
  const [opened, setOpened] = useState(false)
  const [storyReady, setStoryReady] = useState(false)
  const [noteVisible, setNoteVisible] = useState(false)
  const [showFilmDiary, setShowFilmDiary] = useState(false)
  const storyStartRef = useRef<HTMLButtonElement>(null)
  const diaryWasShownRef = useRef(false)
  const petals = useMemo(createPetals, [])

  useEffect(() => {
    if (showFilmDiary) {
      diaryWasShownRef.current = true
    } else if (diaryWasShownRef.current) {
      diaryWasShownRef.current = false
      storyStartRef.current?.focus()
    }
  }, [showFilmDiary])

  const openEnvelope = () => {
    if (opened) return
    setOpened(true)
    window.setTimeout(() => setStoryReady(true), TRANSITION_MS)
  }

  return (
    <main className="device-preview">
      <div className="phone-shell">
        {!showFilmDiary && <section
            className={`storybook ${opened ? "scene-active" : ""} ${storyReady ? "story-ready" : ""}`}
            aria-label="我们的周年纪念"
          >
        <div className="night-background" />
        <div className="warm-background" />
        <div className="ambient-glow" />

        <button className="music-button" type="button" aria-label="播放背景音乐">
          <MusicIcon />
        </button>

        <header className="opening-copy">
          <p className="eyebrow">写给</p>
          <h1>我最喜欢的人</h1>
          <p className="subtitle">我为你准备了一份小小的心意</p>
        </header>

        <div className="envelope-stage" aria-hidden="true">
          <div className="envelope-back" />
          <div className="flap-back" />
          <article className="letter">
            <p>
              {LETTER_MESSAGE.map((line) => (
                <span key={line}>{line}</span>
              ))}
            </p>
            <HeartIcon />
          </article>
          <div className="flap-front" />
          <div className="envelope-pocket">
            <div className="pocket-left" />
            <div className="pocket-right" />
            <div className="pocket-bottom" />
            <DogRabbitMark />
            <div className="envelope-blossoms" aria-hidden="true">
              <i /><i /><i /><i /><i />
            </div>
          </div>
          <div className="seal"><HeartIcon /></div>
          <img
            className="closed-envelope-art"
            src="/assets/envelope-closed.png"
            alt=""
            draggable={false}
          />
        </div>

        <div className="opening-actions">
          <button className="open-button" type="button" onClick={openEnvelope} disabled={opened}>
            <span>轻触开启</span>
            <HeartIcon />
          </button>
          <p>一封只属于你的信</p>
        </div>

        <div className="petal-layer" aria-hidden="true">
          {petals.map((style, index) => (
            <i className="petal" style={style} key={index} />
          ))}
        </div>

        <div className="story-actions">
          <button
            className="story-start"
            ref={storyStartRef}
            type="button"
            onClick={() => {
              setNoteVisible(false)
              setShowFilmDiary(true)
            }}
            disabled={!storyReady}
          >
            <span>开启我们的故事</span>
            <span aria-hidden="true">→</span>
          </button>
        </div>

        {noteVisible && (
          <div className="story-note" role="dialog" aria-modal="true" aria-label="我们的故事">
            <button type="button" className="note-close" onClick={() => setNoteVisible(false)} aria-label="关闭">
              ×
            </button>
            <p className="note-kicker">第一章</p>
            <h2>我们的故事，才刚刚开始。</h2>
            <p>谢谢你，让平凡的每一天都变得值得纪念。</p>
          </div>
        )}
          </section>}
        {showFilmDiary && (
          <div className="scene-fade">
            <FilmDiary onBack={() => setShowFilmDiary(false)} />
          </div>
        )}
      </div>
    </main>
  )
}
