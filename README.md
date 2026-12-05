# EvenUCan

**Design a box for your electronics project, from start to finish, without being an expert.**

EvenUCan is a free app for makers who build things with boards like the ESP32 or Arduino. You pick the parts you want to use, and it helps you:

- lay them out in a box that fits,
- draw the wiring,
- write the code for the board,
- and export a file your 3D printer can print.

It is made for beginners, and it works offline.

## What you can do

- **Enclosure Wizard:** answer a few plain questions (what it does, where it will sit, what power it uses) and get a box design with the parts already placed.
- **Parts Library:** a list of common sensors, switches, displays and boards, with the sizes already set.
- **Box Designer:** a 3D drawing area where you can move, cut and adjust the box yourself. Add holes for plugs and switches, stand-offs for boards, and a lid.
- **Wiring:** draw how the parts connect, with plain labels.
- **Code:** get starter code for the board (ESPHome, Arduino or Raspberry Pi) and send it to the board over USB.
- **Print check and export:** check the box fits the printer bed, then export it for your slicer.
- **Help built in:** a quick guide (press F1), tips as you work, and a command palette for finding any tool.

## Why it is good for new users

- **You don't need to know CAD.** The wizard does the layout, and you only change what you want to.
- **Plain words.** Steps and tips are written for people new to electronics.
- **Safe to try.** Projects save to a folder on your computer. Online AI is used only if you add your own key.
- **Works offline.** The main app needs no account and no internet connection.
- **Local AI is optional.** If you want help with a plan, the app can run an AI model on your own computer. Nothing is sent online.

## Getting started

1. Download `EvenUCan-Setup-x.x.x.exe` from the [Releases](../../releases) page and run it. Windows only for now.
2. Open EvenUCan and start a new project.
3. Follow the Enclosure Wizard, or start from a ready-made idea in the Cookbook.

The portable version (`EvenUCan-Portable`) runs without installing.

## For developers

```
npm install
npm start
```

The app is plain HTML, JavaScript and CSS, with a small Python server for things a web page cannot do alone (USB boards, saving files, keeping keys safe). There is no build step for the web app.

To build the Windows installer: `npm run dist`.

## Documentation

- Full feature guide: `docs/EVENUCAN-FEATURES.md`
- User manual: `EvenUCan User Manual.pdf`
- Keyboard shortcuts: press F1 in the app

## Licence

See `LICENSE.txt`. Third-party components are listed in `THIRD-PARTY-NOTICES.txt`.
