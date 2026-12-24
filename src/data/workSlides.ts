import type { MvpCassette, Platform } from "./mvps"

export type WorkSlideKind = "overview" | "interface" | "stack"

export interface WorkSlide {
  id: string
  kind: WorkSlideKind
  title: string
  body: string
}

export interface WorkSlideLabels {
  overview: string
  interface: string
  stack: string
}

export function buildWorkSlides(
  mvp: MvpCassette,
  labels: WorkSlideLabels,
  platformLabels: Record<Platform, string>,
): WorkSlide[] {
  const platforms = mvp.platforms.map((p) => platformLabels[p]).join(" · ")
  const tagLine = mvp.tags.slice(0, 4).join(" / ")

  return [
    {
      id: `${mvp.id}-overview`,
      kind: "overview",
      title: labels.overview,
      body: mvp.summary,
    },
    {
      id: `${mvp.id}-interface`,
      kind: "interface",
      title: labels.interface,
      body: `${mvp.title} · ${mvp.category}`,
    },
    {
      id: `${mvp.id}-stack`,
      kind: "stack",
      title: labels.stack,
      body: `${platforms} — ${tagLine}`,
    },
  ]
}