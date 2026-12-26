// The website's own pictures, offered in the website editor next to uploads
const list = (folder, names) => names.map((name) => `/brand/${folder}/${name}.webp`);

export const SITE_PICTURES = [
  ...list("people", ["confident", "kurta", "gown", "bold", "bloom"]),
  ...list("photos", ["yellow-coat", "pink-mat", "morning", "white-sheet", "pack-duo", "tulips", "cotton", "clock", "green-tea", "aloe"]),
  ...list("shop", ["range", "pack-family", "pack-normal", "pack-medium", "pack-heavy"]),
  ...list("products", ["normal", "medium", "heavy", "family", "razor", "family-razor"]),
  ...list("materials", ["cotton", "aloe", "green-tea", "gel", "nine-layers", "anion-strip", "nano-silver", "chitosan", "graphene", "far-infrared", "magnetic-chip"]),
  "/brand/art/pad-cotton.webp",
  "/brand/belief-woman.webp",
  "/brand/life-travel.webp",
];
