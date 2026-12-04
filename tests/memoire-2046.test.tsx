// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MemoryMeter, useMuseum } from "@/components/MuseumState";
import { DELAI_AVANT_OUBLI, DELAI_ENTRE_OUBLIS, MEMOIRE_INITIALE } from "@/lib/carnet";
import { agir, creerScene } from "./monter";

const scene = creerScene();

beforeEach(() => {
  vi.useFakeTimers({ toFake: ["setInterval", "clearInterval", "setTimeout", "clearTimeout", "performance"] });
});
afterEach(() => {
  scene.demonter();
  vi.useRealTimers();
  vi.restoreAllMocks();
});

const memoire = () => Number(document.querySelector("[role=meter]")?.getAttribute("aria-valuenow"));
const attendre = (ms: number) => agir(() => vi.advanceTimersByTime(ms));

/** Bouton de test qui garde un souvenir, comme le ferait une vitrine. */
function GarderWebb() {
  const { toggleSave, storageOk } = useMuseum();
  return (
    <button type="button" data-stockage={storageOk} onClick={() => toggleSave("webb")}>
      garder
    </button>
  );
}

describe("Mémoire 2046", () => {
  it("commence entamée puis s'efface quand le visiteur reste inactif", async () => {
    await scene.monter(<MemoryMeter />);
    expect(memoire()).toBe(MEMOIRE_INITIALE);
    await attendre(DELAI_AVANT_OUBLI + 1000);
    expect(memoire()).toBe(MEMOIRE_INITIALE - 1);
    await attendre(DELAI_ENTRE_OUBLIS + 1000);
    expect(memoire()).toBe(MEMOIRE_INITIALE - 2);
  });

  it("repousse l'oubli tant que le visiteur agit", async () => {
    await scene.monter(<MemoryMeter />);
    await attendre(DELAI_AVANT_OUBLI - 2000);
    await agir(() => document.dispatchEvent(new KeyboardEvent("keydown")));
    await attendre(DELAI_AVANT_OUBLI - 2000);
    expect(memoire()).toBe(MEMOIRE_INITIALE);
  });

  it("revient à 100 % quand on garde un souvenir, et l'enregistre", async () => {
    await scene.monter(
      <>
        <MemoryMeter />
        <GarderWebb />
      </>,
    );
    await agir(() => document.querySelector("button")?.click());
    expect(memoire()).toBe(100);
    expect(JSON.parse(localStorage.getItem("kernel-zombies.carnet.v2") ?? "[]")).toEqual(["webb"]);
  });

  it("signale un stockage bloqué par le navigateur", async () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("bloqué");
    });
    await scene.monter(<GarderWebb />);
    expect(document.querySelector("button")?.dataset.stockage).toBe("false");
  });
});
