# Lopez Concrete Services website

Website by Next Day Digital, live at https://lopezconcretellc.com/.

Plain HTML, CSS and JS with no build step. Open `index.html` or serve the folder. Deployed as static assets by a Cloudflare Worker (`wrangler.jsonc`).

Pages: Home, Services (concrete and pavers), Process, Gallery (with before and after pairs), Contact, plus one page each for driveways, patios, pavers and slabs. `robots.txt` and `sitemap.xml` are included, and the home page carries LocalBusiness structured data.

## Images

The job photos in `assets/img/jobs/` are Lopez Concrete Services' own, supplied by the owner and prepared for the web (camera watermarks cropped out, one license plate blurred). Each has a full-size file and a `-t` grid thumbnail. `hero-*`, `slide-*`, `banner-*`, `card-*`, `row-*` and `ba-*` are hand-cropped versions used for the hero (`slide-*` are the extra hero slideshow photos, loaded by `assets/site.js` once the opening animation ends), page banners, service cards and the before/after pairs.

The foundation cutaway on the Services page (`assets/img/drive/`) is built from Unsplash photos, all used under the Unsplash License: crushed stone by Wolfgang Weiser (https://unsplash.com/photos/iZwfQUCxJjY), soil by Ryan Schram (https://unsplash.com/photos/7SybXy-hkXM), cement by Bernard Hermant (https://unsplash.com/photos/S_Ei2XW3VxM), concrete by Artur Solarz (https://unsplash.com/photos/FpwR-wfUhDA) and pine boards by Stephanie Moody (https://unsplash.com/photos/0H2v0Uec7Zk).

## Domain

The owner's domain is https://lopezconcretellc.com. Canonical, Open Graph, schema, `sitemap.xml` and `robots.txt` all use it. The same files may also be served from `lopezconcrete.nextdaydigital.org`; the canonical tags tell search engines to treat `lopezconcretellc.com` as the real site. If the domain ever changes, search the HTML, `sitemap.xml` and `robots.txt` for `https://lopezconcretellc.com` and replace it.
