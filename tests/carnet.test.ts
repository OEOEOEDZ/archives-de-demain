import { describe, expect, it } from "vitest";
import { basculerSouvenir, lireCarnet, MEMOIRE_INITIALE, MEMOIRE_PLEINE, oublier } from "@/lib/carnet";

describe("lireCarnet", () => {
  it("renvoie un carnet vide quand rien n'est enregistré", () => {
    expect(lireCarnet(null)).toEqual([]);
  });

  it("garde les pièces existantes et écarte le reste", () => {
    expect(lireCarnet(JSON.stringify(["webb", "inconnue", 42, null, "paris"]))).toEqual(["webb", "paris"]);
  });

  it("ignore un contenu qui n'est pas une liste", () => {
    expect(lireCarnet(JSON.stringify({ webb: true }))).toEqual([]);
  });

  it("signale un stockage illisible par null", () => {
    expect(lireCarnet("{pas du json")).toBeNull();
  });
});

describe("basculerSouvenir", () => {
  it("ajoute une pièce absente et le signale", () => {
    expect(basculerSouvenir(["webb"], "paris")).toEqual({ carnet: ["webb", "paris"], ajoute: true });
  });

  it("retire une pièce déjà gardée", () => {
    expect(basculerSouvenir(["webb", "paris"], "webb")).toEqual({ carnet: ["paris"], ajoute: false });
  });

  it("ne modifie pas le carnet reçu", () => {
    const carnet = ["webb"];
    basculerSouvenir(carnet, "paris");
    expect(carnet).toEqual(["webb"]);
  });
});

describe("mémoire 2046", () => {
  it("commence entamée et se remplit à 100 %", () => {
    expect(MEMOIRE_INITIALE).toBeLessThan(MEMOIRE_PLEINE);
  });

  it("perd un point à chaque oubli sans descendre sous zéro", () => {
    expect(oublier(MEMOIRE_INITIALE)).toBe(MEMOIRE_INITIALE - 1);
    expect(oublier(0)).toBe(0);
  });
});
