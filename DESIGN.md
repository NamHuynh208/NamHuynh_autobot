# AutoBot · Design

## Direction

The Vietnamese dashboard is a cosy pastel desktop. One application window sits on a cream sky with drawn clouds, and the newest report lies in it like an opened letter. The scene does work: every folder, note and bar shows real state or performs a real action. All artwork is original SVG; the mascot is a small robot sorting mail.

| Scene | What it does |
| --- | --- |
| Compose-style button | `Quét & Tóm tắt ngay`, available from every page on desktop |
| Sidebar folders | The three pages; the pink badge counts messages not yet summarised |
| Sticky note and robot | Shows the same count; decorative duplicate, hidden from assistive technology |
| Letter | From, subject, the important part, then one folded-corner sheet per source |
| Status bars | The four services: mint is healthy, butter needs a look, pink is an error, grey is idle |
| Mail lists | Report history and messages; a pink envelope and bold sender mark unsummarised messages |
| Dashed label on the window edge | Feedback after an action (`#feedback`), pink for errors |
| Desktop folders | Open the message list with one filter set; hidden below 1180px |
| Taskbar | Page links, service health, clock |

The minimise, maximise and close shapes are decoration (`aria-hidden`, not focusable).

## Type

Self-hosted woff2 in `autobot/app/static/fonts/`, SIL OFL 1.1 (`OFL.txt`), Latin and Vietnamese subsets. All 134 accented Vietnamese letters were checked by eye in every face.

- **Saira Semi Condensed 800**: headings. Page headings are uppercase with a line height of 1.22 so stacked marks do not collide.
- **M PLUS 1 Code 500**: labels, buttons, navigation, status, times, IDs. Never for report text.
- **Be Vietnam Pro 400/600**: everything that is read, limited to 72ch.

## Tokens

Defined at the top of `autobot/app/static/style.css`.

| Role | Value |
| --- | --- |
| Ink / secondary text | `#14233f` / `#4b5d7c` |
| Label text, checked controls | `#2a5aa3` |
| Desktop / paper | `#fff8ea` / `#fffdf7` |
| Title bar, active row, taskbar | `#a9cdf7` |
| Decorative line / control border | `#8db4e6` / `#5f86bf` |
| Good / warning / error text | `#1e5938` / `#6b4408` / `#8c2f46` |
| Good / warning / error fill | `#e2f2e4` / `#fff4d8` / `#fdeaec` |
| Focus ring | `#2f63b5`, 3px |

Text pairs are at least 5.5:1; control borders and focus rings at least 3:1. Pale blue is a surface colour, never a text colour. State is always written out as well as coloured.

## Layout

- **1180px and up**: window (at most 1380px), desktop folders, taskbar. The content pane scrolls inside the window.
- **720 to 1179px**: the same window without the folders. Up to 1000px the message table becomes stacked rows.
- **Below 720px wide or 500px high**: the window fills the screen, the page itself scrolls, and the sidebar navigation becomes the bottom bar. The scan button appears on the report page only.
- Controls are at least 44px high.

## Motion

The letter bobs slowly; nothing else moves on its own. `prefers-reduced-motion` turns off all animation and transitions.

## Constraints

The CSP allows only same-origin styles, scripts, images and fonts: no inline `style`, no data URIs. `/demo` serves this same `dashboard.html` and replaces its `dashboard.js` script tag, so keep that tag unchanged.
