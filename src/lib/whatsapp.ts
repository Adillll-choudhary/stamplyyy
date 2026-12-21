import type { MessageStatus } from "./types";

export interface SendOfferTemplateParams {
  toPhone: string; // E.164 e.g. +919876543210
  customerName: string;
  cafeName: string;
  discountPct: number;
  couponCode: string;
  campaignType: "birthday" | "winback";
  forceDryRun?: boolean;
}

export interface SendOfferResult {
  status: MessageStatus;
  templateName: string;
  providerMessageId: string | null;
  errorMessage: string | null;
  payloadPreview: Record<string, unknown>;
}

/**
 * Calls Meta WhatsApp Cloud API marketing template endpoint.
 * Safely respects DRY_RUN=true (default when env vars are missing).
 */
export async function sendWhatsAppOfferTemplate(
  params: SendOfferTemplateParams
): Promise<SendOfferResult> {
  const templateName =
    params.campaignType === "birthday"
      ? process.env.WHATSAPP_BIRTHDAY_TEMPLATE || "cafe_birthday_offer"
      : process.env.WHATSAPP_WINBACK_TEMPLATE || "cafe_winback_offer";

  const langCode = process.env.WHATSAPP_TEMPLATE_LANG || "en";
  const recipientDigits = params.toPhone.replace(/\D/g, ""); // Meta expects e.g. 919876543210
  const firstName = params.customerName.trim().split(/\s+/)[0] || "Friend";

  const payload: Record<string, unknown> = {
    messaging_product: "whatsapp",
    to: recipientDigits,
    type: "template",
    template: {
      name: templateName,
      language: { code: langCode },
      components: [
        {
          type: "body",
          parameters: [
            { type: "text", text: firstName },
            { type: "text", text: params.cafeName },
            { type: "text", text: `${params.discountPct}%` },
            { type: "text", text: params.couponCode },
          ],
        },
      ],
    },
  };

  const envDryRun = (process.env.DRY_RUN ?? "true").toLowerCase() !== "false";
  const token = process.env.WHATSAPP_TOKEN;
  const phoneNumberId = process.env.WHATSAPP_PHONE_NUMBER_ID;
  const apiVersion = process.env.WHATSAPP_API_VERSION || "v21.0";

  if (params.forceDryRun || envDryRun || !token || !phoneNumberId) {
    return {
      status: "dry_run",
      templateName,
      providerMessageId: `dry_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
      errorMessage: null,
      payloadPreview: {
        mode: envDryRun || params.forceDryRun ? "DRY_RUN=true" : "MISSING_META_CREDENTIALS",
        endpoint: `https://graph.facebook.com/${apiVersion}/${phoneNumberId || "<WHATSAPP_PHONE_NUMBER_ID>"}/messages`,
        body: payload,
      },
    };
  }

  try {
    const response = await fetch(
      `https://graph.facebook.com/${apiVersion}/${phoneNumberId}/messages`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      }
    );

    const json = (await response.json().catch(() => ({}))) as {
      messages?: Array<{ id?: string }>;
      error?: { message?: string };
    };

    if (!response.ok) {
      return {
        status: "failed",
        templateName,
        providerMessageId: null,
        errorMessage: json.error?.message || `Meta API HTTP ${response.status}`,
        payloadPreview: { body: payload, response: json },
      };
    }

    return {
      status: "sent",
      templateName,
      providerMessageId: json.messages?.[0]?.id ?? null,
      errorMessage: null,
      payloadPreview: { body: payload, response: json },
    };
  } catch (err) {
    return {
      status: "failed",
      templateName,
      providerMessageId: null,
      errorMessage: err instanceof Error ? err.message : "Network error calling Meta API",
      payloadPreview: { body: payload },
    };
  }
}
