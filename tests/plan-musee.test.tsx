// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import MuseumMap from "@/components/MuseumMap";
import { rooms } from "@/lib/museum";
import { agir, creerScene } from "./monter";

const scene = creerScene();
afterEach(() => scene.demonter());

const porte = (id: string) => document.querySelector<SVGAElement>(`a[href="/salle/${id}"]`);
const panneau = () => document.querySelector(".map-panel")?.textContent ?? "";
const survoler = (el: Element | null) =>
  agir(() => {
    el?.dispatchEvent(new MouseEvent("mouseover", { bubbles: true }));
  });

describe("plan du musée", () => {
  it("propose une porte par salle et l'entrée de la Réserve 2046", async () => {
    await scene.monter(<MuseumMap />);
    for (const r of rooms) expect(porte(r.id)?.getAttribute("aria-label")).toContain(`Porte ${r.door}, ${r.name}`);
    expect(document.querySelector('a[href="/#aile-2"]')).not.toBeNull();
  });

  it("présente une salle quand on survole ou atteint sa porte au clavier", async () => {
    await scene.monter(<MuseumMap />);
    const [premiere, seconde] = rooms;
    await survoler(porte(premiere.id));
    expect(panneau()).toContain(premiere.name);
    await agir(() => porte(seconde.id)?.focus());
    expect(panneau()).toContain(seconde.name);
  });

  it("présente la Réserve 2046 puis revient à l'état neutre", async () => {
    await scene.monter(<MuseumMap />);
    const reserve = document.querySelector<SVGAElement>('a[href="/#aile-2"]');
    await agir(() => reserve?.focus());
    expect(panneau()).toMatch(/2046/);
    await agir(() => reserve?.blur());
    expect(panneau()).not.toContain(rooms[0].intro);
  });

  it("indique la salle courante et présente sa fiche", async () => {
    await scene.monter(<MuseumMap current={rooms[2].id} />);
    expect(porte(rooms[2].id)?.getAttribute("aria-current")).toBe("page");
    expect(panneau()).toContain(rooms[2].name);
  });

  it("se réduit au seul plan en version compacte", async () => {
    await scene.monter(<MuseumMap current={rooms[2].id} compact />);
    expect(porte(rooms[2].id)?.getAttribute("aria-current")).toBe("page");
    expect(document.querySelector(".map-panel")).toBeNull();
  });
});
