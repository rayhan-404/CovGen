'use client';
import jsPDF from 'jspdf';
/**
 * Renders an A4 PDF from a captured canvas of the cover sheet.
 * Fits portrait A4 (210×297mm) preserving aspect ratio and centering.
 */
export function canvasToA4Pdf(canvas, { studentId, styleName }) {
    const pageW = 210;
    const pageH = 297;
    const pdf = new jsPDF({ unit: 'mm', format: 'a4', orientation: 'portrait', compress: true });
    const imgH0 = (canvas.height * pageW) / canvas.width;
    let drawW = pageW;
    let drawH = imgH0;
    if (drawH > pageH) {
        drawH = pageH;
        drawW = (canvas.width * pageH) / canvas.height;
    }
    const offsetX = (pageW - drawW) / 2;
    const offsetY = (pageH - drawH) / 2;
    const imgData = canvas.toDataURL('image/jpeg', 0.93);
    pdf.addImage(imgData, 'JPEG', offsetX, offsetY, drawW, drawH, undefined, 'FAST');
    const safeName = `${studentId || 'cover'}-${styleName || 'page'}`
        .replace(/[^a-z0-9-_ ]/gi, '')
        .trim()
        .replace(/\s+/g, '_');
    pdf.save(`${safeName}.pdf`);
    return pdf;
}
