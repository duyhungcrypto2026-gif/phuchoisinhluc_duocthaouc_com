export const foldText = (value: string) =>
  value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/đ/gi, "d")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();

export const slugify = (value: string) => foldText(value).replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
