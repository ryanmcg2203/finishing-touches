# Finishing Touches Website

Small static marketing website for Finishing Touches, a family-run tile shop in Monaghan, Ireland.

## Pages

- `index.html` - Home
- `about.html` - About the shop
- `products.html` - Product types, brands and tile calculator
- `gallery.html` - Categorised inspiration gallery with lightbox
- `contact.html` - Phone, email, WhatsApp, opening hours, map and email enquiry form

## Editing Common Content

Update shared business details, opening hours, product types, brands, testimonials and gallery images in:

```text
data/content.json
```

The HTML includes sensible fallback content, but the JavaScript loads `data/content.json` so most future content changes only need that one file.

## Hosting On GitHub Pages

This site uses plain HTML, CSS and vanilla JavaScript. No build step is required.

In GitHub:

1. Open the repository settings.
2. Go to Pages.
3. Choose the `main` branch and `/root` folder.
4. Save.

The site should publish at:

```text
https://ryanmcg2203.github.io/finishing-touches/
```

## Local Preview

Run a small local server from the repository root:

```bash
python3 -m http.server 8000
```

Then open:

```text
http://localhost:8000/
```
