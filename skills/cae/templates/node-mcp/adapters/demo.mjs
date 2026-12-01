// A tiny simulated control target: a thermostat. Replace this file to control something real.
//
// An adapter exposes three things:
//   files  - observation as a virtual file tree (read/list)
//   edit   - action as text edits (SEARCH/REPLACE patches)
//   ops    - optional named primitives for things text cannot express
// and publishes events into the hub from whatever hook it has.

export function createDemoAdapter(hub) {
  const state = { target: 20, temp: 15, heater: false };

  const timer = setInterval(() => {
    const before = state.temp;
    state.temp += state.heater ? 0.5 : -0.1;
    state.temp = Math.round(state.temp * 10) / 10;
    if (state.temp >= state.target && state.heater) {
      state.heater = false;
      hub.publish("target_reached", { temp: state.temp });
    }
    if (before !== state.temp) hub.publish("temp_changed", { temp: state.temp });
  }, 100);
  timer.unref();

  const files = {
    "/state/temp.txt": () => `temp: ${state.temp}\n`,
    "/state/thermostat.txt": () => `target: ${state.target}\nheater: ${state.heater ? "on" : "off"}\n`,
  };

  return {
    name: "demo-thermostat",
    docs: "Edit /state/thermostat.txt to change target or heater. Events: temp_changed, target_reached.",
    events: ["temp_changed", "target_reached"],
    ls: () => Object.keys(files),
    read: (path) => {
      if (!files[path]) throw new Error(`no such file: ${path}`);
      return files[path]();
    },
    edit: (path, patch) => {
      if (path !== "/state/thermostat.txt") throw new Error(`not writable: ${path}`);
      const blocks = [...patch.matchAll(/<<<<<<< SEARCH\n([\s\S]*?)\n=======\n([\s\S]*?)\n>>>>>>> REPLACE/g)];
      if (blocks.length === 0) throw new Error("patch needs a <<<<<<< SEARCH / ======= / >>>>>>> REPLACE block");
      let text = files[path]();
      for (const [, search, replace] of blocks) {
        if (!text.includes(search)) throw new Error(`SEARCH text not found: ${search}`);
        text = text.replace(search, replace);
      }
      for (const line of text.split("\n")) {
        const [key, value] = line.split(": ");
        if (key === "target") state.target = Number(value);
        if (key === "heater") state.heater = value === "on";
      }
      hub.publish("edited", { path });
      return { ok: true };
    },
    ops: {
      reset: () => {
        Object.assign(state, { target: 20, temp: 15, heater: false });
        return { ok: true };
      },
    },
  };
}
