
/**
 * Uses pdf.js to convert a PDF file into an array of base64 images.
 */
export async function extractSlidesAsImages(file: File): Promise<{ images: string[], fullText: string }> {
  const arrayBuffer = await file.arrayBuffer();
  // @ts-ignore
  const pdf = await window.pdfjsLib.getDocument({ data: arrayBuffer }).promise;
  const images: string[] = [];
  let fullText = "";

  // Process up to 20 pages for demo purposes to avoid huge payloads
  const pageCount = Math.min(pdf.numPages, 20);

  for (let i = 1; i <= pageCount; i++) {
    const page = await pdf.getPage(i);
    
    // Extract text
    const textContent = await page.getTextContent();
    fullText += textContent.items.map((item: any) => item.str).join(" ") + "\n";

    // Extract image
    const viewport = page.getViewport({ scale: 1.5 });
    const canvas = document.createElement('canvas');
    const context = canvas.getContext('2d');
    if (context) {
      canvas.height = viewport.height;
      canvas.width = viewport.width;
      await page.render({ canvasContext: context, viewport }).promise;
      const base64 = canvas.toDataURL('image/jpeg', 0.8).split(',')[1];
      images.push(base64);
    }
  }

  return { images, fullText };
}
