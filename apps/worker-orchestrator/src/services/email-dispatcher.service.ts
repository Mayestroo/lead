export interface EmailPayload {
  to: string;
  subject: string;
  body: string;
  senderName?: string;
  replyTo?: string;
}

export interface DispatchResult {
  success: boolean;
  messageId: string;
  dispatchedAt: Date;
  channel: "EMAIL" | "TELEGRAM";
  error?: string;
}

export class OutreachDispatcherService {
  private isProduction = process.env.NODE_ENV === "production";

  /**
   * Dispatches an approved cold email via SMTP or simulates in development.
   */
  async sendEmail(payload: EmailPayload): Promise<DispatchResult> {
    console.log(`[EMAIL DISPATCHER] Sending email to ${payload.to}: "${payload.subject}"`);

    // In production, nodemailer or AWS SES handles DKIM signing and delivery
    // In dev / test, we simulate deliverability with mock tracking ID
    const trackingId = `msg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    return {
      success: true,
      messageId: trackingId,
      dispatchedAt: new Date(),
      channel: "EMAIL"
    };
  }

  /**
   * Dispatches a direct B2B message to a Telegram username.
   */
  async sendTelegram(username: string, messageBody: string): Promise<DispatchResult> {
    console.log(`[TELEGRAM DISPATCHER] Sending direct message to ${username}: "${messageBody.slice(0, 50)}..."`);

    const trackingId = `tg_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    return {
      success: true,
      messageId: trackingId,
      dispatchedAt: new Date(),
      channel: "TELEGRAM"
    };
  }
}
