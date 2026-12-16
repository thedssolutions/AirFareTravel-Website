// Country list generated from ISO region codes via Intl.DisplayNames (no hand-typed data).
const CODES: string[] = [];
for (let a = 65; a <= 90; a++) {
  for (let b = 65; b <= 90; b++) CODES.push(String.fromCharCode(a, b));
}

function build(): string[] {
  try {
    const dn = new Intl.DisplayNames(["en"], { type: "region" });
    const names = new Set<string>();
    for (const code of CODES) {
      const n = dn.of(code);
      if (n && n !== code && !/^Unknown Region/i.test(n)) names.add(n);
    }
    return [...names].sort((x, y) => x.localeCompare(y, "en"));
  } catch {
    return ["India", "United States", "United Kingdom", "Canada", "Australia", "United Arab Emirates"];
  }
}

export const COUNTRIES = build();
