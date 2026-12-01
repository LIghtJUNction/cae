# When you cannot hook it

"Control everything" includes software that has no API, no mods, and refuses injection. Work down this list; combine items; always keep the same `search` + `execute` surface on top.

## 1. Don't touch the program — touch its world

- **Files and state**: saves, databases, config, caches. Read them for observation; write them only when the target is closed or the format is documented/safe.
- **Network**: route through a local proxy (mitmproxy) to observe and, where authorized, rewrite requests. Many "closed" apps are thin clients over HTTP/WebSocket — then use the *server's* API directly with the app's authorization.
- **OS signals**: process list, window titles, clipboard, notifications, accessibility events, logs, `/proc`, ETW, eBPF. Titles and exit codes are cheap, honest events.
- **Debug and automation interfaces**: Chromium `--remote-debugging-port` for any Electron/web app; UI Automation (Windows), AT-SPI (Linux), Accessibility API (macOS); `adb`, `uiautomator`; AppleScript/JXA; COM/OLE.

## 2. Instrument it from outside the process

- **Dynamic instrumentation** (Frida, ptrace, `LD_PRELOAD`, DLL proxying) — when allowed by the license and anti-tamper terms.
- **Binary patching or a modded build** — when you have the right to modify it.
- **Compatibility reimplementation** — replace one side of a protocol with a service you own.

## 3. Run it somewhere you control

- **Emulator / VM / container / headless compositor**: you get memory, screen, input devices, snapshots and time control. Snapshots make destructive experiments safe; savestates and frame hashes give you events.
- **Android**: emulator + `adb`, accessibility services, or a rooted module.
- **Console and arcade**: emulator memory watchpoints and savestates.
- **Remote desktop**: a VNC/RDP/Wayland-portal session is a controllable, observable screen for anything with a window.

## 4. Perceive and act like a user

- **Observe**: accessibility tree first (semantic, cheap), then OCR/vision on screenshots (universal, slow). Hash regions to create events: "this area changed", "this text appeared".
- **Act**: semantic actions through the accessibility API, then synthetic input (keyboard/mouse/touch) with checked anchors — scripting tools like [zuse](https://github.com/LIghtJUNction/zuse) expand bounded programs and verify window identity before input.
- **Time**: replace "sleep 5s" with `await` on a region change, a text match or a title change.

## 5. Go physical

- **HID emulation**: a USB gadget, microcontroller or Bluetooth HID keyboard/mouse that the target cannot tell from a person.
- **Capture + actuate**: HDMI capture card for sight; relays, servos, robot arms, plotters for hands.
- Wrap the hardware in the same virtual-file model: `/screen/latest.png`, `/input/queue.txt`.

## 6. Bring a human in

Some steps must stay human: CAPTCHA, payment, biometrics, license prompts, physical buttons. Model that as an operation that returns a **handoff request** (what to do, where, how you will know it is done) and awaits an event ("user_confirmed", "window_closed").

## Decision table

| Situation | Best approach |
|---|---|
| Web app / Electron | CDP; extension; request replay |
| Native GUI with accessibility | AT-SPI / UI Automation / AX |
| Native GUI without accessibility | OCR + zuse-style checked input, in a VM if possible |
| Game with a mod loader | mod + shared patch library + event hub |
| Game without mod support, single-player | memory/Frida or an emulator; check terms |
| Online/competitive game with anti-cheat | do not hook; use only official or observation-only methods |
| Mobile app | emulator + adb/accessibility; Frida on owned devices |
| Embedded / appliance | serial/JTAG/UART, protocol sniffing, or HID + camera |
| CLI / TUI | PTY driver; parse structured output; `expect`-style waits |
| Legacy desktop (COM, Win32) | UI Automation, COM automation |
| Anything else | emulate it, sniff it, or hand it to a human |

## Boundaries

Control only what you own or are authorized to control. Respect terms of service, anti-cheat and DRM; do not bypass authentication, paywalls, or other people's data. If a rung needs a bypass, drop to the next rung or ask the owner.
