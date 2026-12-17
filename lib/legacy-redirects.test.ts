import { describe, expect, test } from "bun:test"

import { OLD_SITE_BIRTHDAY_LINKS, legacyRedirects } from "./legacy-redirects"

const redirects = legacyRedirects()
const destinationOf = (source: string) =>
  redirects.find((redirect) => redirect.source === source)?.destination

describe("legacyRedirects", () => {
  test("sends pre-branch pages to the default branch permanently", () => {
    expect(destinationOf("/menu")).toBe("/ramat-gan/menu")
    expect(destinationOf("/events/:path*")).toBe("/ramat-gan/events/:path*")
    expect(
      redirects
        .filter(
          (redirect) => !OLD_SITE_BIRTHDAY_LINKS.includes(redirect.source)
        )
        .every((redirect) => redirect.permanent)
    ).toBe(true)
  })

  test("sends every old-site birthday link to the birthday commitment form", () => {
    for (const source of OLD_SITE_BIRTHDAY_LINKS) {
      expect(destinationOf(source)).toBe("/ramat-gan/events/birthdays/waiver")
    }
  })

  test("keeps old-site birthday links temporary so the target can change", () => {
    const birthdayLinks = redirects.filter((redirect) =>
      OLD_SITE_BIRTHDAY_LINKS.includes(redirect.source)
    )
    expect(birthdayLinks).toHaveLength(OLD_SITE_BIRTHDAY_LINKS.length)
    expect(birthdayLinks.every((redirect) => !redirect.permanent)).toBe(true)
  })

  test("covers the misspelled invitation link already sent to customers", () => {
    expect(OLD_SITE_BIRTHDAY_LINKS).toContain("/birthdayinetation")
  })

  test("never shadows a real branch or another redirect", () => {
    const sources = redirects.map((redirect) => redirect.source)
    expect(new Set(sources).size).toBe(sources.length)
    expect(sources.some((source) => source.startsWith("/ramat-gan"))).toBe(
      false
    )
  })
})
