# W05 Rocket Launcher Overhaul

The AK9 image informed the dominant cylindrical silhouette, graphite palette, and substantial lower assembly. The ZERO DIRECTIVE model uses three stepped barrel jackets, a dark segmented front shroud with a narrow titanium lip, recessed panels and fasteners, and an offset status display. The underslung carriage has its own beveled casing, dark seam, and status cells. The compact first-person rear housing and low support grip keep the launcher close to the eye and below the center of the gameplay view. The Armory and world assemblies use the longer rear housing.

| First-person ready | Carriage extended | Reload complete |
| --- | --- | --- |
| [Idle screenshot](evidence/idle.jpg) | [Extended screenshot](evidence/access.jpg) | [Ready screenshot](evidence/ready.jpg) |

[Armory model](evidence/armory.jpg) · [Armory reload](evidence/armory-reload.jpg) · [Browser evidence](evidence/validation.json)

## Reload presentation

The viewmodel dips as the player reaches for a grip point on the undercarriage. The carriage drops, shifts left, and rolls toward the support hand. The hand follows a sealed prop through pickup and across to the moving carriage, releases it after seating, and guides the carriage back. A short lock response, hiss, and cyan pulse accompany the final settle. The display looks cyan with a round ready, amber with an empty launcher, and pulses amber during the refresh until confirmation. Armory **Test reload** plays the same animation on an isolated slot.

| Presentation marker | Progress |
| --- | ---: |
| Carriage starts to extend | 12% |
| Carriage reaches full extension | 30% |
| Hand picks up the sealed prop | 34% |
| Prop seats | 60% |
| Carriage restoration begins | 65% |
| Carriage closes and cyan confirmation begins | 84% |
| Pneumatic release | 87% |
| Return to the normal carry pose | By 100% |

The existing open, insert, and close phases still run for 0.7128 s, 2.4552 s, and 0.792 s at baseline class speed. The gameplay state credits one round and deducts one reserve round at the existing end-of-insert boundary. The presentation reads that same class-scaled clock and performs absolute per-frame transforms. Interruption restores the carriage and hides the single reusable prop.

The launcher retains the existing launch, backblast, flight trail, and impact effects. Viewmodel recoil reads the authorized projectile spawn and the impact effect reads the swept collision point. The carriage, prop, display, and exterior use the existing per-material geometry baking and disposal. Their animation changes transforms and material parameters using preallocated objects.

## Audio handoff

The lock temporarily reuses the installed LMG cover recording and the release reuses the shipped Plasma hiss. W05 owns separate playback voices, so the files can still serve their original weapons. The launcher retains its existing shot and impact fallbacks. The reload update dispatches the two cues once when the authoritative clock crosses their markers.

| Cue | Replacement or addition |
| --- | --- |
| Initial movement | Quiet equipment movement at the start of the dip |
| Exterior deployment | Short, load-bearing servo movement at 12% |
| Exchange | Metallic handling at pickup and contact at seating |
| Exterior restoration | Motorized return starting at 65% |
| Lock | Dedicated low industrial clunk, replacing the temporary cut at 84% |
| Release | Short pneumatic hiss, replacing the temporary clip at 87% |
| Ready feedback | Quiet electronic tone with the cyan pulse |
| Launch and impact | Dedicated launcher report and suitable environment tails |

[Installed CC0 lock credit](../../src/assets/audio/weapons/lmg-fidelity/clip_manifest.json) · [Installed release clip credit](../../src/assets/audio/weapons/batch3/clip_manifest.json)

## Verification

The Area 51 browser fixture uses the real first-person camera and routes movement, sprint, ADS, fire, reload, pause, and weapon switching through the game's inputs. It verifies projectile flight and impact, display colors, extension, confirmation, ammo timing, and restoration. The Armory fixture exercises the reload control separately. Chromium uses software WebGL. Screenshots are sampled from deterministic 120 Hz gameplay steps. For the screenshot run, use `ROCKET_STILLS_ONLY=1 CHROMIUM_PATH=/usr/bin/chromium node scripts/test-rocket-browser.mjs`.

- [Hip](evidence/idle.jpg) · [Walk](evidence/walk.jpg) · [Sprint](evidence/sprint.jpg) · [ADS](evidence/ads.jpg) · [Depleted](evidence/depleted.jpg)
- [Discharge](evidence/discharge.jpg) · [Flight](evidence/flight.jpg) · [Impact](evidence/impact.jpg)
- [Extension](evidence/access.jpg) · [Transfer](evidence/transfer.jpg) · [Seating](evidence/seating.jpg) · [Restoration](evidence/closure.jpg) · [Confirmation](evidence/confirmation.jpg)

`test:rocket` covers animated contacts, pause, original gameplay timing, recoil clearance, eight repeated reloads, and geometry disposal. `test:audio` checks progression, class scaling, independent voices and playback cleanup. The other arsenal, viewmodel, runtime, and preparation suites cover shared behavior.

W05 is stacked on [W04 PR #29](https://github.com/fcootes/Gun-Arena-V2/pull/29). The W05 review diff covers the launcher.
