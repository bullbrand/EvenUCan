# EvenUCan

**Describe your electronics project in plain words, and EvenUCan designs the box for it automatically, from start to finish, without you being an expert.**

EvenUCan is a free app for makers who build things with boards like the ESP32 or Arduino. Tell it what you want to build, and it automatically:

- picks the parts and the board,
- lays them out in a box that fits,
- draws the wiring,
- writes the code for the board,
- and exports a file your 3D printer can print.

It is made for beginners, and it works offline.

## Automatic design: the biggest feature

Type your idea in your own words, for example "a weather station that shows the temperature on a small screen and sends me a message when it rains". EvenUCan plans the whole project for you:

- **Parts and board:** chosen from the Parts Library, with a reason for each one.
- **Power:** it works out whether the project runs from USB or a battery.
- **Box:** it sizes the box and places every part, with holes already lined up with the sockets and buttons.
- **Wiring and code:** the pins are joined for you, and starter code is written for the board.
- **Checks:** a built-in wiring and power check looks for mistakes before you print.

You can change the board, the power option or any part before you accept the plan. An offline planner is built in. For more detailed plans you can use the local AI on your computer, or an online AI with your own key.

## What you can do

- **Enclosure Wizard:** answer a few plain questions (what it does, where it will sit, what power it uses) and get a box design with the parts already placed.
- **Parts Library:** a list of common sensors, switches, displays and boards, with the sizes already set.
- **Box Designer:** a 3D drawing area where you can move, cut and adjust the box yourself. Add holes for plugs and switches, stand-offs for boards, and a lid.
- **Wiring:** draw how the parts connect, with plain labels.
- **Code:** get starter code for the board (ESPHome, Arduino or Raspberry Pi) and send it to the board over USB.
- **Print check and export:** check the box fits the printer bed, then export it for your slicer.
- **Help built in:** a quick guide (press F1), tips as you work, and a command palette for finding any tool.

## Why it is good for new users

- **No CAD, no wiring diagrams, no coding from scratch.** EvenUCan lays out the box, works out which pins to use and how to join them, checks the power, and writes the starter code. You only change what you want to.
- **Fewer tools to learn.** The code can be sent to the board over USB from inside the app, so you don't need a separate flashing tool.
- **Plain words.** Steps and tips are written for people new to electronics.
- **Safe to try.** Projects save to a folder on your computer. Online AI is used only if you add your own key.
- **Works offline.** The main app needs no account and no internet connection.
- **Local AI is optional.** If you want help with a plan, the app can run an AI model on your own computer. Nothing is sent online. (Local AI is currently Windows only.)

## Download

Get the latest version from the [Releases](../../releases) page.

| Your computer | File to download | What to do |
|---|---|---|
| **Windows** | `EvenUCan-Setup-x.x.x.exe` | Run it and follow the steps. Or use `EvenUCan-Portable-x.x.x.exe`, which needs no install. |
| **macOS** (Apple silicon and Intel) | `EvenUCan-x.x.x.dmg` | Open it and drag EvenUCan into Applications. The first time, right-click the app and choose **Open**, because it is not signed by Apple yet. |
| **Linux** | `EvenUCan-x.x.x.AppImage` or `evenucan_x.x.x_amd64.deb` | AppImage: make it runnable (`chmod +x EvenUCan-*.AppImage`), then double-click it. Debian or Ubuntu: `sudo apt install ./evenucan_*.deb`. |

The Windows and Linux installers include everything the app needs, so you don't install anything else. **The Mac version is the exception for now:** it needs [Python 3](https://www.python.org/downloads/) on your PATH, then `pip install pillow` in Terminal. (The app runs a small background helper that needs Python and the Pillow image package.)

Then open EvenUCan and start a new project. Follow the Enclosure Wizard, or start from a ready-made idea in the Cookbook.

## Build from source (for developers)

You only need this if you want to change the code or build the installers yourself. To use the app, download it from Releases above.

You need:

- [Node.js](https://nodejs.org/) 20 or newer
- [Git](https://git-scm.com/)
- [Python 3](https://www.python.org/downloads/) on your PATH, with the Pillow package (`pip install pillow`)

Then:

```
git clone https://github.com/bullbrand/EvenUCan.git
cd EvenUCan
npm ci
npm start
```

`npm start` opens the app straight from the folder, so you can try changes right away.

To build an installer:

| Command | Builds | Runs on |
|---|---|---|
| `npm run dist` | Windows installer and portable exe | Windows |
| `npm run dist:mac` | macOS `.dmg` | a Mac |
| `npm run dist:linux` | Linux AppImage and `.deb` | Linux (or Windows with extra tools) |

The finished files appear in the `dist` folder.

The web app is plain HTML, JavaScript and CSS, with a small Python server for things a web page cannot do alone (USB boards, saving files, keeping keys safe). There is no build step for the web app itself.

## Documentation

- Full feature guide: `docs/EVENUCAN-FEATURES.md`
- User manual: `EvenUCan User Manual.pdf`
- Keyboard shortcuts: press F1 in the app

## Licence

See `LICENSE.txt`. Third-party components are listed in `THIRD-PARTY-NOTICES.txt`.
