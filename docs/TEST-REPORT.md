# Test report: three projects (software tests only)

Run on 24 Nov 2026, app version beta-17.

| Project | App builds it | Wiring rules | ESPHome config check | Notes |
|---|---|---|---|---|
| Doorway tripwire alarm | yes | yes (no 3.3 V to 12 V, one controller) | pass | Receiver polarity and battery boost not tested on hardware |
| Wi-Fi Stepper Turntable | yes | yes (stepper coils on OUT1 to OUT4) | pass | Web page and Turn 90 demo present |
| XY Plotter (pen) | yes | yes (one L298N per stepper, 12 V supply) | pass | Pen and square demos present |

What these tests prove: the app builds each project from its parts, the wiring follows the rules in the cards,
and ESPHome accepts the generated file.

What they do not prove: that anything moves, lights or sounds on real hardware.

Bugs found and fixed during testing:
- Three regular expressions in the rule code had a backspace character where `\b` belongs. The turntable and plotter
  rules were silently failing on those words, and the laser line in the writer never matched.
- The wizard's default ESP32-S3 stayed in the plan next to a board the user had chosen. It is now dropped.
- Laser transmitter and receiver had no code. They now get a switch and a beam input.
- A duplicate "Stop motors" button was caught by ESPHome's check and removed.
