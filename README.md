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

I used progressive enhancement. I put the text, links and contact details in the HTML for all eight projects. I write each project description once and use it in the gallery and on the basic page. I also made a simple HTML version in all thirteen languages. You can choose one at the top of the page even with scripts switched off. JavaScript adds the galleries, guide and forms. The animated views load a compact WebGL 2 renderer and the robot together. I keep the Three.js version for browsers that need a different way to load the model.

```mermaid
flowchart TD
 A[HTML and links] --> B{Scripts available?}
 B -->|No| C[Plain HTML in thirteen languages]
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

After a successful online visit and offline cache setup, I can reopen the main pages without a connection. My service worker caches the pages, my scripts and any language packs I use. I give changed scripts new URLs so an old version can’t silently replace them. Photos, external links, translation and sending messages can still need a connection. I skip the initial cache setup when data saving is on.

## Reading my notes

I kept the short notes on the [workbench](https://dulandrew.com/#blog). My longer write-up opens in a reading view. You can share [the article](https://dulandrew.com/performance.html) or use Back to pick up where you left off.

I wanted to read the numbers on my phone without RoVe sitting on top of the table. He now parks below the text on small screens. On my laptop he sits to the right and changes his hologram as I scroll. I use the same robot throughout. Lite skips the animation.

I translated the text, charts, captions and image descriptions into all thirteen languages. I kept the original Lighthouse screenshots so you can see what I saw. Tap any picture to take a closer look.

## What I measured

I used to check how quickly the page appeared. Then I tried opening the menu on a slower phone. I could see my introduction, but I was still waiting for RoVe. So I wrote a test that taps the robot as soon as the browser has drawn him and checks that the menu stays open.

**[How I improved my 3D portfolio without losing the animations](https://dulandrew.com/performance.html)** · [Test results and trace data](tests/performance/results.json)

| Mobile test | Before | After |
| --- | ---: | ---: |
| Ready to tap RoVe | 6.617 s | **0.902 s** |
| Menu open from the start of navigation | 6.753 s | **1.021 s** |
| Lighthouse performance in Auto | 57 | **100** |
| Lighthouse performance in Lite | 84 | **98** |
| First Contentful Paint in Auto | 2.38 s | 1.03 s |
| Largest Contentful Paint in Auto | 3.66 s | 1.70 s |
| Total Blocking Time in Auto | 3,993 ms | **63 ms** |
| Cumulative Layout Shift in Auto | 0 | 0 |
| Speed Index in Auto | 2.38 s | 1.03 s |

I ran the tap test three times on each version in Chromium with software rendering. I used a 390 × 844 viewport, a 4× CPU slowdown, a 1.6 Mbps download limit and 150 ms of latency. I disabled the page cache, service workers and location lookup. The table shows the median. My local server compressed text with gzip and served the old GLB uncompressed. The live server compressed that file too.

My target was **1.4 seconds**. The new tap times were 944, 811 and 902 ms. I also tried Chrome with hardware acceleration. I missed the target on the first visit in a fresh browser process at 1.953 s. I got 895 and 838 ms on the next two visits, still with the cache off. I keep that first result in the test data because it’s the visit I care about most.

I measured Lighthouse separately with its mobile simulation on a local server, in headless Chrome with the GPU disabled and external requests blocked. An earlier run scored 58 in Auto. I repeated the baseline on [the old build](https://github.com/AndrewDul/AndrewDul.github.io/tree/8ab2c03) and got 57. My final Auto scores were 100, 99 and 100. I used the median for each Auto metric and one run per Lite build. Both views scored 100 for accessibility.

| Before | After, first run |
| --- | --- |
| [![Original Lighthouse report](assets/performance/before.png)](assets/performance/before.png) | [![First Lighthouse report after the changes](assets/performance/after.png)](assets/performance/after.png) |

### What I changed

I started with the model. Then I looked at the downloads and realised the browser waited for Three.js before it even asked for the robot. I also found almost four seconds of blocking time. One of my smaller builds still scored 74. I needed to look at what happened after the download.

![Download order from local Chrome traces](assets/performance/network.svg)

I split the code and load extra languages on demand. I start the graphics worker while RoVe is downloading and preload project backgrounds when someone is about to open a project. The first 3D frame and the rest of the site share the same canvas, animation clock and controls.

I considered loading a few levels of detail (LOD). Then I found I could describe 852 parts using 116 shapes and 34 joints. The drawing code, model and animations fit in about 60 kB compressed. I could keep the detailed version from the first frame and skip the model swap. The lighting changed slightly with my new shader.

| Three.js · 105,458 triangles | WebGL 2 · 142,732 triangles |
| --- | --- |
| ![Original RoVe](assets/performance/rover-before.png) | ![RoVe with the new shader](assets/performance/rover-after.png) |

I grouped the parts into one draw call. I send the latest pose to a worker and drop old poses if it’s busy. These charts come from two local Chrome traces without throttling, before and during the worker changes.

![Main thread tasks during the first three seconds](assets/performance/tasks.svg)

I checked all 16 movements in the studio. During a three-second scroll on my RTX 3050 Ti laptop, the worker finished about 30 draws per second in Balanced and 60 in Ultra. Auto picked Balanced and averaged about 27. With software rendering forced on, Ultra managed about 10 and Auto switched to Lite. I still need to check sustained frame rates and battery use on a physical low-end phone.

### Tools I used

| Tool | How I used it |
| --- | --- |
| Google Lighthouse | I checked performance, accessibility, FCP, LCP, TBT, CLS and Speed Index. |
| Playwright and Node.js | I repeated the same tap and scroll, checked the menu and saved the results. |
| Chrome DevTools Protocol | I slowed down the CPU and network, disabled the cache and recorded traces. |
| Chrome DevTools Performance Profiler and Network Monitor | I used their trace and network data through the protocol to see which tasks took longest and when each request started. |
| Performance API and PerformanceObserver | I collected paint times, downloads, long tasks and my own timing marks. |
| User Timing API | I marked the first draw, the next animation frame and the point where the rest of the page took over. |
| Blender and Meshoptimizer | I exported the parts and animations from Blender. I used Meshoptimizer for the original GLB, which I still keep as a fallback. |
| Three.js and WebGL 2 | I checked the original renderer’s triangle count and draw calls. I wrote a smaller shader for RoVe and grouped the parts into one draw call. |
| Web Workers and OffscreenCanvas | I moved the 3D drawing and the work of preparing the ground off the main thread where the browser supports it. |

## Running my checks

I publish the static site here. I keep the editable studio files and build tools locally. I can serve this checkout as it is with Node.js.

```sh
npm install --prefix tests
cd tests
npx playwright install chromium firefox
npm test
npm run measure
node performance/touch.cjs
node performance/profile.cjs
npm start
```

I use Chrome for the trace. To keep a trace for the Performance panel I run `node performance/profile.cjs http://127.0.0.1:41739/ trace.json` from the tests folder with the preview running. In PowerShell I can set `$env:BUDGET_MS=1400` for the tap and menu check or `$env:NATIVE=1` to repeat it in installed Chrome with the default graphics settings.

I open [the local preview](http://127.0.0.1:41739/) to try the three views. The tests use their own temporary local port. They never send a contact message.

| Folder | What I check |
| --- | --- |
| [Quality](tests/quality) | Mode selection, scrolling, rover controls and unsent drafts |
| [Fallback](tests/fallback) | Blocked images, missing scripts, model failure and lost WebGL |
| [Offline](tests/offline) | Reopening the home page and direct links without a network |
| [Release](tests/release) | Local files and an optional comparison with my live site |
| [Blog](tests/blog) | All thirteen languages, reading progress, zoom, the back button and RoVe’s reactions |
| [Layout](tests/layout) | Five screen sizes, thirteen languages, both themes and all eight projects |
| [Performance](tests/performance) | First tap, menu response, transfer size, frame counts and Chrome traces |

With Chrome and Edge installed, I run `node layout/pages.cjs chrome msedge firefox` from the tests folder. I also checked the Lite home page in a separate LibreWolf profile.

<p align="center"><a href="https://dulandrew.com/#contact">Get in touch</a> · <a href="https://github.com/AndrewDul">My GitHub profile</a></p>
