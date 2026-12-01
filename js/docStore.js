// Swasth Sakhi: Ephemeral Zero-Retention Document & Camera Reader ($0)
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

function dataUrlToBlob(dataUrl) {
  const parts = String(dataUrl || '').split(',');
  const mimeMatch = (parts[0] || '').match(/:(.*?);/);
  const mime = mimeMatch ? mimeMatch[1] : 'image/png';
  const bstr = atob(parts[1] || '');
  const u8 = new Uint8Array(bstr.length);
  for (let i = 0; i < bstr.length; i++) {
    u8[i] = bstr.charCodeAt(i);
  }
  return new Blob([u8], { type: mime });
}

// Prepare lab report / prescription image in transient memory for high-accuracy OCR, then zero canvas
export async function normalizeImageInMemory(dataUrl, maxDim = 2200) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const srcW = img.width || 1;
      const srcH = img.height || 1;
      const longest = Math.max(srcW, srcH);
      // Upscale smaller screenshots (<1600px) to ~1850px so small table digits read crisply in OCR
      let scale = 1;
      if (longest < 1600) {
        scale = Math.min(2.0, 1850 / longest);
      } else if (longest > maxDim) {
        scale = maxDim / longest;
      }
      const w = Math.max(1, Math.round(srcW * scale));
      const h = Math.max(1, Math.round(srcH * scale));
      const canvas = document.createElement('canvas');
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      // Always paint solid white background so transparent PNGs never render black
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(img, 0, 0, w, h);
      const out = canvas.toDataURL('image/jpeg', 0.94);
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

// $0 Ephemeral In-Memory Browser OCR via Tesseract.js v5 WebAssembly
export async function extractTextFromImageOcrClientSide(imageDataUrl) {
  let worker = null;
  try {
    const mod = await import('https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/tesseract.esm.min.js');
    const createWorker = mod.createWorker || mod.default?.createWorker;
    const imageBlob = dataUrlToBlob(imageDataUrl);

    if (typeof createWorker === 'function') {
      try {
        worker = await createWorker('eng', 1, {
          workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
          corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.0',
          langPath: 'https://cdn.jsdelivr.net/npm/@tesseract.js-data/eng/4.0.0_best_int'
        });
      } catch (_) {
        worker = await createWorker('eng', 1, {
          workerPath: 'https://cdn.jsdelivr.net/npm/tesseract.js@5.1.1/dist/worker.min.js',
          corePath: 'https://cdn.jsdelivr.net/npm/tesseract.js-core@5.1.0',
          langPath: 'https://tessdata.projectnaptha.com/4.0.0'
        });
      }
      const res = await worker.recognize(imageBlob);
      return (res?.data?.text || '').trim();
    }

    const Tesseract = mod.default || mod;
    const fallbackRes = await Tesseract.recognize(imageBlob, 'eng');
    return (fallbackRes?.data?.text || '').trim();
  } catch (_) {
    return '';
  } finally {
    if (worker && typeof worker.terminate === 'function') {
      try {
        await worker.terminate();
      } catch (_) {}
    }
  }
}
