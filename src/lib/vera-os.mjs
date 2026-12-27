import {pointCount} from "./chord-circle.mjs";

export const people = pointCount;
export function orbit(step, start = 0) {
  if (![36, 37].includes(step) || !Number.isInteger(start) || start < 0 || start >= people)
    throw new RangeError("Unknown orbit");
  const order = [];
  let i = start;
  do {
    order.push(i);
    i = (i + step) % people;
  } while (i !== start);
  return {order, count: people / order.length};
}

export const examples = [6, 8, 12, 28, 496];
export function divisors(n) {
  if (!examples.includes(n)) throw new RangeError("Unknown example");
  return Array.from({length: n - 1}, (_, i) => i + 1).filter(d => n % d === 0);
}

export const desktops = ["Plasma", "GNOME", "Sway"];
export const hosts = ["vera","arch","debian","nixos","other"];
export const tools = ["none","toolbx/arch","toolbx/ubuntu","toolbx/fedora","vm"];
export function profile(host, desktop, workspace, ai) {
  if (!hosts.includes(host) || !desktops.includes(desktop) || !tools.includes(workspace))
    throw new RangeError("Unknown profile choice");
  const fresh = host === "vera";
  const values = {
    schema: 1, mode: fresh ? "image" : "portable", host,
    desktop: fresh ? desktop.toLowerCase() : "keep", workspace,
    assistant: ai ? "local" : "off", telemetry: false, auto_reboot: false
  };
  return Object.entries(values).map(([k,v]) => k+" = "+JSON.stringify(v)).join("\n")+"\n";
}

// One bit per desktop. A missing test is not evidence that a device failed.
export function match(a, b, tested) {
  const allowed = a & b;
  return {confirmed: allowed & tested, pending: allowed & ~tested,
    pairwise: Boolean(allowed && (a & tested) && (b & tested))};
}

export const hours = Array.from({length:9}, (_,i) => i);
export const clock = t => String(t).padStart(2,"0")+":00";
export function restart(end, limit, protect, deadline, mask = 511) {
  const valid = hours.filter(t => (mask & (1 << t)) &&
    (!protect || t >= end) && (!deadline || t <= limit));
  const harm = t => Number(t < end);
  const dominates = (s,t) => s <= t && harm(s) <= harm(t) && (s < t || harm(s) < harm(t));
  return {valid, best: valid.filter(t => !valid.some(s => dominates(s,t)))};
}

// Independent oracle: pick the first admissible time in each interruption class.
// Integer encoding enumerates 9 ends × 9 deadlines × 4 policies × 512 subsets.
export const cases = 9 * 9 * 4 * 512;
export function checkCase(i) {
  const mask = i % 512, mode = Math.floor(i/512) % 4;
  const r = Math.floor(i/2048) % 9, d = Math.floor(i/(2048*9));
  const result = restart(r,d,Boolean(mode & 1),Boolean(mode & 2),mask);
  const valid = [], first = [];
  for (let h=0; h<=8; h++) {
    if (Math.floor(mask / 2**h) % 2 === 0) continue;
    if (mode >= 2 && h > d) break;
    if (mode % 2 && h < r) continue;
    valid.push(h);
    const group = h < r ? 0 : 1;
    first[group] ??= h;
  }
  if (valid.join() !== result.valid.join() ||
      first.filter(Number.isInteger).join() !== result.best.join())
    throw new Error("Mismatch "+i);
  return result.best.length;
}

export const transitions = {
  a: {stage:"ready"}, ready: {boot:"b", fail:"failed"}, b: {save:"b", revert:"pending"},
  pending: {reboot:"done"}, failed: {rescue:"done"}, done: {}
};
export const bootState = {
  a:["A","A"], ready:["A","B"], b:["B","B"], failed:["–","B"], pending:["B","A"], done:["A","A"]
};
export function change(state, action) {
  const choices = transitions[state.phase];
  if (!Object.hasOwn(choices,action)) throw new RangeError("Invalid transition");
  return {phase:choices[action], file:state.file + Number(action === "save")};
}
