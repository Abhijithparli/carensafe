// Our cut-out photos (no background) stand on a soft ground; any other picture fills its frame
export const isCutout = (src = "") => /^\/brand\/(people\/|shop\/(range|pack-))/.test(src);
