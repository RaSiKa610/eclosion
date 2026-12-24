# Éclosion

*The art of silent curiosity*

Rasika Shinde’s portfolio is a miniature museum. A pencil drawing slowly fills with colour around a dancer and a golden tree. Choose the dancer to meet the engineer, or visit any of the six galleries.

![The six galleries surrounding a dancer and a golden tree](media/museum.webp)

The Study holds personal stories in a cabinet of curiosities. The Atelier opens a book of software projects. The Library collects skills and education, and the Observatory presents machine learning work. The Music Salon and the Laboratory explore creative interests and experiments.

## Run locally

The site uses HTML, CSS, JavaScript and Canvas. It needs no framework or build step. From the repository root, start a static server.

```sh
python -m http.server 8000 --bind 127.0.0.1
```

Open [the museum](http://127.0.0.1:8000/) or [skip the opening](http://127.0.0.1:8000/#museum). Use a local server so the browser can read the illustration pixels for the opening animation.

## Explore

- Press Escape to skip the opening or leave a gallery.
- Use the gallery index for direct access to each room.
- In the Atelier, use the left and right arrow keys to turn the pages. The final spread includes a link back to the first project.

## Edit the collection

| Files | Contents |
| --- | --- |
| `content.js` | Portfolio text, project details, links and the closing note |
| `index.html`, `museum.js`, `museum.css` | Opening sequence, dancer and museum navigation |
| `rooms.js`, `gallery.css` | Room layouts, illustrations and interactions |
| `media/` | Museum and gallery artwork |

## Offline copy

With Node.js installed, run `node tools/export.mjs` to create a self-contained `dist/Eclosion.html`. It opens directly in a browser without a local server. External links still need an internet connection.
