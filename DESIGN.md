# Profile card

Source: Open Design `a4c12169-332e-48d2-85be-44d4dfe1ce7c`, `index.html`, `site.css` and `src/`.

Layout: one centered identity column between equal flexible rows. The theme
picker sits in the upper right, in flow. Keep the dotted mask, safe-area
gutters and the compact landscape layout. No extra navigation or sections.

- Use the supplied Manrope variable font for the name (790, 1.105, −.057em)
  and role (500, 1.45). Use JetBrains Mono 400/700 for the terminal.
- Light: white background, #222222 ink. Dark: #10071e background, white
  ink. Both retain the #ff385c key accent. Respect system and pinned themes.
- HeroUI buttons: two 44px theme targets, original animated keycap and
  traffic lights. Keep hover, press, keyboard focus and reduced-motion states.
- HeroUI links and tooltips: use Remix Icon from `react-icons/ri` in profile
  order, with 52px targets on desktop and 44px on mobile. Hide missing contacts.
- The key opens a native modal dialog with xterm.js. Preserve its size and
  session on hide/minimize, reset on close. Below 700px wide or 480px high
  the window fits the visual viewport with an 8px inset unless maximized.
