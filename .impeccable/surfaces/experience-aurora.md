# Experience aurora

Local animated enhancement to the existing experience section. The user explicitly requested a purple aurora from the sides, matching the top hero, fading in as the visitor scrolls down.

## Motion thesis

- Focal moment: the hero's purple light returns as flowing curtains in the side margins when the experience section enters view.
- Continuity: damped viewport-relative entrance progress reveals light rising from a -16 degree outward angle; vertical parallax tracks half the page scroll distance, with measured vertical overscan hiding the field edges. The final 0.8 viewport angles the light outward while retaining full opacity and horizontal position through the bottom of the page. The page scroll itself is untouched.
- Feedback: existing navigation and all experience text stay unchanged and above the decoration.
- Budget: two vertically overscanned SVG surfaces within a viewport-sized clip, one 16-unit blur per side, three static curtains per surface. Transform the complete SVG outside the filter to avoid continuously changing filter contents. No new WebGL context, asset downloads, or dependencies. Loops pause offscreen and when the document is hidden.
- Reduced motion: retain the purple field and scroll-linked opacity; disable entrance transforms, parallax, and spatial curtain animation.

## Direction contract

**THESIS:** Extend the hero's purple atmosphere into empty experience margins while keeping the list easy to read.

**OWN-WORLD:** Reuse the hero-derived #6111dd, #7c3df0, #a982f7 ramp on black, with untouched Rubik text and organization marks.

**STORY:** A visitor scrolls from projects into a more atmospheric experience section; the central reading column stays dark and controls remain usable.

**FIRST VIEWPORT:** Existing heading and first company group, flanked by softly moving light at both screen edges. The side field remains behind the content and contributes no layout height.

**FORM:** seed: none (pinned). The user asked for an aurora borealis effect propagating from the sides and fading in on scroll.

**FINISH:** "unreviewed and undocumented is unfinished; this build ends with the finish review, the verdict, DESIGN.md, and every shipping raster carrying its provenance"



