export type MvpStatus = "LIVE" | "BETA" | "COMING_SOON" | "PRIVATE"
export type Platform = "Web" | "API" | "Mobile" | "Desktop" | "Landing"

export interface MvpCopy {
  title: string
  category: string
  summary: string
  tags: string[]
}

/** Structural catalog. Titles, categories, summaries and tags come from i18n. */
export interface MvpRecord {
  id: string
  code: string
  spineColor: string
  accentColor: string
  status: MvpStatus
  url: string
  /** False until each subdomain is audited. A LIVE badge does not enable the link. */
  urlVerified: boolean
  platforms: Platform[]
  /** Site screenshot or cover. Example: "/projects/mvp-01.webp". Fills the sleeve art. */
  previewImage?: string
}

export interface MvpCassette extends MvpRecord, MvpCopy {}

export type CtaKind = "live" | "beta" | "coming_soon" | "private" | "pending"

export const MVP_CATALOG: readonly MvpRecord[] = [
  {
    id: "mvp-01",
    code: "VHS-01",
    spineColor: "#0F172A",
    accentColor: "#38BDF8",
    status: "LIVE",
    url: "https://qantus.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
  {
    id: "mvp-02",
    code: "VHS-02",
    spineColor: "#1E293B",
    accentColor: "#10B981",
    status: "LIVE",
    url: "https://malu.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
  {
    id: "mvp-03",
    code: "VHS-03",
    spineColor: "#14532D",
    accentColor: "#84CC16",
    status: "LIVE",
    url: "https://mealmate.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
  {
    id: "mvp-04",
    code: "VHS-04",
    spineColor: "#4C0519",
    accentColor: "#F43F5E",
    status: "LIVE",
    url: "https://runterritory.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
  {
    id: "mvp-05",
    code: "VHS-05",
    spineColor: "#1E1B4B",
    accentColor: "#818CF8",
    status: "LIVE",
    url: "https://weekflow.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
  {
    id: "mvp-06",
    code: "VHS-06",
    spineColor: "#422006",
    accentColor: "#F59E0B",
    status: "LIVE",
    url: "https://quinielaking.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
  {
    id: "mvp-07",
    code: "VHS-07",
    spineColor: "#172554",
    accentColor: "#60A5FA",
    status: "LIVE",
    url: "https://chambitas.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
  {
    id: "mvp-08",
    code: "VHS-08",
    spineColor: "#27272A",
    accentColor: "#EF4444",
    status: "LIVE",
    url: "https://mau.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
  {
    id: "mvp-09",
    code: "VHS-09",
    spineColor: "#022C22",
    accentColor: "#2DD4BF",
    status: "LIVE",
    url: "https://holypos.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
  {
    id: "mvp-10",
    code: "VHS-10",
    spineColor: "#3B0764",
    accentColor: "#C084FC",
    status: "LIVE",
    url: "https://rentara.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
  {
    id: "mvp-11",
    code: "VHS-11",
    spineColor: "#312E81",
    accentColor: "#38BDF8",
    status: "LIVE",
    url: "https://notify.holy-code.com",
    urlVerified: false,
    platforms: ["Web"],
  },
]

export function resolveCta(mvp: Pick<MvpCassette, "status" | "urlVerified">): CtaKind {
  if ((mvp.status === "LIVE" || mvp.status === "BETA") && !mvp.urlVerified) return "pending"
  if (mvp.status === "LIVE") return "live"
  if (mvp.status === "BETA") return "beta"
  if (mvp.status === "COMING_SOON") return "coming_soon"
  return "private"
}

export function ctaIsLink(kind: CtaKind) {
  return kind === "live" || kind === "beta"
}

export function buildItemList(mvps: MvpCassette[], name: string) {
  return {
    "@type": "ItemList",
    name,
    numberOfItems: mvps.length,
    itemListElement: mvps.map((mvp, index) => {
      const kind = resolveCta(mvp)
      return {
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "SoftwareApplication",
          name: mvp.title,
          description: mvp.summary,
          applicationCategory: mvp.category,
          featureList: mvp.tags,
          operatingSystem: mvp.platforms.join(", "),
          identifier: mvp.code,
          ...(ctaIsLink(kind) ? { url: mvp.url } : {}),
        },
      }
    }),
  }
}
