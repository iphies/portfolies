# Portfolio site

A plain static site — no build step, no framework. It's a starting
skeleton with a placeholder home page and a fully working, interactive
404 page.

## Structure

```
index.html      Home page placeholder (swap in your real content)
404.html        Interactive "page not found" screen
css/style.css   Shared design tokens + styles for every page
js/not-found.js Drag interaction for the 404 illustration
```

## Preview locally

Just open `index.html` in your browser — no server required. To test
`404.html` the same way, open it directly (or click any broken link
once you add real navigation).

If you'd rather run a local server (closer to how it'll behave once
deployed):

```bash
npx serve .
# or
python3 -m http.server 8080
```

## The 404 page

Every anchor point and bezier handle on the arch — plus the four
handles on each circle — is draggable. Grab one and drop it anywhere;
it stays exactly where you leave it (no spring-back), permanently
reshaping the illustration. It's built with plain SVG + vanilla
JavaScript (`js/not-found.js`), no dependencies.

## Deploying to Vercel

**Option A — Vercel CLI**

```bash
npm i -g vercel
cd portfolio-site
vercel
```

Follow the prompts (link or create a project). Vercel auto-detects
this as a static site — no config needed, and `404.html` is
automatically served for any unmatched route.

**Option B — Git + Vercel dashboard**

1. Push this folder to a GitHub/GitLab/Bitbucket repo.
2. Go to vercel.com → New Project → import the repo.
3. Leave the framework preset as "Other" and the build command empty
   — Vercel will serve the files as-is.
4. Deploy.

This also works unchanged on Netlify (drag-and-drop the folder onto
netlify.com/drop, or connect the repo) and GitHub Pages, since it's
just static HTML/CSS/JS.

## Next steps

- Replace the placeholders in `index.html` ([Your Name], tagline,
  nav links) with your real content.
- Add Work / About / Contact sections or pages as the site grows —
  reuse the tokens and classes in `css/style.css` to keep everything
  consistent with the 404 page's look.
