import { memberName } from "./networkStyles";

// CSV / PDF downloads of the network member list. payload = the /members/export response data
// ({ members, total, truncated, limit }); filterLines = human-readable active filters (from describeFilters).

const DATE = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", day: "2-digit", month: "short", year: "numeric" });
const DATE_TIME = new Intl.DateTimeFormat("en-IN", { timeZone: "Asia/Kolkata", dateStyle: "medium", timeStyle: "short" });
const FILE_STAMP = new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Kolkata" }); // YYYY-MM-DD

const fileName = (extension) => `network-members_${FILE_STAMP.format(new Date())}.${extension}`;
const formatDate = (value) => (value ? DATE.format(new Date(value)) : "");

// One row of plain values per member, shared by both formats. anchorName: whose downline is listed (adds a column)
const COLUMNS = (anchorName) => [
  ["Name", (m) => memberName(m)],
  ["Email", (m) => m.email || ""],
  ["Phone", (m) => m.phone || ""],
  ["Role", (m) => m.role?.name || ""],
  ["Sponsor", (m) => (m.sponsor ? memberName(m.sponsor) : "Top level")],
  ["Level", (m) => m.depth + 1],
  ...(anchorName ? [[`Levels below ${anchorName}`, (m) => m.relativeLevel ?? ""]] : []),
  ["Direct members", (m) => m.directCount ?? 0],
  ["Team size", (m) => m.downlineCount ?? 0],
  ["Tags", (m) => (m.tags || []).map((tag) => tag.name).join(", ")],
  ["Status", (m) => (m.isBlocked ? "Blocked" : "Active")],
  ["Account", (m) => (m.accountType === "customer" ? "Customer" : "Network member")],
  ["Referred by", (m) => (m.referredBy ? memberName(m.referredBy) : "")],
  ["Joined", (m) => formatDate(m.joinedAt)],
];

const saveBlob = (blob, name) => {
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
const csvCell = (value) => {
  let text = String(value ?? "");
  if (/^[=+\-@\t\r]/.test(text)) text = `'${text}`;
  return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
};

export const downloadMembersCsv = (payload, { anchorName } = {}) => {
  const columns = COLUMNS(anchorName);
  const lines = [columns.map(([title]) => csvCell(title)).join(",")];
  for (const member of payload.members) lines.push(columns.map(([, value]) => csvCell(value(member))).join(","));
  // BOM so Excel opens UTF-8 names correctly; CRLF line ends per RFC 4180
  saveBlob(new Blob([`\uFEFF${lines.join("\r\n")}\r\n`], { type: "text/csv;charset=utf-8" }), fileName("csv"));
};

const SLATE = [30, 41, 59];
const MUTED = [100, 116, 139];
const DARK = [15, 23, 42];

// A4 landscape table; the PDF libraries load only when someone exports
export const downloadMembersPdf = async (payload, { anchorName, filterLines = [], sortLabel } = {}) => {
  const [{ jsPDF }, { autoTable }] = await Promise.all([import("jspdf"), import("jspdf-autotable")]);
  const doc = new jsPDF({ orientation: "landscape", unit: "pt", format: "a4" });
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const margin = 36;
  // Phone, account and "referred by" stay in the CSV; the PDF keeps what fits on a landscape page
  const skip = new Set(["Phone", "Account", "Referred by"]);
  const columns = COLUMNS(anchorName).filter(([title]) => !skip.has(title));

  doc.setFillColor(...DARK);
  doc.rect(0, 0, pageWidth, 6, "F");
  doc.setFont("helvetica", "bold");
  doc.setFontSize(17);
  doc.setTextColor(...SLATE);
  doc.text("Care N Safe  -  Network members", margin, 42);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9.5);
  doc.setTextColor(...MUTED);
  doc.text(`Generated ${DATE_TIME.format(new Date())}`, pageWidth - margin, 42, { align: "right" });
  const countLine = payload.truncated ? `${payload.members.length} of ${payload.total} members (first ${payload.limit} only)` : `${payload.total} ${payload.total === 1 ? "member" : "members"}`;
  doc.text(countLine, pageWidth - margin, 58, { align: "right" });
  const filterText = `Filters: ${filterLines.length ? filterLines.join("  ·  ") : "none (every member)"}${sortLabel ? `   |   Sorted: ${sortLabel}` : ""}`;
  const wrapped = doc.splitTextToSize(filterText, pageWidth - margin * 2 - 200);
  doc.text(wrapped, margin, 60);

  autoTable(doc, {
    startY: 60 + wrapped.length * 12 + 10,
    margin: { left: margin, right: margin, bottom: 36 },
    head: [columns.map(([title]) => title)],
    body: payload.members.length
      ? payload.members.map((member) => columns.map(([, value]) => String(value(member))))
      : [[{ content: "No members match these filters.", colSpan: columns.length, styles: { halign: "center", textColor: MUTED } }]],
    styles: { fontSize: 8.5, cellPadding: 4.5, textColor: SLATE, lineColor: [226, 232, 240], lineWidth: 0.5, overflow: "linebreak" },
    headStyles: { fillColor: DARK, textColor: 255, fontStyle: "bold" },
    alternateRowStyles: { fillColor: [248, 250, 252] },
  });

  const pages = doc.getNumberOfPages();
  for (let page = 1; page <= pages; page += 1) {
    doc.setPage(page);
    doc.setFontSize(8);
    doc.setTextColor(...MUTED);
    doc.text(`Page ${page} of ${pages}`, pageWidth - margin, pageHeight - 18, { align: "right" });
    doc.text("Care N Safe  ·  Network members", margin, pageHeight - 18);
  }
  doc.save(fileName("pdf"));
};
