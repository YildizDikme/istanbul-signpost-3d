<div align="center">

<img src="docs/spin.webp" width="100%" alt="A chrome street pole turning back and forth: a yellow İstanbul Studio sign, a convex mirror with a red tram in it, a traffic light and blue and white direction signs">

# Istanbul Signpost 3D

**A website whose menu is a street pole in Istanbul.**

Scroll and it turns. Click a sign and you fall into that page.

[Run it](#run-it) · [Around the pole](#around-the-pole) · [Traffic lights](#the-traffic-lights) · [How it works](#how-it-works) · [Make it yours](#make-it-yours) · [Türkçe](README.tr.md)

</div>

Every sign on the pole is a menu item. Click one and the pole swings round to face you, the camera dives in and a coloured curtain sweeps you to the next page.

The pages behind the signs are small physics playgrounds. Ferries, simit, tea glasses, seagulls, brass tokens and traffic lights drop in from above. Grab one and throw it.

Built with **Three.js**, **cannon-es** and **GSAP**. The traffic lights were modelled in **Tripo**.

## Run it

You need [Node.js](https://nodejs.org) 20 or newer.

```sh
git clone https://github.com/YildizDikme/istanbul-signpost-3d.git
cd istanbul-signpost-3d
npm ci
npm run dev -- --open
```

`npm run build` writes the finished site to `dist/`, with a real HTML file for every page. `npm run preview` serves it.

## Around the pole

<img src="docs/projects.jpg" width="100%" alt="The projects page: a ferry, Galata Tower, a tea glass, a simit, a brass token and a traffic light on a bright blue floor">

<p>
<img src="docs/mirror.jpg" width="49%" alt="The İstiklal project page: a red tram bulging in a round convex street mirror on a dark red background">
<img src="docs/contact.jpg" width="49%" alt="The contact page: tea glasses, a simit, a seagull and ferry tokens on a pale floor">
</p>

| Sign | Opens | What's there |
| --- | --- | --- |
| Blue arrow | `/projects/` | A blue Bosphorus full of things to throw, then five projects |
| Round mirror | `/projects/istiklal/` and four more | The project photo, bent the way a real street mirror bends it |
| Navy plate | `/about/` | A workshop of enamel street plates and traffic lights |
| White direction sign | `/contact/` | A pier table with tea, simit and ferry tokens |

The site itself is in Turkish.

## The traffic lights

The two traffic lights you can throw around came out of Tripo. They were then compressed with glTF Transform and Draco so they load quickly:

| Model | Size | Triangles |
| --- | ---: | ---: |
| [`traffic-signal-opt.glb`](public/models/traffic-signal-opt.glb) | 28 KB | 8,838 |
| [`traffic-signal-v2-opt.glb`](public/models/traffic-signal-v2-opt.glb) | 86 KB | 9,201 |

Everything else is drawn in code: the pole and its own traffic light, the ferry, the tram, Galata Tower, even the sesame on the simit.

## How it works

- **The pole turns, not the page.** Scrolling changes an angle, and the pole eases towards it at the same speed on a 60 Hz or a 120 Hz screen.
- **The mirror is a shader.** It bends the project photo instead of rendering the whole scene a second time.
- **It rests when you do.** If nothing on the pole is moving, no new frame is drawn.
- **It adapts.** When the frame rate drops, the render resolution steps down.

Add `?debug` to the address to see the frame rate, draw calls and triangle count.

<details>
<summary><strong>Where things live</strong></summary>

```
src/
  main.js          starts the site
  homeScene.js     the pole on the home page
  data/site.js     every text, project and link
  core/            scrolling, camera, performance
  scene/           pole, signs, mirror, traffic light, materials
  physics/         the throwable objects and the Tripo models
  pages/           page changes, curtain, HTML templates, mirror shader
  ui/              loader, menu, cursor
scripts/
  prerender.mjs    writes one HTML file per page after the build
```

</details>

## Make it yours

All text, projects and links are in [`src/data/site.js`](src/data/site.js). Photos go in `public/projects/`.

İstanbul Studio is a made-up studio. Before you publish your own version, replace `istanbulstudio.design`, the email address and the social links. The address also appears in `index.html`, `public/robots.txt` and `public/sitemap.xml`.

## Credits

The idea of a street pole as a menu comes from [Hiroto Sato's portfolio](https://www.hirotos.com/). This is a separate build with its own model, signs and code.

Photos from [Unsplash](https://unsplash.com/license): [İstiklal](https://unsplash.com/photos/AyqNdGOA4Fg) by Hafizul Hafiz, [Galata](https://unsplash.com/photos/kGvxFxWNSV4) by Dan Cristian, [ferry](https://unsplash.com/photos/oq6pky8AJJQ) by Zekeriya Sen, [Bosphorus](https://unsplash.com/photos/xmZ7nuqK7kg) by Meriç Dağlı, [simit](https://unsplash.com/photos/lCIPO1NTzh4) by Youssef Mohamed.
