import { normalize } from "./category-match"

export const YVELINES_CITIES = [
  "Versailles",
  "Sartrouville",
  "Mantes-la-Jolie",
  "Saint-Germain-en-Laye",
  "Poissy",
  "Conflans-Sainte-Honorine",
  "Les Mureaux",
  "Plaisir",
  "Montigny-le-Bretonneux",
  "Trappes",
  "Rambouillet",
  "Houilles",
  "Élancourt",
  "Guyancourt",
  "Le Chesnay-Rocquencourt",
  "Maisons-Laffitte",
  "Chatou",
  "Le Vésinet",
  "Carrières-sous-Poissy",
  "Achères",
  "La Celle-Saint-Cloud",
  "Bois-d'Arcy",
  "Vélizy-Villacoublay",
  "Mantes-la-Ville",
  "Maurepas",
  "Marly-le-Roi",
  "Viroflay",
  "Andrésy",
  "Limay",
  "Fontenay-le-Fleury",
  "Voisins-le-Bretonneux",
  "Vernouillet",
  "Beynes",
  "Orgeval",
  "Neauphle-le-Château",
  "Jouars-Pontchartrain",
  "Aubergenville",
  "Bonnières-sur-Seine",
  "Rosny-sur-Seine",
  "Mézières-sur-Seine",
] as const

function cityKey(value?: string) {
  const key = normalize(value).replace(/[^a-z0-9]+/g, " ").trim()
  if (key === "saint germain") return "saint germain en laye"
  if (key === "le chesnay" || key === "rocquencourt") return "le chesnay rocquencourt"
  return key
}

export function matchesCity(city: string | undefined, selectedCity: string) {
  const selected = cityKey(selectedCity)
  return Boolean(selected && cityKey(city) === selected)
}
