# LNMIIT campus tour | Admissions pilot

This student project needs institutional sign-off before publication as an official campus resource. The tour is a visualization. Use the institute's current directions for actual visits, accessibility planning and emergencies.

## Choose an entry point

- [Full 3D tour](https://lnmiit-3d-map.vercel.app/) starts at the Golden hour aerial view. Visitors can open the numbered plan during startup.
- [Lightweight campus plan](https://lnmiit-3d-map.vercel.app/#plan) is the suggested embed for the admissions page. It skips the 3D engine, model scripts, loading images and guide on first visit. Selecting **3D campus** starts the aerial view. **Walk from here** opens the chosen stop.
- [Walking tour](https://lnmiit-3d-map.vercel.app/#walk) starts on foot. A separate full-page link is helpful for small screens and keyboard navigation.

## Embed on a staging page

This example assumes an HTTPS page at lnmiit.ac.in or www.lnmiit.ac.in and a separate origin for the tour. Use an institute-controlled deployment for the official release and update both URLs. Publish only the public directory. No database, credentials or campus single sign-on are needed.

```html
<section aria-labelledby="campus-tour-title">
  <h2 id="campus-tour-title">Explore the LNMIIT campus</h2>
  <p>Choose a landmark on the plan or explore on foot in 3D.
     Buildings, paths and distances are approximate.</p>
  <p><a href="https://lnmiit-3d-map.vercel.app/" target="_blank"
        rel="noopener noreferrer">Open the full 3D tour in a new tab</a></p>
  <iframe class="campus-tour" title="LNMIIT campus plan and 3D walking tour"
          src="https://lnmiit-3d-map.vercel.app/#plan"
          width="960" height="680" loading="lazy" referrerpolicy="no-referrer"
          sandbox="allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox">
  </iframe>
</section>
```

Put these rules in the parent site's stylesheet.

```css
.campus-tour {
  display: block;
  width: 100%;
  height: clamp(420px, 76vh, 880px);
  height: clamp(420px, 76dvh, 880px);
  border: 0;
}
```

- Keep the tour on its own origin, isolated from the main site and privileged session cookies. The example's sandbox assumes different origins. Popup permissions support visitor-initiated reference links. No top navigation, device access or form submission is needed.
- The tour's Content Security Policy permits its own origin and exactly the two HTTPS college origins above as ancestors. An admissions subdomain, staging domain or nested CMS preview must be separately reviewed and explicitly listed. Avoid wildcard origins. Update the matching test if the allowlist changes.
- In the parent site's existing CSP, add the exact tour origin to the permitted frame sources. Keep existing sources and other directives. Check every ancestor in a nested frame. A blanket DENY or SAMEORIGIN frame header on the tour can break the cross-origin embed.
- Vercel reads the headers in vercel.json. Other servers must configure equivalent response headers, HTTPS, correct file types, compression and cache revalidation. Preserve the vendor licences. Publish each version atomically so the document, scripts and styles stay compatible.

## Release checks

1. **Admissions and facilities** should review all 36 names, the hostel distinction, the unconfirmed Guest House temple, current construction and approved public-facing detail. Validate the accessibility and directions links supplied on the parent page. Review permissions for the guide artwork, branding and references.
2. **Web team** should test the actual parent page in Chrome, Safari and Firefox with keyboard, touch, screen reader, reduced motion and throttled mobile data. Try a phone in both orientations. Test the plan, full-screen link, a guided walk, search, exit and reload. Check the plan when WebGL is unavailable. The interactive plan also offers a landmark select control. A static plan is provided with scripting disabled.
3. **IT** should confirm HTTPS, frame boundaries, response headers and cross-origin links on staging. Review hosting logs, access, retention and any parent-page analytics. The app has no login, tracker, location lookup or persistent visitor profile. Search and route computation happen in the browser. Hosting requests and links that visitors open can still generate server logs.
4. **Maintainer** should run `node tests/release.cjs` and `node tests/campus.cjs` on Node 20 or later. The first checks configuration and assets. The second simulates all 1,260 ordered routes with a stub GPU. Run a real browser check separately. The four local renderer files match three@0.128.0 after trimming outer whitespace. Review advisories and test a coordinated renderer and shader upgrade before changing those files or their pinned checksums.
5. **Release owner** should restrict production permissions, protect the release branch, require review and retain a known working deployment. If an update fails, revert to that deployment or remove the iframe and keep the institute's campus-map link available.
