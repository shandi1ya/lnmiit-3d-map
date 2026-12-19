# LNMIIT Jaipur · 3D Campus Map

A student-built virtual tour of the LNM Institute of Information Technology in Jaipur. Explore the campus from above, switch to a north-up plan or walk between 36 landmarks.

## Deploy on Vercel

Import this repository into Vercel and keep the root directory at the repository root. Use the **Other** preset. The included `vercel.json` publishes `public` without an install or build command. Deploy the default branch. Share the deployment URL, or append `/#plan` for the interactive plan and `/#walk` for the on-foot tour.

### Direct links

- [Girls’ Hostel (GH)](https://lnmiit-3d-map.vercel.app/#gh) opens the original west hostel near the library.
- [GH Extension](https://lnmiit-3d-map.vercel.app/#gh-extension) opens the long building east of the research park.
- [Main entrance](https://lnmiit-3d-map.vercel.app/#gate-walk) starts on the road outside the gate.
- [Hanuman Ji Temple](https://lnmiit-3d-map.vercel.app/#hanuman-temple) faces the courtyard from the BH1 and BH2 walk.
- [Guest House Temple (approx.)](https://lnmiit-3d-map.vercel.app/#guest-house-temple) shows a possible site by the lawn.
- [Campus plan](https://lnmiit-3d-map.vercel.app/#plan) opens the numbered, north-up view.

## Explore

- Drag to orbit, right-drag to pan and scroll or pinch to zoom. Pick a label or select a landmark to focus on it.
- Select **Walk campus** to start from the current landmark. Use the arrows or WASD, drag to look and click a point on the ground to move. Hold Shift to jog. On a phone, use the joystick and swipe to look around.
- Press **M** for destinations, **C** to switch camera, **H** for help and **Esc** to return to the aerial view.
- The north-up plan supports pan, zoom and landmark selection even without WebGL.

## Project layout

- `public/index.html` contains the interface and the vector plan. `public/campus.css` styles the desktop and touch controls.
- `public/js/campus.js` builds the 3D scene, routes and camera controls. The local site grid runs east and south. Building heights use metres.
- `public/js/districts.js` builds the covered walks, building entrances, roof and façade details, sports facilities, wall runs, shelters and landscaping. It uses the same plan coordinates as the route network. `public/js/entrance.js` handles the main gate.
- `public/js/plan.js` handles plan navigation and transfers the selected landmark to the 3D view. Landmark indices are shared across both views.
- `public/vendor` and `public/assets` include the renderer, fonts and their notices. The walking character is based on artwork provided by the project owner.
- Run `node tests/campus.cjs` with Node.js 20 or newer to simulate walking and check all ordered landmark routes. This test stubs the browser and GPU. Check the rendered scene on WebGL hardware before a release.

## Scope and references

This independent visualization is for virtual exploration. Building details, elevations, landscape, distances and paths under trees are approximate. Use institute information and on-site signs for directions.

The layout was interpreted from the [campus map](https://lnmiit.ac.in/campus-map/), the [institute plan](https://lnmiit.ac.in/uploaded_files/Institute-Brochure-2025-Medium.pdf#page=116), [satellite imagery](https://www.google.com/maps/@26.9329188,75.923177,996m/data=!3m1!1e3) and campus photographs. No satellite images or tiles are served by this project.

## Campus reconstruction notes

| Area | Model details and limitations |
| --- | --- |
| Academic core | Stepped library roofs, shaded pedestrian grid, lecture-hall approaches and research buildings. The canopy profiles, storefront names and colour choices are illustrative. |
| Residential | A student familiar with the campus identified GH and GH Extension. The BH1 and BH2 passages connect the central walk to the lawns. BH3 and BH4 have separate layouts. Entrances are approximate. |
| Hanuman Ji Temple | The [Google Maps pin](https://www.google.com/maps?q=26.9333979,75.9231657&t=k&z=20) places the shrine by the hostel walk. The pink stone, bell, scalloped arch, tower and courtyard draw on a [Sankalp photograph](https://res.cloudinary.com/dr0vforee/image/upload/v1693134961/sankalpimg/event_gh0iya.jpg) and an [October 2025 student photograph](https://image-static.collegedunia.com/public/reviewPhotos/1143390/IMG_20251016_223732211_HDR.jpg). Orientation and dimensions are estimated. |
| Temple near the Guest House | A student reported a second temple in this area. A [small red roof beside the lawn](https://www.google.com/maps/@26.934927,75.922061,124m/data=!3m1!1e3) is a possible match. The site's identity is unverified and the pavilion beneath the roof is illustrative. |
| Dining and recreation | The mess, food court, open-air theatre, playground, medical centre, SAC and court complex are included. Individual shop tenants, equipment and court assignments may change. |
| South and west | LICAI massing follows the overhead view. Its glass and truss design is inferred from architectural images. The BH4 expansion area remains open in this version. Tender notices do not establish completion. |
| Perimeter | The outer wall, internal enclosure runs, track and field access are estimates. A path opening here does not imply permission to enter a real facility. |

Further references include [campus facilities](https://lnmiit.ac.in/facilities/), the [campus aerial view](https://cwph-lnmiit.vercel.app/images/lnmiit-drone-view.jpg), [outdoor courts](https://www.collegebatch.com/static/clg-gallery/the-lnm-institute-of-information-technology-jaipur-256839.webp), [LICAI project update](https://alumni.lnmiit.ac.in/newsroom/news/LNMIIT-International-Centre-for-Artificial-Intelligence) and [institute project notices](https://lnmiit.ac.in/tenders/). The model is a student interpretation, with no claim of survey accuracy or real-time data.
