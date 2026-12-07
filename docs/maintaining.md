# Maintaining the site

## Editing pages

Each page is a self-contained HTML file. Edit it directly and refresh the browser. Keep in mind:

- **Header and footer** are copied into every page. A change to the nav, logo or footer links has to be made in all 12 HTML files. A project-wide find and replace works well.
- **Cache busting.** After changing `styles.css` or any file in `assets/js/`, raise the `?v=` number on those links in every page. Otherwise visitors may keep seeing the old version.
- **Logo.** The logo is `assets/img/logo.png` and the browser icon is `assets/img/favicon.png`. Replace these files to update the logo everywhere.

## Adding a design

1. Add an entry to `DESIGNS` in `assets/js/data.js`:
   ```js
   { id: 'my-design', title: '…', cat: 'Kitchen', desc: '…', photo: 'assets/img/designs/my-design.jpg',
     tint: '--t-maker', by: 'river', featured: false, tags: 'search words' }
   ```
   `cat` must match an existing category, and `by` must be a key in `PEOPLE`.
2. Put the photo in `assets/img/designs/` and credit it on `credits.html`.
3. Add a 3D model with the same `id` to `MODELS` in `assets/js/viewer3d.js`. Copy a similar model as a starting point. Each model defines its slider `params` and a builder that returns three.js meshes.

The catalog, the design page and the 3D viewer all pick it up automatically.

## Changing the demo data

Seed data for requests, conversations, reviews and build stages lives in `SEED()` in `assets/js/app.js`. If you change the shape of that data, rename the storage key (`symbio-state-v4` → `-v5`) so that old saved states are ignored.

## Testing checklist

Serve the folder locally (`python -m http.server 8000`) and check:

- [ ] Each page at desktop and phone width, with no sideways scrolling.
- [ ] Larger text and high contrast on each page.
- [ ] Keyboard only: you can tab through everything and the focus is always visible.
- [ ] Request a tool: errors show when fields are empty, and the request can be submitted.
- [ ] All four demo accounts sign in and their dashboards load.
- [ ] 3D models render and STL download works.
- [ ] Then reset with `account.html?reset`.

## Deploying

The site deploys from the `main` branch with GitHub Pages (Settings → Pages → Deploy from branch → `main` / root). Pushing to `main` publishes the site within a minute or two. The `.nojekyll` file tells Pages to serve the files as they are.
