// SwasthSakhi — Ephemeral Zero-Retention Document & Camera Reader ($0)
// PRIVACY RULE: Uploaded PDFs, photos, and camera captures are NEVER stored anywhere
// (not on any server, not in localStorage, and not in IndexedDB).
// Files are read purely in transient memory to extract test numbers or medicine names,
// and immediately discarded once extraction completes.

export function readFileAsDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });
}

// Downscale high-res camera frames in transient memory for fast OCR, then discard canvas
export async function normalizeImageInMemory(dataUrl, maxDim = 1600) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, maxDim / Math.max(img.width || 1, img.height || 1));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, w, h);
      const out = canvas.toDataURL('image/jpeg', 0.84);
      // Explicitly zero canvas dimensions to free pixel buffer immediately
      canvas.width = 0;
      canvas.height = 0;
      resolve({
        dataUrl: out,
        mimeType: 'image/jpeg'
      });
    };
    img.onerror = () => resolve({ dataUrl, mimeType: 'image/jpeg' });
    img.src = dataUrl;
  });
}

// $0 Ephemeral In-Memory PDF Text Extraction
export async function extractTextFromPdfClientSide(arrayBuffer) {
  try {
    const pdfjs = await import('https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.min.mjs');
    pdfjs.GlobalWorkerOptions.workerSrc =
      'https://cdn.jsdelivr.net/npm/pdfjs-dist@4.8.69/build/pdf.worker.min.mjs';
    const loadingTask = pdfjs.getDocument({ data: arrayBuffer });
    const pdf = await loadingTask.promise;
    const maxPages = Math.min(pdf.numPages, 6);
    let fullText = '';
    for (let p = 1; p <= maxPages; p++) {
      const page = await pdf.getPage(p);
      const content = await page.getTextContent();
      const pageStr = content.items.map((it) => it.str).join(' ');
      fullText += pageStr + '\n';
    }
    if (typeof pdf.destroy === 'function') await pdf.destroy();
    return fullText.trim();
  } catch (_) {
    return '';
  }
}

// $0 Ephemeral In-Memory Browser OCR via Tesseract.js WebAssembly
export async function extractTextFromImageOcrClientSide(imageDataUrl) {
  try {
    const mod = await import('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/+esm');
    const Tesseract = mod.default || mod;
    const res = await Tesseract.recognize(imageDataUrl, 'eng');
    return (res?.data?.text || '').trim();
  } catch (_) {
    return '';
  }
}
