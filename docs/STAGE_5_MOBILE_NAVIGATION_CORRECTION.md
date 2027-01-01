# Stage 5: mobile navigation and visual reliability correction

## Scope
This corrective stage closes the mobile-navigation regressions discovered after the Stage 4 visual refresh.

## Changes
- Keep one canonical four-destination Liquid Glass dock in the shared application layout.
- Remove the legacy page-level five-item mobile bars from the public landing and professional dashboard so they cannot overlap the shared dock.
- Give signed-out visitors truthful actions: Inicio, Explorar, Entrar and Soy profesional.
- Replace the administrator dock's invalid profile destination with the authorized Funciones destination.
- Make theme preference reads/writes resilient when browser storage is unavailable; the visual theme still changes for the current session.

## Verification
- CI includes regression assertions that the Home page no longer renders a second mobile dock and that guest/admin destinations remain correct.
- Production deployment is considered complete only after the matching Render static-site deploy is live on the main branch.
- The reference screenshot previously described as “After” was not retained in the conversation history. The implementation therefore preserves the recorded requirements: four destinations, SVG icons, labels, clear active state and Liquid Glass styling; exact pixel matching to the lost image cannot be claimed.
