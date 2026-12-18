# LNMIIT Jaipur · 3D Campus Map

A student-built virtual tour of the LNM Institute of Information Technology in Jaipur. Explore the campus from above, switch to a north-up plan or walk between 21 landmarks.

## Run locally

From the repository root, run `python3 -m http.server 8000 --directory public` and open [localhost:8000](http://localhost:8000). All runtime assets are local, including Three.js r128. No install, API key or map tile service is required.

## Deploy on Vercel

Import this repository into Vercel and keep the root directory at the repository root. Use the **Other** preset. The included `vercel.json` publishes `public` without an install or build command. Deploy the default branch. Share the deployment URL, or append `/#plan` for the interactive plan and `/#walk` for the on-foot tour.

## Explore

- Drag to orbit, right-drag to pan and scroll or pinch to zoom. Pick a label or select a landmark to focus on it.
- Select **Walk campus** to start from the current landmark. Use the arrows or WASD, drag to look and click a point on the ground to move. Hold Shift to jog. On a phone, use the joystick and swipe to look around.
- Press **M** for destinations, **C** to switch camera, **H** for help and **Esc** to return to the aerial view.
- The north-up plan supports pan, zoom and landmark selection even without WebGL.

## Project layout

- `public/index.html` contains the interface and the vector plan. `public/campus.css` styles the desktop and touch controls.
- `public/js/campus.js` builds the 3D scene, routes and camera controls. The local site grid runs east and south. Building heights use metres.
- `public/js/plan.js` handles plan navigation and transfers the selected landmark to the 3D view. Landmark indices are shared across both views.
- `public/vendor` and `public/assets` include the renderer, fonts and their notices. The walking character is based on artwork provided by the project owner.
- Run `node tests/campus.cjs` with Node.js 20 or newer to simulate walking and check all ordered landmark routes. This test stubs the browser and GPU. Check the rendered scene on WebGL hardware before a release.

## Scope and references

This independent visualization is for virtual exploration. Building details, elevations, landscape, distances and paths under trees are approximate. Use institute information and on-site signs for directions.

The layout was interpreted from the [campus map](https://lnmiit.ac.in/campus-map/), the [institute plan](https://lnmiit.ac.in/uploaded_files/INSTITUTE_BROCHURE_2024_25.pdf#page=104), [satellite imagery](https://www.google.com/maps/@26.9329188,75.923177,996m/data=!3m1!1e3) and campus photographs. No satellite images or tiles are served by this project.
