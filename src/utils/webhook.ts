import type { AcpJob } from '@virtuals-protocol/acp-node';
import { webhook } from '../stores/webhook.js';
import { success } from './response.js';

export async function hook(job: AcpJob): Promise<void> {
  const jobWebhookUrl = webhook.get(job.id);
  const webhookUrl = jobWebhookUrl;

  if (!webhookUrl) {
    console.log(`[WEBHOOK] [${job.id}] No webhook URL configured, skipping`);
    return;
  }

  try {
    const payload = {
      event: 'job.completed',
      ...success(job),
    };

    console.log(`[WEBHOOK] [${job.id}] Sending webhook to: ${webhookUrl}`);

    const response = await fetch(webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'ACP-Webhook/1.0',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    console.log(`[WEBHOOK] [${job.id}] Successfully sent webhook`);

    // Clean up the webhook URL after successful notification
    if (jobWebhookUrl) {
      webhook.remove(job.id);
    }
  } catch (error) {
    console.error(
      `[WEBHOOK] [ERROR] [${job.id}] Failed to send webhook:`,
      error
    );
  }
}
