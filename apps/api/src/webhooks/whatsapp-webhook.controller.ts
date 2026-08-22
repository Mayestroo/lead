import { Controller, Get, Post, Body, Query, Res, HttpStatus } from "@nestjs/common";
import { Response } from "express";
import { WhatsAppWebhookService, MetaWebhookPayload } from "./whatsapp-webhook.service";

@Controller("webhooks/whatsapp")
export class WhatsAppWebhookController {
  constructor(private readonly webhookService: WhatsAppWebhookService) {}

  /**
   * Meta Webhook Verification Handshake
   */
  @Get()
  verifyWebhook(
    @Query("hub.mode") mode: string,
    @Query("hub.verify_token") token: string,
    @Query("hub.challenge") challenge: string,
    @Res() res: Response
  ) {
    const verifiedChallenge = this.webhookService.verifyWebhook(mode, token, challenge);
    if (verifiedChallenge) {
      return res.status(HttpStatus.OK).send(verifiedChallenge);
    }
    return res.status(HttpStatus.FORBIDDEN).send("Verification failed");
  }

  /**
   * Inbound Message & Quick-Reply Button Event Receiver
   */
  @Post()
  async handleIncomingMessage(@Body() payload: MetaWebhookPayload, @Res() res: Response) {
    // Acknowledge Meta immediately with 200 OK
    res.status(HttpStatus.OK).send("EVENT_RECEIVED");

    // Process event asynchronously
    await this.webhookService.processIncomingPayload(payload);
  }
}
