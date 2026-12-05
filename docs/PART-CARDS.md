# EvenUCan part cards (draft 2)

This is the reference the app should use, instead of guessing. Each card says what the part is, how it works,
what it needs, how to wire it, and the code that drives it. A part is only "supported" when its card has
a passing test.

Status key: **draft** = written, not yet tested in the app. **tested** = the app builds the project with this part, the
wiring rules in the card hold, and the generated ESPHome file passes `esphome config`. That is a software test only:
nothing here has been run on real hardware yet.

---

## Projects covered by these cards

| Project | Goal (what it shows) | Parts |
|---|---|---|
| Wi-Fi Stepper Turntable | Control a motor from a web page, to exact angles | ESP32-S3, NEMA 17 stepper, L298N, 12 V supply (you provide) |
| XY Plotter (pen) | Two motors on two axes, plus a servo to lift a pen | ESP32-S3, 2 × NEMA 17, 2 × L298N, SG90 servo, 12 V supply |
| Doorway tripwire alarm | A beam is broken, a buzzer sounds and a message is sent | ESP32, laser module, laser receiver, active buzzer, TP4056, LiPo |

---

## ESP32-S3-DevKitC-1 (N16R8) — the controller

- **What it is:** a small computer board with Wi-Fi and Bluetooth.
- **How it works:** it runs the ESPHome code. ESPHome turns the YAML file into firmware. The board
  reads its inputs and drives its outputs on GPIO pins.
- **What it needs:** 5 V from USB. Its logic pins are 3.3 V. Never feed 5 V into a GPIO pin.
- **Wiring rule:** use the GPIO pins the planner marks as free. Do not use the pins it lists as reserved (boot,
  USB, flash, PSRAM and RGB LED pins).
- **Code:** the `esp32:` block, `wifi:` and `api:` or `web_server:` sections. The writer generates these.
- **Status:** draft.

---

## NEMA 17 bipolar stepper motor (40 mm, 17HS4401)

- **What it is:** a motor that moves in exact fixed steps.
- **How it works:** it has two coils. A+ and A− are one coil, B+ and B− are the other. Switching the
  coils in order, one step at a time, turns the shaft. A full step is 1.8°, so 200 steps is one turn.
- **What it needs:** a driver board that can supply the current each coil needs, and a separate motor
  supply (12 V here). The controller's pins are far too weak to drive the coils directly.
- **Wiring rule:** A+ and A− go to one driver channel (OUT1 and OUT2 on an L298N). B+ and B− go to the
  other channel (OUT3 and OUT4). One bipolar stepper uses both channels of one L298N.
- **Code:** the stepper sequence is a four-state cycle. Each step advances the state by one, forward or
  backward. See "L298N" below for the pin-level code.
- **Status:** draft.

---

## L298N dual motor driver module

- **What it is:** a board with two bridge channels. Each channel can drive one coil, or one DC motor.
- **How it works:** IN1 and IN2 set the direction of channel A. IN3 and IN4 do the same for channel B.
  ENA and ENB switch each channel on or off. The board has protection diodes built in.
- **What it needs:**
  - 12 V on the 12 V pin (the motor supply, which you provide).
  - GND shared with the controller.
  - The 5 V pin is a regulator output when a 12 V supply is connected. Leave it empty.
- **Wiring rule:** IN1 to IN4 and ENA, ENB go to free GPIO pins. OUT1 to OUT4 go to the motor coils.
  Never connect 3.3 V to the 12 V pin.
- **Code (ESPHome):**

  ```yaml
  output:
    - platform: gpio
      id: x_in1
      pin: GPIO5
    - platform: gpio
      id: x_in2
      pin: GPIO6
    # ...x_in3, x_in4, x_ena, x_enb the same way
  ```

  A move script switches the two channels through the four states above. The writer generates this
  for each stepper (see `move_x` and `move_y` in the file).
- **Status:** draft.

---

## SG90 micro servo

- **What it is:** a small servo that turns to an angle.
- **How it works:** it reads a pulse about every 20 ms (50 Hz). The pulse length sets the angle.
- **What it needs:** 5 V (red) and GND (brown). The signal (orange) takes 3.3 V logic from the controller.
- **Wiring rule:** red to the controller's 5 V pin, brown to GND, orange to a free GPIO.
- **Code (ESPHome):**

  ```yaml
  output:
    - platform: ledc
      id: pwm_servo_1
      pin: GPIO12
      frequency: 50 Hz
  servo:
    - id: servo_1
      output: pwm_servo_1
  ```

  Pen up and down are scripts that call `servo.write` with a level between −100% and 100%.
- **Status:** draft.

---

## Active buzzer (5 V module)

- **What it is:** a buzzer that beeps when its signal pin is high.
- **How it works:** power on, the buzzer sounds. It needs no tone code.
- **What it needs:** 5 V and GND. The signal pin takes the controller's GPIO output.
- **Wiring rule:** VCC to 5 V, GND to GND, signal to a free GPIO.
- **Code (ESPHome):**

  ```yaml
  switch:
    - platform: gpio
      id: buzzer_1
      pin: GPIO4
  ```

- **Status:** draft.

---

## Laser module (KY-008 style) and laser receiver

- **What they are:** the laser module shines a beam. The receiver sees the beam and switches its output.
- **How they work:** the laser is on when its signal pin is high. The receiver's output changes when the beam
  is broken. Check the output level on your module's label, because it varies between boards.
- **Safety:** never point the laser at eyes. Keep the beam low and marked.
- **Wiring rule:** laser VCC 5 V, GND, signal to a GPIO output. Receiver VCC, GND, and its output to a GPIO
  input with a pull-up.
- **Code (ESPHome):**

  ```yaml
  binary_sensor:
    - platform: gpio
      name: "Beam"
      pin:
        number: GPIO10
        mode:
          input: true
          pullup: true
      inverted: true
  ```

- **Status:** draft. The inversion depends on the receiver: test it.

---

## TP4056 charger and LiPo battery

- **What they are:** the charger charges a single-cell lithium battery from USB. The battery supplies the load.
- **How they work:** the charger's B+ and B− go to the battery. Its OUT+ and OUT− power the project.
- **Safety:** use a battery with its own protection circuit. Never short the battery.
- **Wiring rule:** charger OUT+ to the controller's 5 V (or the regulator) and OUT− to GND.
- **Code:** none. The battery level can be read with a voltage divider if needed (see the planner's
  battery note).
- **Status:** draft.

---

## Project cards

### 1. Wi-Fi Stepper Turntable

- **Goal:** a small platform that turns a 3D print or product to exact angles, from a web page on the ESP32.
- **What it shows:** a stepper motor moved by a driver board, controlled over Wi-Fi.
- **Parts:** ESP32-S3 (or ESP32 DevKit), NEMA 17 stepper, L298N, 12 V motor supply (you provide).
- **How it is controlled:** the ESP32 runs a web page (`web_server`). The "Turn 90 degrees (demo)" button moves the
  stepper 50 full steps. "Stop motors" switches all coils off.
- **Wiring:** A+ and A− to OUT1 and OUT2, B+ and B− to OUT3 and OUT4 of the L298N. IN1 to IN4, ENA and ENB to free
  GPIO pins. The 12 V supply feeds the 12 V pin, with GND shared.
- **Demo to change later:** the number of steps in `Turn 90 degrees (demo)` (50 steps = 90° on a NEMA 17).
- **Test result:** builds, and the ESPHome config check passes (software test only).
- **Risks:** the L298N is slow and rough for stepping. A stepper driver (A4988 or DRV8825) would be smoother.

### 2. XY Plotter (pen)

- **Goal:** draw simple shapes by moving a pen on two axes and lifting it between moves.
- **What it shows:** two motors on two axes, plus a servo that lifts the pen.
- **Parts:** ESP32-S3, 2 × NEMA 17 steppers, 2 × L298N (one per stepper), SG90 servo, 12 V motor supply.
- **How it is controlled:** "Draw a square" lowers the pen, moves X and Y, then lifts the pen. "Pen up" and "Pen down"
  move the servo. "Servo demo" swings the servo. "Stop motors" switches the coils off.
- **Wiring:** each stepper uses its own L298N. The servo's red is 5 V, brown is GND and orange is a free GPIO.
- **Demo to change later:** `200` steps per side in `draw_square` (one turn of a NEMA 17). The pen angles are 50% and −50%.
- **Test result:** builds, and the ESPHome config check passes (software test only).
- **Risks:** the square's real size depends on the belts or drums. The pen height must be tuned on the real machine.

### 3. Doorway tripwire alarm

- **Goal:** a laser beam across a doorway. When it is broken, a buzzer sounds.
- **What it shows:** a sensor that changes state, and a reaction to it.
- **Parts:** ESP32 DevKit 38-pin, KY-008 laser module, laser receiver module, 5 V active buzzer, TP4056 charger, LiPo cell.
- **How it is controlled:** the laser is switched on by GPIO4. The receiver reads GPIO16. When the beam is broken,
  the buzzer on GPIO17 sounds for 3 seconds. "Beep (demo)" sounds the buzzer for 1 second.
- **Wiring:** laser S to GPIO4. Receiver OUT to GPIO16 (with a pull-up). Buzzer + to GPIO17.
- **Demo to change later:** the 3 seconds in the receiver's `on_press`, and the 1 second in `Beep (demo)`.
- **Test result:** builds, and the ESPHome config check passes (software test only).
- **Risks:**
  - Receiver modules differ. Some are active-high and some active-low. If the buzzer sounds when the beam is clear,
    add `inverted: true` under the receiver's `pin`.
  - A LiPo cannot reliably run a DevKit's regulator. Use a 5 V boost module, as the planner warns.
  - The phone message is only added when an ntfy topic is set. Without one, there is no notification.

## Next steps

1. Hardware check, in this order: the turntable (one motor, one L298N), then the plotter, then the doorway alarm.
   Each one needs a meter check of the 12 V and 5 V rails before power-up.
2. Doorway: check the laser receiver's output with a meter while the beam is clear and while it is broken. If the
   buzzer behaviour is backwards, set `inverted: true` on the receiver.
3. Test the other 19 ready-made Cookbook ideas against the same card rules.
4. Make the planner use only cards with status **tested** on hardware. Until then, the status above is software-only.
