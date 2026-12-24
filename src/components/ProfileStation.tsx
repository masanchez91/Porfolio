import { useEffect, useState } from "react"
import type { StationUi } from "./MvpStation"
import StationFooter from "./StationFooter"
import StationLoader, { useStationIntro } from "./StationLoader"

interface ProfileStationProps {
  locale: "es" | "en"
  copy: StationUi
  products: string[]
  homeHref: string
  localeSwitchHref: string
  localeSwitchLabel: string
}

export default function ProfileStation({
  locale,
  copy,
  products,
  homeHref,
  localeSwitchHref,
  localeSwitchLabel,
}: ProfileStationProps) {
  const [clock, setClock] = useState("")
  const { intro, introOut, loadCount } = useStationIntro()
  const profile = copy.profilePanel

  useEffect(() => {
    const format = new Intl.DateTimeFormat(locale === "es" ? "es-MX" : "en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    })
    const tick = () => setClock(format.format(new Date()))
    tick()
    const id = window.setInterval(tick, 1000)
    return () => window.clearInterval(id)
  }, [locale])

  const navClass = "font-vhs text-[11px] tracking-[0.16em] text-[#E4E4E7] hover:text-white"

  return (
    <div className="profile-station relative z-10 flex h-dvh flex-col overflow-hidden bg-transparent font-station text-[#F4F4F5]">
      {intro ? <StationLoader loading={copy.loading} loadCount={loadCount} leaving={introOut} /> : null}
      <div
        className={`flex min-h-0 flex-1 flex-col ${intro && !introOut ? "station-boot" : "station-ready"}`}
        inert={intro ? true : undefined}
      >
      <header className="station-header flex shrink-0 items-center justify-between gap-3 px-4 py-4 sm:px-6">
        <a href={homeHref} data-channel className="min-w-0">
          <span className="inline-flex items-center gap-2">
            <span className="whitespace-nowrap font-vhs text-xs tracking-[0.2em]">{copy.brand}</span>
            <span className="inline-flex items-center gap-1.5 font-vhs text-[10px] tracking-wider text-[#A1A1AA]">
              <span className="size-1.5 rounded-full bg-[#22C55E]" aria-hidden="true" />
              <span className="station-online-label">{copy.online}</span>
            </span>
          </span>
        </a>
        <nav className="station-nav flex items-center gap-4" aria-label={profile.kicker}>
          <a className={navClass} href={homeHref} data-channel>
            {profile.home}
          </a>
          <span className={`${navClass} text-white`} aria-current="page">
            {copy.profile}
          </span>
          <a className={navClass} href={localeSwitchHref} data-channel>
            {localeSwitchLabel}
          </a>
        </nav>
      </header>

      <main className="profile-scroll min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <div className="profile-portrait station-reveal mx-auto">
          <div
            className="vhs-pack is-closed profile-pack"
            style={{
              ["--tape-accent" as string]: "#F4F4F5",
              ["--tape-spine" as string]: "#1C1C20",
            }}
          >
            <div className="vhs-pack-sleeve">
              <span className="vhs-sleeve-spine" aria-hidden="true">
                <span>MAURO</span>
              </span>
              <div className="vhs-sleeve-print has-shot">
                <div className="vhs-sleeve-top">
                  <span>HOLY CODE</span>
                  <span>PROFILE</span>
                </div>
                <div className="vhs-sleeve-art profile-photo">
                  <img src="/me.webp" alt={profile.photoAlt} />
                  <span className="vhs-sleeve-print-fade" aria-hidden="true" />
                </div>
                <div className="vhs-sleeve-bottom">
                  <span>VHS</span>
                  <span>MAURO</span>
                  <span className="vhs-sleeve-badge">HC</span>
                </div>
              </div>
              <span className="vhs-pack-wear" aria-hidden="true" />
              <span className="vhs-sleeve-edge" aria-hidden="true" />
              <span className="vhs-sleeve-thickness" aria-hidden="true" />
            </div>
          </div>
        </div>

        <h1 className="sr-only">
          {profile.name}. {profile.role}
        </h1>
        <p className="profile-bio station-reveal station-reveal-2">{profile.bio}</p>

        <div className="profile-pair station-reveal station-reveal-3">
          <section className="profile-col is-left" aria-labelledby="profile-products">
            <h2 id="profile-products">{profile.productsTitle}</h2>
            <ul>
              {products.map((product) => (
                <li key={product}>{product}</li>
              ))}
            </ul>
          </section>
          <section className="profile-col" aria-labelledby="profile-focus">
            <h2 id="profile-focus">{profile.focusTitle}</h2>
            <ul>
              {profile.focus.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </section>
        </div>

        <div className="profile-pair station-reveal station-reveal-4">
          <section className="profile-col is-left is-history" aria-labelledby="profile-history">
            <h2 id="profile-history">{profile.historyTitle}</h2>
            <ul>
              {profile.history.map((item) => (
                <li key={`${item.role}-${item.years}`} className="profile-role">
                  <span>{item.role}</span>
                  <span className="profile-leader" aria-hidden="true" />
                  <span>{item.years}</span>
                </li>
              ))}
            </ul>
          </section>
          <section className="profile-col" aria-labelledby="profile-socials">
            <h2 id="profile-socials">{profile.socialsTitle}</h2>
            <ul>
              {profile.links.map((link) => (
                <li key={link.href}>
                  <a href={link.href} target="_blank" rel="noopener noreferrer">
                    {link.label}
                    <span aria-hidden="true"> [←]</span>
                  </a>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </main>

      <StationFooter locale={locale} copy={copy} clock={clock} center={profile.role} />
      </div>
    </div>
  )
}
