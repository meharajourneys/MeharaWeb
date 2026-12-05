# Mehara Journeys

Production-ready website for tailor-made Sri Lanka journeys.

## Run locally

From the project directory:

```bash
php -S 127.0.0.1:8000
```

Open `http://127.0.0.1:8000/`. PHP is required only for the contact form.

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
- `robots.txt`
- `sitemap.xml`
- `assets/`
- `pages/`
- `handlers/`

Do not publish `node_modules/`, the source/build files, or archive files. Configure the web server to use `/404.html` for missing pages, redirect HTTP and `www` traffic to `https://meharajourneys.com.au`, and ensure PHP `mail()` is configured for contact-form delivery.

After launch, verify the contact form and submit `https://meharajourneys.com.au/sitemap.xml` in Google Search Console.
