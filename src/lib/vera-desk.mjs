import {orbit, people} from "./vera-os.mjs";

export const apps = ["vera","files","orbit","terminal","settings"];

// Windows live in the current preview only. The array runs from back to front.
export function stackAfter(stack, app, show) {
  if (!apps.includes(app)) return stack;
  const rest=stack.filter(id=>id!==app);
  return show?[...rest,app]:rest;
}

export function clampPosition(x,y,roomX,roomY) {
  const clip=(v,n)=>Math.max(0, Math.min(v,n));
  return [clip(x,roomX),clip(y,roomY)];
}

// Only these commands exist. Never pass input to an interpreter or the network.
export function respond(input,lang,profile) {
  const t=(de,en)=>lang==="de"?de:en;
  const cmd=input.trim().toLowerCase();
  if (cmd==="36" || cmd==="37") {
    const {order,count}=orbit(Number(cmd),600);
    return "VERA_ORBIT step="+cmd+" reached="+order.length+" cycles="+count+
      "\n"+order.slice(0,5).join(" → ")+" → … → 600\n"+
      order.length+" / "+people+t(" Punkte"," points");
  }
  switch(cmd) {
    case "p": return profile;
    case "i": return t("Vera OS · Browsermodell\nStarttest in QEMU · x86_64 · BIOS + UEFI",
      "Vera OS · Browser model\nBoot test in QEMU · x86_64 · BIOS + UEFI");
    case "help": return t("36, 37   Bahn berechnen\np        Profil lesen\ni        Über die Vorschau\nclear    Anzeige leeren",
      "36, 37   Compute an orbit\np        Read profile\ni        About this preview\nclear    Clear display");
    case "clear": case "": return "";
    default:return t("Unbekannt. Mit help siehst du die Befehle.","Unknown command. Type help to see the commands.");
  }
}
