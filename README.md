# Symbio

<img src="assets/img/logo.png" alt="Symbio logo" width="96" align="right">

Symbio connects people with limited hand mobility, disability hackers and student makers to build custom everyday tools.

**Live site:** https://swisnoski.github.io/Symbio-Website/

This repository holds a clickable prototype of the Symbio website. It was built for the *Technology, Accessibility, and Design* course at Olin College of Engineering. It is a static site with no server, and all accounts, requests, messages and sponsors are examples. Anything you do in the demo is saved only in your own browser.

## What you can do

| Who | What they can do | Where |
| --- | --- | --- |
| Someone who needs a tool | Request a custom tool in four short steps, by typing or speaking | [request.html](request.html) |
| | Browse open-source designs and view each one in 3D | [designs.html](designs.html) |
| | Track a build and give feedback on each prototype | Dashboard |
| Maker (student or makerspace) | Apply to join with a resume | [join.html](join.html) |
| | Claim an open request and move it through each build stage | [makers.html](makers.html) |
| | Message the requester and designer | [messages.html](messages.html) |
| Disability hacker (designer) | Share a design and see who is adapting it | [share.html](share.html) |
| Reviewer (makerspace lead) | Check builds against a safety checklist, then approve them or request changes | Dashboard |

## Demo accounts

Sign in at [signin.html](signin.html). Every account uses the password **`demo`**.

| Username | Signs in as | Dashboard shows |
| --- | --- | --- |
| `user` | Becky | Her clamp request, a build tracker and in-person feedback |
| `maker` | Camille | Active projects (Becky's clamp, Gracie's ring, a jar opener), recommended requests and skills |
| `designer` | Becky | Her clamp design, Camille's adaptation and the version shared back |
| `reviewer` | Leo | A review queue with an inline 3D viewer and checklist |

All four accounts share one demo state, so a step one role takes shows up for the others. For example, Camille delivers the clamp, Becky rates it after testing it in person, and Leo gives it a safety review. To start over, open `account.html?reset`.

## The example projects

The demo follows two projects:

- **Becky's long-reach clamp** is the process prototype the team actually ran. Becky sent a photo of a clamp she'd seen at a conference, and Camille met with her over Zoom. Her requirements were 24-inch handles for reach, stiff enough that the clamp closes fully. Camille swapped the Bessey ratcheting clamp for an Irwin spring clamp, because its plastic handles are easier to extend, and used PVC pipe for the handles, because it's light and cheap and flexes without bending out of shape, where 3D-printed handles could snap along their layers. The build took a weekend, and Camille shared photos with Becky, who replied "Omg this is amazing! Thank you!!" From there the demo continues with the next steps the team planned: an in-person test, then a safety review for a device used on the body.
- **Gracie's hair-tie ring**, from the pitch deck, is adapted by Camille from River's one-handed ring design.

## Accessibility

- A toolbar on every page offers larger text (three sizes), high contrast and read aloud.
- Long text fields have a **Speak instead** button for dictation (Web Speech API).
- Pages use semantic HTML, a skip link, labelled form fields, inline errors that move focus to the first problem, and visible focus styles.
- The request form asks one question per step and shows a review screen before you send it.

## Run it locally

Any static file server works. The 3D viewer uses ES modules, which browsers won't load from `file://`, so serve the folder:

```sh
python -m http.server 8000
```

Then open http://localhost:8000/.

## Project layout

```
index.html        Home
designs.html      Design catalog          design.html    One design + 3D model
request.html      Request a tool          makers.html    Open requests (claim)
messages.html     Messages                share.html     Share a design
join.html         Join as a maker         signin.html    Sign in
account.html      Role dashboards         about.html     About, funding, sponsors
credits.html      Photo credits
assets/
  css/styles.css  All styles
  js/             Site scripts (see docs/architecture.md)
  img/            Photos, logo, favicon
  vendor/three/   three.js r160 (MIT) for the 3D viewer
docs/             Project documentation
```

## Documentation

- [docs/architecture.md](docs/architecture.md) covers how the pages, scripts and demo state fit together.
- [docs/demo-walkthrough.md](docs/demo-walkthrough.md) is a step-by-step script for presenting each feature.
- [docs/maintaining.md](docs/maintaining.md) explains how to add a design, edit pages and deploy.

## Credits

Product photos are Creative Commons or public-domain images. Full attributions are on [credits.html](credits.html). The 3D viewer uses [three.js](https://threejs.org/) (MIT license, included in `assets/vendor/three/LICENSE`).
