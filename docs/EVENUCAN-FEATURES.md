# EvenUCan: full feature and function guide

This guide describes every feature EvenUCan has, what each one does, and where it lives in the code.
It was written from the source code in this folder (version **1.9.171**, the number in `js/cad/14-print-check-help-updates.js`).

> **Version note.** The user manual PDF (`EvenUCan User Manual.pdf`) is version 1.9.146, and `package.json` says `2.0.0-beta`.
> The app itself reports 1.9.171. Treat the app's own number as the current one.

Appendix A lists **every function** in the code, with its file and line number. For functions that have a comment
in the code, the comment is shown. Functions with no comment are listed by name only.

---

## Contents

1. [What EvenUCan is](#1-what-evenucan-is)
2. [How it runs](#2-how-it-runs)
3. [The main screen](#3-the-main-screen)
4. [Drawing and 3D tools](#4-drawing-and-3d-tools)
5. [Modify tools: holes, stand-offs, cut-outs, lids](#5-modify-tools-holes-stand-offs-cut-outs-lids)
6. [Build plates](#6-build-plates)
7. [Checking and exporting for print](#7-checking-and-exporting-for-print)
8. [Saving, opening and autosave](#8-saving-opening-and-autosave)
9. [Views, units, camera and picking](#9-views-units-camera-and-picking)
10. [Menus, toolbar, command palette and tips](#10-menus-toolbar-command-palette-and-tips)
11. [The Enclosure Wizard (step by step)](#11-the-enclosure-wizard-step-by-step)
12. [The Box Designer](#12-the-box-designer)
13. [The Parts Library](#13-the-parts-library)
14. [Photo measuring (measure a part from photos)](#14-photo-measuring-measure-a-part-from-photos)
15. [Wiring](#15-wiring)
16. [Code: ESPHome, Arduino and Raspberry Pi](#16-code-esphome-arduino-and-raspberry-pi)
17. [Flashing, boards and the firmware library](#17-flashing-boards-and-the-firmware-library)
18. [AI features and the local AI](#18-ai-features-and-the-local-ai)
19. [Cookbook, ready-made ideas and backups](#19-cookbook-ready-made-ideas-and-backups)
20. [Phone camera, QR codes and live viewfinder](#20-phone-camera-qr-codes-and-live-viewfinder)
21. [Desktop app, updates and the Electron shell](#21-desktop-app-updates-and-the-electron-shell)
22. [The local server (server.py)](#22-the-local-server-serverpy)
23. [Keys, Wi-Fi and secrets](#23-keys-wi-fi-and-secrets)
24. [Keyboard shortcuts](#24-keyboard-shortcuts)
25. [Data files, tools and folders](#25-data-files-tools-and-folders)
26. [Known gaps and things to tidy](#26-known-gaps-and-things-to-tidy)
- [Appendix A: every function](#appendix-a-every-function)

---

## 1. What EvenUCan is

EvenUCan is a free, offline-first app for making electronics projects. It has two halves that link together:

- **A 3D drawing app** (like SketchUp): draw flat shapes, pull them into 3D, cut holes, and export a file a 3D printer's slicer can open.
- **An Enclosure Wizard**: pick electronic parts, let EvenUCan lay them out in a printable box, draw the wiring, write the code for the board, and send the code to the board.

Everything works offline except the optional AI features, which need either a key for an online AI service or the local AI model (which runs on your computer).

It is plain HTML, JavaScript and CSS, with a small Python server for things a web page cannot do alone (talking to USB boards, saving files, storing keys). There is no build step for the web app.

## 2. How it runs

| Way to run it | How | Notes |
|---|---|---|
| Web version | `start.bat` (Windows) starts `server.py` on port 8080 and opens `EvenUCan.html` | Full features. Photo watcher and the phone photo page need the server. |
| Desktop app | `start-desktop.bat` or the Electron shell in `electron/` | Adds the native features (open in ESPHome / Arduino IDE / Thonny, folder choosers, update install). |
| Install as an app | Browser "install" on a page served by `http://` | `sw.js` (service worker) and `manifest.json` make it work offline. |
| Opened from a file | Possible for the drawing app | Features that need the server (phone photos, flashing, firmware library, keys) will not work without it. |

**Where your work is kept.** Projects are saved as files in a *Projects folder*. The folder is chosen on first run in the desktop app. Browser storage keeps a copy as a fallback. Keys and Wi-Fi details are kept in `secrets.json` in the data folder and never leave the computer.

---

## 3. The main screen

- **Menu bar** (`js/cad/17-menus-and-palette.js`): File, Edit, Draw, Modify, View, Tools, Help.
- **Toolbar** (`js/cad/08-toolbar-mouse-keyboard.js`): one button per tool, coloured by kind (blue draws, orange changes shapes, red erases, purple paints, teal measures, indigo moves the view, green groups and checks, amber hides, violet opens the Enclosure Wizard and Parts Library).
- **3D view**: WebGL drawing (`js/cad/04-webgl-renderer.js`). Red, green and blue axes; a ground grid.
- **View cube** (top right): click a face to look at it and to choose the side you draw on. Click an edge or corner for an angled view. Drag to turn.
- **History panel**: every step, clickable to jump back (`js/cad/18-history-viewcube-start.js`).
- **Status bar**: a hint for the current tool (left) and the model's size (right).
- **Version and copyright**: shown in the corner and in the About box.
- **Workflow strip** (wizard): a row of steps (Idea, Parts, Box, Wiring, Code, Done), locked until the step before is done (`js/wizard/04-settings-and-strip.js`).
- **Tooltip**: hover any button to see its name, shortcut key and what it does (`js/cad/08-toolbar-mouse-keyboard.js`).

---

## 4. Drawing and 3D tools

The tools are defined in one table, `TOOLS` in `js/cad/08-toolbar-mouse-keyboard.js`. Shortcut keys in brackets.

| Tool | Key | What it does | Code |
|---|---|---|---|
| Select | Space | Click to pick; Shift-click to add; double-click picks a whole object; drag a box to pick what is fully inside (left-to-right) or touched (right-to-left). | `js/cad/03-groups-units-camera-picking.js`, `08` |
| Line | L | Draw straight lines. Join back to the start to make a face. | `js/cad/06-tools-drawing.js` |
| Rectangle | R | Draw a rectangle on the ground or on a face. Type `20, 15, 15` for a box (length, width, height). | `06` |
| Circle | C | Draw a circle. Type `36s` for more sides. | `06` |
| Arc | A | Click both ends, then pull out the curve. | `06` |
| Polygon | N | Hexagon, triangle or any polygon. Type `3s`, `6s`, `8s` for the number of sides. | `06` |
| 3D Shapes | D | Ball, cone, cylinder or pyramid in one go: click the centre, then the radius. | `js/cad/07-tools-solids.js` |
| 3D Text | (menu) | Letters drawn with a font on this computer, traced into outlines (works offline). | `js/cad/15-solid-ops-text-shell.js` |
| Push/Pull | P | Pull a face into 3D, or push it in to cut. Shift-click several faces first to push them together. Double-click repeats the last distance. A through cut is detected when the tool reaches the far side. | `07` |
| Move / Copy | M | Move the selection. Hold Ctrl to copy. | `08` |
| Rotate | Q | Turn the selection about a point. Centre, then angles, or type a number. | `08` |
| Round / Chamfer | J | Round or chamfer the edge where two flat faces meet. Type `3` for a 3 mm round or `3c` for a 3 mm straight chamfer. Shift-click a box to round every edge. | `07` |
| Offset | F | Copy a face's outline a set distance inside or outside (for a rim, or a tray wall). | `07` |
| Follow Me | W | Sweep a face along a path (selected lines, or the outline of a face). | `07` |
| Slice | X | Cut a solid in two with a flat plane, closing each half with a flat face. Then move or delete either half. | `07` |
| Eraser | E | Click lines or faces to delete them. | `08` |
| Paint Bucket | B | Colour faces. Alt-click picks up a colour. | `08` |
| Tape Measure | T | Measure between two points. Leaves a guide point to draw to. Type a distance for an exact one. | `08` |
| Find Centre | K | Mark the halfway point between two points. | `08` |
| Orbit | O | Drag to turn the view round. Right-drag does the same. | `03` |
| Pan | H | Drag to slide the view. Middle-drag does the same. | `03` |
| Zoom | Z | Drag up or down to zoom. Scroll wheel also zooms. | `03` |

**Typed input.** Any tool waiting for a measurement takes a typed number and Enter. Two values are separated by a comma (`40,30`).

**Solid operations** (`js/cad/15-solid-ops-text-shell.js`). These use the Manifold 3D engine (`js/vendor/`), which works in millimetres:
- **Join (U)**: merge selected solids into one.
- **Subtract (S)**: cut one solid from another.
- **Intersect**: keep only the overlap.
- **Group (G) / Ungroup (Shift+G)**: faces and lines in a group select and move as one unit and never merge with other geometry (`js/cad/03`).
- **Hide / Unhide (Shift+H / Shift+U)**: hides selected things from the view.
- **Shell**: hollows a solid, leaving walls of a set thickness and chosen faces open (`js/cad/15`).
- **Flip / Mirror**: flip the selection left-right, front-back or upside down, or make a mirrored copy on that side.
- **Lay flat on a face**: turns the model so the chosen face sits on the ground. **Lay all flat** does this for every piece.
- **Resize to an exact size**: scales the selection to a set width, depth and height.

**Right-click menu** (`js/cad/08`): selects the thing under the pointer if it is not selected yet, then offers common jobs: select all, all or none, Delete, Hide, Group, Join, Subtract, Intersect, Flip, Lay flat, Round every edge, Zoom to selection and Check Model.

**Undo and redo** (Ctrl+Z / Ctrl+Y): the undo stack lives in `js/cad/02-storage-and-warnings.js`.

## 5. Modify tools: holes, stand-offs, cut-outs, lids

These are in `js/cad/16-holes-standoffs-lid.js` unless noted.

- **Hole tool** (screw holes). Picks a screw size (M2 to M5 and up) and a type: clearance (the screw passes through), tapped (the screw cuts its own thread), heat-set insert hole, countersink, cap head or nut trap. Holes can go through or to a set depth. The sizes are slightly oversized on purpose, because printed holes come out a little small.
- **Stand-off tool**. Posts for heat-set inserts (M2 to M5). Each post has a hole, a boss and a height, with a rule that keeps the wall round the hole thick enough to print.
- **Board mount tool**. Ready-made mounts for common boards (ESP32-S3 DevKit, ESP32 DevKit V4, ESP32-C3 SuperMini, Seeed XIAO, Arduino Uno and Nano, Raspberry Pi Pico, Raspberry Pi 4). Each has its real hole positions where the board has holes.
- **Make Lid**. Click the top face of any box to build a matching lid. The lid can be a **snap-fit** lid (clips that click into slots cut in the walls, added in 1.9.143) or a plain lid. The box and lid are laid out side by side on the plate.
- **Cut-outs**. Ports, power jacks, switches and buttons cut through a wall. Each cut-out type has a size (a little bigger than the part, for printing). The cut-out picker chooses the type and direction, then you click the wall. Shapes include USB and round holes.
- **Printer build size panel**. Sets the bed size used by Check Model and Arrange.

## 6. Build plates

`js/cad/19-build-plates.js`. Up to **5 plates**, all the same size as your printer bed. Each plate holds its own parts.

- The highlighted plate is the live model. Tools, export and the print check always work on it.
- Plates can be named ("1 · name").
- **Arrange on bed** packs separate pieces side by side, left to right, wrapping to a new row.
- **Clear build plate** removes everything on the highlighted plate (asks first).
- Plate state is saved with the project.

## 7. Checking and exporting for print

**Check model** (`js/cad/14-print-check-help-updates.js`). Looks for:
- **Gaps** (open edges): places where the surface is not closed.
- **Inside-out faces** (reversed normals). Fix with right-click > Reverse faces.
- **Too big for the printer**: compared with the bed size set in the Printer panel.
- **Floating pieces**: parts not attached to anything.

It shows the problems on the model and says "Ready to print" when all is well.

**Export** (`js/cad/09-files-and-export.js`):
- **3MF for 3D printing** (recommended): keeps mm sizes and separate objects, and carries the whole project file.
- **STL for 3D printing**: one welded triangle mesh in mm; works with every slicer.
- **OBJ (other 3D programs)**.
- **Picture of the view (PNG)**.

## 8. Saving, opening and autosave

`js/cad/09-files-and-export.js`, `js/wizard/04-settings-and-strip.js`, `js/cad/02-storage-and-warnings.js`.

- **Save (Ctrl+S) / Save As.** Saves a `.3mf` (the same file your slicer opens). Version 2 project files also carry the electronics side (Enclosure Wizard state, ESPHome answers, your own parts) in the file, so reopening on another computer brings it all back.
- **Open (Ctrl+O).** Opens `.3mf` and `.stl` files; drag-and-drop works too. On Chrome and Edge, Save can write straight back to the same file.
- **New (Ctrl+N) / New Project.** Clears the drawing. Asks first if there are unsaved changes.
- **Autosave**: runs after each change, debounced so it does not fire on every stroke. If it fails, a red bar stays on screen until it works again or is closed (`js/cad/02`).
- **Autosave recovery**: if the app closes unexpectedly, it offers to restore the work next time.
- **Projects folder**: on the desktop app, a first-run question asks where projects go. Projects are `.evenucan.json` files in that folder (`server.py`, `proj_*` functions).

## 9. Views, units, camera and picking

- **Standard views** (View menu, or the view cube): Iso, Top, Front, Right, Back, Left.
- **Projection**: Perspective (natural) or Parallel (no perspective, good for checking sizes by eye).
- **Units**: millimetres, centimetres, metres, inches, feet and inches. The model is always stored in mm; units only change how numbers are shown and typed (`js/cad/03`).
- **Zoom to fit everything** (Shift+Z).
- **Snapping and inference**: the picking code looks for endpoints, edges and faces near the pointer and snaps to them (`js/cad/03`, "picking & inference").
- **Dimensions on the shape**: a rectangle shows its two sides, a circle or polygon its diameter, a box its width, depth and height (`js/cad/05-ui-helpers-and-dimensions.js`).

## 10. Menus, toolbar, command palette and tips

- **Menus**: a normal desktop menu. Click a heading; while open, pointing at another heading switches. Arrow keys, Enter and Space work (`js/cad/17`).
- **Tools menu** (trimmed in the latest changes): Photo system, Measure a part from photos, Command Palette, Start a project, Parts library, Cookbook, Box designer, Wiring, Code for your board, Chat with AI Specialist, AI helper key, Keys and Wi-Fi, Check model, and the Light/Dark theme switch.
- **Command palette** (Ctrl+K): search every command by name. Built from the same helpers as the menus (`js/cad/17`).
- **Add-on API**: a small `window`-level API so add-ons can run commands and read the drawing (`js/cad/17`, "add-on API").
- **Light and dark themes** (`css/dark-theme.css`). Switched from the Tools menu; the choice is remembered in the browser.
- **Help**: Quick guide (F1), Icon guide, the User manual PDF, GitHub page, Check for updates and About (`js/cad/14`).
- **Splash, welcome and first run** (`js/ai/09-welcome-and-setup.js`): a new empty drawing greets you and offers the step-by-step idea flow or a free start.

## 11. The Enclosure Wizard (step by step)

The wizard turns an idea into a finished project in the right order. Its code is split by step in `js/wizard/`. Guide steps (`js/wizard/21-guide-and-exports.js`): **Parts → Box → Wiring → Code → Open in IDE**, with Back and Next, and a yellow guide bar that ticks each step off.

**Step 0: the idea** (`js/ai/03-intent-wizard.js`, `js/ai/09-welcome-and-setup.js`).
- Describe the gadget in plain words. Example ideas fill the box; nothing is sent until you ask.
- Pick features (indicators, phone messages and so on) and a board (or "I'm not sure").
- The AI (or the offline planner) plans the parts, the board and how the gadget is powered. You can change the board, the power option, or any part before accepting.
- **Carry on without AI** starts from an example or from the parts you tick, and does everything offline.

**Step 1: parts** (`js/wizard/03`, `08`, `11`, `20`). Choose parts from the library. Parts are shown per platform (ESP32, Arduino Nano, Raspberry Pi); Wi-Fi parts are built in or removed as the board needs.

**Step 2: box** (`js/wizard/05-box-layout.js`, `06`, `07`). Parts are placed automatically (**Auto arrange**) or by hand. Floor parts lie flat; wall parts (microphones, speakers) press their face against a wall. Holes line up with the sockets and buttons. **Generate base + lid** builds the printable box and lid. See section 12.

**Step 3: wiring** (`js/wizard/12`, `14`). See section 15.

**Step 4: code** (`js/wizard/13`, `15`, `17`, `19`). See section 16.

**Step 5: open in IDE / flash** (`js/wizard/16`, `18`). See sections 16 and 17.

**Your progress strip** (`js/wizard/04`). Shows Idea, Parts, Box, Wiring, Code, Done. Each step is done when its work exists; the first undone step is current and the later ones are locked.

**Soft gates.** Missing parts or missing choices show a nudge, never a block.

**Requirements check** (`js/wizard/15-code-ai-and-requirements.js`). Checks what the idea asks for (Wi-Fi, battery power, etc.) against the board and power, with friendly suggestions.

**ntfy phone messages.** If the gadget sends alerts, the wizard shows a topic name with copy and rename buttons and explains how to subscribe in the free ntfy app (`js/wizard/15`).

## 12. The Box Designer

`js/wizard/05-box-layout.js` (layout engine), `06-box-solid-model.js` (solid model), `07-box-window.js` (window).

- **Layout engine.** Coordinates are inside the box in mm: x left to right, y front to back, z up from the floor. It checks clearances, works out the inside height from the tallest part plus clearance, keeps the lid lip clear of parts near a wall, and lists rules met (✓), warnings (!) and problems (✗).
- **Stand-offs for wall parts.** One stand-off per mounting hole, sticking out from the wall at 45° where needed.
- **Solid model.** Builds the base and the lid as Manifold solids. The lid is built in place on the base and then turned over for printing.
- **Text on the box.** Pixel-font text can be debossed (pressed in) on the outside, using a 5×7 bitmap font.
- **Accessories.** Printable plugs for round wall holes and cable glands, and push-fit rivets for screw-free fixings.
- **Snap-fit lid** (1.9.143). Clips on the lid lock into matching slots cut into the walls. One slot per wall on narrow boxes (under 70 mm), two on wider ones.
- **Regenerate.** Drag a part, then Regenerate, to rebuild the box around the new layout.
- **Download.** Both parts download; they can be sent to the drawing as editable faces (base on the bed, lid beside it).

The geometry runs in a background worker (`js/wizard/02-geometry-engine.js`) so the page does not freeze during heavy booleans (threaded holes and the like).

## 13. The Parts Library

`js/wizard/08-parts-library.js` (window and editor), `03-catalogue-and-storage.js` (data), `09-parts-picture.js` (picture), `20-parts-import-and-browser.js` (search and import), `js/ai/08-part-database-search.js` (database search).

- **Over 2,000 parts** from `parts-library.json` (about 21 MB) and `parts-curated.json` (checked against the makers' own drawings). Each part has a picture, its real size, its pins and its features (ports, cut-outs, LEDs, mounting holes).
- **Search by what it does** (`js/wizard/20`): type "temperature", "oled", "motor driver" and so on.
- **Part types** (`TYPES` in `03`): board, sensor, display, motor, relay, light, microphone, speaker, amplifier, charger, battery, power, switch and other. The list order is `PL_ORDER` in `03`.
- **Part editor**: change the name, size, features, pins and notes. Positions are measured from a chosen corner. Moved things snap to 0.5 mm (hold Alt for 0.1 mm).
- **Part picture** (`09`): features are drawn to scale on the photo, so a small board's pins and their names can be read. Dragging features and pins updates their numbers.
- **Bulk photo search**: search for part photos in bulk for your own parts and for the curated parts (recent commit d2dd012).
- **Hover preview**: hover a part's photo in the list to see it bigger.
- **Import from Fritzing** (`js/wizard/20`): reads Fritzing part files for names, pins, roles, positions, board size and picture (Fritzing graphics are CC BY-SA 3.0; this is noted on each imported part). Bulk import dialog included.
- **Common modules** (`js/ai/08`): a set of common modules (typical sizes, marked "Approximate") can be picked; a copy you have saved keeps winning.
- **Fill in automatically** (with an AI key): describe a part in your own words and the closest library match is added.
- **Sizes from a drawing** (`js/wizard/11`): the free Google Gemini key (or Groq, OpenRouter, Claude) reads a picture or PDF dimension drawing into a draft part. Only used when you ask.
- **Missing parts** (`js/ai/05`): if a part is not in the library, the AI can be asked (with your permission) for its typical size and pins. Those answers are stored in a parts database and flagged unverified until you confirm them. Generation is blocked while dimensions are unverified.
- **Saved parts**: your own parts are kept in the browser and are included in a backup file. Keys and Wi-Fi details are not.

## 14. Photo measuring (measure a part from photos)

Two versions exist: the page `measure-part.html` ("EvenUCan Auto-Measure", opened from Tools > Measure a part from photos) and the wizard's own window in `js/wizard/10-parts-photo-measure.js`.

- **Straighten a top photo.** Click the four corners of the part in the photo; the photo is warped so the corners become a rectangle (`projective map`, `10`).
- **Scale.** A few clicks line the photo up with the part's real size before measuring (`10`, the comment on the straightening step).
- **Heights from a side photo.** Click the top and bottom to get a height.
- **Turn the photo.** Quarter turn clockwise, half turn, or turn the whole part; sizes, features, pins and photo turn together.
- **Product image.** Resized to 600 px and stored as JPEG on the part.
- **Send to the library.** The measured part is handed to the Parts Library (`js/wizard/08`, "Receive scanned part directly from Photo Measuring tool").

## 15. Wiring

`js/wizard/12-wiring-diagram-and-doctor.js` (plan and doctors) and `js/wizard/14-wiring-window.js` (window).

**How the wiring is planned.** Each part has pin roles (power, ground, signal, I2C, analog, audio and so on). The planner joins each pin to the nearest free pin of the right kind. It never uses pins that would stop the board starting or crashing:
- **ESP32-S3**: strapping and reserved pins are skipped (Espressif user guide).
- **Classic ESP32 (WROOM-32)**: pins 6 to 11 are never used (they run the flash chip).
- **ESP32-C3 SuperMini**: 2, 8, 9, 20 and 21 are never used.
- **Wemos D1 Mini (ESP8266)**: 0, 2 and 15 are never used.
- The **Arduino Nano** A4 and A5 pins are the I2C bus, so they come last.
- The only analog input on the **ESP8266** is A0.

**Wiring window** (`14`). Tabs: **Wiring list**, **Code pins**, **ESPHome** (or the platform's code tab), **AI**.
- **Diagram**: controller in the middle, parts round it. Wire colours: red for 3.3 V power, black for ground, a different colour for each signal. A key explains them.
- **Focus**: click a row, a wire or a part; everything else fades and a big label says what to connect.
- **One wire at a time**: Next and Back walk through the connections; tick each one off as soldered.
- **Zoom and move**: wheel to zoom, drag to move, Fit to see everything.
- **Save picture**: a sharp image of the whole diagram at any zoom.
- **Step-by-Step Build Guide**: a printable guide with multimeter checkpoints.

**Wiring Doctor and YAML Doctor** (`js/wizard/12`). Pure in-browser electrical audits of the power, ground, I2C and signal pins, including the power budget (current) and wire ratings, and power from USB versus battery. Safe problems can be repaired automatically. Warnings are shown in plain words with a **Fix** button where a fix exists.

**Changing the board.** The "change the board" action moves every part on the old board to the new pins in one step and says exactly which parts moved (`js/wizard/16`).

## 16. Code: ESPHome, Arduino and Raspberry Pi

EvenUCan writes the program for the board. The writer depends on the board's platform.

**ESPHome (ESP32, ESP8266) — `js/wizard/13-code-esphome-yaml.js`.**
- Writes a full ESPHome YAML file from the wiring plan and a few answers: device name, Home Assistant or standalone, how often sensors read.
- Each part gets the ESPHome section that matches its pin roles. The part's purpose decides what it does (for example, audio, sensors, plain signal parts).
- The **ESPHome tab** of the Wiring window shows the file to copy, save or check.
- A **fingerprint** keeps an AI-written part valid until the wiring changes.
- The YAML is editable; every change is kept and used by Save, Check and Flash.
- **ntfy** topic support for phone alerts.

**Starter program without AI** (`js/wizard/17-code-starter-and-ask-ai.js`). An Arduino or Pi starter: the includes, the pins from the wiring, and `setup()` and `loop()` with notes.

**"What should it do?"** The AI adds the behaviour to the plain file; ESPHome or the compiler on this computer checks it.

**Make it with AI.** If a part is not in EvenUCan's code library yet, the wiring window shows an orange notice (for example "1 part needs the AI"). Click **Make it with AI** to have your AI write its ESPHome code from the part name, details and pins. A green tick confirms it.

**Arduino and Raspberry Pi** (`js/wizard/15-code-ai-and-requirements.js`). The whole program is written by the AI from the idea and this wiring, on request only. The AI gets the idea, the requirements, the board, the power, the parts, the connections and the pins (`js/wizard/16`).

**INO Doctor** (`ino-doctor.js`, `js/wizard/19-code-ino-doctor.js`). Checks an Arduino sketch, applies safe repairs to the stored code, and adds what it found to the warnings under the code. The **Check my code** button runs it.

**Ask AI** (`js/wizard/17`). A focused chat about *this* build only, not a general chatbot. It sees the parts in the box, the pins already wired and the code. Replies can include code blocks you can copy.

**YAML Doctor** (`yaml-doctor.bundle.js`). A bundled checker for ESPHome YAML used by the wiring window.

**Open in IDE** (`js/wizard/16-open-in-ide.js`, `electron/native.js`). Puts the file where the program looks for it and opens it:
- **ESPHome**: the file goes in ESPHome's folder and the ESPHome dashboard (which runs on port 6052 on this computer) opens in a tab.
- **Arduino IDE**: the sketch goes in its own folder, with the libraries listed for the Library Manager.
- **Thonny** (Raspberry Pi): the Python file is saved and Thonny opened.
- Chrome and Edge can save straight into a folder; the folder is remembered (IndexedDB). Existing different files are kept as `.bak` first.

## 17. Flashing, boards and the firmware library

`js/wizard/18-flash-and-firmware.js` (client), `server.py` (jobs).

- **Flash / Run.** Compiles and uploads the ESPHome file (`python -m esphome run`) or the Arduino sketch (PlatformIO) to the board. A progress window shows the phase, a percentage, elapsed time and a heartbeat, and mirrors the build log.
- **Compile test** (`start_test_compile_job`). Builds a tiny known-good Blink program to prove the toolchain works, for ESPHome, ESP32 (Arduino) or Arduino Nano.
- **Board watcher.** Notices a board plugged in (on any page) and identifies it by its USB chip. It says whether the board matches the project and offers to switch the project to the right board. It polls the cheap port list; the chip check runs once per new port.
- **Ports.** Lists the USB serial ports (`/api/flash/ports`); cancel a job; test a board.
- **USB driver.** Installs the CP210x driver from `drivers/` if a board needs it (`/api/flash/install-driver`).
- **Web Serial.** On Chrome and Edge, pair a port directly in the browser.
- **Firmware library.** Every successful build is saved as a `.bin` plus a `.json` description in `firmware/`. You can flash a saved image to another board (one per room), rename it, open its folder, and delete it (moved to a 14-day trash). Import from another file is supported.
- **Board identification** (`identify_board`, `usb_board_hint`): knows Espressif, Arduino, Raspberry Pi Pico, and CH340 bridge boards.

## 18. AI features and the local AI

AI is optional. The app works without it, and every AI feature says so when it is off.

**Providers** (`PROVIDERS` in `js/wizard/11-parts-ai-and-keys.js`):

| Provider | Cost | Notes |
|---|---|---|
| Local AI (Qwen Coder, on your computer) | Free, offline | Chat, pin questions, code help |
| Google Gemini | Free key | Can read dimension drawings and PDFs into a draft part |
| Groq | Free key | Can read dimension drawings (listed with Gemini and OpenRouter) |
| OpenRouter | Free key | Can read dimension drawings (listed with Gemini and Groq) |
| Claude (Anthropic) | Paid per use | Can read drawings and search the web for a part |
| ChatGPT / OpenAI | Paid per use | Planning, code, chat |
| Grok / xAI | Paid per use | Planning, code, chat |
| DeepSeek | Paid per use | Planning, code, chat |

Every provider can be used for the planner, code and chat. The notes above are the extra jobs the code names for each one.

Each provider keeps its own key on this computer (see section 23). A provider's key-setup screen explains what it is good for and gives steps to get a key.

**The local AI** (`ai_mini.py`, `engine/`, `server.py`, `js/wizard/11`):
- EvenUCan's own small server (`ai_mini.py`). It does **not** use Ollama. It finds the GGUF model files in the models folder, starts the bundled `llama-server.exe` (from llama.cpp, MIT licence) with one model, and gives the app a small HTTP API (status, models, load, chat, stop) on 127.0.0.1 only.
- Models (`ai-models.json`): Qwen2.5 Coder 1.5B (default, about 1 GB) and Qwen2.5 Coder 3B (about 2 GB, needs about 4 GB free memory). They are downloaded on first choice into the user's Documents\EvenUCan\models folder, with SHA-256 checks when a hash is set.
- The server starts the engine on port 11500 and warms it up in the background so the first question is quicker (`js/wizard/04`).
- The model is given reference files (`ai-reference/`) before its own memory: `app-facts.md`, `pin-codes.md`, `esphome-rules.md`, `arduino-rules.md`, `safety-rules.md`. The best matches for each question are picked and their size is limited, so answers stay quick.
- The `Modelfile` is an older recipe for an Ollama model, `evenucan-expert`. It is kept for reference.

**Feature list:**
- **Universal AI Chat** (`js/ai/02-ai-chat.js`): an offline chat window, with a floating chat pill that can be dragged to the edge. Copy a reply as plain text; Markdown is turned into plain text for copying.
- **AI Specialist chat**: opened from the Tools menu ("Chat with AI Specialist").
- **Intent wizard** (`js/ai/03`): "describe your idea" and the planner, with ready-made weather and messaging blocks for ESPHome (fetch a forecast, show it on an OLED, send messages).
- **Parts-selection rules** (`js/ai/04`): the rules sent with a design request so the AI thinks like a systems engineer, and a second-pass **compliance audit** of the parts list.
- **The Surgery** (`js/ai/06`): a behind-the-scenes pipeline. **Parts Doctor** matches each part and fixes unknown ones. **Electric Doctor** checks power, ground, I2C and signal pins with a temporary wiring plan. **Specialist Verifier** audits both and auto-repairs issues. A **Learned Rulebook** is built from the test inputs. Also **Brief Doctor**.
- **Training suite** (`js/ai/07`): ten beginner inputs run through The Surgery to test and teach the rulebook.
- **Pin facts** (`js/ai/10`): answers pin questions ("which GPIO is the RGB LED", "is GPIO 4 safe") from the app's pin tables first. Writes `ai-reference/pin-codes.md` on every start so it matches the tables.
- **Missing parts AI** (`js/ai/05`): asks for a missing part's size and pins and stores the answer as unverified until you confirm it.
- **Welcome flow** (`js/ai/09`): the beginner's idea walk-through in one window.

**Privacy.** Only the AI features use the internet, and only when you use them. Photos sent for reading are shrunk first. Keys are never put in a backup file.

## 19. Cookbook, ready-made ideas and backups

**Cookbook** (`js/cookbook-and-backup.js`, `js/ai/09`). You tick the parts you already own; the AI suggests projects and puts first the ones that use parts you have. Also:
- **Ready-made ideas** (`COOKBOOK_RECIPES`): a built-in list of projects.
- **Your own recipes**: saved on this computer, like the stock list.

**Backup and restore** (`js/cookbook-and-backup.js`).
- Makes one JSON file with parts, photos, recipes, projects, the drawing in progress and settings. Keys, passwords and Wi-Fi details are left out, so the file is safe to share.
- **Automatic folder copy** (Edge and Chrome): keeps a copy in a folder you choose.
- A gentle nudge bar reminds you to back up; it never blocks you.
- **Restore** ("Put a backup back") reads the file back in. Before it does, it saves a safety copy of the current work named "EvenUCan before restore".

**Projects** (`server.py`, `proj_*`). Each project is saved as `<name>.evenucan.json` in the Projects folder. The Enclosure window lists them.

## 20. Phone camera, QR codes and live viewfinder

`js/camera-snap-qr.js` and the `/snap` page in `server.py`.

- **Phone photo bridge.** Open the `/snap` address on a phone on the same Wi-Fi. Take a photo; it is uploaded to the PC (`/api/upload`) and the latest photo can be fetched by the app (`/api/latest-photo`). The PC's address on the network is shown by `/api/ip`.
- **Live viewfinder.** A camera view inside the app, with a clear "Try again" box when the camera is not allowed or not ready.
- **Standalone QR code generator.** Makes QR codes from any text or link you type.
- **Photo watcher** (desktop app, `electron/native.js`). Watches the phone-photo folder (OneDrive Camera Roll and similar) and sends each new photo to the app.
- **Install as an app** (PWA): registers the service worker so the app works offline once installed.

## 21. Desktop app, updates and the Electron shell

The desktop app is the Electron shell in `electron/` (`package.json` lists Electron 33 and electron-builder for the Windows installer).

- **`electron/main.js`**: starts `server.py`, waits until it answers, then shows the app in its own window. Projects are kept outside the install folder so an update or uninstall never removes them.
- **`electron/preload.js`**: the one place the desktop bridge (`window.wfNative`) is defined. The web page itself gets no Node access.
- **`electron/native.js`**: installed-program checks; local AI status and start; "Open in Arduino IDE / Thonny / ESPHome"; ESPHome config check; folder choosers; and the photo folder watcher. Each file written is kept as `.bak` first if a different one is already there.
- **Automatic update check** (`js/cad/14`, 1.9.144). Eight seconds after launch, once per launch, it checks GitHub for a newer version (only in the installed version). If one exists, a banner offers **Download now** or **Later**; the installer then runs on **Install Now**. Help > Check for Updates runs the check by hand.
- **Version bump and release tools** (`tools/bump-version.js`, `tools/release-commit.js`) run from the `dist` scripts.

## 22. The local server (server.py)

`server.py` is a standard-library Python web server (plus Pillow for images). It serves the app's files and provides the API below. The secrets routes answer only this computer.

| Route | What it does |
|---|---|
| `GET /` and `*.html`, `*.js`, `*.css` | Serves the app files |
| `GET /snap` | Phone photo page |
| `GET /api/ip` | This PC's network address |
| `POST /api/upload`, `GET /api/latest-photo` | Phone photos |
| `GET /api/find-photo`, `GET /api/proxy-image` | Finds a component photo online; fetches an image through the server |
| `GET /api/flash/ports`, `/identify`, `/status` | USB ports, board identification, job status |
| `POST /api/flash/start`, `/sketch`, `/test`, `/cancel`, `/install-driver` | Build and flash, compile an `.ino`, compile test, cancel, USB driver |
| `GET /api/firmware/list`, `/download` and `POST /api/firmware/import`, `/flash`, `/delete`, `/restore`, `/rename`, `/open-folder` | Firmware library (flash a saved image, delete to trash, restore from trash, rename, open its folder) |
| `GET/POST /api/projects…` | Save, load, delete, list projects; change the Projects folder |
| `GET /api/ai/models`, `POST /api/ai/models/pull`, `/select`, `/delete`; `GET /api/ai/models/pull/status` | Local AI model catalogue and downloads |
| `GET /api/ai/engine/status`, `GET /api/ai/warm`, `POST /api/ai/reference`, `POST /api/ai/chat` | Local AI status, warm-up, reference files, chat |
| `GET/POST /api/secrets` | Keys and Wi-Fi (this computer only) |

**Other server functions:**
- `get_serial_ports`, `identify_board`, `usb_board_hint`: USB detection.
- `check_missing_drivers`: checks the CP210x driver.
- `find_component_photos_online`, `find_component_photo_online`: photo search.
- `start_flash_job`, `start_test_compile_job`, `start_firmware_flash`: build jobs (one at a time per device, so a second job never wipes the first one's files).
- `fw_*`: the firmware library (analyse, save, list, import, rename, delete, restore, purge trash after 14 days).
- `ai_*`: the local AI helpers (catalogue, install, selection, engine start and stop, reference selection, chat, built-in fallback reply when no engine runs).
- A crash log, `server_crash.log`, is written in the data folder if the server stops with an error.

**Data folder.** Normally the folder beside `server.py`. The desktop app sets `EVENUCAN_DATA_DIR` so updates never touch the work.

## 23. Keys, Wi-Fi and secrets

- **Keys and Wi-Fi screen** (Tools > Keys and Wi-Fi; `js/wizard/10-secrets.js`). One place to paste keys for each AI provider and the Wi-Fi name and password for the ESP board.
- **AI helper key** (Tools > AI helper key): picks the provider and saves its key.
- **Where they live.** `secrets.json` in the data folder. It is in `.gitignore`, is never sent to another computer, and the server refuses to read or change it from another address (`secrets_store.py`).
- **Old copies.** Keys that an earlier version kept in browser storage are moved once into `secrets.json` and removed from the browser.
- **Backups** never include keys or Wi-Fi details.

## 24. Keyboard shortcuts

| Key | Action | Key | Action |
|---|---|---|---|
| Space | Select | Ctrl+Z / Ctrl+Y | Undo / Redo |
| L | Line | Ctrl+X / C / V | Cut / Copy / Paste |
| R | Rectangle | Ctrl+A | Select all |
| C | Circle | Ctrl+T | Select none |
| A | Arc | Ctrl+S / Shift+Ctrl+S | Save / Save As |
| N | Polygon | Ctrl+N / Ctrl+O | New / Open |
| D | 3D Shapes | Ctrl+K | Command palette |
| P | Push/Pull | F1 | Quick guide |
| M | Move / Copy | Delete | Delete selection |
| Q | Rotate | G / Shift+G | Group / Ungroup |
| J | Round / Chamfer | U | Join |
| F | Offset | S | Subtract |
| W | Follow Me | Shift+H / Shift+U | Hide selected / Unhide all |
| X | Slice | Shift+E | Delete guides |
| E | Eraser | Shift+Z | Zoom to fit everything |
| B | Paint Bucket | Alt+click (paint) | Pick up a colour |
| T | Tape Measure | Hold Alt (parts editor) | Fine 0.1 mm steps |
| K | Find Centre | Esc | Close the window or the menu |
| O / H / Z | Orbit / Pan / Zoom | Tab | Stays inside the open window |

The wizard's own windows take the keys while they are open, so typing does not switch drawing tools (`js/cookbook-and-backup.js`, "keys and menu wiring").

## 25. Data files, tools and folders

| Path | What it is |
|---|---|
| `EvenUCan.html` | The page. Loads every script in order. |
| `css/` | `app.css`, `enclosure-wizard.css`, `cookbook.css`, `dark-theme.css`, `ai-specialist.css`. Later files win. |
| `js/cad/` | The 3D drawing app (15 files, see `docs/STRUCTURE.md`). |
| `js/wizard/` | The Enclosure Wizard, one file per step (21 files). |
| `js/ai/` | The AI helpers and The Surgery (10 files). |
| `js/data/curated-parts.js` | Generated from `parts-curated.json` by `tools/build-curated.js`. |
| `js/vendor/` | Third-party code: Manifold 3D engine, the Claude SDK bundle. |
| `js/app-window.js` | Makes the window fill the screen when opened as an installed app. |
| `js/camera-snap-qr.js` | Phone photos, live viewfinder, QR generator. |
| `js/cookbook-and-backup.js` | Cookbook and backups. |
| `measure-part.html` | Photo measuring page. |
| `server.py`, `secrets_store.py`, `ai_mini.py` | Local server, keys store, local AI server. |
| `yaml-doctor.bundle.js`, `ino-doctor.js` | Code checkers. |
| `parts-library.json`, `parts-curated.json` | Parts data. |
| `ai-models.json`, `ai-reference/` | Local AI model list and reference facts. |
| `Modelfile` | Older Ollama model recipe (`evenucan-expert`). |
| `engine/` | The bundled llama.cpp server and its DLLs (not models). |
| `drivers/` | CP210x USB driver. |
| `electron/` | Desktop shell. |
| `tools/` | Build and check scripts (curated-parts build, version bump, release commit, colour check). |
| `sw.js`, `manifest.json`, `icons/` | Offline support and install-as-app. |
| `docs/` | This guide, `STRUCTURE.md`, the Electron removal log. |
| `start.bat`, `start-desktop.bat` | Launchers. |
| `EvenUCan User Manual.pdf` | The user manual (version 1.9.146). |

**Folders the app writes to (not in git):** `builds/` (compile folders), `firmware/` (saved boards images), `models/` (local AI models), `secrets.json`, `projects-dir.txt`, and log files.

## 26. Known gaps and things to tidy

These came up while writing this guide. Nothing here was changed.

1. **Version numbers differ.** The app says 1.9.171, the manual says 1.9.146, `package.json` says 2.0.0-beta.
2. **The manual is out of date.** It describes features up to 1.9.146 and does not cover the wiring doctor, the build plates, the snap-fit slots in later builds, the photo folder watcher or the 2026 AI changes.
3. **STRUCTURE.md is out of date.** It says `js/cad/10` to `13` hold the photo gantry and plate generators. Those files are not in the tree. `js/cad/19-build-plates.js` mentions the gantry.
4. **`Modelfile` and `ai-reference/app-facts.md`** still mention Ollama. The app's own local AI no longer uses Ollama (`ai_mini.py`).
5. **Claude SDK.** Commit 4384d4f removed the Claude provider and the SDK bundle; commit 39520e6 restored the code. The bundle (`js/vendor/anthropic-sdk.bundle.js`) is present now and Claude works in the code.
6. **The build folder and test builds** (`builds/`) are gitignored but present on this machine.
7. **Log files** (`ai_mini_engine.log`, `ai_engine.log`) sit in the project root; `cleaned/AUDIT.txt` lists the earlier tidy-up.
8. **Many functions have no comment.** About three quarters of the 1,300 functions have no description in the code. Appendix A shows the name only for these.

---

## Appendix A: every function

Generated from the source on 24 Nov 2026. Columns: file, line, function name, and the code's own comment (if there is one). A blank comment means the function has no comment in the code.

### `js/cad/01-core-math-model.js` (44 functions, 301 lines)

| Line | Function | Code comment |
|---:|---|---|
| 6 | `$cad` | — |
| 7 | `escCad` | — |
| 78 | `add` | ---------------------------------------------------------------- math |
| 79 | `sub` | — |
| 80 | `mul` | — |
| 81 | `dot` | — |
| 82 | `cross` | — |
| 83 | `len` | — |
| 84 | `norm` | — |
| 85 | `dist` | — |
| 86 | `clamp` | — |
| 89 | `clean` | — |
| 90 | `key` | — |
| 91 | `cloneCad` | — |
| 93 | `loopNormal` | — |
| 99 | `faceNormal` | — |
| 100 | `loops` | — |
| 101 | `basis` | — |
| 105 | `to2` | — |
| 106 | `pip` | — |
| 114 | `dSeg2` | — |
| 119 | `nearBoundary` | — |
| 120 | `insideFace` | — |
| 128 | `orient` | — |
| 129 | `segX` | — |
| 133 | `rayLineClosest` | — |
| 138 | `rayPlane` | — |
| 143 | `projPlane` | — |
| 144 | `rotateAbout` | — |
| 154 | `faceSig` | axis) and is only used while that still matches, so a change that forgets to clear it can't show a stale face. |
| 155 | `tcGet` | — |
| 156 | `tcSet` | — |
| 157 | `triangulate` | — |
| 159 | `area` | — |
| 162 | `straight` | them. Exports put them back where a neighbouring face needs them (see buildMesh). |
| 169 | `mk` | — |
| 172 | `maxX` | — |
| 174 | `same` | — |
| 178 | `d2` | — |
| 245 | `parseKey` | — |
| 248 | `intentState` | (an OpenWeatherMap key, a town, an ntfy topic…) in its own key, 'intent_inputs.<key>'. Saved together as one object. |
| 254 | `restoreIntent` | — |
| 262 | `elecState` | withParts: also the user's own parts that the wizard uses (for files; the autosave doesn't need them, they stay in 'parts') |
| 277 | `restoreElec` | replaces one with the same id, since the box was designed around it); the rest of the user's parts are kept. |

### `js/cad/02-storage-and-warnings.js` (56 functions, 448 lines)

| Line | Function | Code comment |
|---:|---|---|
| 8 | `storageWarn` | — |
| 16 | `storageWarnHide` | — |
| 17 | `autosave` | — |
| 26 | `checkStorageSpace` | roughly 5 MB a browser gives a page's settings the app has used). |
| 35 | `gridStep` | — |
| 38 | `bed` | Printer build volume in mm (centred on the origin), remembered per browser, not per drawing. |
| 39 | `homeCam` | — |
| 51 | `snapshot` | — |
| 55 | `pushUndo` | — |
| 62 | `dropUndo` | — |
| 63 | `clearHistory` | — |
| 64 | `restore` | — |
| 65 | `fixIds` | — |
| 67 | `goToStep` | Go to the model as it was after the first k steps: back with undo, or forward again through steps undone. |
| 75 | `undo` | — |
| 76 | `redo` | — |
| 77 | `commitChange` | — |
| 81 | `scheduleAutosave` | — |
| 82 | `flushAutosave` | — |
| 83 | `scheduleCheck` | — |
| 84 | `scheduleStats` | — |
| 85 | `setDirty` | — |
| 88 | `addFace` | — |
| 111 | `loopCrosses` | — |
| 119 | `insertPt` | — |
| 129 | `trySplit` | A line drawn across a face from edge to edge divides it in two. |
| 150 | `completions` | — |
| 153 | `link` | — |
| 172 | `openEdges` | Open edges: face edges used by only one face (the rim of a hole), as [from,to] in that face's winding. |
| 174 | `ek` | — |
| 180 | `onSeg3` | — |
| 182 | `openEdgeUnder` | The open edge that segment a-b was traced along, if any. |
| 184 | `closeLoop` | Find a flat loop through edge a-b made of open face edges and loose lines, and fill it with a face. |
| 187 | `link` | — |
| 228 | `segHits` | Where 2D segments a-b and c-d meet: list of [t on a-b, w on c-d] (crossings, touches and collinear overlaps). |
| 245 | `planarize` | and overlapping faces are rebuilt as separate regions, so each piece can be erased or pushed on its own. |
| 251 | `to` | — |
| 260 | `vert` | — |
| 261 | `ek2` | — |
| 282 | `ang` | — |
| 294 | `area` | — |
| 323 | `planarizeSeg` | Planarize the flat surface a new line a-b lies on. |
| 329 | `mergeFaces` | Join two faces in the same plane that share a line (used when that line is erased). |
| 330 | `dk` | — |
| 349 | `simp` | — |
| 351 | `area` | — |
| 358 | `pushPull` | — |
| 361 | `pushPullMany` | line (a shape split by lines into strips), no wall is made between them, so they rise as one solid. |
| 363 | `ek` | — |
| 373 | `nbr` | Only faces of the same group (or loose faces with loose faces) are joined to or stretched. |
| 415 | `componentOf` | — |
| 425 | `vertsOf` | — |
| 431 | `touching` | — |
| 437 | `xform` | — |
| 438 | `m` | — |
| 442 | `copyEntities` | — |

### `js/cad/03-groups-units-camera-picking.js` (28 functions, 209 lines)

| Line | Function | Code comment |
|---:|---|---|
| 7 | `groupable` | ---- Groups: faces/lines sharing a g value select and move as one unit and never merge with other geometry. |
| 9 | `expandGroups` | Add every member of any group that one of these ids belongs to. |
| 15 | `hasGroup` | — |
| 17 | `xformIds` | Move/rotate only these entities' own points, so a group stays rigid and doesn't drag touching geometry. |
| 18 | `m` | — |
| 22 | `groupCount` | — |
| 23 | `isPlanar` | — |
| 27 | `fmt` | — |
| 36 | `parseLen` | — |
| 51 | `camDirty` | — |
| 52 | `getCB` | — |
| 60 | `screenRay` | — |
| 66 | `toScreen` | — |
| 72 | `mvp` | — |
| 89 | `zoomAt` | — |
| 100 | `setView` | — |
| 104 | `zoomExtents` | — |
| 116 | `pickFace` | ---------------------------------------------------------------- picking & inference |
| 127 | `pickEdge` | — |
| 133 | `pickGuide` | — |
| 138 | `pickEntity` | — |
| 141 | `cornerNear` | The corner, line end or guide point under the mouse, if any. |
| 143 | `consider` | — |
| 149 | `inferPoint` | — |
| 152 | `fin` | — |
| 166 | `hidden` | seen through it, steals the click and a rectangle meant for its side is drawn flat. |
| 167 | `consider` | — |
| 208 | `axisColor` | — |

### `js/cad/04-webgl-renderer.js` (23 functions, 287 lines)

| Line | Function | Code comment |
|---:|---|---|
| 10 | `shader` | — |
| 11 | `program` | — |
| 75 | `drawSky` | — |
| 95 | `mkBuf` | — |
| 102 | `ghostAnchors` | — |
| 105 | `far` | — |
| 112 | `ghostFrame` | — |
| 118 | `setGhosts` | — |
| 125 | `placeGhosts` | Called before every redraw: cheap unless the owning group has moved since last time. |
| 143 | `upload` | — |
| 144 | `attrib` | — |
| 145 | `hex` | — |
| 147 | `rebuild` | — |
| 167 | `c` | — |
| 191 | `buildGrid` | — |
| 194 | `ax` | — |
| 216 | `drawLines` | without letting edges hidden behind the model show through. |
| 228 | `requestDraw` | — |
| 230 | `markDirtyCad` | — |
| 233 | `sceneBox` | — |
| 234 | `draw` | — |
| 269 | `drawProblems` | — |
| 275 | `seg` | — |

### `js/cad/05-ui-helpers-and-dimensions.js` (28 functions, 205 lines)

| Line | Function | Code comment |
|---:|---|---|
| 10 | `setMarker` | — |
| 11 | `placeMarker` | — |
| 27 | `rememberShape` | The face that was just drawn (found again after it was fitted in with what's around it). |
| 31 | `shapeDims` | — |
| 39 | `keysOf` | — |
| 70 | `placeDims` | — |
| 95 | `startDimEdit` | — |
| 101 | `end` | — |
| 113 | `setHover` | — |
| 114 | `vcbShow` | — |
| 115 | `setHintCad` | — |
| 117 | `flash` | — |
| 119 | `bounds` | Bounding box of faces/lines (optionally only the given ids): {mn,mx,size} in metres, or null. |
| 121 | `take` | — |
| 126 | `sizeText` | — |
| 128 | `bedText` | Catch the classic mistake of drawing in the wrong units before it reaches the slicer. |
| 130 | `fitsBed` | Largest footprint first, so a part that fits when turned on the bed isn't flagged. |
| 135 | `fitInfo` | Separate groups (e.g. an enclosure's base and lid) can be printed one at a time, so each is checked on its own. |
| 141 | `sizeOK` | — |
| 149 | `askText` | Small in-app text box (the browser's prompt() isn't always available). |
| 155 | `done` | — |
| 162 | `resizeModel` | — |
| 179 | `updateStats` | — |
| 180 | `selChanged` | — |
| 181 | `protractor` | — |
| 189 | `protractorArrows` | dir===0 (or omitted): show both directions (nothing chosen yet). dir>0: CCW only. dir<0: CW only. |
| 191 | `pt` | — |
| 192 | `tangent` | — |

### `js/cad/06-tools-drawing.js` (23 functions, 292 lines)

| Line | Function | Code comment |
|---:|---|---|
| 9 | `endOp` | — |
| 15 | `visibleMap` | so a slot cut through a part can be boxed from above without its hidden lower corners spoiling it. |
| 17 | `check` | — |
| 28 | `boxPick` | — |
| 30 | `inb` | — |
| 32 | `test` | — |
| 53 | `preview` | While dragging, show the would-be selection live (on top of what was already selected when adding). |
| 103 | `reset` | — |
| 104 | `addPoint` | — |
| 109 | `settle` | — |
| 144 | `planeFor` | — |
| 148 | `reset` | — |
| 149 | `corners` | — |
| 151 | `finish` | — |
| 178 | `reset` | — |
| 179 | `ring` | — |
| 180 | `finish` | — |
| 209 | `reset` | — |
| 210 | `points` | — |
| 219 | `finish` | — |
| 265 | `reset` | — |
| 266 | `ring` | — |
| 267 | `finish` | — |

### `js/cad/07-tools-solids.js` (64 functions, 847 lines)

| Line | Function | Code comment |
|---:|---|---|
| 10 | `solidFaces` | — |
| 12 | `P` | — |
| 13 | `add_` | — |
| 16 | `row` | — |
| 34 | `showBar` | — |
| 36 | `hintNow` | — |
| 37 | `reset` | — |
| 38 | `lines` | — |
| 44 | `finish` | — |
| 78 | `apply` | — |
| 80 | `together` | The faces to push with face F: every selected face facing the same way, when F is one of them (Shift+click picks them). |
| 85 | `reset` | — |
| 86 | `finish` | — |
| 96 | `faceStops` | Landing on an opposite-facing face that fully contains it cuts a hole right through. |
| 159 | `apply` | — |
| 166 | `reset` | — |
| 167 | `finish` | — |
| 216 | `apply` | — |
| 218 | `fn` | — |
| 221 | `reset` | — |
| 222 | `finish` | — |
| 279 | `edgeKey` | — |
| 281 | `lineAt` | Nearest visible line under the mouse: a face's side or a loose line. |
| 284 | `tryEdge` | — |
| 296 | `dropFaces` | Remove faces; their sides not shared with any remaining face stay behind as loose lines. |
| 307 | `eraseLine` | — |
| 331 | `filletPlan` | (or flat) strip fills the gap, and the face at each end of the edge gets the matching rounded corner. |
| 333 | `onEdge` | — |
| 334 | `hasEdge` | — |
| 341 | `side` | into each face from the edge: faces wind anticlockwise, so the inside is to the left of each side |
| 372 | `applyFillet` | — |
| 383 | `offsetLoop` | wall thickness) or outside it (a border around it), as in SketchUp. |
| 385 | `nrm` | — |
| 407 | `signedEdgeDist` | — |
| 412 | `applyOffset` | — |
| 430 | `reset` | — |
| 451 | `finish` | — |
| 463 | `sweepPath` | SketchUp. Each corner of the path is mitred. The result is a new solid group. |
| 476 | `followMe` | — |
| 484 | `dir` | — |
| 485 | `slide` | — |
| 486 | `miter` | — |
| 524 | `edgeChain` | All loose lines joined end-to-end with this one (stops where the path branches), so one click picks the whole path. |
| 533 | `hint` | — |
| 535 | `run` | — |
| 567 | `roundAllEdges` | wrap balls of that radius round the shrunk shape's corners (a hull). Flat faces keep their place and size. |
| 603 | `sliceSolid` | — |
| 632 | `axis` | — |
| 634 | `boxOf` | — |
| 635 | `show` | — |
| 639 | `P` | — |
| 644 | `cut` | — |
| 676 | `roundAllOn` | Round every edge of the shape this face belongs to, as one undo step. |
| 685 | `hint` | — |
| 720 | `updatePaintDot` | The Paint icon in the toolbar shows the picked colour as a bar along its bottom edge (striped = Default). |
| 726 | `buildPalette` | — |
| 755 | `place` | — |
| 781 | `deleteGuides` | — |
| 787 | `crossLines` | — |
| 813 | `navTool` | — |
| 818 | `setTool` | — |
| 835 | `cancelOp` | — |
| 840 | `selectAll` | — |
| 841 | `deleteSelection` | — |

### `js/cad/08-toolbar-mouse-keyboard.js` (18 functions, 416 lines)

| Line | Function | Code comment |
|---:|---|---|
| 62 | `ICON_COL` | Icon colours by kind of tool, so the toolbar is quick to scan. |
| 87 | `esc` | — |
| 103 | `fiHas` | (1.9.35) The colourful icon from the sprite when there is one; the old line icon otherwise. |
| 104 | `icon` | — |
| 108 | `mkBtn` | — |
| 133 | `tbOrder` | — |
| 143 | `tbRender` | — |
| 157 | `copySel` | — |
| 164 | `pasteClip` | — |
| 177 | `mpos` | — |
| 191 | `hide` | — |
| 241 | `pivotAt` | — |
| 247 | `orbitAround` | Spin the camera around point P: dx turns around the vertical, dy tilts up/down. |
| 257 | `restCursor` | — |
| 304 | `closeCtx` | — |
| 305 | `openCtx` | — |
| 352 | `refresh` | — |
| 355 | `applyVcb` | ---------------------------------------------------------------- keyboard |

### `js/cad/09-files-and-export.js` (31 functions, 319 lines)

| Line | Function | Code comment |
|---:|---|---|
| 7 | `downloadBlob` | ---------------------------------------------------------------- files |
| 8 | `download` | — |
| 14 | `baseName` | — |
| 15 | `saveFile` | — |
| 22 | `done` | — |
| 26 | `_sugName` | each other). With no project name either, the date and time make it unique. |
| 54 | `loadData` | — |
| 71 | `readZip` | Read a ZIP (3MF) – handles stored and deflated entries, so files saved by other programs open too. |
| 87 | `trianglesFrom3MF` | Triangles (metres) from a 3MF package, following components and build transforms. |
| 88 | `txt` | — |
| 89 | `docFor` | — |
| 93 | `mat` | — |
| 94 | `ap` | — |
| 95 | `comp` | — |
| 96 | `walk` | — |
| 111 | `trianglesFromSTL` | — |
| 123 | `facesFromTriangles` | Turn a triangle mesh back into editable faces: neighbouring triangles in the same plane are merged into one face. |
| 137 | `onPlane` | — |
| 150 | `asTris` | — |
| 164 | `simp` | — |
| 176 | `cleanTriangulation` | none overlapping (no edge used twice in the same direction). Otherwise keep the original triangles. |
| 187 | `loadMesh` | — |
| 196 | `openBuffer` | — |
| 207 | `openFile` | — |
| 219 | `newFile` | — |
| 242 | `exportOBJ` | — |
| 263 | `exportFaces` | ---- 3D-print export: one welded triangle mesh, in millimetres |
| 264 | `buildMesh` | — |
| 267 | `vid` | each group is its own solid: its corners are not joined to a touching group's (e.g. two halves after a Slice) |
| 282 | `nearEdge` | — |
| 293 | `ek` | Edges already shared by exactly two triangles are closed: only open edges can hide a T-junction. |

### `js/cad/14-print-check-help-updates.js` (35 functions, 421 lines)

| Line | Function | Code comment |
|---:|---|---|
| 9 | `analyseModel` | piece's enclosed volume to tell which way is "outside". |
| 13 | `has` | — |
| 16 | `inOthers` | Is point p inside the closed surface made by the triangles not in component c? (counting crossings of a ray) |
| 52 | `pieceList` | The separate pieces of the model: each group, and each set of connected loose faces. |
| 59 | `floatingPieces` | another piece that is. A printer can't start a part on nothing. |
| 82 | `dropFloating` | Drop the floating pieces straight down until they rest on what's below them (or the bed). |
| 89 | `runCheck` | — |
| 90 | `openCheck` | — |
| 91 | `closeCheck` | — |
| 92 | `renderCheck` | — |
| 94 | `fx` | — |
| 107 | `fillHoles` | Fill every flat hole whose rim can be traced (same as tracing it with the Line tool). |
| 117 | `fixDirections` | — |
| 123 | `deleteLoose` | — |
| 124 | `zoomToProblems` | — |
| 140 | `printReport` | — |
| 147 | `showProblemsIfAny` | After a save/export, open the Print check panel (with problems marked on the model) if anything needs fixing. |
| 148 | `exportSTL` | — |
| 171 | `CRC` | — |
| 172 | `crc32` | — |
| 174 | `makeZip` | Minimal uncompressed ZIP writer (3MF files are ZIP packages). |
| 195 | `export3MF` | — |
| 210 | `make3MF` | — |
| 216 | `mm` | — |
| 238 | `exportPNG` | — |
| 255 | `toggleHelp` | ---------------------------------------------------------------- help |
| 335 | `showAbout` | — |
| 346 | `close` | — |
| 357 | `semverGt` | — |
| 358 | `p` | — |
| 360 | `showBanner` | — |
| 390 | `hideSelected` | Hide / unhide faces. Hidden faces stay in the model (saved and exported); they just aren't drawn or clickable. |
| 398 | `unhideAll` | — |
| 405 | `groupSelected` | — |
| 412 | `ungroupSelected` | — |

### `js/cad/15-solid-ops-text-shell.js` (36 functions, 408 lines)

| Line | Function | Code comment |
|---:|---|---|
| 7 | `solidOf` | ---- Solid operations through the Manifold engine (in mm): our faces -> a solid, and a solid -> our faces. |
| 15 | `facesOfSolid` | flat: [{n,d,color}] planes whose faces keep their outlines (and colour); anything else is a curved part, drawn smooth. |
| 25 | `flatPlanes` | — |
| 27 | `pickedSolids` | The objects picked, in the order they were picked (the first one is kept by Subtract). |
| 34 | `booleanSelected` | — |
| 60 | `joinSelected` | — |
| 62 | `pickedIds` | Whole objects in the selection (picking one face of a shape takes all of it), plus any selected loose lines. |
| 68 | `flipSelected` | Flip the selected objects in place along an axis (0 red, 1 green, 2 blue), or add a mirrored copy touching them. |
| 71 | `rev` | — |
| 86 | `showMenu` | A small pop-up menu (the right-click menu's look): items are [label, key, enabled, action] or null for a line. |
| 100 | `flipMenu` | — |
| 107 | `layFlat` | Lay flat: turn the object so the clicked face sits flat on the bed, face down (the way you'd print it). |
| 121 | `layAllFlat` | Flat does for one piece at a time. |
| 162 | `arrangeOnBed` | one go. Only moves pieces sideways (X/Y): each piece's own height off the bed is left alone. |
| 177 | `step` | — |
| 213 | `clearBuildPlate` | — |
| 225 | `textOutlines` | into a raised solid or cut into a face. Outlines are in mm, baseline at y=0, reading along +x. |
| 235 | `pt` | — |
| 236 | `hx` | — |
| 237 | `vy` | — |
| 240 | `top` | — |
| 241 | `add2` | — |
| 257 | `simp` | fewer points along straight-ish runs (half a pixel tolerance) |
| 261 | `area` | — |
| 262 | `inside` | — |
| 273 | `textSolidFaces` | The faces of the text as a solid: lying on the plane through p (normal n), from z0 to z1 along n. One group. |
| 274 | `P` | — |
| 281 | `turn` | — |
| 289 | `textSet` | — |
| 301 | `textShape` | — |
| 302 | `syncTextPanel` | — |
| 316 | `textAxes` | Which way the text reads on a plane: upright on walls (up = blue), on the ground it reads from the front. |
| 323 | `place` | — |
| 362 | `shellSize` | moved inwards by the thickness (an open side is moved outwards so it cuts through), and that inside is cut away. |
| 363 | `shellSolid` | — |
| 388 | `hint` | — |

### `js/cad/16-holes-standoffs-lid.js` (58 functions, 718 lines)

| Line | Function | Code comment |
|---:|---|---|
| 22 | `holeSet` | — |
| 24 | `holeParts` | What gets cut, from the face inwards: [{d: diameter, from, to (depth into the part), hex?, cone?:[d at from, d at to]}] |
| 46 | `threadCutter` | profile wrapped once round, and twisting that outline one turn per pitch as it rises makes the spiral (right-handed). |
| 47 | `prof` | — |
| 62 | `syncHolePanel` | — |
| 63 | `q` | — |
| 148 | `insertDepth` | — |
| 149 | `boardInsertDepth` | — |
| 150 | `minBoss` | — |
| 152 | `screwForHole` | a board's mounting hole -> the screw (and insert) it takes; holes under 1.95 mm are too small for any insert |
| 180 | `allBoards` | Boards in the Parts Library that aren't in the list above (your own boards too) can be mounted the same way. |
| 194 | `bhFrame` | The face's own frame: +Z out of the face, ex/ey along it (the same turn the solid engine gets), optionally turned 90°. |
| 200 | `bhW` | — |
| 202 | `bhCommit` | Adds what make() builds (in mm, face frame) to the part that was clicked (join) or as its own grouped object. |
| 209 | `place` | — |
| 225 | `boxPlanes` | — |
| 227 | `soSet` | ---------- Stand-off tool |
| 229 | `soCheck` | — |
| 246 | `syncStandoffPanel` | — |
| 247 | `q` | — |
| 258 | `soFix` | — |
| 268 | `placeStandoff` | — |
| 276 | `bhRing` | — |
| 281 | `soAxes` | Two directions in the face, as level as possible in the world (X/Y on a floor; level and up on a wall) |
| 287 | `soSnap` | Where the next stand-off goes, given the mouse point and the stand-offs placed so far in this run |
| 314 | `runFor` | — |
| 315 | `hintFor` | — |
| 341 | `bmSet` | ---------- Board mount tool |
| 342 | `bmBoard` | — |
| 344 | `boardPlan` | What gets built, in board terms (origin at the board's centre, mm). Plate 1.2 mm; the board sits zB above the face. |
| 350 | `boardText` | — |
| 369 | `syncBoardPanel` | — |
| 370 | `q` | — |
| 386 | `boardLines` | Outline lines (world) for the preview and the see-through ghost. |
| 394 | `at` | — |
| 398 | `placeBoard` | — |
| 401 | `box` | — |
| 415 | `bx` | — |
| 450 | `lidRedirect` | — |
| 454 | `area` | — |
| 458 | `lidOpts` | — |
| 465 | `syncLidPanel` | — |
| 466 | `q` | — |
| 481 | `getBoxFaces` | Uses group ID when available; falls back to componentOf filtered by the clicked face's XY footprint. |
| 529 | `lidT` | — |
| 530 | `mkTris` | — |
| 543 | `baseT` | scene = (x0+(mm+tw)/1000, y0+(mm+tw)/1000, z0+(mm+lf)/1000) |
| 623 | `syncPersp` | — |
| 640 | `cutSizeText` | — |
| 641 | `cutKey` | — |
| 643 | `cutTurn` | Vertical (1) or horizontal (0) for rectangles and slots. Round holes don't change. |
| 647 | `cutterOf` | The cutter in mm, standing on the face plane (z=0) and reaching CUT_DEPTH into the wall |
| 649 | `cyl` | — |
| 650 | `box` | — |
| 657 | `cutoutCut` | — |
| 690 | `syncCutPanel` | — |
| 691 | `q` | — |
| 692 | `grp` | — |

### `js/cad/17-menus-and-palette.js` (30 functions, 554 lines)

| Line | Function | Code comment |
|---:|---|---|
| 12 | `BTN` | — |
| 23 | `hasSel` | — |
| 24 | `tl` | — |
| 25 | `tt` | — |
| 26 | `view` | — |
| 27 | `pick` | — |
| 28 | `flip` | — |
| 114 | `rEsc` | — |
| 115 | `ribFind` | — |
| 118 | `buildRibbon` | — |
| 150 | `ribRefresh` | — |
| 170 | `items` | — |
| 171 | `esc` | — |
| 172 | `closeMenu` | — |
| 176 | `openMenu` | — |
| 201 | `step` | — |
| 238 | `getCommandList` | ---------------------------------------------------------------- Command Palette & UI/UX v2 Enhancements |
| 313 | `initCommandPalette` | — |
| 318 | `openPalette` | — |
| 324 | `closePalette` | — |
| 327 | `render` | — |
| 364 | `updateActive` | — |
| 373 | `execute` | — |
| 403 | `initDropZone` | Direct 3D Model Drag & Drop on Canvas |
| 442 | `initStatsClick` | Copy model stats to clipboard on click |
| 459 | `startUiExtras` | Start these once the page has finished loading, so their elements exist (a 100 ms timer could run too early). |
| 519 | `close` | — |
| 520 | `onKey` | — |
| 546 | `close` | — |
| 547 | `onKey` | — |

### `js/cad/18-history-viewcube-start.js` (13 functions, 164 lines)

| Line | Function | Code comment |
|---:|---|---|
| 14 | `histOpen` | (looked up each time: histChanged may run before this part of the page has started) |
| 17 | `histChanged` | — |
| 20 | `row` | — |
| 44 | `setWorkPlane` | — |
| 51 | `cubeIntro` | — |
| 55 | `turnTo` | Turn the camera smoothly to look along -d (d points from the model towards the eye). |
| 58 | `step` | — |
| 62 | `cubeLayout` | — |
| 69 | `cubeHit` | Which part of the cube is under (x,y): the face, and the third of it across and down (-1, 0 or 1). |
| 79 | `drawCube` | — |
| 87 | `pt` | — |
| 88 | `quad` | — |
| 101 | `cubeClick` | — |

### `js/cad/19-build-plates.js` (13 functions, 169 lines)

| Line | Function | Code comment |
|---:|---|---|
| 12 | `plateLabel` | — |
| 18 | `platesSave` | Everything about every plate, for the autosave and the project file |
| 27 | `platesLoad` | Put the plates back from a saved project (no data = one plate) |
| 39 | `platesReset` | A new drawing: one plate |
| 46 | `switchPlate` | — |
| 60 | `addPlate` | — |
| 67 | `removePlate` | — |
| 81 | `renamePlate` | — |
| 86 | `finishRename` | — |
| 95 | `choosePreset` | — |
| 102 | `renameBox` | — |
| 114 | `plateBarRender` | The plate bar, above the toolbar |
| 146 | `btn` | — |

### `js/wizard/01-core.js` (30 functions, 167 lines)

| Line | Function | Code comment |
|---:|---|---|
| 12 | `$` | — |
| 13 | `esc` | — |
| 14 | `clone` | — |
| 15 | `num` | — |
| 16 | `fx` | — |
| 17 | `snap` | — |
| 33 | `pfOk` | — |
| 34 | `pfNorm` | — |
| 36 | `NANO_POS` | Arduino Nano (ATmega328P): D2–D13 and A0–A3 for signals, A4/A5 (pins 18/19) are the I2C bus, so they come last. |
| 38 | `nanoPin` | — |
| 44 | `PI_PINS` | — |
| 45 | `at` | — |
| 62 | `prefBoard` | — |
| 68 | `prefBoardFamily` | short family name of the board a new project starts from ("ESP32", "ESP32-S3"...), for sentences |
| 70 | `ctrlPart` | — |
| 71 | `pfMatches` | — |
| 121 | `renderIntent` | — |
| 122 | `closeIntent` | — |
| 151 | `intentNow` | — |
| 156 | `intentSubs` | — |
| 157 | `intentInputs` | — |
| 158 | `intentAINote` | — |
| 159 | `intentWeather` | — |
| 160 | `openIntent` | — |
| 161 | `openWelcome` | — |
| 162 | `openStartupChoice` | — |
| 163 | `openSetup` | — |
| 164 | `askHtml` | — |
| 165 | `askConfirm` | — |
| 166 | `intentCode` | — |

### `js/wizard/02-geometry-engine.js` (6 functions, 96 lines)

| Line | Function | Code comment |
|---:|---|---|
| 8 | `engine` | — |
| 22 | `_ensureGeoWorker` | — |
| 30 | `threadCutter` | — |
| 31 | `prof` | — |
| 85 | `_runInGeoWorker` | — |
| 89 | `dispatch` | — |

### `js/wizard/03-catalogue-and-storage.js` (20 functions, 271 lines)

| Line | Function | Code comment |
|---:|---|---|
| 27 | `typeOf` | — |
| 53 | `isEdge` | cut-out through the lid or floor, sit at x,y on the part instead, like a button. |
| 55 | `fieldsOf` | The boxes the editor shows for a feature (ports and cut-outs change with where they open). |
| 96 | `hdr` | where the maker gives no drawing). r: the pin's role, which the wiring rules work from (see ROLES). |
| 97 | `s3` | — |
| 119 | `readCustom` | — |
| 138 | `builtinById` | — |
| 139 | `photoGet` | — |
| 140 | `photoSave` | — |
| 141 | `photoDel` | — |
| 143 | `imgGet` | — |
| 144 | `imgSave` | — |
| 145 | `imgDel` | — |
| 147 | `injectPhotos` | — |
| 199 | `saveLib` | — |
| 218 | `allParts` | A built-in part you edit is saved as your own copy with the same id ("Reset" brings the original back). |
| 224 | `partById` | — |
| 225 | `newPartId` | — |
| 230 | `accOf` | — |
| 239 | `tidyPart` | — |

### `js/wizard/04-settings-and-strip.js` (23 functions, 185 lines)

| Line | Function | Code comment |
|---:|---|---|
| 10 | `freshWiz` | — |
| 11 | `readWiz` | — |
| 13 | `saveWiz` | — |
| 17 | `projApi` | Projects are saved as files in the Projects folder (server.py). The browser keeps a copy as a fallback. |
| 21 | `projSnapshot` | — |
| 24 | `ewProjList` | — |
| 25 | `ewProjLocalSave` | — |
| 32 | `ewProjSave` | — |
| 48 | `ewProjLoad` | — |
| 61 | `ewProjDelete` | — |
| 68 | `ewProjRender` | — |
| 99 | `projFirstRun` | Old users (the setup is not shown to them): a one-time popup, skipped once the question has been answered. |
| 112 | `done` | — |
| 117 | `projChangeFolder` | Change the Projects folder (desktop app): pick a folder, then the projects are kept there from now on. |
| 127 | `hasParts` | and the library always has its built-in parts, so "parts" means a saved Enclosure Wizard list with something in it. |
| 130 | `openWiringGated` | Soft gates: a nudge, never a block (the window still opens). |
| 131 | `openCodeGated` | — |
| 142 | `stripState` | — |
| 150 | `drawStrip` | — |
| 163 | `updateStrip` | — |
| 171 | `styleNow` | — |
| 178 | `instances` | — |
| 180 | `add` | — |

### `js/wizard/05-box-layout.js` (29 functions, 424 lines)

| Line | Function | Code comment |
|---:|---|---|
| 10 | `rotSide` | — |
| 11 | `ov2` | — |
| 12 | `ov3` | — |
| 13 | `rdist` | — |
| 14 | `prep` | — |
| 61 | `floorXY` | Part point (mm from the part's own corner) → box x,y for a floor item. |
| 71 | `wallXYZ` | Part face point (lx right and ly up, as seen from outside through the wall; n = mm into the box) → box x,y,z. |
| 81 | `wallU` | Distance along the wall (box x for front/back, box y for left/right) of a wall part's face point. |
| 82 | `setBounds` | — |
| 118 | `postsFor` | — |
| 123 | `candidates` | — |
| 162 | `awayOK` | — |
| 170 | `valid` | — |
| 178 | `m` | — |
| 190 | `score` | — |
| 211 | `tryPack` | — |
| 242 | `heightFor` | Inside height: tallest part + clearance, and the lid's lip must clear parts that sit close to a wall. |
| 253 | `finishLayout` | — |
| 262 | `outerSize` | — |
| 263 | `autoLayout` | — |
| 267 | `area` | — |
| 268 | `pri` | — |
| 307 | `revalidate` | Re-check a layout after the user moved parts by hand. |
| 318 | `name` | — |
| 332 | `pokeOf` | How far LEDs should stand out of the lid (the largest "Pokes out" of a part's LEDs, 0 if none). |
| 337 | `raisedZb` | raised so far that the board itself would reach the lid. |
| 343 | `settleWall` | Wall item: lowest height it can sit at without hitting anything. |
| 353 | `wallStandoffs` | brace underneath to print without supports (cut around the part's round openings). |
| 356 | `report` | — |

### `js/wizard/06-box-solid-model.js` (46 functions, 578 lines)

| Line | Function | Code comment |
|---:|---|---|
| 7 | `buildSolids` | ---------------------------------------------------------------- solid modelling |
| 9 | `K` | — |
| 12 | `cube` | — |
| 13 | `seg` | — |
| 14 | `cylZ` | — |
| 15 | `coneZ` | — |
| 17 | `cylN` | canonical wall frame: u along X, n (into the box) along Y, z up |
| 18 | `cylU` | — |
| 19 | `rbox` | — |
| 23 | `toWall` | — |
| 30 | `wallCut` | A hole through a wall: rectangle u0..u1 × z0..z1 with rounded corners r (n0..n1 across the wall) |
| 40 | `textFloor` | ---- pixel-font text debossing helpers (5×7 bitmap, 0.5 mm pixels default) |
| 60 | `textWall` | — |
| 81 | `lidHole` | — |
| 82 | `lidRect` | — |
| 86 | `flexButton` | It is part of the lid, so nothing can fall into the box, and it prints with the lid (post pointing up). |
| 91 | `rect` | a box in tab directions (s toward the hinge, c across) as a world-axis cube |
| 99 | `floorHole` | through the floor: cut up to just under the part (top), so rails or posts under it don't block the hole |
| 100 | `floorRect` | — |
| 101 | `vents` | — |
| 171 | `rectW` | — |
| 215 | `free` | — |
| 235 | `pickX` | — |
| 237 | `nearEdge` | — |
| 239 | `ok` | — |
| 348 | `mirrorBottom` | Mirror the text so it reads correctly when the box is flipped over to view the bottom |
| 419 | `extraSummary` | One summary line per distinct size, e.g. "5 plugs for a 12.5 mm hole", not one per piece. |
| 428 | `meshOf` | — |
| 438 | `softEdges` | Turn the solids into editable faces in the drawing: base on the bed, lid turned over beside it. |
| 439 | `kp` | — |
| 440 | `nrm` | — |
| 442 | `each` | — |
| 446 | `partShortName` | — |
| 483 | `ghostLines` | — |
| 485 | `col` | — |
| 486 | `loop` | — |
| 487 | `prism` | — |
| 490 | `outline` | — |
| 492 | `face` | — |
| 504 | `generate` | — |
| 516 | `baseT` | — |
| 518 | `lidT` | — |
| 519 | `tris` | — |
| 556 | `boxFileName` | (box-dl) The box file for the 3D printer, named after the project ("Shed sensor box.3mf"). |
| 561 | `downloadBox` | — |
| 567 | `offerBoxDownload` | — |

### `js/wizard/07-box-window.js` (17 functions, 293 lines)

| Line | Function | Code comment |
|---:|---|---|
| 9 | `busy` | — |
| 10 | `openWizard` | — |
| 15 | `closeWizard` | — |
| 16 | `runAuto` | — |
| 25 | `partOptions` | — |
| 28 | `smartHints` | — |
| 31 | `tx` | — |
| 44 | `renderSide` | — |
| 85 | `wizChanged` | — |
| 111 | `sc` | Score a haystack string against the query words |
| 134 | `rotateSel` | — |
| 143 | `afterEdit` | — |
| 145 | `drawLayout` | — |
| 159 | `X` | — |
| 163 | `rr` | was crashing this whole redraw uncaught - clamp it here so no caller elsewhere has to. |
| 251 | `toMM` | — |
| 252 | `hitItem` | — |

### `js/wizard/08-parts-library.js` (42 functions, 815 lines)

| Line | Function | Code comment |
|---:|---|---|
| 11 | `orig` | — |
| 12 | `isPos` | — |
| 14 | `toShow` | k: 'x', 'y' or 'u' (along an edge: up the left/right edges, across the top/bottom ones) |
| 20 | `fromShow` | — |
| 26 | `posLabel` | — |
| 30 | `posTip` | — |
| 32 | `snapTo` | Moved things land on 0.5 mm steps, counted from the chosen corner (fine: 0.1 mm steps). |
| 34 | `setBig` | Bigger picture: the part picture fills the Parts Library window, so a small board's pins and their names can be read. |
| 40 | `imgOf` | — |
| 45 | `openLibrary` | — |
| 49 | `closeLibrary` | — |
| 53 | `selectPart` | — |
| 63 | `thumbInvalidate` | — |
| 64 | `thumb` | — |
| 69 | `X` | — |
| 129 | `getThumbObs` | — |
| 146 | `updateSelBar` | — |
| 148 | `renderList` | — |
| 158 | `rank` | Split by kind (Dev boards, Sensors, Motors…), each kind sorted A → Z (or in the order added), with a dropdown to show one kind. |
| 159 | `kindOf` | — |
| 162 | `byName` | — |
| 185 | `plItemHtml` | — |
| 227 | `updateBgBar` | — |
| 235 | `fetchPhotoCandidates` | — |
| 258 | `fetchPhotoUrl` | — |
| 262 | `fetchAndResize` | — |
| 277 | `done` | — |
| 292 | `bgFindPhotos` | — |
| 360 | `openPhotoFinderModal` | — |
| 421 | `close` | — |
| 425 | `performSearch` | — |
| 462 | `showCandidate` | — |
| 520 | `renderEditor` | — |
| 522 | `opt` | — |
| 576 | `renderFeats` | — |
| 599 | `setHint` | — |
| 607 | `markDirty` | — |
| 693 | `savePart` | — |
| 711 | `choose` | A small dialog with named buttons; resolves to the index of the button clicked, or -1 (Esc / outside). |
| 718 | `fin` | — |
| 784 | `hide` | — |
| 785 | `show` | — |

### `js/wizard/09-parts-picture.js` (16 functions, 260 lines)

| Line | Function | Code comment |
|---:|---|---|
| 8 | `drawEd` | — |
| 28 | `X` | — |
| 75 | `lab` | — |
| 82 | `ptOf` | The point a feature's numbers refer to: its centre, or for an edge feature its place on that edge. |
| 89 | `setThru` | board for the lid or floor; on the nearest edge for a wall). |
| 98 | `updPinRow` | After a pin moves, show its new numbers in the Pins list (except in the box being typed in). |
| 106 | `checkSize` | from the chosen corner (or centre), so the board grows or shrinks around them. Then the part counts as measured. |
| 117 | `done` | — |
| 118 | `apply` | — |
| 137 | `pinAt` | The nearest gold pin dot within reach of a point on the part, or -1. |
| 143 | `showXY` | Live position under the pointer (or of what is being dragged), measured from the chosen corner. |
| 150 | `featRect` | Feature area on the part (mm): [x0,y0,x1,y1] |
| 175 | `pm` | — |
| 176 | `toPart` | — |
| 177 | `r1` | — |
| 246 | `addTypical` | — |

### `js/wizard/10-parts-photo-measure.js` (10 functions, 168 lines)

| Line | Function | Code comment |
|---:|---|---|
| 8 | `pickPhoto` | — |
| 47 | `solve` | — |
| 57 | `homography` | Projective map taking src[i] to dst[i] (4 point pairs). |
| 62 | `finishCorners` | — |
| 75 | `dd` | the clicked shape is tall where the part is wide, so start from the 2nd corner (a quarter turn). |
| 98 | `turnPhoto90` | Turn the straightened photo a quarter turn clockwise (90°). |
| 106 | `turnPhoto` | Turn the straightened photo half a turn (it keeps the same size and scale). |
| 117 | `turnPart` | — |
| 138 | `finishSide` | — |
| 148 | `openPhotoMeasurement` | Opens the Measure a Part from Photos page (moved here from the old photo-rig file). |

### `js/wizard/10-secrets.js` (2 functions, 151 lines)

| Line | Function | Code comment |
|---:|---|---|
| 88 | `keysRender` | — |
| 105 | `keysClick` | — |

### `js/wizard/11-parts-ai-and-keys.js` (46 functions, 683 lines)

| Line | Function | Code comment |
|---:|---|---|
| 12 | `aiProv` | — |
| 13 | `aiKey` | — |
| 21 | `keyLabel` | — |
| 23 | `clearRef` | — |
| 25 | `loadImg` | Load a picture (the load event fires even while the window is minimised; decode() can wait until it's shown). |
| 28 | `toDataURL` | — |
| 29 | `openWeb` | — |
| 32 | `findDrawings` | images=true opens Google Images, where drawings show up as pictures to drag into "Read a drawing". |
| 40 | `findPartFile` | Someone may already have made a part file for this board: it carries the pins, size and picture. |
| 76 | `aiTest` | Send a tiny "hello" with this key and return the AI's reply (or throw, saying what is wrong in plain words). |
| 115 | `aiChanged` | After an AI or key changes, redraw whichever window shows the AI menu. |
| 122 | `checkLocalAiStatus` | plain GET, so this is tried directly; it simply shows "not running" if the browser blocks it. |
| 134 | `askKey` | — |
| 141 | `loadBuiltin` | Built-in Local AI (EvenUCan's own engine and model list). Null when the local helper cannot be reached. |
| 142 | `modelKey` | — |
| 143 | `postJson` | — |
| 144 | `startDownload` | — |
| 148 | `tick` | — |
| 156 | `checkLocalAi` | — |
| 165 | `drawLocalAiStatus` | — |
| 187 | `draw` | — |
| 202 | `done` | — |
| 203 | `save` | — |
| 210 | `test` | — |
| 263 | `fileB64` | — |
| 265 | `shrinkImage` | Big photos are shrunk before sending (drawings stay readable at 3000 px). |
| 273 | `aiJSON` | The JSON object in an AI's reply (it may come wrapped in a sentence or  fences). |
| 279 | `aiSources` | Links it names itself plus the pages its search tool returned, without repeats. |
| 285 | `claude` | web: let Claude search the web and open pages and PDFs itself. |
| 326 | `softErr` | — |
| 327 | `gemini` | — |
| 390 | `isOA` | — |
| 391 | `oaOrder` | — |
| 393 | `oaChat` | One request, fetched directly from the page. |
| 432 | `oaSkip` | — |
| 433 | `oaAI` | — |
| 456 | `nvSmall` | These AIs take pictures only up to about 180 KB inside a request: shrink until it fits (drawings stay readable at ~1200 px). |
| 468 | `applyDrawing` | Turn the AI's answer into the part being edited (a draft: nothing is saved until you click Save part). |
| 469 | `n` | — |
| 518 | `getVisionFailoverList` | — |
| 520 | `hasKey` | — |
| 521 | `isVision` | — |
| 531 | `aiRead` | Have the chosen AI read a drawing (picture or PDF, base64) into part data with automatic vision failover. |
| 574 | `readDrawing` | — |
| 600 | `lookupOnline` | Fully automatic: the AI searches the web for the part, opens its datasheet or product page, and fills a draft. |
| 647 | `aiFail` | — |

### `js/wizard/12-wiring-diagram-and-doctor.js` (16 functions, 501 lines)

| Line | Function | Code comment |
|---:|---|---|
| 33 | `pinsOf` | — |
| 41 | `evenucanWiringDoctor` | and step-by-step multimeter build guides derived from the YAML-Doctor engine. |
| 44 | `add` | — |
| 118 | `generateBuildGuideHtml` | — |
| 119 | `esc` | — |
| 254 | `loadChecklistState` | — |
| 265 | `saveChecklistState` | — |
| 272 | `clearChecklistState` | — |
| 288 | `openBuildGuide` | — |
| 306 | `runYamlDoctorUi` | — |
| 362 | `planWiring` | — |
| 364 | `same` | — |
| 368 | `mcuOf` | — |
| 371 | `P` | — |
| 372 | `first` | — |
| 374 | `add` | — |

### `js/wizard/13-code-esphome-yaml.js` (16 functions, 300 lines)

| Line | Function | Code comment |
|---:|---|---|
| 12 | `esphAiSig` | If the fingerprint matches what was stored, the AI result is still valid. |
| 15 | `esphForm` | — |
| 20 | `espBoard` | Which ESPHome board a controller part is, or null if it can't run ESPHome. |
| 42 | `esphSlug` | — |
| 43 | `yq` | — |
| 45 | `sigKind` | What kind of thing a plain signal pin drives, guessed from the part's name. |
| 62 | `esphomeYaml` | — |
| 65 | `g` | — |
| 66 | `by` | — |
| 108 | `tempHum` | — |
| 243 | `act` | — |
| 266 | `wiringCode` | — |
| 267 | `g` | — |
| 268 | `by` | — |
| 269 | `one` | — |
| 289 | `inoName` | The #define name for one wired pin: a short name from the part number ("HC-SR04 Ultrasonic..." → HC_SR04_TRIG), _2... for repeats. |

### `js/wizard/14-wiring-window.js` (29 functions, 415 lines)

| Line | Function | Code comment |
|---:|---|---|
| 29 | `openWiring` | — |
| 36 | `closeWiring` | — |
| 39 | `placeModules` | power parts (battery, charger, switch) on the left. |
| 55 | `used` | — |
| 63 | `row` | — |
| 64 | `col` | — |
| 68 | `pinXY` | pin position in the picture (mm, y down) |
| 74 | `netColour` | red for power, black for ground, and each signal wire a colour of its own |
| 81 | `linkNets` | like a real ground bus), instead of one long wire per pin back to the first. |
| 92 | `wrLinks` | every wire in wiring-list order (the "one wire at a time" order) |
| 93 | `wrPinId` | — |
| 95 | `wrShort` | a short name for a part: its model number (SSD1306, MPU6050...) plus what it is, e.g. "SSD1306 OLED" |
| 100 | `wrLinkText` | — |
| 105 | `wrFocusSets` | what is in focus: the wires, pins and parts to show, and the big label |
| 116 | `wrFitView` | the view that shows everything (pixels per mm and offset), leaving room round the edge for labels |
| 128 | `drawWiring` | — |
| 139 | `renderWiring` | Draws the whole picture on c; returns where the labels, parts and wires ended up (for clicks and tests). |
| 143 | `hitR` | — |
| 144 | `fitText` | — |
| 204 | `out` | — |
| 276 | `wrToolsShow` | the buttons over the picture |
| 283 | `wrSetFocus` | focus on one wire / connection / part (null = show all), and mark it in the wiring list |
| 291 | `wrGoStep` | — |
| 292 | `wrZoom` | — |
| 299 | `wrSavePicture` | "Save picture": the whole picture at a good size, every label shown, whatever is zoomed or in focus |
| 310 | `renderWiringSide` | — |
| 355 | `esphPanel` | The ESPHome device tab: a few questions, then the whole file to copy, save or check. |
| 359 | `has` | — |
| 361 | `opt` | — |

### `js/wizard/15-code-ai-and-requirements.js` (17 functions, 131 lines)

| Line | Function | Code comment |
|---:|---|---|
| 11 | `_cdStart` | — |
| 14 | `show` | — |
| 18 | `_cdStop` | — |
| 20 | `_otherAiHint` | Return a "try a different AI" hint if another provider has a key set up. |
| 31 | `toolLinkHtml` | — |
| 41 | `pfOfPlan` | — |
| 46 | `planSig` | — |
| 47 | `pfFresh` | — |
| 73 | `isIno` | writer must meet every one (or refuse with a reason) - nothing is silently dropped any more. |
| 79 | `intentReqs` | — |
| 87 | `intentTopic` | — |
| 91 | `netNeeded` | — |
| 92 | `copyText` | — |
| 94 | `capIssues` | Friendly suggestions when the idea mentions Wi-Fi or battery power; never blocks the user from continuing. |
| 113 | `capHtml` | — |
| 116 | `ntfyBox` | The ntfy.sh topic, big, with a copy button, easy rename, and how to get the messages on the phone. |
| 124 | `currentCode` | The code there is now: {pf, name, text}, or null before it is written. |

### `js/wizard/16-open-in-ide.js` (19 functions, 260 lines)

| Line | Function | Code comment |
|---:|---|---|
| 11 | `toolName` | ESPHome's dashboard lists every .yaml in its folder and runs as a web page on localhost:6052, so that opens in a tab. |
| 12 | `openLabel` | — |
| 15 | `esphomeUp` | — |
| 26 | `hoKind` | — |
| 28 | `hoFolder` | The remembered folder (asking for permission again if the browser forgot it), or a new pick. null = just download. |
| 43 | `hoWrite` | Write text to dir/path (path: ['sub', ..., 'file']). Asks before replacing a different file; false = the user said no. |
| 58 | `hoLibs` | — |
| 68 | `hoPips` | — |
| 69 | `hoA` | — |
| 73 | `hoSteps` | The steps, each [what to do, help if it didn't work], for the program the code is for. |
| 120 | `drawHandoff` | — |
| 138 | `openInIde` | The main button everywhere. fresh: pick the folder again ("Choose a different folder"). |
| 181 | `pinMapNow` | which controller pin each part is wired to: {"Buzzer I/O":"GPIO5"} (empty if there is no usable plan) |
| 187 | `warnPinsMoved` | Parts already wired to the old board must be moved to the new pins: say exactly which ones, so nobody is left guessing. |
| 194 | `switchBoard` | — |
| 208 | `capFixLater` | A one-click fix chosen after the parts step (the Code tab). |
| 215 | `planIssues` | — |
| 217 | `platformCodeAI` | Both writers send the same facts: the idea, every requirement, the board, the power, the parts, the connections and the pins. |
| 251 | `q` | the Wi-Fi name and password go in here, on this computer, never to the AI |

### `js/wizard/17-code-starter-and-ask-ai.js` (20 functions, 353 lines)

| Line | Function | Code comment |
|---:|---|---|
| 26 | `starterSketch` | — |
| 29 | `libsFor` | — |
| 30 | `pinsOf_` | — |
| 31 | `gpio` | — |
| 32 | `what` | — |
| 80 | `makeStarter` | — |
| 86 | `generateArduinoCode` | — |
| 87 | `generatePiCode` | — |
| 88 | `pfGenerate` | — |
| 107 | `platformCodePanel` | The Code tab for a board that doesn't run ESPHome. |
| 134 | `esphSet` | — |
| 141 | `esphCurrent` | The file shown, copied, saved and checked: the AI's version when there is one, else the plain one. |
| 171 | `esphWithAI` | — |
| 254 | `chatProjectNote` | whether an ESPHome file already exists for it (so it extends that one instead of inventing wiring). |
| 267 | `chatAsk` | returns the AI's own words, for a real back-and-forth conversation. |
| 315 | `chatBubble` | "Use this code" button (so help writing ESPHome code can go straight into the ESPHome tab). |
| 326 | `chatPanel` | — |
| 335 | `scrollChat` | — |
| 336 | `chatSend` | — |
| 344 | `wiringText` | — |

### `js/wizard/18-flash-and-firmware.js` (44 functions, 605 lines)

| Line | Function | Code comment |
|---:|---|---|
| 10 | `initFlashModal` | — |
| 59 | `pairWebSerialPort` | — |
| 86 | `openFlashModal` | — |
| 96 | `closeFlashModal` | — |
| 102 | `installUsbDriver` | — |
| 119 | `refreshFlashPorts` | — |
| 160 | `projectSaveNote` | (box, parts, wiring, code) is saved. Someone who flashes and closes would otherwise lose the project. |
| 177 | `updateFlashStatus` | — |
| 189 | `logToFlashConsole` | — |
| 198 | `flashFmtTime` | — |
| 202 | `flashProgReset` | — |
| 205 | `flashProgFeed` | — |
| 209 | `set` | — |
| 221 | `flashProgEnsure` | — |
| 249 | `flashProgRender` | — |
| 267 | `showFlashRetry` | mode 'boot': the board never switched into upload mode (the build is fine and is kept: no clean rebuild) |
| 285 | `watchFlashJob` | Watches a compile/flash/test job on the server and mirrors its log + status into the modal. |
| 341 | `setFlashBusy` | Start / test buttons are disabled together while any job runs. |
| 356 | `bwFamilyOfBoardId` | — |
| 363 | `bwName` | — |
| 364 | `bwWho` | — |
| 366 | `bwExpected` | What the current project is built for, or null when there is no project yet. |
| 378 | `bwDesc` | — |
| 386 | `bwCompare` | 'match' \| 'mismatch' \| 'none' (no project yet) \| 'unknown' (board could not be read) |
| 396 | `bwUploadBlock` | Plain-English reason to stop an upload, or '' when it is fine to go ahead. |
| 403 | `bwHideCard` | — |
| 404 | `bwKey` | — |
| 406 | `bwRecheck` | The project may be created or changed AFTER the board was plugged in: judge again whenever either changes |
| 411 | `bwShowCard` | — |
| 423 | `btn` | — |
| 444 | `bwClick` | — |
| 457 | `bwTick` | — |
| 485 | `bwDelay` | (Unplugging is still noticed within 8 s, and then the quick 3 s looking resumes for the replacement.) |
| 486 | `bwStart` | — |
| 488 | `loop` | — |
| 497 | `fwSetMsg` | — |
| 498 | `fwApi` | — |
| 503 | `fwFit` | How well a stored image suits the board that is plugged in right now: {ok, text} |
| 511 | `fwRender` | — |
| 527 | `fwRefresh` | — |
| 532 | `fwFlash` | — |
| 560 | `fwBrowse` | — |
| 571 | `fwClick` | — |
| 597 | `fwInit` | — |

### `js/wizard/19-code-ino-doctor.js` (13 functions, 455 lines)

| Line | Function | Code comment |
|---:|---|---|
| 8 | `inoCtx` | Returns {P, pf, board, code, name} when the current project is an .ino one (Arduino Nano or ESP32 with the Arduino IDE), else null. |
| 20 | `inoVet` | Runs INO Doctor on the current sketch; applies the safe repairs to the stored code. Returns the diagnosis (or null). |
| 27 | `inoAutoVet` | After the AI writes a sketch: repair it, and add what the doctor noticed to the warnings under the code. |
| 34 | `runInoDoctorUi` | The "Check my code" button. |
| 42 | `li` | — |
| 48 | `startSketchProcess` | Start button in the flasher window for an .ino project: vet, then compile (and upload) with PlatformIO. |
| 89 | `startCompilerTest` | "Test Compiler": compile a tiny known-good Blink project for the selected board (YAML or .ino). |
| 135 | `startFlashingProcess` | — |
| 212 | `cancelFlashingProcess` | — |
| 381 | `wrMM` | — |
| 382 | `wrPartAt` | — |
| 383 | `wrWireAt` | — |
| 416 | `wrUp` | — |

### `js/wizard/20-parts-import-and-browser.js` (32 functions, 475 lines)

| Line | Function | Code comment |
|---:|---|---|
| 27 | `closeDialog` | — |
| 37 | `startImport` | — |
| 64 | `guessRole` | — |
| 91 | `svgGeometry` | The SVG is placed (hidden) on the page so its own transforms are measured exactly; scripts are removed first. |
| 95 | `unit` | — |
| 127 | `fritzingData` | tools\build-parts-library.js to make the parts library that comes with the app. |
| 137 | `txt` | (descriptions are often a small web page: drop its style rules and tags, keep the words) |
| 146 | `applyFritzing` | — |
| 151 | `applyFritzingData` | — |
| 192 | `bulkImportFzpz` | — |
| 261 | `partText` | — |
| 262 | `partKind` | — |
| 263 | `searchParts` | — |
| 266 | `wre` | each word (and the words parts use for it) must start a word in the part's text: "air" finds "air quality", not "pair" |
| 285 | `idb` | it's the file the user picks once, kept in the browser's own storage (IndexedDB). |
| 286 | `idbGet` | — |
| 287 | `idbSet` | — |
| 292 | `pickLibraryFile` | — |
| 310 | `onFocus` | fallback timeout covers a click() that never opened anything at all. |
| 318 | `fetchLibrary` | instead of asking. Opened from a file (file://, e.g. a USB stick) browsers block that, so the file picker is kept. |
| 321 | `get` | — |
| 335 | `ensureLibraryReady` | neither works) the file-picker prompt - as the FIRST thing done after the click, before the AI is asked. |
| 341 | `partsSource` | always gets its own, genuinely fresh chance, regardless of an earlier decline. |
| 358 | `fzPreview` | — |
| 360 | `pr` | — |
| 366 | `pickFritzing` | — |
| 377 | `show` | — |
| 383 | `preview` | — |
| 391 | `fin` | — |
| 404 | `browseParts` | "Open to check first" opens it as a new part to check and save. |
| 427 | `fritzingImport` | — |
| 468 | `reloadState` | (r1) Read the wizard settings and own parts again after a saved project (version 2 file) put its own back. |

### `js/wizard/21-guide-and-exports.js` (9 functions, 155 lines)

| Line | Function | Code comment |
|---:|---|---|
| 12 | `ideName` | — |
| 13 | `drawGuide` | — |
| 43 | `guideGo` | — |
| 50 | `guideReady` | — |
| 51 | `guideRestart` | — |
| 75 | `readySlug` | — |
| 76 | `readyParts` | — |
| 81 | `readyWiring` | — |
| 124 | `wrap` | — |

### `js/ai/01-core-and-imports.js` (1 functions, 31 lines)

| Line | Function | Code comment |
|---:|---|---|
| 7 | `pfFam` | — |

### `js/ai/02-ai-chat.js` (15 functions, 430 lines)

| Line | Function | Code comment |
|---:|---|---|
| 10 | `openUniversalAiChat` | — |
| 31 | `closeUniversalAiChat` | — |
| 38 | `toggleUniversalAiChat` | — |
| 47 | `clearUniversalAiChat` | — |
| 54 | `scrollUniversalChat` | — |
| 59 | `formatUniversalChatText` | — |
| 96 | `renderUniversalChatMessages` | — |
| 135 | `aiPlainText` | Turns the model's markdown into plain text: code fences and backticks lose their marks, bold and headings too. |
| 148 | `aiCopyChatText` | Copies one message as plain text. Falls back to a hidden textarea where the clipboard API is blocked. |
| 175 | `renderUniversalChatThinking` | — |
| 190 | `sendUniversalAiChat` | — |
| 361 | `setup` | — |
| 375 | `onPointerDown` | — |
| 384 | `onPointerMove` | — |
| 397 | `onPointerUp` | — |

### `js/ai/03-intent-wizard.js` (10 functions, 200 lines)

| Line | Function | Code comment |
|---:|---|---|
| 13 | `intentNowAi` | — |
| 14 | `intentInputsAi` | — |
| 17 | `intentSubsAi` | The user's answers as ESPHome substitutions (used as ${name} in the file), or '' when there are none. |
| 30 | `intentWeatherAi` | A weather project: the idea asked for an OpenWeatherMap key. Returns its settings, or null. |
| 37 | `weatherYaml` | daily summary to the phone by ntfy.sh. Works without the AI. |
| 101 | `intentAINoteAi` | What "Make it with AI" is told about the idea (empty when the device wasn't planned from one). |
| 164 | `callAI` | ---- platforms (r3). Each has its own controller board and its own code writer. |
| 169 | `inputShown` | — |
| 186 | `askConfirmAi` | is exactly how Generate's old "replace the drawing?" check could go quiet for good. This has no such limit. |
| 189 | `askHtmlAi` | — |

### `js/ai/05-missing-parts-ai.js` (18 functions, 482 lines)

| Line | Function | Code comment |
|---:|---|---|
| 15 | `lookupToPart` | — |
| 16 | `s` | — |
| 18 | `role` | — |
| 50 | `loadPartsDb` | — |
| 70 | `savePartsDb` | — |
| 103 | `getPartFromDb` | --- Lookup & Store ------------------------------------------------------ |
| 117 | `storePartInDb` | — |
| 191 | `verifyPartWithAI` | --- Verify a part via AI and store in DB -------------------------------- |
| 245 | `checkEnclosureDimensions` | Returns { ok:true } or { ok:false, unverified:['Part A','Part B'] } |
| 260 | `renderPartsLibraryPanel` | Rendered as a side panel / modal; lets user browse, search, edit, add parts. |
| 265 | `statusBadge` | — |
| 315 | `renderPartEditForm` | — |
| 341 | `bindPartsLibrary` | — |
| 412 | `applyFilter` | — |
| 427 | `bindPartEditForm` | — |
| 429 | `showAddPartForm` | — |
| 433 | `migrateCustomToDb` | — |
| 472 | `openPartsLibrary` | — |

### `js/ai/06-surgery-and-doctors.js` (16 functions, 625 lines)

| Line | Function | Code comment |
|---:|---|---|
| 14 | `bdStrip` | — |
| 63 | `getSurgeryRules` | — |
| 69 | `learnSurgeryRule` | — |
| 79 | `surgeryRulesPrompt` | — |
| 124 | `resolvePartBySynonym` | — |
| 129 | `resolvePartBySynonym1` | — |
| 140 | `synthesizePart` | Synthesize a clean, wireable custom part if a user asks for an exotic module not in the library |
| 161 | `partsDoctorOffline` | ---- Doctor 1A: Built-in Specialist Parts Doctor (instant offline & fallback diagnosis) ---- |
| 171 | `addPart` | — |
| 354 | `applySurgeryRules` | ---- Apply Learned Rules to ANY Analysis (AI or Offline) ---- |
| 437 | `surgeryMatchParts` | ---- Doctor 1B: Parts Doctor Matcher (matches every part spec and auto-synthesizes any unknown part) ---- |
| 464 | `electricDoctor` | ---- Doctor 2: Electric Doctor (builds a temporary wiring plan to verify all power, ground, I2C, and signal pins) ---- |
| 482 | `specialistVerify` | ---- Doctor 3: Specialist Verifier (audits Parts Doctor + Electric Doctor, returns issues & auto-repairs) ---- |
| 532 | `specialistRepair` | Specialist Auto-Repair: fixes any issues found by specialistVerify behind the scenes |
| 569 | `runSurgery` | ---- Master Surgery Pipeline (Parts Doctor -> Electric Doctor -> Specialist Verifier) ---- |
| 570 | `stage` | — |

### `js/ai/07-training-suite.js` (7 functions, 194 lines)

| Line | Function | Code comment |
|---:|---|---|
| 30 | `runSurgeryTrainingSuite` | — |
| 58 | `briefDoctor` | — |
| 61 | `has` | — |
| 152 | `briefDoctorHtml` | — |
| 182 | `ul` | — |
| 183 | `why` | — |
| 190 | `briefDoctorCodeNote` | — |

### `js/ai/08-part-database-search.js` (40 functions, 644 lines)

| Line | Function | Code comment |
|---:|---|---|
| 8 | `_loadDb` | — |
| 13 | `_dbScore` | — |
| 20 | `_dbClean` | — |
| 21 | `_dbPinRole` | — |
| 30 | `_dbToLookupData` | — |
| 44 | `lookupPart` | — |
| 99 | `iwKeepVals` | Another platform: only the board, the Wi-Fi parts and the questions change (the AI isn't asked again). |
| 100 | `intentSetPf` | — |
| 106 | `cmPins` | measure yours). Tried before the big parts library, whose pictures often bring many extra pins. |
| 151 | `commonPart` | — |
| 158 | `importLibPart` | A parts-library part made into one of the user's own parts, without asking (the Parts Library's own import). |
| 168 | `intentMatch` | Finds a part for each of the AI's part kinds. Returns [{spec, part\|null, from, note}]. |
| 170 | `own` | — |
| 173 | `find` | "capacitive" alone can't pull in a touchscreen display when the search was "capacitive soil moisture". |
| 191 | `tidyIntent` | Makes the AI's answer safe to use, and adds what a weather or messaging project always needs. |
| 192 | `str` | — |
| 205 | `_notAsked` | — |
| 206 | `_removeParts` | — |
| 214 | `alias` | — |
| 224 | `need` | — |
| 239 | `newTopic` | otherwise (an old name, or a different project) a fresh one is made, so topics never leak between projects. |
| 240 | `intentDefault` | — |
| 252 | `setupDone` | (setup-r1) First-run setup wizard: printer bed size + AI key. Shows once then never again. |
| 276 | `suList` | The board step only makes sense for the ESP32 family (Arduino / Raspberry Pi users skip it) |
| 277 | `suAfter` | — |
| 278 | `suBefore` | — |
| 279 | `suNo` | — |
| 281 | `suBState` | — |
| 282 | `renderSetup` | — |
| 383 | `suFinish` | — |
| 427 | `openSetupAi` | — |
| 445 | `openStartupChoiceAi` | — |
| 454 | `closeStartupChoice` | — |
| 477 | `renderIntentAi` | — |
| 507 | `okFrom` | — |
| 561 | `openIntentAi` | — |
| 567 | `closeIntentAi` | — |
| 572 | `intentAnalyse` | — |
| 592 | `intentApply` | — |
| 636 | `intentCodeAi` | The code: the ESPHome tab of the Wiring window. Opens the tab only; user must click to start AI. |

### `js/ai/09-welcome-and-setup.js` (21 functions, 526 lines)

| Line | Function | Code comment |
|---:|---|---|
| 35 | `wcCheckTool` | see ESPHome (its dashboard answers on localhost:6052 while it runs), so for Arduino/Pi it asks instead. |
| 39 | `done` | — |
| 49 | `wcSeen` | — |
| 51 | `wcDesc` | Steps 2 and 3 only add to the idea: with nothing ticked the AI gets just the Step 1 words. |
| 57 | `wcKeep` | What's on screen now goes back into iw.w before the step changes. |
| 63 | `wcProg` | — |
| 64 | `wcRender` | — |
| 149 | `aiHelperBox` | (1.9.37) "About the AI helper": honest about what is sent where, which keys work, and whether one is set up. |
| 171 | `noaiChoices` | the parts to tick: the common modules, then the built-in parts that aren't boards or power |
| 176 | `noaiPart` | — |
| 181 | `noaiPlan` | Sets the wizard up exactly as if the AI had answered, from the parts chosen here (then: check the parts → box → wiring → code). |
| 191 | `noaiKeep` | — |
| 197 | `openWelcomeAi` | auto: only on a fresh, empty drawing, and not if the user asked for it not to show again |
| 205 | `wcGo` | — |
| 213 | `go` | — |
| 214 | `run` | — |
| 286 | `iwLibList` | — |
| 292 | `iwOwnList` | — |
| 296 | `iwAddSearchRun` | — |
| 301 | `row` | — |
| 309 | `iwAddPick` | — |

### `js/ai/10-pin-facts.js` (5 functions, 140 lines)

| Line | Function | Code comment |
|---:|---|---|
| 39 | `pinFactBoard` | (the app's default test board). |
| 49 | `pinGuideForPrompt` | A short pin guide for the model's system prompt, built from the same tables as the lookup above. |
| 64 | `buildPinReferenceMd` | The app writes it on every start, so it always matches the tables in this build. |
| 89 | `publishPinReference` | Sends the built reference to the local server, which saves it beside the app. Quiet if the server is not there. |
| 102 | `pinFactAnswer` | — |

### `js/cookbook-and-backup.js` (39 functions, 440 lines)

| Line | Function | Code comment |
|---:|---|---|
| 19 | `closeIntent` | — |
| 20 | `drawGuide` | — |
| 28 | `bkDay` | — |
| 29 | `bkCollect` | — |
| 34 | `bkHasWork` | — |
| 37 | `bkText` | — |
| 38 | `bkFileName` | — |
| 39 | `bkDownload` | — |
| 43 | `bkAgo` | — |
| 46 | `bkHash` | — |
| 47 | `bkWriteFile` | — |
| 50 | `bkWriteFolder` | — |
| 60 | `bkLoadFolder` | — |
| 69 | `bkChooseFolder` | — |
| 77 | `bkAllowFolder` | — |
| 80 | `bkStopFolder` | — |
| 88 | `bkRender` | — |
| 112 | `bkOpen` | — |
| 113 | `bkClose` | — |
| 114 | `bkRestore` | — |
| 131 | `again` | the app saves the drawing as the page closes: put the backup in once more AFTER that, so nothing overwrites it |
| 157 | `bkNudge` | — |
| 197 | `getStock` | stock: {partId: qty}  — 0 or absent means not owned |
| 198 | `setStock` | — |
| 199 | `getOwnedIds` | — |
| 203 | `openCookbook` | — |
| 209 | `closeCookbook` | — |
| 210 | `renderCookbook` | — |
| 216 | `updateCbCount` | — |
| 226 | `getMine` | — |
| 227 | `setMine` | — |
| 229 | `allRecipes` | — |
| 230 | `recipeText` | — |
| 231 | `showTab` | — |
| 241 | `renderIdeas` | — |
| 256 | `recipeFormHtml` | — |
| 266 | `renderFormParts` | — |
| 272 | `readForm` | — |
| 302 | `str` | — |

### `js/camera-snap-qr.js` (18 functions, 863 lines)

| Line | Function | Code comment |
|---:|---|---|
| 18 | `QR8bitByte` | — |
| 48 | `QRPolynomial` | — |
| 81 | `QRRSBlock` | — |
| 120 | `QRBitBuffer` | — |
| 142 | `QRCodeModel` | — |
| 481 | `switchSnapTab` | — |
| 504 | `openSnapModal` | — |
| 532 | `closeSnapModal` | — |
| 543 | `openEucSnapModal` | — |
| 547 | `loadPhoto` | — |
| 571 | `showCameraRetry` | Shows a clear "Try again" box when the phone camera is not allowed or not ready yet |
| 592 | `startCameraStream` | — |
| 650 | `stopCameraStream` | — |
| 660 | `triggerShutterFeedback` | — |
| 676 | `captureLiveCameraPhoto` | — |
| 748 | `initSnapBridge` | — |
| 787 | `dataURLtoFile` | — |
| 801 | `pollLatestPhoto` | — |

### `electron/main.js` (9 functions, 119 lines)

| Line | Function | Code comment |
|---:|---|---|
| 19 | `ping` | — |
| 23 | `wait` | — |
| 29 | `serverEnv` | nothing changes: the server keeps them beside server.py as before. |
| 35 | `startServer` | — |
| 51 | `stopServer` | stop the helper server AND anything it started (compilers, flashing tools); on Windows that needs the whole process tree |
| 57 | `makeWindow` | — |
| 82 | `openManual` | — |
| 87 | `showAbout` | — |
| 92 | `buildMenu` | — |

### `electron/native.js` (26 functions, 498 lines)

| Line | Function | Code comment |
|---:|---|---|
| 12 | `register` | — |
| 17 | `expandPath` | %VAR% (Windows) and a leading ~ (home folder) in the paths below. |
| 49 | `toolKey` | — |
| 54 | `findTool` | — |
| 64 | `esphomeRunning` | The ESPHome dashboard answers on port 6052 while it runs (desktop app, Docker or "esphome dashboard"). |
| 73 | `fromApp` | — |
| 82 | `safeName` | A safe file / sketch name: letters, numbers, _ and - only (Arduino sketch rules), never empty or a path. |
| 91 | `launch` | Start a program without waiting for it; resolves once it started (or failed to). |
| 109 | `openWith` | On a Mac the tools are .app bundles, opened with "open -a". |
| 131 | `SETTINGS_FILE` | ({ esphomeDir, arduinoDir, piDir }); the user can change them with chooseFolder(). |
| 132 | `readSettings` | — |
| 135 | `writeSettings` | — |
| 143 | `isDir` | — |
| 146 | `onPath` | A program on the PATH (esphome, arduino-ide, thonny), with Windows' .exe/.cmd endings. |
| 158 | `findProgram` | — |
| 162 | `esphomeAppSettingsDir` | otherwise ("config_dir"); "esphome dashboard" users often use ~/.esphome or ~/esphome too. |
| 175 | `knownEsphomeDir` | — |
| 195 | `askFolder` | — |
| 208 | `defaultDir` | — |
| 217 | `writeKeepingOld` | Write a file; a different file already there is kept as <name>.bak first, so nothing is lost. |
| 225 | `sleep` | — |
| 367 | `phoneCameraFolder` | If none exists, the user is asked to pick a folder once. |
| 378 | `guessPhotoFolder` | — |
| 387 | `listPhotoNames` | — |
| 391 | `photoWatchTick` | — |
| 435 | `stopPhotoWatch` | — |

### `electron/preload.js` (1 functions, 37 lines)

| Line | Function | Code comment |
|---:|---|---|
| 7 | `str` | — |

### `server.py` (62 functions)

| Line | Function | Code comment |
|---:|---|---|
| 59 | `clean_build_env` | — |
| 69 | `get_serial_ports` | — |
| 76 | `check_missing_drivers` | — |
| 103 | `find_component_photos_online` | — |
| 187 | `find_component_photo_online` | — |
| 191 | `release_serial_port` | — |
| 199 | `clean_device_build` | — |
| 237 | `start_flash_job` | — |
| 509 | `start_test_compile_job` | — |
| 678 | `_fw_analyse` | — |
| 725 | `_fw_save` | — |
| 751 | `fw_store_esphome_build` | — |
| 772 | `_fw_paths` | — |
| 777 | `fw_delete` | — |
| 789 | `fw_open_folder` | — |
| 800 | `fw_restore` | — |
| 813 | `fw_rename` | — |
| 826 | `fw_purge_trash` | — |
| 839 | `fw_list` | — |
| 855 | `fw_import` | — |
| 876 | `start_firmware_flash` | — |
| 948 | `usb_board_hint` | — |
| 966 | `identify_board` | — |
| 981 | `_identify_board_core` | — |
| 1043 | `get_lan_ip` | — |
| 1319 | `EvenUCanServerHandler` | — |
| 1970 | `ai_models_dir` | — |
| 1978 | `ai_engine_path` | — |
| 1990 | `ai_catalog` | — |
| 1999 | `ai_model_store_dir` | — |
| 2003 | `ai_model_store_models` | — |
| 2030 | `ai_installed_models` | — |
| 2051 | `ai_find_model_file` | — |
| 2062 | `ai_settings_path` | — |
| 2065 | `ai_selected_model` | — |
| 2082 | `ai_select_model` | — |
| 2091 | `ai_pull_start` | — |
| 2104 | `_ai_pull_run` | — |
| 2141 | `ai_pull_status` | — |
| 2145 | `ai_delete_model` | — |
| 2154 | `ai_engine_healthy` | — |
| 2157 | `ai_engine_stop` | — |
| 2161 | `ai_engine_ensure` | — |
| 2173 | `ai_engine_status` | — |
| 2179 | `ai_models_overview` | — |
| 2188 | `ai_send_json` | — |
| 2208 | `ai_reference_sections` | — |
| 2238 | `ai_question_words` | — |
| 2243 | `ai_pick_reference` | — |
| 2263 | `ai_manifest_path` | — |
| 2275 | `ai_model_profile` | — |
| 2302 | `ai_chat_builtin` | — |
| 2356 | `proj_dir` | — |
| 2367 | `proj_chosen` | — |
| 2370 | `proj_file` | — |
| 2375 | `proj_list` | — |
| 2389 | `proj_save` | — |
| 2400 | `proj_load` | — |
| 2404 | `proj_delete` | — |
| 2411 | `proj_set_dir` | — |
| 2421 | `proj_overview` | — |
| 2424 | `main` | — |

### `secrets_store.py` (5 functions)

| Line | Function | Code comment |
|---:|---|---|
| 18 | `_path` | — |
| 22 | `load` | — |
| 36 | `_save` | — |
| 44 | `mask` | — |
| 53 | `handle` | — |

### `ai_mini.py` (14 functions)

| Line | Function | Code comment |
|---:|---|---|
| 35 | `models_dir` | — |
| 41 | `engine_path` | — |
| 50 | `list_models` | — |
| 56 | `_model_file` | — |
| 61 | `_healthy` | — |
| 69 | `_kill` | — |
| 80 | `stop` | — |
| 85 | `healthy` | — |
| 89 | `running_model` | — |
| 97 | `load` | — |
| 129 | `chat` | — |
| 142 | `status` | — |
| 150 | `Handler` | — |
| 195 | `main` | — |

**Total: 1309 functions; 299 have a code comment.**

