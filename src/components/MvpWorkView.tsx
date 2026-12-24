import { useCallback, useEffect, useRef, useState } from "react"
import {
  ctaIsLink,
  resolveCta,
  type CtaKind,
  type MvpCassette,
  type Platform,
} from "../data/mvps"
import { buildWorkSlides, type WorkSlide } from "../data/workSlides"
import type { StationUi } from "./MvpStation"

const FOCUSABLE = 'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])'

function getFocusable(root: HTMLElement) {
  return Array.from(root.querySelectorAll<HTMLElement>(FOCUSABLE)).filter(
    (node) => !node.hasAttribute("disabled") && node.tabIndex !== -1,
  )
}

function ctaLabel(kind: CtaKind, copy: StationUi) {
  if (kind === "live") return copy.cta.live
  if (kind === "beta") return copy.cta.beta
  if (kind === "coming_soon") return copy.cta.comingSoon
  if (kind === "private") return copy.cta.private
  return copy.cta.pending
}

function tapeUrlHost(url: string) {
  try {
    return new URL(url).host
  } catch {
    return url
  }
}

function WorkSlideVisual({ mvp, slide }: { mvp: MvpCassette; slide: WorkSlide }) {
  if (slide.kind === "overview") {
    return (
      <div className="work-slide-visual work-slide-visual-hero">
        <p className="work-slide-kicker">{mvp.code}</p>
        <h3 className="work-slide-title">{mvp.title}</h3>
        <p className="work-slide-copy">{slide.body}</p>
        <ul className="work-slide-tags">
          {mvp.tags.map((tag) => (
            <li key={tag}>{tag}</li>
          ))}
        </ul>
      </div>
    )
  }

  if (slide.kind === "interface") {
    return (
      <div className="work-slide-visual work-slide-visual-ui">
        <div className="work-mock-bar" />
        <div className="work-mock-grid">
          <div className="work-mock-card work-mock-card-wide" />
          <div className="work-mock-card" />
          <div className="work-mock-card" />
          <div className="work-mock-card work-mock-card-tall" />
        </div>
        <p className="work-slide-caption">{slide.body}</p>
      </div>
    )
  }

  return (
    <div className="work-slide-visual work-slide-visual-stack">
      <p className="work-stack-line">{mvp.category}</p>
      <ul className="work-stack-list">
        {mvp.platforms.map((platform) => (
          <li key={platform}>{platform}</li>
        ))}
      </ul>
      <div className="work-stack-tags">
        {mvp.tags.map((tag) => (
          <span key={tag}>{tag}</span>
        ))}
      </div>
      <p className="work-slide-caption">{slide.body}</p>
    </div>
  )
}

interface MvpWorkViewProps {
  copy: StationUi
  mvps: MvpCassette[]
  index: number
  tune: "idle" | "in" | "out"
  onClose: () => void
  onChangeIndex: (index: number) => void
}

export default function MvpWorkView({ copy, mvps, index, tune, onClose, onChangeIndex }: MvpWorkViewProps) {
  const panel = copy.workPanel
  const mvp = mvps[index]
  const slides = buildWorkSlides(mvp, panel.slides, copy.platformLabels as Record<Platform, string>)
  const [slideIndex, setSlideIndex] = useState(0)
  const rootRef = useRef<HTMLDivElement>(null)
  const openerRef = useRef<HTMLElement | null>(null)

  const close = useCallback(() => {
    onClose()
  }, [onClose])

  useEffect(() => {
    setSlideIndex(0)
  }, [index])

  useEffect(() => {
    openerRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
  }, [])

  useEffect(() => {
    const root = rootRef.current
    if (!root) return
    const focusable = getFocusable(root)
    ;(focusable[0] ?? root)?.focus()

    function onKey(event: KeyboardEvent) {
      if (event.key === "Escape") {
        event.preventDefault()
        close()
        return
      }
      if (event.key === "ArrowLeft") {
        event.preventDefault()
        if (event.altKey) {
          onChangeIndex((index - 1 + mvps.length) % mvps.length)
          return
        }
        setSlideIndex((current) => (current - 1 + slides.length) % slides.length)
        return
      }
      if (event.key === "ArrowRight") {
        event.preventDefault()
        if (event.altKey) {
          onChangeIndex((index + 1) % mvps.length)
          return
        }
        setSlideIndex((current) => (current + 1) % slides.length)
      }
    }

    document.addEventListener("keydown", onKey)
    return () => {
      document.removeEventListener("keydown", onKey)
      openerRef.current?.focus()
    }
  }, [close, index, mvps.length, onChangeIndex, slides.length])

  if (!mvp) return null

  const kind = resolveCta(mvp)
  const label = ctaLabel(kind, copy)
  const slide = slides[slideIndex] ?? slides[0]
  const prevProject = (index - 1 + mvps.length) % mvps.length
  const nextProject = (index + 1) % mvps.length

  return (
    <div
      ref={rootRef}
      className={`work-stage ${tune === "in" ? "is-tune-in" : ""} ${tune === "out" ? "is-tune-out" : ""}`.trim()}
      role="dialog"
      aria-modal="true"
      aria-labelledby={`work-title-${mvp.id}`}
      tabIndex={-1}
      style={{ ["--work-accent" as string]: mvp.accentColor, ["--work-spine" as string]: mvp.spineColor }}
    >
      <div className="work-fx" aria-hidden="true">
        <div className="work-scan" />
        <div className="work-noise" />
      </div>
      <button type="button" className="work-backdrop" aria-label={panel.close} onClick={close} />

      <div className="work-crt">
        <header className="work-top">
          <div className="work-meta">
            <p>
              <span>[{panel.metaProduct}]</span> {mvp.title}
            </p>
            <p>
              <span>[{panel.metaCode}]</span> {mvp.code}
            </p>
            <p>
              <span>[{panel.metaStatus}]</span> {copy.status[mvp.status]}
            </p>
          </div>
          <button type="button" className="work-close" onClick={close}>
            {panel.close}
          </button>
        </header>

        <div className="work-hero">
          <p className="work-sim">{panel.simulated}</p>
          <h2 id={`work-title-${mvp.id}`} className="work-headline">
            {mvp.title}
          </h2>
          <p className="work-lead">{panel.sectionLead}</p>
        </div>

        <div className="work-browser" aria-label={panel.browserLabel}>
          <div className="work-browser-chrome">
            <span className="work-browser-dot" />
            <span className="work-browser-dot" />
            <span className="work-browser-dot" />
            <span className="work-browser-lock">{panel.browserSecure}</span>
            <span className="work-browser-url">{tapeUrlHost(mvp.url)}</span>
          </div>
          <div className="work-browser-screen">
            <div className="work-carousel">
              <button
                type="button"
                className="work-carousel-btn"
                onClick={() => setSlideIndex((current) => (current - 1 + slides.length) % slides.length)}
                aria-label={panel.prevSlide}
              >
                ←
              </button>
              <div className="work-carousel-panel" aria-live="polite">
                <p className="work-carousel-label">{slide.title}</p>
                <WorkSlideVisual mvp={mvp} slide={slide} />
              </div>
              <button
                type="button"
                className="work-carousel-btn"
                onClick={() => setSlideIndex((current) => (current + 1) % slides.length)}
                aria-label={panel.nextSlide}
              >
                →
              </button>
            </div>
            <WorkSlideDots count={slides.length} active={slideIndex} />
          </div>
        </div>

        <div className="work-details">
          <p className="work-summary">{mvp.summary}</p>
          <div className="work-detail-row">
            <p>
              <span className="work-detail-k">{copy.tagsLabel}</span>
              <span>{mvp.tags.join(" · ")}</span>
            </p>
            <p>
              <span className="work-detail-k">{copy.platformsLabel}</span>
              <span>{mvp.platforms.map((p) => copy.platformLabels[p]).join(" · ")}</span>
            </p>
          </div>
        </div>

        {ctaIsLink(kind) ? (
          <a
            href={mvp.url}
            target="_blank"
            rel="noopener noreferrer"
            className="work-cta work-cta-live"
          >
            {label} <span aria-hidden="true">↗</span>
            <span className="sr-only"> {copy.cta.newTab}</span>
          </a>
        ) : (
          <button type="button" className="work-cta work-cta-pending" aria-disabled="true">
            {label}
          </button>
        )}

        <footer className="work-foot">
          <button type="button" className="work-nav" onClick={() => onChangeIndex(prevProject)} aria-label={panel.prevProject}>
            ← {mvps[prevProject]?.code}
          </button>
          <button type="button" className="work-nav work-nav-center" onClick={close}>
            {panel.backToShelf}
          </button>
          <button type="button" className="work-nav" onClick={() => onChangeIndex(nextProject)} aria-label={panel.nextProject}>
            {mvps[nextProject]?.code} →
          </button>
        </footer>
      </div>
    </div>
  )
}

function WorkSlideDots({ count, active }: { count: number; active: number }) {
  return (
    <div className="work-dots" aria-hidden="true">
      {Array.from({ length: count }, (_, i) => (
        <span key={i} className={i === active ? "is-on" : ""} />
      ))}
    </div>
  )
}