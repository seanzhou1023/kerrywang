# Kerry Wang — Bay Area Real Estate Personal Website

A quiet-luxury, bilingual (**English / 中文**) personal brand website for **Kerry Wang** (`CA DRE #02108484`), Bay Area & Silicon Valley Residential Real Estate Advisor at **Aspire Homes** and Co-Founder of **KoStone Group**, built for **GitHub Pages**.

## Live URLs (Once Deployed to GitHub Pages)

- **Clean Professional URL (for clients, business cards, social media):**
  `https://seanzhou1023.github.io/kerrywang/`
- **Birthday Gift Reveal URL (auto-opens the hidden keepsake card & golden champagne petals):**
  `https://seanzhou1023.github.io/kerrywang/?birthday=1`
- **Direct Chinese View:**
  `https://seanzhou1023.github.io/kerrywang/?lang=zh`

> **How the Hidden Birthday Easter Egg Works:**
> Normal visitors see a 100% pure, luxury real estate personal website with zero birthday clutter. Clicking the tiny champagne-gold star (`✦`) at the bottom-right of the footer—or visiting with `?birthday=1`—opens the private birthday keepsake letter and curated family photo gallery.

## Easy Customization

- **Edit the birthday letter or swap keepsake photos:**
  Edit `assets/js/birthday-note.js` and replace any image in `assets/images/birthday/`.
- **Replace Kerry's portrait:**
  Replace `assets/images/kerry-portrait.jpg` with any preferred high-resolution portrait.
- **Update listings, bio, or metrics:**
  Edit `assets/js/i18n.js`.

## Local Preview

```bash
python3 -m http.server 8000
# Open http://localhost:8000/ (clean client view)
# Open http://localhost:8000/?birthday=1 (birthday reveal view)
```
