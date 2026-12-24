import { createHash } from "node:crypto"
import { readdirSync, readFileSync, statSync } from "node:fs"
import { join } from "node:path"

const dist = join(process.cwd(), "dist")
const vercel = JSON.parse(readFileSync(join(process.cwd(), "vercel.json"), "utf8"))
const csp = vercel.headers
  ?.flatMap((entry) => entry.headers ?? [])
  .find((header) => header.key === "Content-Security-Policy")?.value

if (!csp) {
  console.error("Falta Content-Security-Policy en vercel.json")
  process.exit(1)
}

const allowed = new Set([...csp.matchAll(/'sha256-[^']+'/g)].map((match) => match[0]))
const found = new Map()

function walk(dir) {
  for (const name of readdirSync(dir)) {
    const file = join(dir, name)
    if (statSync(file).isDirectory()) walk(file)
    else if (file.endsWith(".html")) scan(file)
  }
}

function scan(file) {
  const html = readFileSync(file, "utf8")
  const re = /<script(?![^>]*\bsrc=)([^>]*)>([\s\S]*?)<\/script>/gi
  let match
  while ((match = re.exec(html))) {
    const attrs = match[1] || ""
    if (/type\s*=\s*["']application\/ld\+json["']/i.test(attrs)) continue
    const hash = `'sha256-${createHash("sha256").update(match[2] || "", "utf8").digest("base64")}'`
    if (!found.has(hash)) found.set(hash, file)
  }
}

walk(dist)

const missing = [...found.keys()].filter((hash) => !allowed.has(hash))
const unused = [...allowed].filter((hash) => !found.has(hash))

if (missing.length || unused.length) {
  if (missing.length) {
    console.error("Hashes inline ausentes en la CSP:")
    for (const hash of missing) console.error(`  ${hash}  ${found.get(hash)}`)
  }
  if (unused.length) {
    console.error("Hashes de la CSP que ya no aparecen en el HTML:")
    for (const hash of unused) console.error(`  ${hash}`)
  }
  process.exit(1)
}

console.log(`CSP hashes OK (${found.size})`)
