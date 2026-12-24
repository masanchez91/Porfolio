import { useEffect, useRef, useState } from "react"
import type { MvpCassette } from "../data/mvps"
import VhsCassette from "./VhsCassette"

interface VhsCarouselProps {
  mvps: MvpCassette[]
  activeIndex: number
  label: string
  posterAlt: string
  locked: boolean
  onSelect: (index: number) => void
  onOpenActive?: (index: number) => void
}

function mod(value: number, length: number) {
  return ((value % length) + length) % length
}

function wrappedOffset(index: number, position: number, length: number) {
  let offset = index - position
  const half = length / 2
  while (offset > half) offset -= length
  while (offset < -half) offset += length
  return offset
}

function nearestTarget(position: number, index: number, length: number) {
  const rounded = Math.round(position)
  let delta = index - mod(rounded, length)
  if (delta > length / 2) delta -= length
  if (delta < -length / 2) delta += length
  return rounded + delta
}

export default function VhsCarousel({
  mvps,
  activeIndex,
  label,
  posterAlt,
  locked,
  onSelect,
  onOpenActive,
}: VhsCarouselProps) {
  const length = mvps.length
  const positionRef = useRef(activeIndex)
  const targetRef = useRef(activeIndex)
  const frameRef = useRef(0)
  const wheelTimer = useRef(0)
  const drag = useRef<{ x: number; position: number; moved: boolean } | null>(null)
  const [position, setPosition] = useState(activeIndex)
  const [compact, setCompact] = useState(false)
  const [orbit, setOrbit] = useState({ radius: 860, step: 18.4 })
  const reduced = useRef(false)
  const onSelectRef = useRef(onSelect)
  const sentIndex = useRef(activeIndex)
  onSelectRef.current = onSelect
  const lockedRef = useRef(locked)
  lockedRef.current = locked
  const onOpenActiveRef = useRef(onOpenActive)
  onOpenActiveRef.current = onOpenActive

  useEffect(() => {
    reduced.current = window.matchMedia("(prefers-reduced-motion: reduce)").matches
    const media = window.matchMedia("(max-width: 1023px)")
    const sync = () => {
      const nextCompact = media.matches
      setCompact(nextCompact)
      setOrbit({
        radius: nextCompact
          ? Math.min(window.innerWidth * 1.22, 540)
          : Math.min(Math.max(window.innerWidth * 0.5, 880), 980),
        step: nextCompact ? 27 : 20.8,
      })
    }
    sync()
    media.addEventListener("change", sync)
    window.addEventListener("resize", sync)
    return () => {
      media.removeEventListener("change", sync)
      window.removeEventListener("resize", sync)
    }
  }, [])

  useEffect(() => {
    targetRef.current = nearestTarget(targetRef.current, activeIndex, length)
    if (reduced.current) {
      positionRef.current = targetRef.current
      setPosition(targetRef.current)
    }
  }, [activeIndex, length])

  useEffect(() => {
    const tick = () => {
      const target = targetRef.current
      const current = positionRef.current
      const next = reduced.current ? target : current + (target - current) * 0.12
      const settled = Math.abs(target - next) < 0.001
      positionRef.current = settled ? target : next
      setPosition((current) => (Math.abs(current - positionRef.current) < 0.0005 ? current : positionRef.current))
      if (settled) {
        const index = mod(Math.round(target), length)
        if (sentIndex.current !== index) {
          sentIndex.current = index
          onSelectRef.current(index)
        }
      }
      frameRef.current = window.requestAnimationFrame(tick)
    }
    frameRef.current = window.requestAnimationFrame(tick)
    return () => window.cancelAnimationFrame(frameRef.current)
  }, [length])

  useEffect(() => {
    function onWheel(event: WheelEvent) {
      if (lockedRef.current) return
      event.preventDefault()
      const delta = Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX
      targetRef.current += delta * 0.007
      window.clearTimeout(wheelTimer.current)
      wheelTimer.current = window.setTimeout(() => {
        targetRef.current = Math.round(targetRef.current)
      }, 140)
    }

    window.addEventListener("wheel", onWheel, { passive: false })
    return () => {
      window.removeEventListener("wheel", onWheel)
      window.clearTimeout(wheelTimer.current)
    }
  }, [])

  const settledIndex = mod(Math.round(position), length)

  return (
    <div
      className="vhs-stage"
      aria-label={label}
      style={{
        ["--orbit-radius" as string]: `${orbit.radius}px`,
        ["--tape-top" as string]: compact ? "42%" : "44%",
      }}
      onPointerDown={(event) => {
        if (locked) return
        drag.current = { x: event.clientX, position: targetRef.current, moved: false }
      }}
      onPointerMove={(event) => {
        if (!drag.current) return
        const dx = event.clientX - drag.current.x
        if (Math.abs(dx) > 6) {
          drag.current.moved = true
          event.currentTarget.setPointerCapture(event.pointerId)
        }
        if (!drag.current.moved) return
        const slot = compact ? 180 : 240
        targetRef.current = drag.current.position - dx / slot
      }}
      onPointerUp={() => {
        if (!drag.current) return
        if (drag.current.moved) targetRef.current = Math.round(targetRef.current)
        window.setTimeout(() => {
          drag.current = null
        }, 0)
      }}
      onPointerCancel={() => {
        drag.current = null
        targetRef.current = Math.round(targetRef.current)
      }}
    >
      {mvps.map((mvp, index) => {
        const offset = wrappedOffset(index, position, length)
        const distance = Math.abs(offset)
        const active = index === settledIndex && distance < 0.5
        const open = Math.max(0, 1 - distance / 0.62)
        const far = distance > (compact ? 1.45 : 2.35)
        const theta = (offset * orbit.step * Math.PI) / 180
        const x = Math.sin(theta) * orbit.radius
        const y = (1 - Math.cos(theta)) * orbit.radius
        const rotate = offset * orbit.step
        const scale = Math.max(0.7, 1 - Math.min(distance, 2.3) * 0.08)
        return (
          <button
            key={mvp.id}
            id={`tape-${mvp.id}`}
            type="button"
            aria-pressed={active}
            aria-hidden={far ? true : undefined}
            aria-label={`${mvp.code} ${mvp.title} ${mvp.category}`}
            className="vhs-tape"
            tabIndex={far ? -1 : 0}
            style={{
              zIndex: Math.round(20 - distance * 4),
              opacity: far ? 0 : Math.max(0.42, 1 - distance * 0.2),
              filter: `brightness(${Math.max(0.46, 1 - distance * 0.2)})`,
              pointerEvents: far ? "none" : "auto",
              transform: `translate(-50%, -50%) translate(${x}px, ${y}px) rotate(${rotate}deg) scale(${scale})`,
            }}
            onClick={() => {
              if (drag.current?.moved) return
              sentIndex.current = index
              if (active && index === activeIndex && onOpenActiveRef.current) {
                onOpenActiveRef.current(index)
                return
              }
              onSelect(index)
            }}
          >
            <VhsCassette
              mvp={mvp}
              alt={posterAlt.replace("{title}", mvp.title)}
              active={active}
              open={open}
            />
            <span className="sr-only">
              {mvp.code} {mvp.title} {mvp.category}
            </span>
          </button>
        )
      })}
    </div>
  )
}
