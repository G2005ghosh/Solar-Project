export const NotificationService = class {
  async notifyAdmin(message: string) {
    console.log(`[Notify Admin]: ${message}`);
  }

  async notifyInstaller(installerId: string, message: string) {
    console.log(`[Notify Installer ${installerId}]: ${message}`);
  }

  async notifyCustomer(customerId: string, message: string) {
    console.log(`[Notify Customer ${customerId}]: ${message}`);
  }

  async notifyEngineer(message: string) {
    console.log(`[Notify Engineer]: ${message}`);
  }
};
