import QRCode from "qrcode";

// The shareable referral card (1080×1350 PNG, portrait for phones / social posts): brand gradient frame, white card with
// the logo, a styled QR code of the referral link, the code and the link. Drawn on a canvas so the preview and the
// download are the same image.

const W = 1080;
const H = 1350;
const INK = "#1e1a3a";
const EYE = "#3b2a8a";
const PINK = "#d6008a";

const loadImage = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

const roundRect = (ctx, x, y, w, h, r) => {
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
};

// Webfonts only draw on a canvas once loaded; falls back to system fonts if they never arrive
const loadFonts = async () => {
  if (!document.fonts?.load) return;
  try {
    await Promise.all([document.fonts.load('800 56px "Outfit"'), document.fonts.load('500 28px "Inter"'), document.fonts.load('700 30px "Inter"')]);
  } catch {
    // System fonts then
  }
};

// Fits text into maxWidth, cutting the middle with "…" (links stay recognisable at both ends)
const fitText = (ctx, text, maxWidth) => {
  if (ctx.measureText(text).width <= maxWidth) return text;
  let keep = text.length;
  while (keep > 8) {
    keep -= 1;
    const head = Math.ceil(keep / 2);
    const candidate = `${text.slice(0, head)}…${text.slice(text.length - (keep - head))}`;
    if (ctx.measureText(candidate).width <= maxWidth) return candidate;
  }
  return text.slice(0, 8);
};

const drawFinder = (ctx, x, y, cell) => {
  const size = cell * 7;
  ctx.fillStyle = EYE;
  roundRect(ctx, x, y, size, size, cell * 2);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, x + cell, y + cell, cell * 5, cell * 5, cell * 1.4);
  ctx.fill();
  ctx.fillStyle = PINK;
  roundRect(ctx, x + cell * 2, y + cell * 2, cell * 3, cell * 3, cell);
  ctx.fill();
};

// QR modules as rounded squares, custom finder "eyes", and the round favicon in a cleared centre (error correction H)
const drawQr = (ctx, text, x, y, size, badge) => {
  const { modules } = QRCode.create(text, { errorCorrectionLevel: "H" });
  const count = modules.size;
  const cell = size / count;
  const isFinder = (r, c) => (r < 7 && c < 7) || (r < 7 && c >= count - 7) || (r >= count - 7 && c < 7);
  const clear = Math.ceil(count * 0.22) | 1; // odd number of modules, centred
  const clearStart = (count - clear) / 2;
  const inClear = (r, c) => badge && r >= clearStart && r < clearStart + clear && c >= clearStart && c < clearStart + clear;

  ctx.fillStyle = INK;
  for (let r = 0; r < count; r++) {
    for (let c = 0; c < count; c++) {
      if (!modules.get(r, c) || isFinder(r, c) || inClear(r, c)) continue;
      roundRect(ctx, x + c * cell + cell * 0.06, y + r * cell + cell * 0.06, cell * 0.88, cell * 0.88, cell * 0.32);
      ctx.fill();
    }
  }
  drawFinder(ctx, x, y, cell);
  drawFinder(ctx, x + (count - 7) * cell, y, cell);
  drawFinder(ctx, x, y + (count - 7) * cell, cell);

  if (badge) {
    const badgeSize = clear * cell - cell;
    const bx = x + (size - badgeSize) / 2;
    const by = y + (size - badgeSize) / 2;
    ctx.save();
    ctx.beginPath();
    ctx.arc(bx + badgeSize / 2, by + badgeSize / 2, badgeSize / 2, 0, Math.PI * 2);
    ctx.clip();
    ctx.drawImage(badge, bx, by, badgeSize, badgeSize);
    ctx.restore();
  }
};

/** Draws the card for `link` / `code`; resolves to a canvas. */
export const renderReferralCard = async ({ link, code }) => {
  const [logo, badge] = await Promise.all([loadImage("/logo.webp"), loadImage("/favicon.png"), loadFonts()]);

  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d");

  // Brand gradient + two soft light washes
  const bg = ctx.createLinearGradient(0, 0, W, H);
  bg.addColorStop(0, "#3b2a8a");
  bg.addColorStop(0.55, "#7c3aed");
  bg.addColorStop(1, PINK);
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, W, H);
  for (const [cx, cy, radius] of [
    [W * 0.95, H * 0.04, 520],
    [W * 0.02, H * 0.98, 460],
  ]) {
    const wash = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
    wash.addColorStop(0, "rgba(255,255,255,0.22)");
    wash.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = wash;
    ctx.fillRect(0, 0, W, H);
  }

  // White card
  const cardX = 70;
  const cardY = 70;
  const cardW = W - 140;
  const cardH = 1090;
  ctx.save();
  ctx.shadowColor = "rgba(30,26,58,0.35)";
  ctx.shadowBlur = 60;
  ctx.shadowOffsetY = 24;
  ctx.fillStyle = "#ffffff";
  roundRect(ctx, cardX, cardY, cardW, cardH, 56);
  ctx.fill();
  ctx.restore();

  ctx.textAlign = "center";
  ctx.textBaseline = "alphabetic";

  // Logo (or the name, if the image didn't load)
  if (logo) {
    const logoW = 270;
    const logoH = (logo.height / logo.width) * logoW;
    ctx.drawImage(logo, (W - logoW) / 2, cardY + 40, logoW, logoH);
  } else {
    ctx.fillStyle = INK;
    ctx.font = '800 64px "Outfit", system-ui, sans-serif';
    ctx.fillText("Care N Safe", W / 2, cardY + 140);
  }

  ctx.fillStyle = INK;
  ctx.font = '800 58px "Outfit", "Inter", system-ui, sans-serif';
  ctx.fillText("Scan to join my team", W / 2, 360);
  ctx.fillStyle = "#64748b";
  ctx.font = '500 28px "Inter", system-ui, sans-serif';
  ctx.fillText("Point your phone camera at the code to sign up", W / 2, 408);

  // QR panel: soft blush border around a white square (high contrast for scanners, 2.5+ modules of quiet zone)
  const panel = 560;
  const panelX = (W - panel) / 2;
  const panelY = 448;
  ctx.fillStyle = "#fff5fa";
  roundRect(ctx, panelX - 14, panelY - 14, panel + 28, panel + 28, 48);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.strokeStyle = "#fbcfe8";
  ctx.lineWidth = 3;
  roundRect(ctx, panelX, panelY, panel, panel, 38);
  ctx.fill();
  ctx.stroke();
  const qrSize = 460;
  drawQr(ctx, link, panelX + (panel - qrSize) / 2, panelY + (panel - qrSize) / 2, qrSize, badge);

  // Code pill
  ctx.font = '700 22px "Inter", system-ui, sans-serif';
  const label = "REFERRAL CODE";
  ctx.fillStyle = "#94a3b8";
  if ("letterSpacing" in ctx) ctx.letterSpacing = "4px";
  ctx.fillText(label, W / 2, 1066);
  ctx.font = '700 46px ui-monospace, "SF Mono", Menlo, Consolas, monospace';
  if ("letterSpacing" in ctx) ctx.letterSpacing = "10px";
  const codeWidth = ctx.measureText(code).width + 80;
  const pill = ctx.createLinearGradient((W - codeWidth) / 2, 0, (W + codeWidth) / 2, 0);
  pill.addColorStop(0, "#3b2a8a");
  pill.addColorStop(0.5, "#7c3aed");
  pill.addColorStop(1, PINK);
  ctx.fillStyle = pill;
  roundRect(ctx, (W - codeWidth) / 2, 1084, codeWidth, 72, 36);
  ctx.fill();
  ctx.fillStyle = "#ffffff";
  ctx.textBaseline = "middle";
  ctx.fillText(code, W / 2 + 5, 1121); // + half the trailing letter spacing, so it looks centred
  if ("letterSpacing" in ctx) ctx.letterSpacing = "0px";

  // Link on the gradient
  ctx.fillStyle = "rgba(255,255,255,0.75)";
  ctx.font = '600 24px "Inter", system-ui, sans-serif';
  ctx.fillText("Or open", W / 2, 1218);
  ctx.fillStyle = "#ffffff";
  ctx.font = '700 32px "Inter", system-ui, sans-serif';
  ctx.fillText(fitText(ctx, link.replace(/^https?:\/\//, ""), W - 160), W / 2, 1264);

  return canvas;
};

export const canvasToBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, "image/png"));

export const referralCardFileName = (code) => `carensafe-referral-${code}.png`;
