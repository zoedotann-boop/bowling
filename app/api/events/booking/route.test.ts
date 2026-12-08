import { afterEach, beforeEach, describe, expect, mock, test } from "bun:test"

interface SentMail {
  to: string
  html: string
  attachments?: { filename: string }[]
}

const send = mock<(mail: SentMail) => Promise<{ error: null }>>(async () => ({
  error: null,
}))

mock.module("resend", () => ({
  Resend: class {
    emails = { send }
  },
}))

const { POST } = await import("./route")

const env = { ...process.env }
const SIGNATURE = `data:image/png;base64,${Buffer.from("png").toString("base64")}`

const sent = () => send.mock.calls.map(([mail]) => mail)

beforeEach(() => {
  send.mockClear()
  process.env.RESEND_API_KEY = "re_test"
  process.env.CONTACT_FROM_EMAIL = "no-reply@example.com"
  process.env.EVENTS_TO_EMAIL = "manager@example.com"
})

afterEach(() => {
  process.env = { ...env }
})

const submit = (body: Record<string, unknown>) =>
  POST(
    new Request("http://localhost/api/events/booking", {
      method: "POST",
      body: JSON.stringify({
        event: "יום הולדת בבאולינג",
        slug: "birthdays",
        firstName: "דנה",
        lastName: "כהן",
        phone: "0500000000",
        date: "2026-12-20",
        field_time: "17:30",
        types: { date: "date", field_time: "time" },
        ...body,
      }),
    })
  )

const filenames = (mail: SentMail | undefined) =>
  (mail?.attachments ?? []).map((attachment) => attachment.filename).sort()

describe("POST /api/events/booking", () => {
  test("sends the manager the signature and a copy of the invitation PDF", async () => {
    const res = await submit({
      email: "dana@example.com",
      signature: SIGNATURE,
    })
    expect(res.status).toBe(200)

    const [manager, customer] = sent()
    expect(manager.to).toBe("manager@example.com")
    expect(filenames(manager)).toEqual(["invitation.pdf", "signature.png"])
    expect(manager.html).toContain("הזמנה לאורחים")

    expect(customer.to).toBe("dana@example.com")
    expect(filenames(customer)).toEqual(["invitation.pdf"])
  })

  test("still sends the manager the invitation when the customer left no email", async () => {
    const res = await submit({ signature: SIGNATURE })
    expect(res.status).toBe(200)

    expect(sent()).toHaveLength(1)
    expect(filenames(sent()[0])).toEqual(["invitation.pdf", "signature.png"])
  })

  test("attaches only the invitation when there is no signature", async () => {
    await submit({})
    expect(filenames(sent()[0])).toEqual(["invitation.pdf"])
  })
})
