# Stage 6: BeautyFlow experience rebuild

## Visual audit findings
- The desktop workspace grid reserved a third 320px column even though the layout did not mount a right-side panel. This compressed the public hero and created unused horizontal space.
- The desktop landing hero used a full-bleed background image with text placed over it. At intermediate widths, the copy and image competed visually.
- The mobile navigation capsule needed softer, more complete rounding and readable labels.
- Android browser tap feedback could display the default blue highlight on controls.
- The install prompt described every device as a phone and could be shown in desktop browsers.
- Theme tokens changed immediately across many surfaces, making light/dark switching feel abrupt.
- The app mark was too abstract at small sizes and did not communicate a recognizable identity.

## Changes delivered
- Rebuilt the public hero with independent text and original SVG editorial artwork. Desktop uses a two-column composition; mobile stacks the artwork and copy without overlay collisions.
- Corrected the desktop workspace grid to reserve only the sidebar and actual main content.
- Replaced the app mark, favicon, maskable PWA mark and wordmark with a consistent high-contrast BF identity.
- Refined the mobile navigation into a floating capsule with 38px outer rounding, softer active state and shorter readable destination labels.
- Disabled the browser's blue tap highlight while retaining keyboard-visible focus indicators.
- Restricted phone-install guidance to Android/iOS mobile user agents and made session-storage access defensive.
- Added coordinated color, surface, border and shadow transitions with reduced-motion support.
- Added regression assertions for the new hero, touch feedback, dock shape, theme transitions and mobile-only installation prompt.

## Reference
The supplied “After” image was used as a visual reference for a floating, translucent bottom dock and a clearly highlighted active destination. Its unrelated application content was not copied.
