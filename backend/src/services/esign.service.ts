export class EsignService {
  async initiateContract(quotationId: string, signerEmail: string) {
    const envelopeId = `env_${Date.now()}_${Math.floor(100 + Math.random() * 900)}`;
    return {
      envelopeId,
      quotationId,
      signerEmail,
      status: 'Sent For Signature',
      signUrl: `/portal/contracts/sign/${envelopeId}`
    };
  }

  async verifySignature(envelopeId: string) {
    return {
      envelopeId,
      status: 'Fully Executed',
      signedAt: new Date().toISOString()
    };
  }
}
export const esignService = new EsignService();
