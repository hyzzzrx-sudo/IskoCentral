import fs from "fs";
import path from "path";

function pdfEscape(value) {
  return value
    .replace(/[^\x20-\x7E]/g, "?")
    .replaceAll("\\", "\\\\")
    .replaceAll("(", "\\(")
    .replaceAll(")", "\\)");
}

function createPdf(title, lines) {
  const textOperations = [
    "BT",
    "/F1 16 Tf",
    "48 750 Td",
    `(${pdfEscape(title)}) Tj`,
    "/F1 11 Tf",
    ...lines.flatMap((line, index) => [index === 0 ? "0 -32 Td" : "0 -24 Td", `(${pdfEscape(line)}) Tj`]),
    "ET"
  ].join("\n");
  const objects = [
    "<< /Type /Catalog /Pages 2 0 R >>",
    "<< /Type /Pages /Kids [3 0 R] /Count 1 >>",
    "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 4 0 R >> >> /Contents 5 0 R >>",
    "<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>",
    `<< /Length ${Buffer.byteLength(textOperations, "ascii")} >>\nstream\n${textOperations}\nendstream`
  ];
  let document = "%PDF-1.4\n";
  const offsets = [0];
  for (const [index, object] of objects.entries()) {
    offsets.push(Buffer.byteLength(document, "ascii"));
    document += `${index + 1} 0 obj\n${object}\nendobj\n`;
  }
  const xrefOffset = Buffer.byteLength(document, "ascii");
  document += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  document += offsets.slice(1).map(offset => `${String(offset).padStart(10, "0")} 00000 n \n`).join("");
  document += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`;
  return Buffer.from(document, "ascii");
}

export function writeDemoFile(directory, fileName, type, content) {
  const filePath = path.join(directory, fileName);
  const contents = type === "pdf"
    ? createPdf(path.basename(fileName, ".pdf").replaceAll("-", " "), content)
    : Buffer.from(`${content}\n`, "utf8");
  fs.writeFileSync(filePath, contents);
  return filePath;
}
