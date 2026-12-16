# Lopez Concrete Services website

Website by NextDay Digital, live at https://lopezconcrete.nextdaydigital.org/.

Plain HTML, CSS and JS with no build step. Open `index.html` or serve the folder. Deployed as static assets by a Cloudflare Worker (`wrangler.jsonc`).

Pages: Home, Services, Process, Gallery, Contact. `robots.txt` and `sitemap.xml` are included, and the home page carries LocalBusiness structured data.

## Images

The photos in `assets/img/` are stand-ins and are not completed Lopez Concrete jobs. Swap in real job photos when available, keeping the file names.

`pour-a.webp` is a photo by Nihar Reddy Jangam on Unsplash (https://unsplash.com/photos/CG-xsq0LHcc), used under the Unsplash License.

The driveway cutaway on the Services page (`assets/img/drive/`) is built from Unsplash photos, all used under the Unsplash License: crushed stone by Wolfgang Weiser (https://unsplash.com/photos/iZwfQUCxJjY), soil by Ryan Schram (https://unsplash.com/photos/7SybXy-hkXM), cement by Bernard Hermant (https://unsplash.com/photos/S_Ei2XW3VxM), concrete by Artur Solarz (https://unsplash.com/photos/FpwR-wfUhDA) and pine boards by Stephanie Moody (https://unsplash.com/photos/0H2v0Uec7Zk).

## If the owner attaches their own domain

Change `SITE` in the generator (canonical, Open Graph and sitemap addresses) or search the HTML for `https://lopezconcrete.nextdaydigital.org` and replace it.
