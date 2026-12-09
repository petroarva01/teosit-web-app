/** sessionStorage key: the intro plays once per browser session. */
const introStorageKey = "teosit-intro"

/**
 * Runs in <head> before the first paint. Flags the first visit of a session
 * (unless reduced motion is on) so CSS shows the intro overlay.
 */
export const introScript = `try{if(!sessionStorage.getItem(${JSON.stringify(introStorageKey)})&&!matchMedia("(prefers-reduced-motion: reduce)").matches){document.documentElement.dataset.intro="";sessionStorage.setItem(${JSON.stringify(introStorageKey)},"1")}}catch(e){}`

/**
 * The logo's three triangles draw themselves, light bursts out of them and
 * the curtain lifts. Pure CSS (see `.intro` in globals.css): it is hidden
 * unless introScript flagged this visit, and never blocks interaction.
 */
function Intro() {
  return (
    <div aria-hidden="true" className="intro">
      <span className="intro-burst" />
      <svg
        viewBox="-4 -4 227 199"
        className="intro-logo relative w-[min(28vw,150px)]"
      >
        <defs>
          <linearGradient id="intro-gradient" x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#60A5FA" />
            <stop offset="0.5" stopColor="#A855F7" />
            <stop offset="1" stopColor="#F0ABFC" />
          </linearGradient>
        </defs>
        <path pathLength={1} d="M109.3 3L158.2 87.6H60.5Z" />
        <path pathLength={1} d="M51.8 102.6L100.7 187.2H3Z" />
        <path pathLength={1} d="M166.8 102.6L215.7 187.2H118Z" />
      </svg>
    </div>
  )
}

export { Intro }
