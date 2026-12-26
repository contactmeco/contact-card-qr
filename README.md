# Contact QR code generator

A free vCard QR code generator. Type your details and get a QR code for your
business card that saves you to someone's phone. It works offline, and nothing
you type leaves the browser.

**[Try it on contactme.co](https://contactme.co/digital-business-card/qr-code-generator)**, or download this folder and open `index.html`.

There's no build step, and nothing to install.

## What it makes

- A QR code holding a vCard 3.0 contact, as a PNG at least 1,200 pixels wide or an SVG
- The same contact as a `.vcf` file
- The narrowest width to print the code at, based on how much you put in it

## Use the code yourself

`contact-card.js` has no dependencies. Load it with the encoder in a page:

```html
<script src="vendor/qrcode-encoder.js"></script>
<script src="contact-card.js"></script>
<script>
  const text = ContactCard.contactCard({
    name: "Ada Whitfield",
    title: "Design engineer",
    company: "Studio North",
    phone: "+64 21 555 0100",
    email: "ada@example.com",
    website: "example.com",
  })
  const { modules } = QRCodeEncoder.create(text, { errorCorrectionLevel: "M" })
  document.body.innerHTML = ContactCard.toSvg(modules)
</script>
```

| Function | Returns |
| --- | --- |
| `contactCard(details)` | The vCard text for a QR code. Empty without a name or company. |
| `contactFile(details)` | The same card for a `.vcf` file, with long lines folded |
| `toSvg(modules)` | An SVG of the code, with its light border |
| `printWidth(modules)` | The narrowest sensible print width, in millimetres |

In Node, `require("./contact-card.js")` gives you the same functions. Run the
tests with `npm test`.

## Printing

Print dark on light, keep the border, and test a proof on two phones. More
detail means smaller squares, so leave out what people don't need.

The details are fixed once the code is printed. If yours might change, print a
code that opens a page you can edit. That's what
[Contact Me](https://contactme.co) makes, and it's free to start.

## Licence

MIT. The QR encoder in `vendor/` comes from
[qrcode](https://github.com/soldair/node-qrcode), also MIT. Its notices are in
[`vendor/LICENSES.txt`](vendor/LICENSES.txt).
