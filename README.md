# Mehara Journeys

Production-ready website for tailor-made Sri Lanka journeys.

## Run locally

From the project directory:

```bash
python3 -m http.server 8000
```

Open `http://127.0.0.1:8000/`. Form submissions only work on the deployed Netlify site (Netlify Forms), not in a plain local server.

## Build and validate

The published pages use a compiled, minified Tailwind stylesheet rather than the Tailwind browser CDN.

```bash
npm install
npm run build
```

`npm run build` regenerates `assets/css/tailwind.min.css` and validates titles, descriptions, canonical URLs, Open Graph metadata, JSON-LD, internal file references, duplicate IDs, the sitemap, and the 404 page.

## Publish

Upload these items to the public web root:

- `index.html`
- `404.html`
- `thank-you.html`
- `robots.txt`
- `sitemap.xml`
- `assets/`
- `pages/`

Do not publish `node_modules/`, the source/build files, or archive files. The site is hosted on Netlify. The enquiry forms (`website-enquiry` on the contact page and `transport-quote` on the home page) use Netlify Forms — there is no PHP handler. In the Netlify dashboard, make sure form detection is enabled (Site configuration → Forms) and add an email notification for each form to `hello@meharajourneys.com.au` (Forms → form name → Notifications), otherwise submissions are only stored in Netlify and no email is sent. Google Workspace handles the `hello@` mailbox; Netlify only sends the notification to it.

After launch, verify the contact form and submit `https://meharajourneys.com.au/sitemap.xml` in Google Search Console.
