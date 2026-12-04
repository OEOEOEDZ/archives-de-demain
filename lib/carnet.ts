import { pieceById } from "./museum";

/**
 * Carnet de visite et « Mémoire 2046 » : logique pure, sans React, partagée par MuseumState.
 * La mémoire commence à 84 %, baisse d'un point quand le visiteur reste inactif,
 * et revient à 100 % quand il ouvre une vitrine, garde un souvenir ou ravive une création.
 */

export const CLE_CARNET = "kernel-zombies.carnet.v2";
export const MEMOIRE_INITIALE = 84;
export const MEMOIRE_PLEINE = 100;
/** Délai d'inactivité avant le premier oubli, puis entre deux oublis (millisecondes). */
export const DELAI_AVANT_OUBLI = 18_000;
export const DELAI_ENTRE_OUBLIS = 14_000;

/**
 * Lit le carnet enregistré. Garde uniquement les identifiants de pièces existantes.
 * Renvoie null si le contenu est illisible (stockage corrompu ou bloqué).
 */
export function lireCarnet(brut: string | null): string[] | null {
  try {
    const valeur: unknown = JSON.parse(brut ?? "[]");
    if (!Array.isArray(valeur)) return [];
    return valeur.filter((id): id is string => typeof id === "string" && pieceById(id) !== undefined);
  } catch {
    return null;
  }
}

/** Ajoute la pièce au carnet si elle n'y est pas, la retire sinon. */
export function basculerSouvenir(carnet: readonly string[], id: string): { carnet: string[]; ajoute: boolean } {
  return carnet.includes(id)
    ? { carnet: carnet.filter((x) => x !== id), ajoute: false }
    : { carnet: [...carnet, id], ajoute: true };
}

/** Un oubli : la mémoire perd un point, sans descendre sous zéro. */
export const oublier = (memoire: number) => Math.max(0, memoire - 1);
