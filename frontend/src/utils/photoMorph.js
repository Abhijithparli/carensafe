// The product photo that travels from a clicked card to the product page during a page change. Only one element on
// screen may carry the name, so the gallery's own photo gives it up while a card has it.
const NAME = "product-image";
let marked = [];

const setName = (node, name) => {
  node.style.viewTransitionName = name;
  marked.push(node);
};

export const clearPhotoMorph = () => {
  marked.forEach((node) => node.style.removeProperty("view-transition-name"));
  marked = [];
};

export const startPhotoMorph = (photo) => {
  clearPhotoMorph();
  if (!photo) return;
  document.querySelectorAll("[data-photo-morph]").forEach((node) => setName(node, "none"));
  setName(photo, NAME);
};
