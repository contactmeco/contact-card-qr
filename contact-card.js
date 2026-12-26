/*! contact-card-qr, MIT, https://contactme.co */
;(function (root) {
  "use strict"

  /** The light border a scanner needs around the code. */
  const QUIET_ZONE = 4

  /** Backslash first, or the escapes below get escaped again. */
  function escape(value) {
    return value
      .replace(/\\/g, "\\\\")
      .replace(/;/g, "\\;")
      .replace(/,/g, "\\,")
  }

  function clean(value) {
    return String(value || "")
      .replace(/[\u0000-\u001f\u007f]+/g, " ")
      .replace(/ {2,}/g, " ")
      .trim()
  }

  function lines(details) {
    const person = clean(details.name)
    const company = clean(details.company)
    const name = person || company
    if (!name) return []

    const words = person.split(" ")
    const last = words.length > 1 ? words.pop() : ""
    let website = clean(details.website)
    if (website && !/^[a-z][a-z0-9+.-]*:/i.test(website))
      website = "https://" + website

    return [
      "BEGIN:VCARD",
      "VERSION:3.0",
      `N:${escape(last)};${escape(words.join(" "))};;;`,
      `FN:${escape(name)}`,
      ...[
        ["TITLE", clean(details.title)],
        ["ORG", company],
        ["TEL;TYPE=CELL", clean(details.phone)],
        ["EMAIL", clean(details.email)],
        ["URL", website],
      ]
        .filter(([, value]) => value)
        .map(([property, value]) => `${property}:${escape(value)}`),
      "END:VCARD",
    ]
  }

  /**
   * The text to put in a QR code. Lines aren't folded, because folding costs
   * space and some scanners don't undo it. Returns "" without a name or company.
   */
  function contactCard(details) {
    return lines(details).join("\r\n")
  }

  /** The same card as a .vcf file, folded at 75 bytes. */
  function contactFile(details) {
    const encoder = new TextEncoder()
    const folded = lines(details).map((line) => {
      let out = ""
      let used = 0
      for (const character of line) {
        const size = encoder.encode(character).length
        if (used + size > 75) {
          out += "\r\n "
          used = 1
        }
        out += character
        used += size
      }
      return out
    })
    return folded.length ? folded.join("\r\n") + "\r\n" : ""
  }

  /** `matrix` is { size, data }: a square of dark (1) and light (0) modules. */
  function toPath(matrix) {
    const { size, data } = matrix
    let path = ""
    for (let y = 0; y < size; y++)
      for (let x = 0; x < size; x++) {
        if (!data[y * size + x]) continue
        const start = x
        while (x + 1 < size && data[y * size + x + 1]) x++
        const run = x + 1 - start
        path += `M${start + QUIET_ZONE} ${y + QUIET_ZONE}h${run}v1h-${run}z`
      }
    return path
  }

  function toSvg(matrix) {
    const side = matrix.size + QUIET_ZONE * 2
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${side} ${side}" width="${side * 10}" height="${side * 10}" shape-rendering="crispEdges"><path fill="#fff" d="M0 0h${side}v${side}H0z"/><path fill="#000" d="${toPath(matrix)}"/></svg>`
  }

  /** The narrowest a printed code should be, allowing 0.4 mm a square. */
  function printWidth(matrix) {
    const mm = (matrix.size + QUIET_ZONE * 2) * 0.4
    return Math.max(20, Math.ceil(mm / 5) * 5)
  }

  const api = { QUIET_ZONE, contactCard, contactFile, toPath, toSvg, printWidth }
  if (typeof module === "object" && module.exports) module.exports = api
  else root.ContactCard = api
})(typeof self === "undefined" ? this : self)
