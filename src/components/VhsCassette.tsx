import { useEffect, useState } from "react"
import type { MvpCassette } from "../data/mvps"

interface VhsCassetteProps {
  mvp: MvpCassette
  alt: string
  active: boolean
  open?: number
  brandLabel?: string
}

export default function VhsCassette({
  mvp,
  alt,
  active,
  open = active ? 1 : 0,
  brandLabel = "HOLY CODE",
}: VhsCassetteProps) {
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [mvp.previewImage])

  const showImage = Boolean(mvp.previewImage) && !imageFailed
  const titleWords = mvp.title.split(/\s+/).filter(Boolean)

  return (
    <div
      className={`vhs-pack ${open > 0.08 ? "is-open" : "is-closed"}`}
      style={{
        ["--tape-accent" as string]: mvp.accentColor,
        ["--tape-spine" as string]: mvp.spineColor,
        ["--tape-open" as string]: String(open),
      }}
    >
      <div className="vhs-pack-tape" aria-hidden="true">
        <div className="vhs-cassette-shell">
          <span className="vhs-cassette-screw vhs-cassette-screw-tl" />
          <span className="vhs-cassette-screw vhs-cassette-screw-tr" />
          <div className="vhs-cassette-window">
            <span className="vhs-cassette-glare" />
            <span className="vhs-reel">
              <span className="vhs-reel-hub" />
            </span>
            <span className="vhs-tape-ribbon" />
            <span className="vhs-reel">
              <span className="vhs-reel-hub" />
            </span>
          </div>
          <div className="vhs-cassette-sticker">
            <span>{brandLabel}</span>
            <strong>{mvp.title}</strong>
            <span>{mvp.code}</span>
          </div>
          <span className="vhs-cassette-screw vhs-cassette-screw-bl" />
          <span className="vhs-cassette-screw vhs-cassette-screw-br" />
          <span className="vhs-cassette-ridge" />
        </div>
      </div>

      <div className="vhs-pack-sleeve">
        <span className="vhs-sleeve-spine" aria-hidden="true">
          <span>{mvp.title}</span>
        </span>
        <div className={`vhs-sleeve-print ${showImage ? "has-shot" : ""}`}>
          <div className="vhs-sleeve-top">
            <span>{brandLabel}</span>
            <span>{mvp.code}</span>
          </div>
          <div className="vhs-sleeve-art">
            {showImage ? (
              <img src={mvp.previewImage} alt={active ? alt : ""} onError={() => setImageFailed(true)} />
            ) : (
              <div className="vhs-cover-fallback" aria-hidden="true">
                <span className="vhs-cover-kicker">{mvp.category}</span>
                <strong className={mvp.title.replace(/\s+/g, "").length >= 8 ? "is-long" : undefined}>
                  {titleWords.map((word) => (
                    <span key={word}>{word}</span>
                  ))}
                </strong>
              </div>
            )}
            <span className="vhs-sleeve-print-fade" aria-hidden="true" />
          </div>
          <div className="vhs-sleeve-bottom">
            <span>VHS</span>
            <span>{mvp.category}</span>
            <span className="vhs-sleeve-badge">HC</span>
          </div>
        </div>
        <span className="vhs-pack-wear" aria-hidden="true" />
        <span className="vhs-sleeve-edge" aria-hidden="true" />
        <span className="vhs-sleeve-thickness" aria-hidden="true" />
      </div>
    </div>
  )
}
