import { DEFAULT_BRANCH } from "./branches"
import { waiverPath } from "./events/slugs"

const PRE_BRANCH_PATHS = [
  "/menu",
  "/events/:path*",
  "/contact",
  "/terms",
  "/accessibility",
]

export const OLD_SITE_BIRTHDAY_LINKS = [
  "/birthdaycommitment",
  "/birthdayinvitation",
  "/birthdayinetation",
]

export function legacyRedirects() {
  const birthdayWaiver = waiverPath(DEFAULT_BRANCH, "birthdays")

  return [
    ...PRE_BRANCH_PATHS.map((source) => ({
      source,
      destination: `/${DEFAULT_BRANCH}${source}`,
      permanent: true,
    })),
    ...OLD_SITE_BIRTHDAY_LINKS.map((source) => ({
      source,
      destination: birthdayWaiver,
      permanent: false,
    })),
  ]
}
