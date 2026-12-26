"use strict"

const FIELDS = ["name", "phone", "title", "company", "email", "website"]
const $ = (id) => document.getElementById(id)
const { contactCard, contactFile, printWidth, toPath, toSvg, QUIET_ZONE } =
  ContactCard

let details = {}
let matrix = null

function update() {
  details = Object.fromEntries(FIELDS.map((id) => [id, $(id).value]))
  const text = contactCard(details)
  matrix = text
    ? QRCodeEncoder.create(text, { errorCorrectionLevel: "M" }).modules
    : null
  $("code").innerHTML = matrix ? toSvg(matrix) : ""
  $("code").setAttribute(
    "aria-label",
    matrix ? "Your contact QR code" : "No code yet"
  )
  $("status").textContent = matrix
    ? `Scan it with your phone to check it. Print it at least ${printWidth(matrix)} mm wide.`
    : "Add a name or company."
  for (const button of document.querySelectorAll("button"))
    button.disabled = !matrix
}

function filename() {
  return (
    (details.name || details.company)
      .normalize("NFKD")
      .replace(/[\u0300-\u036f'’]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "contact"
  )
}

function save(blob, name) {
  const link = document.createElement("a")
  link.href = URL.createObjectURL(blob)
  link.download = name
  link.click()
  setTimeout(() => URL.revokeObjectURL(link.href), 10000)
}

$("png").onclick = () => {
  const side = matrix.size + QUIET_ZONE * 2
  const scale = Math.ceil(1200 / side)
  const canvas = document.createElement("canvas")
  canvas.width = canvas.height = side * scale
  const ctx = canvas.getContext("2d")
  ctx.fillStyle = "#fff"
  ctx.fillRect(0, 0, canvas.width, canvas.height)
  ctx.scale(scale, scale)
  ctx.fillStyle = "#000"
  ctx.fill(new Path2D(toPath(matrix)))
  canvas.toBlob((blob) => save(blob, filename() + "-qr.png"))
}
$("svg").onclick = () =>
  save(
    new Blob([toSvg(matrix)], { type: "image/svg+xml" }),
    filename() + "-qr.svg"
  )
$("vcf").onclick = () =>
  save(
    new Blob([contactFile(details)], { type: "text/vcard" }),
    filename() + ".vcf"
  )

$("fields").addEventListener("input", update)
update()
