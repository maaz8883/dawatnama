/** Urdu names for common events, shown under the English name. Unknown names show nothing. */
const names: Record<string, string> = {
  mayun: "مایوں",
  mayoun: "مایوں",
  dholki: "ڈھولکی",
  mehndi: "مہندی",
  mehendi: "مہندی",
  nikah: "نکاح",
  nikkah: "نکاح",
  baraat: "بارات",
  barat: "بارات",
  rukhsati: "رخصتی",
  walima: "ولیمہ",
  valima: "ولیمہ",
  "birthday party": "سالگرہ",
  birthday: "سالگرہ",
};

export function urduName(event: string) {
  return names[event.trim().toLowerCase()] ?? "";
}
