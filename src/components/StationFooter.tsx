import type { StationUi } from "./MvpStation"

interface StationFooterProps {
  locale: "es" | "en"
  copy: StationUi
  clock: string
  center?: string
}

export default function StationFooter({ locale, copy, clock, center }: StationFooterProps) {
  const year = new Date().getFullYear()
  const legal = copy.legal

  return (
    <footer className="station-footer station-reveal station-reveal-4">
      <div className="station-footer-row">
        <p>{copy.os}</p>
        {center ? <p className="station-footer-center">{center}</p> : null}
        <time dateTime={clock || undefined} aria-label={copy.clockLabel}>
          {clock || "--:--:--"}
        </time>
      </div>
      <div className="station-footer-legal">
        <p>
          © {year} Holy-Code. {legal.rights}
        </p>
        <nav aria-label={legal.navLabel}>
          <a href={`/${locale}/privacidad/`}>{legal.privacy}</a>
          <a href={`/${locale}/terminos/`}>{legal.terms}</a>
        </nav>
      </div>
    </footer>
  )
}
