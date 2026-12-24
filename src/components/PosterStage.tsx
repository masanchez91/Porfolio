import { useEffect, useState } from "react"
import type { MvpCassette } from "../data/mvps"

interface PosterStageProps {
  mvp: MvpCassette
  alt: string
}

export default function PosterStage({ mvp, alt }: PosterStageProps) {
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    setImageFailed(false)
  }, [mvp.previewImage])

  const showImage = Boolean(mvp.previewImage) && !imageFailed

  return (
    <div
      className="relative h-44 w-full overflow-hidden sm:h-56 lg:h-[min(36vh,20rem)]"
      style={{
        background: `radial-gradient(120% 90% at 0% 0%, ${mvp.accentColor}66, transparent 58%), linear-gradient(155deg, ${mvp.spineColor} 0%, #0A0A0C 78%)`,
      }}
    >
      <div
        className="pointer-events-none absolute inset-0 opacity-40"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "18px 18px",
        }}
      />
      <div className="relative z-[1] flex h-full flex-col justify-between p-4 sm:p-6">
        <span className="font-vhs text-[11px] tracking-wider" style={{ color: mvp.accentColor }}>
          {mvp.code}
        </span>
        <div>
          <p className="font-station text-3xl font-semibold leading-none text-[#F4F4F5] sm:text-4xl">{mvp.title}</p>
          <p className="mt-2 font-vhs text-[11px] uppercase tracking-wider text-[#A1A1AA]">{mvp.category}</p>
        </div>
      </div>
      {showImage ? (
        <img
          src={mvp.previewImage}
          alt={alt}
          className="absolute inset-0 z-[2] h-full w-full object-cover"
          onError={() => setImageFailed(true)}
        />
      ) : null}
    </div>
  )
}
