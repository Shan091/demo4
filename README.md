# Aarav Mehta Portfolio

A responsive one-page portfolio concept for a fictional first-year BCA student. It is built with semantic HTML, custom CSS, and vanilla JavaScript, with no frameworks, external JavaScript libraries, or build tools.

> **Demo notice:** Aarav Mehta is a fictional persona. Achievements and certificates are clearly labeled as samples. Replace all placeholder content, links, and contact details before sharing this portfolio.

## Highlights

- Floating glass navigation bar that hides on scroll down and returns on scroll up
- Custom SVG code prompt logo and matching favicon
- Editorial hero with a live build log and typing effect
- Responsive layouts for desktop, tablet, and mobile
- Scroll reveal animations and active section tracking
- Achievement filtering by category
- Accessible project, certificate, and proof dialogs
- Skill personalization with saved preferences
- Client-side contact form validation
- Sample resume download
- Back-to-top control and mobile navigation
- Reduced motion and reduced transparency support

## Sections

The page includes:

1. Hero
2. About
3. Skills
4. Achievements
5. Projects
6. Certifications
7. Activities
8. Education
9. Contact
10. Footer

## Tech stack

- HTML5
- CSS3 with custom properties
- Vanilla JavaScript
- No frameworks, package dependencies, or build step

## Project structure

```text
demo4/
  index.html
  css/
    style.css
  js/
    script.js
```

## Run locally

Open `index.html` directly in a browser, or use a local static server:

```powershell
cd demo4
python -m http.server 4173
```

Then visit:

```text
http://localhost:4173
```

## Customize

### Personal content

Edit `index.html` to update the name, introduction, education, social links, contact details, and section copy. Each main section has a descriptive ID such as `#about`, `#projects`, and `#contact`.

### Theme and glass navigation

The design tokens are at the top of `css/style.css`. The main palette and glass values include:

- `--violet` and `--mint`
- `--glass-bg`, `--glass-border`, and `--glass-chip`
- `--header-height`, `--bar-height`, and `--bar-max-width`
- `--header-shadow`

Dark and light theme values are defined separately. The default theme is dark. The selected theme is stored under the `portfolio-theme` key in `localStorage`.

The header auto-hide behavior is controlled in `js/script.js` by `HEADER_HIDE_AFTER`, `HEADER_DOWN_THRESHOLD`, and `HEADER_UP_THRESHOLD`.

### Logo and favicon

The header and footer use an inline `<svg class="brand-mark">` logo. Replace both SVG blocks and the favicon data URI in the `<head>` of `index.html`.

### Achievements

Achievement cards use `data-category` attributes. Keep each value aligned with one of the filter buttons and its `data-filter` value.

### Projects

Projects are cards in `index.html`. Each project action includes a `data-project-practice` note. The dialog reads the project title, summary, metadata, technologies, and practice note from the card.

### Certificates

Update the certificate cards in `index.html`. The certificate dialog uses the card's title, type, issuer, date, and visual mark.

### Resume

The resume button currently generates `Aarav-Mehta-Sample-Resume.txt` from the `resumeButton` handler in `js/script.js`. Create a real PDF and replace that handler with a link to it before publishing.

### Contact form

The contact form validates locally in the browser and does not send messages. Connect it to a service such as Formspree or Netlify Forms if you need a working contact form.

## Accessibility

The page includes semantic landmarks, a skip link, visible focus states, descriptive labels, accessible dialogs, and support for reduced motion and reduced transparency. The current build passes HTML validation and scores 100 in Lighthouse Accessibility, Best Practices, and SEO in local testing.

## Notes

- This is a static front-end demo with no backend.
- GitHub and LinkedIn links are placeholders.
- Sample achievements and certificates are not real qualifications.
- Browser support targets current versions of Chrome, Edge, Firefox, and Safari.
