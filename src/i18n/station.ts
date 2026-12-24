import es from "./es.json"
import en from "./en.json"
import {
  MVP_CATALOG,
  type MvpCassette,
  type MvpCopy,
  type MvpStatus,
  type Platform,
} from "../data/mvps"
import { DEFAULT_LOCALE, type Locale } from "./site"

export interface StationCopy {
  meta: { title: string; description: string }
  listName: string
  brand: string
  tagline: string
  online: string
  profile: string
  blog: string
  loaded: string
  addressLabel: string
  prev: string
  next: string
  shelfLabel: string
  tagsLabel: string
  platformsLabel: string
  posterAlt: string
  status: Record<MvpStatus, string>
  platformLabels: Record<Platform, string>
  cta: {
    live: string
    beta: string
    comingSoon: string
    private: string
    pending: string
    newTab: string
  }
  os: string
  ticker: string[]
  clockLabel: string
  loading: string
  close: string
  legal: {
    navLabel: string
    rights: string
    privacy: string
    terms: string
    privacyTitle: string
    privacyDescription: string
    privacyHeading: string
    privacyBody: string[]
    termsTitle: string
    termsDescription: string
    termsHeading: string
    termsBody: string[]
    back: string
  }
  workPanel: {
    close: string
    backToShelf: string
    prevProject: string
    nextProject: string
    prevSlide: string
    nextSlide: string
    simulated: string
    openTape: string
    openTapeHint: string
    metaProduct: string
    metaCode: string
    metaStatus: string
    browserLabel: string
    browserSecure: string
    sectionLead: string
    slides: {
      overview: string
      interface: string
      stack: string
    }
  }
  profilePanel: {
    kicker: string
    metaTitle: string
    metaDescription: string
    name: string
    role: string
    bio: string
    photoAlt: string
    home: string
    productsTitle: string
    focusTitle: string
    focus: string[]
    historyTitle: string
    history: { role: string; years: string }[]
    socialsTitle: string
    links: { label: string; href: string }[]
  }
  mvps: Record<string, MvpCopy>
}

const dictionaries: Record<Locale, StationCopy> = {
  es: (es as { station: StationCopy }).station,
  en: (en as { station: StationCopy }).station,
}

export function getStationCopy(locale: Locale): StationCopy {
  return dictionaries[locale] ?? dictionaries[DEFAULT_LOCALE]
}

export function getStationUi(locale: Locale) {
  const { mvps: _mvps, meta: _meta, listName: _listName, ...ui } = getStationCopy(locale)
  return ui
}

export function buildCassettes(locale: Locale): MvpCassette[] {
  const copy = getStationCopy(locale)
  return MVP_CATALOG.map((record) => {
    const text = copy.mvps[record.id]
    if (!text?.title || !text.category || !text.summary || !Array.isArray(text.tags)) {
      throw new Error(`Falta el texto de ${record.id} en el diccionario ${locale}`)
    }
    return { ...record, ...text }
  })
}
