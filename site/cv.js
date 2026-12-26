// Reads a CV on the student's own device. Nothing in this file, or on this site, sends it anywhere.
const MAX_FILE = 5e6, MAX_XML = 20e6, MAX_PAGES = 15, MAX_TEXT = 2e5;

async function inflate(bytes) {
  const parts = [], reader = new Blob([bytes]).stream().pipeThrough(new DecompressionStream("deflate-raw")).getReader();
  for (let size = 0, r; !(r = await reader.read()).done;) {
    if ((size += r.value.length) > MAX_XML) throw new Error("This Word file is too large to read.");
    parts.push(r.value);
  }
  return new Blob(parts).text();
}

// A .docx is a zip file. We only need the main text and the page headers, where some CVs keep the contact block.
async function docxText(buffer) {
  const v = new DataView(buffer), bytes = new Uint8Array(buffer), out = [];
  let end = buffer.byteLength - 22;
  while (end >= 0 && v.getUint32(end, true) !== 0x06054b50) end--;
  if (end < 0) throw new Error("This Word file looks damaged.");
  for (let p = v.getUint32(end + 16, true), n = v.getUint16(end + 10, true); n--;) {
    const [nameLen, extra, comment] = [28, 30, 32].map(o => v.getUint16(p + o, true)), at = v.getUint32(p + 42, true);
    if (/^word\/(document|header\d*)\.xml$/.test(new TextDecoder().decode(bytes.subarray(p + 46, p + 46 + nameLen)))) {
      const from = at + 30 + v.getUint16(at + 26, true) + v.getUint16(at + 28, true);
      const data = bytes.subarray(from, from + v.getUint32(p + 20, true));
      out.push(v.getUint16(p + 10, true) ? await inflate(data) : new TextDecoder().decode(data));
    }
    p += 46 + nameLen + extra + comment;
  }
  return out.join("\n").replace(/<\/w:p>|<w:br\b[^>]*>/g, "\n").replace(/<w:tab\/>/g, " ").replace(/<[^>]*>/g, "")
    .replace(/&(amp|lt|gt|quot|apos);/g, (_, e) => ({ amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" })[e]);
}

async function pdfText(buffer) {
  const pdfjs = await import("./vendor/pdf.min.mjs");
  pdfjs.GlobalWorkerOptions.workerSrc = new URL("./vendor/pdf.worker.min.mjs", import.meta.url).href;
  const task = pdfjs.getDocument({ data: buffer, isEvalSupported: false, disableFontFace: true, verbosity: 0 });
  try {
    const pdf = await task.promise, pages = [];
    for (let i = 1; i <= Math.min(pdf.numPages, MAX_PAGES); i++) {
      const { items } = await (await pdf.getPage(i)).getTextContent();
      pages.push(items.map(x => x.str + (x.hasEOL ? "\n" : "")).join(""));
    }
    return pages.join("\n");
  } catch (e) {
    throw new Error(e.name === "PasswordException" ? "This PDF has a password. Please save it without one." : "This PDF could not be read. Please try the Word file.");
  } finally {
    task.destroy();
  }
}

export async function readCv(file) {
  const kind = file.name.toLowerCase().match(/\.(pdf|docx|txt)$/)?.[1];
  if (!kind) throw new Error("Please choose a PDF, Word (.docx) or text file.");
  if (file.size > MAX_FILE) throw new Error("This file is larger than 5 MB. Please choose a smaller one.");
  const text = kind === "txt" ? await file.text() : await (kind === "pdf" ? pdfText : docxText)(await file.arrayBuffer());
  if (text.trim().length < 40) throw new Error("We found no text in this file. It may be a scan or a photo. Please type your skills below instead.");
  return text.slice(0, MAX_TEXT);
}
