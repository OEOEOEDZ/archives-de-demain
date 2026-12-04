// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import DecisionCreation from "@/components/DecisionCreation";
import { agir, creerScene } from "./monter";

const STORE = "couloir-du-temps:pieces";
const scene = creerScene();
afterEach(() => {
  scene.demonter();
  vi.restoreAllMocks();
});

const bouton = (texte: string) =>
  [...document.querySelectorAll<HTMLButtonElement>("button")].find((b) => b.textContent?.includes(texte));
const proposer = () => scene.monter(<DecisionCreation titre="Les rivières rendues" texte="Chaque ville rouvre une rivière." />);

describe("décision humaine sur une création proposée par une IA", () => {
  it("n'expose rien tant que le visiteur n'a pas cliqué", async () => {
    await proposer();
    expect(bouton("Exposer dans ma Réserve")).toBeDefined();
    expect(localStorage.getItem(STORE)).toBeNull();
  });

  it("écarte la proposition sans rien enregistrer", async () => {
    await proposer();
    await agir(() => bouton("Écarter")?.click());
    expect(document.body.textContent).toContain("Rien n’a été ajouté");
    expect(localStorage.getItem(STORE)).toBeNull();
  });

  it("prévient quand le navigateur bloque le stockage", async () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("bloqué");
    });
    await proposer();
    await agir(() => bouton("Exposer dans ma Réserve")?.click());
    expect(document.querySelector("[role=alert]")?.textContent).toContain("ne peut pas être exposée");
  });

  it("expose la création, marquée comme proposée par une IA, en tête de la Réserve", async () => {
    localStorage.setItem(STORE, JSON.stringify([{ id: "x", title: "Plus ancienne", text: "" }]));
    // La redirection vers la Réserve n'est pas exécutée par jsdom : on la neutralise.
    const erreurs = vi.spyOn(console, "error").mockImplementation(() => undefined);
    await proposer();
    await agir(() => bouton("Exposer dans ma Réserve")?.click());
    const pieces = JSON.parse(localStorage.getItem(STORE) ?? "[]");
    expect(pieces[0]).toMatchObject({ title: "Les rivières rendues", via: "ia" });
    expect(pieces[1]).toMatchObject({ title: "Plus ancienne" });
    erreurs.mockRestore();
  });
});
