export const TIPOS_CHECKLIST = [
  "Compras",
  "Viagem",
  "Doméstico",
  "Trabalho",
  "Livre",
] as const;

export type TipoChecklist = (typeof TIPOS_CHECKLIST)[number];

export type Item = {
  text: string;
  checked: boolean;
};

export type ItemsPorCategoria = {
  [categoria: string]: Item[];
};

export type ChecklistData = {
  categorias: string[];
  items: ItemsPorCategoria;
};

export type Checklists = {
  [tipo in TipoChecklist]: ChecklistData;
};

function isItem(value: unknown): value is Item {
  if (!value || typeof value !== "object") return false;
  const item = value as Record<string, unknown>;
  return typeof item.text === "string" && typeof item.checked === "boolean";
}

function isChecklistData(value: unknown): value is ChecklistData {
  if (!value || typeof value !== "object") return false;
  const data = value as Record<string, unknown>;
  if (!Array.isArray(data.categorias) || !data.categorias.every((cat) => typeof cat === "string")) {
    return false;
  }
  if (!data.items || typeof data.items !== "object" || Array.isArray(data.items)) {
    return false;
  }

  const items = data.items as Record<string, unknown>;
  return data.categorias.every((categoria) => {
    const lista = items[categoria];
    return Array.isArray(lista) && lista.every(isItem);
  });
}

export function isChecklistState(value: unknown): value is Checklists {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  const data = value as Record<string, unknown>;
  return TIPOS_CHECKLIST.every((tipo) => isChecklistData(data[tipo]));
}
