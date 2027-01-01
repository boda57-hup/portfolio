# Restoring the portfolio motion (in progress)

Anchor: user message chatevent-01MB8BJG030000000000000000 ("الكارت اللي بيتحرك / الليزر / خلفية الستارة اللي بتتحرك زي الموجة").
Parent todo: todo-01MB8ECE7YMNHZ0Z244E609DTK.

## Where the original lives
The live site (boda57-hup/portfolio) was rebuilt Jan 1 as a static page. The React build it replaced is
still in git history: commit **3cfbf7c** carries the built React app:
- assets/index-BwokqsxA.js  (app + Aurora + ProfileCard + Dock)
- assets/Below-DDvndGVr.js  (page sections + BorderGlow + Reveal + CountUp)
- assets/Lanyard-CHA3R1Ci.js (three.js 169 + the 3D Lanyard badge component)
- assets/index-j7_IWj_E.css, Below-IRVf98IF.css, Lanyard-BdRMAztH.css
- assets/badge-BNxM1Nn7.png (badge texture for the lanyard)
Commit 7329e4c deleted them as "unused".

Extracted to /workspace/orig (git archive 3cfbf7c) and a runnable shell at /workspace/orig/index.html
(root div + module script), served on :8099 for screenshots. Prettified copies in /workspace/pretty.

## The three things he named (mapped)
1. الخلفية اللي زي الستارة / الموجة  -> Aurora (WebGL fragment shader), hero only, desktop only.
   Props used in the app: colorStops ["#214A67","#84ADD3","#01192D"], amplitude .85, blend .62,
   speed .55, height .6, glow .7, brightness 1.05, scale 1.1, dpr 2. Mobile falls back to
   .hero-aurora-static gradient.
2. الكارت اللي بيتحرك -> two candidates, both restored:
   a) hero ProfileCard (tilt + holo + glare + parallax), props: theme dark, backdropColor #01192D,
      radius 20, holo .75, glare .45, tiltStrength 10, parallax 6, enableTilt desktop only.
   b) the 3D Lanyard badge in the About section (three.js, swinging on a strap), props: orientation
      landscape, cardColor #01192D, finish glossy, metal silver, cornerRadius .22, size .72,
      strapColor #214A67, strapWidth .7, gravity 1, damping .55, breeze .45, dpr 2.
      Mobile used the static badge webp instead.
3. الليزر -> BorderGlow on the About panel (and the promo card): the intro "sweep" runs a light
   along the panel edge (angle 110deg -> 465deg) and then the edge follows the cursor.
   About panel props: backgroundColor #01192D, borderRadius 26, glowColor "85 145 182",
   colors ["#84add3","#adcff0","#5591b6"], glowRadius 46, glowIntensity .85, fillOpacity .32.

## Approach (no reinvention: run the original code)
Vendor the original bundles and mount the exact components as small React islands on the static page.

Done so far:
- vendor/index-BwokqsxA.js  = original, with the auto-mount `zf(document.getElementById("root")).render(...)`
  removed and extra exports added: createRoot (zf), Aurora (wh), ProfileCard (Nh).
- vendor/Below-DDvndGVr.js  = original, export extended with BorderGlow (ri).
- vendor/Lanyard-CHA3R1Ci.js = original chunk untouched (it imports ./index-BwokqsxA.js, so it must stay
  next to the vendored app bundle).
- assets/badge.png = the original badge texture (was assets/badge-BNxM1Nn7.png).
- effects.css = the exact rules for profile-card*, aurora*, lanyard*, border-glow*, edge-light,
  hero-card, badge-static, extracted from the original stylesheets with their media queries.

Still to do:
1. assets/effects.js (module): import { j as jsx, r as React, createRoot, Aurora, ProfileCard } from
   ../vendor/index-BwokqsxA.js, { BorderGlow } from ../vendor/Below-DDvndGVr.js, Lanyard from
   ../vendor/Lanyard-CHA3R1Ci.js; mount each into its placeholder (desktop-only for aurora/lanyard,
   matchMedia("(max-width: 767px)") like the original).
2. index.html / en.html:
   - hero: `<div class="hero-aurora" id="aurora-mount">` + replace `.pcard` with
     `<div class="hero-card" id="hero-card-mount">` (mount renders the original card).
   - about: turn `.about-panel` into the BorderGlow card (`.border-glow-card panel` with
     `<span class="edge-light">` + `.border-glow-inner`), and make it a 2-col about-grid with
     `<div class="lanyard-wrap" id="lanyard-mount">` beside the copy.
   - link effects.css and assets/effects.js.
3. BorderGlow's cursor tracking + intro sweep are React-only; the component handles both once mounted,
   so the panel content has to be passed as children -> mount the whole about inner grid via React with
   the copy injected as HTML strings from the page (or port the 40-line pointer handler to vanilla and
   keep the panel markup static). Decide when building; the CSS is already in place.
4. Screenshot desktop + phone, compare against /workspace/shots/orig/*.png, then report to main.
   DO NOT deploy until main has shown him.

## Screenshot harness
/workspace/shot/cdp.mjs + spec JSON drives headless Chrome over CDP (no npm needed):
  node cdp.mjs spec.json   with google-chrome --headless=new --use-angle=swiftshader
Serve the site first in the same bash call (background servers die when the call returns).
Reference shots of the original: /workspace/shots/orig/{hero2-1440,lanyard3-1440,panelglow2-1440}.png
Note: the Aurora canvas exists at the right size in the original build but came out blank in headless
capture; the shader itself is untouched, verify with the port.

## STATUS at 13:15 (run 1 end)
Working locally, NOT deployed.
Done and verified in headless Chrome at 1440 and 390:
- Aurora hero background: canvas 2880x1476 (dpr 2), two frames 1.3s apart differ by ~262k pixels -> it is animating.
- Profile card (original ProfileCard): tilt/holo/glare mount, mobile tilt off as before.
- BorderGlow on the About panel: edge light + cursor tracking + intro sweep.
- Lanyard 3D badge in About (desktop), static badge image on phones, exactly as the old build did.
- en.html checked: same islands, English strings ("Abdallah Adel").
Files: vendor/{index-BwokqsxA,Below-DDvndGVr,Lanyard-CHA3R1Ci}.js (originals, exports patched),
assets/effects.js (mounts), effects.css (verbatim rules + a little glue), assets/badge.png.

### Remaining
1. Floating social dock (bottom, magnification). Component is `Ah` in index-BwokqsxA.js; the identifier
   was not found with a simple `Ah=` grep — search for the Dock prop signature
   (`baseItemSize`,`magnification`,`panelHeight`) and export it.
2. Scroll reveal (Jt in Below-DDvndGVr.js) and count-up (Gp) — confirm identifiers, export, wrap sections.
3. About layout polish: the panel is ~700px tall and the copy column reads narrow next to the badge
   (old build: badge column ~40%, copy ~55%, panel ~640px). .border-glow-inner columns are currently
   1.35fr/.85fr.
4. Compare against /workspace/shots/orig/*.png, then send screenshots to main; deploy only after the
   user has seen them.

## STATUS at 13:25 (run 1 close)
Added since the 13:15 note: floating social dock (original Dock component, exported as Dock from the
vendored app bundle, wrapper .dock-wrap + tucked-until-scroll behaviour, CSS extracted from the
original stylesheet), and a scroll reveal (.rv/.rv-in, IntersectionObserver + 2.5s safety timer so
nothing can stay hidden). About layout fixed: .about-inner is the grid (1.05fr/.95fr, the old split);
the copy column now fills its side and the panel is ~590px tall.

Stats confirmed from the live site (fetched): 3+ projects / 14 tools / 2 languages. The "12" is the old
React build; the rebuild changed it to 14. Do not touch those numbers.

### OPEN: the lanyard badge is cropped
The card is drawn against the right edge of its frame and cut there. Ruled out: wrap/.lanyard/canvas all
measure 501px, canvas 1002 at dpr 2, so not a sizing bug. Tried the old column split, the old wrap height
and size 0.72 -> 0.5; at 0.5 it is still edge-hugging, so it is the component's scene framing in this
mount. Next: read Lanyard-CHA3R1Ci.js camera/strap-anchor setup and the old page's container metrics
(the old build framed it centred in a ~498x460 box), and match. Do not guess.

### OPEN: count-up on the stats (Gp in Below-DDvndGVr.js - identifier not yet located).
