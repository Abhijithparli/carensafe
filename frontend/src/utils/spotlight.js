// onPointerMove for `spotlight` cards (index.css): the soft light follows the mouse. Writes CSS variables, no re-render.
export const trackSpotlight = (e) => {
  if (e.pointerType !== "mouse") return;
  const card = e.currentTarget;
  const { left, top } = card.getBoundingClientRect();
  card.style.setProperty("--spot-x", `${e.clientX - left}px`);
  card.style.setProperty("--spot-y", `${e.clientY - top}px`);
};
