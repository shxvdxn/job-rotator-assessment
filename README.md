# Job Rotator website

A responsive, front-end website for **Job Rotator**, a fair-order staffing platform where every opening is offered to the next qualified person in line. This repository holds the two main pages requested for the Web Developer assessment (second stage), plus the supporting pages needed to complete the navigation.

Live site: _add the GitHub Pages link here_

## Concept

Job Rotator's idea is that everyone gets a turn. The design follows from that: a "take a number" ticket motif, with openings moving down a visible line instead of being won by whoever applies first. The brand blue and gold are kept; the layout, components and copy are original to this project.

## Pages

| Page | File | What it does |
| --- | --- | --- |
| Home (Page 1) | `index.html` | Hero with an interactive rotation board, how a turn works for job seekers and employers, who the platform is for, a three-skill picker, latest openings, a request-talent form, About (company values and leadership), Contact and job alerts |
| Job board (Page 2) | `jobs.html` | Search, category, type and remote filters, a three-skill matcher that ranks roles, saved roles, shareable role links, a detail pane and a "join the line" form |
| Pricing | `pricing.html` | Membership and employer plans |
| Entrepreneurs | `entrepreneurs.html` | Startup help pathways and an intake form |
| Sign in / Sign up | `signin.html`, `signup.html` | Placeholder account screens |

## Features

- **Rotation board.** A live demo of the queue: the offer goes to ticket #1, who can accept or pass. If nobody responds within the window, the offer moves to the next ticket automatically.
- **Three-skill matcher.** A profile holds up to three skills. Picking skills on the home page carries over to the job board through the URL (`jobs.html?skills=...`), where roles are filtered and ranked by how many skills match.
- **Job board.** Live filtering and sorting, saved roles stored in `localStorage`, and each role addressable by link (`jobs.html?job=...`).
- **Forms.** Client-side validation with inline errors and a confirmation message.

## Tech and structure

Plain HTML, CSS and vanilla JavaScript. No framework, no build step, no dependencies.

```
index.html  jobs.html  pricing.html  entrepreneurs.html  signin.html  signup.html
css/styles.css     design tokens, layout and components
js/data.js         sample roles and skills
js/app.js          rotation board, skill picker, job board, forms, navigation
```

Because it is static, the site runs by opening `index.html` or from any static host. It is deployed here with GitHub Pages. All links are relative, so it works from a sub-path such as `/job-rotator/`.

Fonts are Fraunces and DM Sans from Google Fonts, with system fonts as the fallback.

## Sample data and limitations

- Roles, companies, member names and prices are fictional sample data and are labelled that way on the site.
- Forms validate input but do not send it anywhere. The sign-in and sign-up screens are placeholders until an authentication service is connected.
- The "place in line" shown on a role is illustrative.

## Accessibility and responsiveness

Skip link, labelled form fields, visible keyboard focus, ARIA live regions for status messages, and a `prefers-reduced-motion` fallback. The layout adapts from phone to desktop widths.

## Author

Designed and developed by Shavon Scale.

## Use

Prepared for recruitment assessment. Any commercial use is subject to a separate agreement.
