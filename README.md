<p align="center"><img src="assets/lite/small-welcome.webp" alt="NeXa RoVe" width="110"></p>
<h1 align="center">Andrzej Dul · Portfolio</h1>
<p align="center">I build web and mobile apps, study AI and spend some of my spare time teaching a robot how to get around.</p>
<p align="center"><a href="https://dulandrew.com/"><strong>Visit my portfolio</strong></a> · <a href="https://dulandrew.com/#projects">Explore my projects</a> · <a href="#how-i-choose-what-to-load">How it works</a> · <a href="#what-i-measured">Measurements</a> · <a href="#running-my-checks">Tests</a></p>

![My home page in Ultra, with RoVe on a trail under the night sky](docs/screens/home.jpg)

## Meet RoVe

<img align="right" src="assets/lite/listen.webp" width="158" alt="RoVe listening">

[NeXa](https://dulandrew.com/projects/nexa.html) started as a voice assistant on my PC. When I started building a physical robot, I thought it would be fun to give it a job on my website too.

Scroll down and RoVe follows the tracks. Stop at a project and the robot projects a small clue about what I built. Try the coffee cup or the barcode. Tap RoVe to open the menu.

I kept the project links in the page itself. If you’re here to find my work quickly, pick **All projects**.

<br clear="right">

## A few stops along the way

**Balanced · Cosmic Dawn**
I draw the same robot at a lower resolution and cut down on dust and stars. Here RoVe is introducing my robotics project.

![The project carousel in the dawn theme with a neural hologram](docs/screens/projects.jpg)

**Lite · Cosmic Night**
I rendered four poses in Blender using my existing model. The web page can show them without starting a 3D engine.

![The NeXa case study in Lite with a static rover and hologram](docs/screens/neural.jpg)

<p align="center">
<img src="docs/screens/gallery.jpg" width="30%" alt="Project gallery on a phone">
<img src="docs/screens/settings.jpg" width="30%" alt="Display settings in the light theme">
<img src="docs/screens/taskify.jpg" width="30%" alt="Taskify on a phone">
</p>

<img align="left" src="assets/lite/study.webp" width="115" alt="RoVe looking towards my project list">

I’ve written about the decisions I made on each project. For example, I explain how I scan a batch of labels in [Warehouse Barcode Studio](https://dulandrew.com/projects/warehouse-barcode-studio.html), how I plan a day in [Taskify](https://dulandrew.com/projects/taskify.html) and how I built [KERNEL Restore](https://dulandrew.com/projects/kernel.html).

<br clear="left">

[Read my notes on making a 3D portfolio work on low-end devices](https://dulandrew.com/#blog)

## How I choose what to load

I first noticed the problem on a slower phone. Scrolling felt heavy. In LibreWolf, some of the graphics were missing altogether. I wanted someone with WebGL switched off to be able to read about my work straight away.

I used progressive enhancement. I put the text, links and contact details in the HTML for all eight projects. I write each project description once and use it in the gallery and on the basic page. JavaScript adds the language picker, galleries, guide and forms. Only the animated views request Three.js and the robot.

```mermaid
flowchart TD
 A[HTML and links] --> B{Scripts available?}
 B -->|No| C[Readable English pages]
 B -->|Yes| D{Reduced motion, data saving or offline?}
 D -->|Yes| L[Lite]
 D -->|No| E{Manual choice or device hints}
 E -->|Lite or limited resources| L
 E -->|Animated view| F{WebGL available?}
 F -->|No| L
 F -->|Yes| G[Ultra or Balanced]
 G -->|Graphics failure| L
 G -->|Slow scrolling in Auto| H[Lower quality one step]
```

| Try a view | What I draw | Frame budget |
| --- | --- | --- |
| [Ultra](https://dulandrew.com/?mode=ultra) | Full scene and lighting, moving suspension and holograms | Up to 60 fps |
| [Balanced](https://dulandrew.com/?mode=balanced) | Smaller canvases, fewer particles and tyre marks | Up to 30 fps |
| [Lite](https://dulandrew.com/?mode=lite) | Still images, a project grid and a compact guide | No continuous rendering |

I keep the current project and form in the same document when the quality changes. I remember display preferences in the browser. System settings for reduced motion and data saving take priority. If a file fails, I limit retries and keep the links usable.

After a successful online visit and offline cache setup, I can reopen the main pages without a connection. My service worker only stores a list of local pages, scripts and styles. Photos, external links, translation and sending messages can still need a connection. I skip the initial cache setup when data saving is on.

## What I measured

I tested a cold page load at 390 × 844 in Chromium with a local gzip server. I counted encoded response bodies before the first scroll, with third-party requests and service workers blocked. I used the same test window for each row.

| View | First load | JS heap snapshot |
| --- | ---: | ---: |
| Previous version | 2.46 MB | 8.9 MiB |
| Ultra | 0.99 MB | 8.1 MiB |
| Balanced | 0.99 MB | 5.2 MiB |
| Lite | 0.25 MB | 2.1 MiB |

Ultra and Balanced download the same model. The difference is in how much I draw each frame. Lite cut the initial transfer by about **90%** in this test. The heap figures are single readings and exclude graphics memory.

In a separate mobile Lighthouse run, performance went from **51 to 58** in Auto. Lite scored **86**. Accessibility scored **100** in each run. Largest Contentful Paint was 3.5 s before, 3.6 s in Auto and 3.1 s in Lite. The smaller download helped most in Lite.

I used software rendering on the test machine. I saw the robot slow down in both 3D views during a scripted scroll. With a slower CPU and network, Auto switched from Balanced to Lite during scrolling. I still need to check sustained frame rates and battery use on a physical low-end phone.

## Running my checks

I publish the static site here. I keep the editable studio files and build tools locally. I can serve this checkout as it is with Node.js.

```sh
npm install --prefix tests
cd tests
npx playwright install chromium firefox
npm test
npm run measure
npm start
```

I open [the local preview](http://127.0.0.1:41739/) to try the three views. The tests use their own temporary local port. They never send a contact message.

| Folder | What I check |
| --- | --- |
| [Quality](tests/quality) | Mode selection, scrolling, rover controls and unsent drafts |
| [Fallback](tests/fallback) | Blocked images, missing scripts, model failure and lost WebGL |
| [Offline](tests/offline) | Reopening the home page and direct links without a network |
| [Release](tests/release) | Local files and an optional comparison with my live site |
| [Blog](tests/blog) | The article in every language and the English page without scripts |
| [Layout](tests/layout) | Five screen sizes, thirteen languages, both themes and all eight projects |
| [Performance](tests/performance) | Transfer size, frame counts and the screenshots above |

With Chrome and Edge installed, I run `node layout/pages.cjs chrome msedge firefox` from the tests folder. I also checked the Lite home page in a separate LibreWolf profile.

<p align="center"><a href="https://dulandrew.com/#contact">Get in touch</a> · <a href="https://github.com/AndrewDul">My GitHub profile</a></p>
