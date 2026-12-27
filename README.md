# relevantwine.github.io

Static website for **Relevant Games** (on Google Play as RelevantWine), a one-person studio making Android games with Godot.
Served at https://relevantgames.fr (custom domain, `CNAME` on the GitHub repo).

## Structure

- `index.html`: the studio page. Masthead with the animated logo, then one section per game, each in that game's own look, newest first (Greg Is 3 Raccoons, Brushy Blocks, Bendy Fenders, Satisfying Circles Deluxe, Sliding Penguins), house rules, contact.
- `privacy-policy.html`: the privacy policy for all the games. Play Console and AdMob link to this exact URL, so don't rename it.
- `app-ads.txt`: AdMob publisher line. AdMob reads it at the site root. Don't edit it.
- `style.css`: shared styles. The palette and fonts (Barlow, Barlow Condensed) are the studio logo's.
- `circles.js`: the small spinning-rings toy in the Circles section.
- `brushy-blocks/daily-print/`: Brushy Blocks' Daily Print browser challenge, built by `brushy_blocks/tools/marketing/build_challenge.py` (copy its output over the folder). The home page borrows its Bagel Fat One font.
- `inky-folds/daily/`: Inky Folds' Daily Fold in a browser (the app's own puzzles, a shared result's link plays that day with the sender's folds to beat), built by `inky_folds/tools/marketing/build_daily.py` (copy `build/web-daily/` over the folder; rebuild before its 150 days run out, with `--released` once the app is on Google Play).
- `img/`: screenshots and icons (WebP, about 480px wide), `og.png` share card.
- `favicon.svg`: the site icon (a real file, so Google Search can show it next to results).
- `robots.txt`, `sitemap.xml`: for search engines. The sitemap lists both pages and the screenshots.

The `<head>` of `index.html` holds the SEO tags: title, description, canonical, Open Graph / Twitter share card, and a JSON-LD block describing the studio and each game (`MobileApplication`). Don't add ratings or review counts to the JSON-LD by hand: Google treats made-up ratings as spam.

## Adding a game

1. Copy one of the `<section class="game ...">` blocks in `index.html`, then add a line to the `.shelf` list in the masthead.
2. Put 2 or 3 phone screenshots and a 256px icon in `img/` as WebP.
3. Add the game's section to `privacy-policy.html` (ads, purchases, what is stored) and bump "Last updated".
4. Copy one of the `MobileApplication` entries in the JSON-LD block of `index.html`. Mention the game in the meta description if it fits.
5. In `sitemap.xml`, add the new screenshots and update `lastmod` on the pages you changed.

## Deployment

Hosted with GitHub Pages. Pushes to `main` are deployed automatically.
