import { PDFDocument, rgb, StandardFonts } from "pdf-lib";
import { workOrderPdfMap } from "../constants/pdfCoordinates/workOrderMap";

export const generateWorkOrderPDF = async (formData) => {
  try {
    const pdfUrl = "/WorkOrderSBG.pdf";
    const existingPdfBytes = await fetch(pdfUrl).then((res) =>
      res.arrayBuffer(),
    );
    const pdfDoc = await PDFDocument.load(existingPdfBytes);
    const helveticaFont = await pdfDoc.embedFont(StandardFonts.Helvetica);

    const pages = pdfDoc.getPages();
    const firstPage = pages[0];
    const secondPage = pages.length > 1 ? pages[1] : null;
    const { height } = firstPage.getSize();

    const fontSize = 10;
    const textColor = rgb(0, 0, 0);

    const drawText = (page, text, x, y) => {
      page.drawText(text || "", {
        x,
        y: height - y,
        size: fontSize,
        font: helveticaFont,
        color: textColor,
      });
    };

    Object.entries(workOrderPdfMap).forEach(([field, config]) => {
      const { x, y, page: pageNum, prefix } = config;
      let value = formData[field];
      if (prefix) value = `${prefix}${value}`;

      if (pageNum === 1) {
        drawText(firstPage, value, x, y);
      } else if (pageNum === 2 && secondPage) {
        const { height: height2 } = secondPage.getSize();
        secondPage.drawText(value || "", {
          x,
          y: height2 - y,
          size: fontSize,
          font: helveticaFont,
          color: textColor,
        });
      }
    });

    const pdfBytes = await pdfDoc.save();
    const blob = new Blob([pdfBytes], { type: "application/pdf" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `WorkOrder_${formData.serialNumber || "Draft"}.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  } catch (error) {
    console.error("Error generating PDF:", error);
    throw error;
  }
};
