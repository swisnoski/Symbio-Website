# Architecture

Symbio is a static site of plain HTML, CSS and JavaScript, hosted on GitHub Pages. It has no build step, framework or backend. Every page is a complete HTML file that you can open and edit directly.

## Pages

Every page has the same structure:

1. An accessibility toolbar with larger text, high contrast and read aloud.
2. A header with the logo, navigation, the Sign in / My dashboard link and the Request a tool button.
3. `<main id="main">` holding the page content.
4. A footer.
5. Scripts, in this order: `data.js`, `main.js`, `app.js`, then any page-specific script.

The header and footer are repeated in each file. **If you change one, change it in every page.**

## Scripts (`assets/js/`)

| File | Loaded on | What it does |
| --- | --- | --- |
| `data.js` | All pages | The design catalog (`DESIGNS`), the people who made them (`PEOPLE`) and shared icons. |
| `main.js` | All pages | Accessibility toolbar, mobile nav, toasts, dictation (`symbioDictate`), design cards (`renderDesignCard`). |
| `app.js` | All pages | Demo accounts, sign-in and the shared demo state (`window.Symbio`). Shows and hides `[data-signed-in]` / `[data-signed-out]` content and updates the header account link. |
| `dashboard.js` | `account.html` | Builds the user, maker, designer and reviewer dashboards. |
| `viewer3d.js` | Pages with 3D models | An ES module that builds parametric 3D models with three.js and adds viewers, thumbnails and STL download. |

Page-specific logic, such as the request steps, the join form and messaging, is in an inline `<script>` at the bottom of that page.

CSS and JS links carry a version query, for example `styles.css?v=20261209`. Bump it in every page when those files change so that returning visitors don't get stale copies.

## Demo state

`app.js` exposes `window.Symbio`. Its main members are:

| Member | Purpose |
| --- | --- |
| `Symbio.state()` | The shared demo state object (requests, build stages, reviews, conversations, designs, applications, activity). |
| `Symbio.save()` | Saves the state to `localStorage`. |
| `Symbio.reset()` | Restores the seeded example data. |
| `Symbio.user()` | The signed-in account, or `null`. |
| `Symbio.signIn(name, pass)` | Signs in one of the four demo accounts (password `demo`). |
| `Symbio.post()`, `Symbio.log()`, `Symbio.note()` | Add a message, an activity entry or a notification. |
| `Symbio.model3d()`, `Symbio.thumb3d()` | Return markup for a 3D viewer or a thumbnail. |

### `localStorage` keys

| Key | Holds |
| --- | --- |
| `symbio-user` | The signed-in account (`user`, `maker`, `designer` or `reviewer`). |
| `symbio-state-v3` | The shared demo state. Change the version suffix if you change the state's shape. |
| `symbio-scale`, `symbio-hc` | The text size and high-contrast settings. |

`account.html?reset` clears the demo state and loads the seed data again.

### How the roles connect

The four accounts read and write the same state. The prototype loop works like this:

1. A **user** submits a request.
2. A **maker** claims it and moves it through the build stages, sending prototypes with attached 3D files.
3. The user rates each prototype.
4. A **reviewer** checks the build against a five-point checklist, then approves it or sends it back with a note.
5. A **designer** sees adaptations of their designs and can merge a maker's version back in.

## 3D models

`viewer3d.js` defines a parametric model for each of the 12 designs, keyed by the design `id` in `data.js`. Each model has sliders, such as ring size or arm length. These attributes hook the viewer up:

| Attribute | Effect |
| --- | --- |
| `data-model="<id>"` | Adds an interactive viewer (`data-controls="full"` or `"basic"`). |
| `img[data-model-thumb="<id>"]` | Renders a still thumbnail. |
| `[data-model-open="<id>"]` | Opens the viewer in a dialog. |

Viewers that are added to the page later are picked up automatically, and removed ones are cleaned up. **Download STL** exports the current shape.

Pages that use 3D need this import map before the module:

```html
<script type="importmap">{"imports":{"three":"./assets/vendor/three/three.module.min.js","three/addons/":"./assets/vendor/three/addons/"}}</script>
<script type="module" src="assets/js/viewer3d.js?v=..."></script>
```
