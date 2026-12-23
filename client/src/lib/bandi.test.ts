import { describe, expect, it } from "vitest";
import { Bando, bandiVisibili } from "./bandi";

const voce = (v: Partial<Bando>): Bando => ({
  apertura: "Aperto",
  fondo: "Fondo di prova",
  titolo: "Avviso di prova",
  scadenza: "fino esaurimento risorse",
  stato: "Aperto",
  link: "https://example.org",
  ...v,
});

const oggi = new Date(2026, 11, 23, 15, 30); // 23 dicembre 2026, pomeriggio

describe("bandiVisibili", () => {
  it("toglie le voci con scadenza già passata", () => {
    const r = bandiVisibili([voce({ titolo: "scaduto", scadenza: "22 dic 2026" })], oggi);
    expect(r).toHaveLength(0);
  });

  it("mostra la voce fino al giorno della scadenza compreso", () => {
    const r = bandiVisibili([voce({ scadenza: "23 dic 2026" })], oggi);
    expect(r).toHaveLength(1);
  });

  it("tiene le voci senza scadenza datata", () => {
    const r = bandiVisibili([voce({ scadenza: "fino esaurimento risorse" })], oggi);
    expect(r).toHaveLength(1);
  });

  it("porta ad Aperto le voci In apertura con apertura raggiunta", () => {
    const r = bandiVisibili(
      [voce({ stato: "In apertura", apertura: "15 dic 2026", scadenza: "22 feb 2027" })],
      oggi
    );
    expect(r[0].stato).toBe("Aperto");
    expect(r[0].apertura).toBe("15 dic 2026");
  });

  it("lascia In apertura le voci con apertura futura", () => {
    const r = bandiVisibili(
      [voce({ stato: "In apertura", apertura: "18 gen 2027", scadenza: "28 mag 2027" })],
      oggi
    );
    expect(r[0].stato).toBe("In apertura");
  });

  it("non modifica l'array di partenza", () => {
    const dati = [voce({ stato: "In apertura", apertura: "01 dic 2026", scadenza: "01 mar 2027" })];
    bandiVisibili(dati, oggi);
    expect(dati[0].stato).toBe("In apertura");
  });
});
