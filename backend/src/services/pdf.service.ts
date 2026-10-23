export class PdfService {
  async generateQuotationPdf(quotation: any) {
    return {
      pdfUrl: `/api/portal/documents/download/QUO-${quotation?.id || Date.now()}.pdf`,
      filename: `ApnaSolar_Quotation_${quotation?.id || 'Proposal'}.pdf`,
      pages: 4
    };
  }
}
export const pdfService = new PdfService();
