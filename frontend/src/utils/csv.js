// CSV downloads for admin exports (RFC 4180, opens in Excel / Google Sheets)

const FILE_STAMP = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD

// "network-members" → "network-members_2026-12-08.csv"
export const datedFileName = (base, extension) => `${base}_${FILE_STAMP.format(new Date())}.${extension}`;

export const saveBlob = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

// Spreadsheet apps run cells starting with = + - @ (or tab / CR) as formulas: prefix them so they stay text
export const csvCell = (value) => {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

// columns: [[title, (row) => value]]; the header is always line 1 so the file imports cleanly anywhere
export const downloadCsv = (name, columns, rows) => {
  const lines = [columns.map(([title]) => csvCell(title)).join(","), ...rows.map((row) => columns.map(([, value]) => csvCell(value(row))).join(","))];
  // BOM so Excel opens UTF-8 (₹, names) correctly; CRLF line ends per RFC 4180
  saveBlob(new Blob([`\uFEFF${lines.join("\r\n")}\r\n`], { type: "text/csv;charset=utf-8" }), name);
};
