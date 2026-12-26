const assert = require("node:assert/strict")
const { test } = require("node:test")

const { contactCard, contactFile, printWidth } = require("./contact-card.js")

test("a card has what was typed and nothing else", () => {
  assert.equal(
    contactCard({
      name: "Ada Whitfield",
      company: "North, South; Co",
      website: "example.com",
    }),
    [
      "BEGIN:VCARD",
      "VERSION:3.0",
      "N:Whitfield;Ada;;;",
      "FN:Ada Whitfield",
      "ORG:North\\, South\\; Co",
      "URL:https://example.com",
      "END:VCARD",
    ].join("\r\n")
  )
})

test("nobody to name it after makes no card", () => {
  assert.equal(contactCard({ email: "ada@example.com" }), "")
  assert.equal(contactFile({}), "")
})

test("a pasted line break can't add a field", () => {
  assert.doesNotMatch(contactCard({ name: "Ada\r\nTEL:999" }), /^TEL/m)
})

test("the file folds to 75 bytes and unfolds to the same card", () => {
  const details = { name: "Ada", title: "é".repeat(80) }
  const file = contactFile(details)
  for (const line of file.split("\r\n"))
    assert.ok(Buffer.byteLength(line) <= 75)
  assert.equal(file.replaceAll("\r\n ", ""), contactCard(details) + "\r\n")
})

test("a fuller code is printed bigger", () => {
  assert.equal(printWidth({ size: 29 }), 20)
  assert.equal(printWidth({ size: 57 }), 30)
})
