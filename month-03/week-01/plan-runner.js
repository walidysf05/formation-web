// plan-runner.js : exécute les cas du plan de tests et affiche le résultat obtenu.
// Dans la console de demo.html (Live Server) : await import("./plan-runner.js")
// Les cas 047 à 055 vérifient le comportement ATTENDU : un échec = un bug à signaler.

import { Product } from "./product.js";
import { PerishableProduct } from "./perishable-product.js";
import { DigitalProduct } from "./digital-product.js";
import { Cart } from "./cart.js";
import { PromoCode } from "./promo.js";
import { formatEuro } from "./money.js";

const show = (v) => (typeof v === "string" ? JSON.stringify(v) : String(v));
const assert = {
  equal(a, b) { if (a !== b) throw new Error(`obtenu ${show(a)}, attendu ${show(b)}`); },
  notEqual(a, b) { if (a === b) throw new Error(`obtenu ${show(a)}, devait être différent`); },
  ok(v, msg) { if (!v) throw new Error(msg || "condition fausse"); },
};

const err = (fn) => { try { fn(); return "pas d'erreur"; } catch (e) { return e.message; } };
const M = {
  price: "price must be a whole number of cents >= 0",
  stock: "stock must be a whole number >= 0",
  name: "name must be a non-empty string",
  qty: "quantity must be a whole number > 0",
  pct: "percent must be a whole number from 1 to 100",
  date: "expirationDate must be a valid Date",
  size: "sizeMb must be a number > 0",
  obj: "data must be an object like { name, price, stock }",
};
const future = new Date("2077-07-07"), past = new Date("2005-05-05");
const keyboard = (s = 5) => new Product("Keyboard", 2990, s);
const mouse = (s = 5) => new Product("Mouse", 1550, s);
const cart7530 = () => { const c = new Cart(); c.add(keyboard(), 2); c.add(mouse(), 1); return c; };

const cases = {
  "001": () => { const p = new Product("Keyboard", 2990, 5); assert.equal(p.name, "Keyboard"); assert.equal(p.price, 2990); assert.equal(p.stock, 5); },
  "002": () => { assert.equal(new Product("Free", 0, 1).price, 0); assert.equal(new Product("Cent", 1, 1).price, 1); },
  "003": () => assert.equal(err(() => new Product("A", -1)), M.price),
  "004": () => { for (const v of [29.9, "2990", NaN, null, undefined, Infinity]) assert.equal(err(() => new Product("A", v)), M.price); },
  "005": () => { const p = new Product("Mouse", 500); assert.equal(p.stock, 0); assert.equal(p.isAvailable(), false); },
  "006": () => { const a = new Product("A", 100, 0), b = new Product("B", 100, 1); assert.equal(a.isAvailable(), false); assert.equal(b.isAvailable(), true); },
  "007": () => { for (const v of [-1, 1.5, "3", NaN, null, Infinity]) assert.equal(err(() => new Product("A", 100, v)), M.stock); assert.equal(new Product("A", 100, undefined).stock, 0); },
  "008": () => { for (const v of ["", "   ", 42, undefined]) assert.equal(err(() => new Product(v, 100)), M.name); },
  "009": () => { const p = Product.fromObject({ name: "Mouse", price: 1550, stock: 3, color: "red" }); assert.ok(p instanceof Product); assert.equal(p.stock, 3); assert.equal(p.color, undefined); assert.equal(Product.fromObject({ name: "Mouse", price: 1550 }).stock, 0); },
  "010": () => { const ps = [new Product("A", 100, 5), new PerishableProduct("Y", 100, 5, future), new PerishableProduct("Y", 100, 5, past), new DigitalProduct("E", 100, 4.5)];
    for (const p of ps) for (const q of [0, -1, 1.5, "2", NaN]) assert.equal(err(() => p.isAvailable(q)), M.qty); },
  "011": () => { const c = new Cart(), p = new Product("A", 100, 5); c.add(p, 3); assert.equal(c.lines.length, 1); assert.equal(c.itemCount, 3); assert.equal(p.stock, 5); },
  "012": () => { const c = new Cart(), p = new Product("A", 100, 5); c.add(p, 1); assert.equal(c.itemCount, 1); const d = new Cart(); d.add(p); assert.equal(d.itemCount, 1); },
  "013": () => { const c = new Cart(), p = new Product("A", 100, 5); c.add(p, 5); assert.equal(c.itemCount, 5); assert.equal(p.stock, 5); },
  "014": () => { const c = new Cart(), p = new Product("A", 100, 5); for (const q of [0, -1, 1.5]) assert.equal(err(() => c.add(p, q)), M.qty); assert.equal(c.itemCount, 0); assert.equal(p.stock, 5); },
  "015": () => { const c = new Cart(), p = new Product("A", 100, 5); for (const q of ["2", "abc", NaN, null, Infinity]) assert.equal(err(() => c.add(p, q)), M.qty); assert.equal(c.itemCount, 0); },
  "016": () => { const c = new Cart(), p = new Product("Keyboard", 100, 5); assert.equal(err(() => c.add(p, 6)), 'not enough stock for "Keyboard"'); assert.equal(c.itemCount, 0); },
  "017": () => { const c = new Cart(), p = new Product("Keyboard", 100, 5); c.add(p, 3);
    assert.equal(err(() => c.add(p, 3)), 'not enough stock for "Keyboard"'); assert.equal(c.itemCount, 3);
    c.add(p, 2); assert.equal(c.itemCount, 5); assert.equal(err(() => c.add(p, 1)), 'not enough stock for "Keyboard"'); assert.equal(c.itemCount, 5); assert.equal(p.stock, 5); },
  "018": () => { const c = new Cart(), p = new Product("P", 2990, 5), q = new Product("Q", 500, 5); c.add(p, 2); c.add(q, 1); c.remove(p);
    assert.equal(c.lines.length, 1); assert.equal(c.itemCount, 1); assert.equal(c.total, 500); assert.equal(p.stock, 5); },
  "019": () => { const c = new Cart(), p = new Product("P", 2990, 5); c.add(p, 5); c.remove(p, 2); assert.equal(c.lines.length, 0); assert.equal(c.itemCount, 0); assert.equal(c.total, 0); assert.equal(p.stock, 5); },
  "020": () => { const c = new Cart(), p = new Product("P", 100, 5), q = new Product("Q", 100, 5); c.add(p, 2); assert.equal(err(() => c.remove(q)), "pas d'erreur"); assert.equal(c.lines.length, 1); assert.equal(c.total, 200); assert.equal(err(() => new Cart().remove(q)), "pas d'erreur"); },
  "021": () => { const c = new Cart(), p = new Product("P", 2990, 5), q = new Product("Q", 500, 5); c.add(p, 2); c.add(q, 1); assert.equal(c.total, 6480); assert.equal(c.itemCount, 3); assert.ok(formatEuro(c.total).includes("64,80")); },
  "022": () => { const c = new Cart(); assert.equal(c.total, 0); assert.equal(c.itemCount, 0); assert.equal(c.lines.length, 0); assert.ok(formatEuro(c.total).includes("0,00")); },
  "023": () => { assert.equal(0.1 + 0.2, 0.30000000000000004); assert.equal(err(() => new Product("A", 0.1)), M.price); const c = new Cart(); c.add(new Product("A", 10, 1)); c.add(new Product("B", 20, 1)); assert.equal(c.total, 30); assert.ok(formatEuro(c.total).includes("0,30")); },
  "024": () => { const s = formatEuro(2990); assert.ok(s.includes("29,90")); assert.ok(s.endsWith("€")); assert.equal(s[s.length - 2], "\u00a0"); assert.notEqual(s, "29,90 €"); },
  "025": () => { const c = new Cart(); c.add(new Product("P", 100, 5), 2); const l = c.lines; l[0].quantity = 99; l.push({}); l.length = 0; assert.equal(c.total, 200); assert.equal(c.itemCount, 2); assert.equal(c.lines.length, 1); },
  "026": () => { const y = new PerishableProduct("Yogurt", 650, 4, future); assert.ok(y instanceof Product); assert.equal(y.name, "Yogurt"); assert.equal(y.price, 650); assert.equal(y.stock, 4); assert.equal(y.expirationDate.getTime(), future.getTime()); assert.equal(y.isExpired(), false); assert.equal(y.isAvailable(), true); },
  "027": () => { const y = new PerishableProduct("Y", 100, 4, new Date("2030-06-01")); assert.equal(y.isExpired(new Date("2030-05-31T23:59:59.999Z")), false); assert.equal(y.isExpired(new Date("2030-06-01T00:00:00.000Z")), false); assert.equal(y.isExpired(new Date("2030-06-01T00:00:00.001Z")), true); assert.equal(y.isExpired(new Date("2030-06-01T12:00:00Z")), true); },
  "028": () => { const y = new PerishableProduct("Yogurt", 650, 4, past); assert.equal(y.isExpired(), true); assert.equal(y.isAvailable(), false); assert.equal(y.isAvailable(1), false);
    assert.equal(err(() => new Cart().add(y)), 'not enough stock for "Yogurt"'); assert.equal(err(() => y.removeFromStock(1)), 'not enough stock for "Yogurt"'); assert.equal(y.stock, 4); },
  "029": () => { for (const d of ["2077-07-07", new Date("nope"), undefined]) assert.equal(err(() => new PerishableProduct("Y", 100, 4, d)), M.date); },
  "030": () => { const b = new DigitalProduct("E-book", 1200, 4.5); assert.ok(b instanceof Product); assert.equal(b.name, "E-book"); assert.equal(b.price, 1200); assert.equal(b.sizeMb, 4.5); assert.equal(b.stock, Infinity); assert.equal(b.isAvailable(), true); },
  "031": () => { const b = new DigitalProduct("E-book", 1200, 0.1); const c = new Cart(); c.add(b, 1000000); assert.equal(c.itemCount, 1000000); c.checkout(); assert.equal(b.stock, Infinity); assert.equal(b.sizeMb, 0.1); },
  "032": () => { for (const s of [0, -2, "4", NaN, null]) assert.equal(err(() => new DigitalProduct("E", 1200, s)), M.size); assert.equal(err(() => new DigitalProduct("E", -1, 4.5)), M.price); },
  "033": () => { const c = new Cart(); c.add(new Product("A", 5000, 5), 2); const promo = PromoCode.fromText("BIENVENUE10"); c.applyCode(promo); assert.equal(promo.code, "BIENVENUE10"); assert.equal(promo.percent, 10); assert.equal(c.total, 10000); assert.equal(c.totalToPay, 9000); },
  "034": () => { assert.equal(new PromoCode("MIN", 1).apply(10000), 9900); assert.equal(new PromoCode("A", 2).apply(10000), 9800); assert.equal(new PromoCode("A", 99).apply(10000), 100); assert.equal(new PromoCode("MAX", 100).apply(10000), 0);
    const c = new Cart(); c.add(new Product("A", 5000, 5), 2); c.applyCode(new PromoCode("MAX", 100)); assert.equal(c.totalToPay, 0); },
  "035": () => { for (const v of [0, -1, 101, 10.5, "10", NaN, null, undefined, Infinity]) assert.equal(err(() => new PromoCode("A", v)), M.pct); },
  "036": () => { let p = PromoCode.fromText("  bienvenue10  "); assert.equal(p.code, "BIENVENUE10"); assert.equal(p.percent, 10); p = PromoCode.fromText(" soldes 20 "); assert.equal(p.code, "SOLDES20"); assert.equal(p.percent, 20);
    assert.equal(err(() => PromoCode.fromText("  bienvenue  ")), 'unknown promo code "bienvenue"'); },
  "037": () => { assert.equal(err(() => PromoCode.fromText("INCONNU2026")), 'unknown promo code "INCONNU2026"'); assert.equal(err(() => PromoCode.fromText("")), 'unknown promo code ""'); assert.equal(err(() => PromoCode.fromText(undefined)), "text must be a string");
    const c = new Cart(); c.add(new Product("A", 5000, 5), 2); c.applyCode(PromoCode.fromText("BIENVENUE10")); assert.equal(err(() => c.applyCode(PromoCode.fromText("INCONNU2026"))), 'unknown promo code "INCONNU2026"'); assert.equal(c.totalToPay, 9000); assert.equal(c.itemCount, 2); },
  "038": () => { assert.equal(new PromoCode("A", 10).apply(1999), 1799); assert.equal(new PromoCode("A", 50).apply(5), 3); const c = new Cart(); c.add(new Product("A", 1999, 5), 1); c.applyCode(new PromoCode("A", 10)); assert.equal(c.totalToPay, 1799); },
  "039": () => { const c = cart7530(); c.applyCode(new PromoCode("A", 10)); c.applyCode(new PromoCode("B", 20)); assert.equal(c.totalToPay, 6024);
    const d = cart7530(), same = new PromoCode("A", 10); d.applyCode(same); d.applyCode(same); assert.equal(d.totalToPay, 6777); },
  "040": () => { const c = new Cart(), p = new Product("P", 2990, 5), q = new Product("Q", 500, 5); c.add(p, 2); c.add(q, 1); assert.equal(c.checkout(), 6480); assert.equal(p.stock, 3); assert.equal(q.stock, 4); assert.equal(c.itemCount, 0); assert.equal(c.lines.length, 0); assert.equal(c.total, 0); },
  "041": () => { const c = new Cart(), k = keyboard(), m = mouse(); c.add(k, 2); c.add(m, 1); c.applyCode(new PromoCode("A", 10)); assert.equal(c.checkout(), 6777); assert.equal(k.stock, 3); assert.equal(m.stock, 4); },
  "042": () => { const p = new Product("Free", 0, 3), c = new Cart(); c.add(p, 1); assert.equal(c.checkout(), 0); assert.equal(p.stock, 2); assert.equal(new Cart().checkout(), 0); },
  "043": () => { const k = keyboard(5), m = mouse(3), c = new Cart(); c.add(k, 2); c.add(m, 3); c.applyCode(new PromoCode("A", 10)); m.removeFromStock(1);
    assert.equal(err(() => c.checkout()), '"Mouse" is no longer available'); assert.equal(k.stock, 5); assert.equal(m.stock, 2); assert.equal(c.lines.length, 2); assert.equal(c.itemCount, 5); assert.equal(c.totalToPay, 9567); },
  "044": () => { const k = keyboard(3), c = new Cart(); c.add(k, 2); k.removeFromStock(2); assert.equal(k.stock, 1); assert.equal(err(() => c.checkout()), '"Keyboard" is no longer available'); assert.equal(k.stock, 1); assert.equal(c.itemCount, 2); },
  "045": () => { const k = keyboard(), c = new Cart(); c.add(k, 2); assert.equal(c.checkout(), 5980); assert.equal(c.checkout(), 0); assert.equal(k.stock, 3); },
  "046": () => { const c = cart7530(); c.applyCode(new PromoCode("A", 10)); c.checkout(); c.add(keyboard(), 1); assert.equal(c.totalToPay, 2990); },
  // ---------- H. Cas plus méchants (tests exploratoires) ----------
  "047": () => { const c = new Cart();
    try { c.add(new Product("A", Number.MAX_SAFE_INTEGER, 5)); c.add(new Product("B", 2, 5)); } catch { return; }
    const exact = BigInt(Number.MAX_SAFE_INTEGER) + 2n;
    assert.ok(Number.isFinite(c.total) && BigInt(c.total) === exact, `total obtenu ${c.total}, total exact attendu ${exact}`); },
  "048": () => { const b = new DigitalProduct("E-book", 1200, 4.5), c = new Cart();
    try { c.add(b, 1e308); } catch { return; }
    assert.ok(Number.isFinite(c.total), `total obtenu ${c.total} (attendu : un montant fini, ou un ajout refusé)`);
    c.applyCode(new PromoCode("A", 10));
    assert.ok(Number.isFinite(c.totalToPay), `totalToPay obtenu ${c.totalToPay}`); },
  "049": () => { const bad = [];
    for (const v of ["abc", undefined, NaN, null, 29.9, Infinity]) { let out; try { out = formatEuro(v); } catch { continue; } bad.push(`formatEuro(${show(v)}) renvoie ${show(out)}`); }
    assert.ok(bad.length === 0, bad.join(" ; ")); },
  "050": () => { const c = new Cart(); c.add(new Product("P", 100, 5), 1); const bad = [];
    for (const v of [null, undefined]) { let msg = null; try { c.add(v); } catch (e) { msg = e.message; }
      if (msg === null) bad.push(`add(${show(v)}) sans erreur`); else if (/Cannot read properties|is not a function/.test(msg)) bad.push(`message technique : ${msg}`); }
    assert.ok(bad.length === 0, bad.join(" ; ")); assert.equal(c.itemCount, 1); },
  "051": () => { const bad = [];
    for (const s of ["ſoldes20", "bıenvenue10"]) { try { const p = PromoCode.fromText(s); bad.push(`${show(s)} accepté comme ${p.code}`); } catch { /* refusé : attendu */ } }
    assert.ok(bad.length === 0, bad.join(" ; ")); },
  "052": () => { const c = new Cart(); c.add(new Product("A", 5000, 5), 2);
    try { c.applyCode(new PromoCode("PIRATE", 100)); } catch { return; }
    assert.ok(false, `code PIRATE 100 % accepté : totalToPay obtenu ${c.totalToPay} (règle à clarifier : cas bloqué ?)`); },
  "053": async () => { const y = new PerishableProduct("Yogurt", 120, 5, new Date(Date.now() + 300)), c = new Cart(); c.add(y, 2);
    await new Promise((r) => setTimeout(r, 450));
    assert.equal(err(() => c.checkout()), '"Yogurt" is no longer available'); assert.equal(y.stock, 5); assert.equal(c.itemCount, 2); },
  "054": () => { const p = new Product("Keyboard", 2990, 5), a = new Cart(), b = new Cart(); a.add(p, 5); b.add(p, 5);
    assert.equal(a.checkout(), 14950); assert.equal(p.stock, 0);
    assert.equal(err(() => b.checkout()), '"Keyboard" is no longer available'); assert.equal(p.stock, 0); assert.equal(b.itemCount, 5); },
  "055": () => assert.equal(new PromoCode("A", 10).apply(Number.MAX_SAFE_INTEGER), 8106479329266892),
};

const rows = [];
for (const [id, fn] of Object.entries(cases)) {
  try { await fn(); rows.push({ ID: `PAN-${id}`, Statut: "réussi", "Résultat obtenu": "conforme au résultat attendu" }); }
  catch (e) { rows.push({ ID: `PAN-${id}`, Statut: "échec", "Résultat obtenu": e.message }); }
}
console.table(rows);
const failed = rows.filter((r) => r.Statut === "échec");
console.log(`Cas exécutés : ${rows.length} | réussis : ${rows.length - failed.length} | échecs : ${failed.length}`);
failed.forEach((r) => console.log(`  ÉCHEC ${r.ID} : ${r["Résultat obtenu"]}`));
export { rows };
