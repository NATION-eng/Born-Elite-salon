import { BRAND } from "./config";

export interface EmailSendResult {
  sent: boolean;
  mode: "resend_live" | "preview_unconfigured";
  id?: string;
  error?: string;
}

function getResendConfig(): { apiKey: string; from: string } | null {
  const apiKey = process.env.RESEND_API_KEY?.trim();
  const from =
    process.env.RESEND_FROM_EMAIL?.trim() ||
    `${BRAND.shortName} <onboarding@resend.dev>`;
  if (!apiKey) return null;
  return { apiKey, from };
}

async function sendEmail({
  to,
  subject,
  html,
  text,
}: {
  to: string;
  subject: string;
  html: string;
  text: string;
}): Promise<EmailSendResult> {
  const cfg = getResendConfig();
  if (!cfg) {
    return { sent: false, mode: "preview_unconfigured" };
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${cfg.apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: cfg.from,
        to: [to],
        subject,
        html,
        text,
      }),
    });
    const data = (await res.json().catch(() => ({}))) as {
      id?: string;
      message?: string;
    };
    if (!res.ok) {
      return {
        sent: false,
        mode: "resend_live",
        error: data.message ?? `Resend HTTP ${res.status}`,
      };
    }
    return { sent: true, mode: "resend_live", id: data.id };
  } catch (err) {
    return {
      sent: false,
      mode: "resend_live",
      error: err instanceof Error ? err.message : "Email send failed.",
    };
  }
}

export async function sendVerificationCodeEmail(
  to: string,
  code: string
): Promise<EmailSendResult> {
  return sendEmail({
    to,
    subject: `${code} is your Born Elite login code`,
    text: `Your Born Elite verification code is ${code}. It expires in 10 minutes.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:480px;margin:0 auto;padding:24px;color:#0b1320;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#856315;">${BRAND.name}</p>
      <h1 style="font-size:24px;margin:8px 0;">Your verification code</h1>
      <p style="font-size:32px;font-weight:800;letter-spacing:0.18em;background:#faf9f6;border:1px solid #dcd5c8;border-radius:10px;padding:16px;text-align:center;color:#002768;">${code}</p>
      <p style="font-size:14px;color:#394455;">Enter this code on Born Elite to open your account. It expires in 10 minutes.</p>
    </div>`,
  });
}

export async function sendLoyaltyVoucherEmail(input: {
  to: string;
  customerName: string;
  rewardLabel: string;
  voucherCode: string;
  visitCountLabel: string;
}): Promise<EmailSendResult> {
  return sendEmail({
    to: input.to,
    subject: `Born Elite reward unlocked: ${input.rewardLabel}`,
    text: `Hello ${input.customerName}, ${input.visitCountLabel}. Your reward voucher is ${input.voucherCode} (${input.rewardLabel}). Show this code at reception to redeem once.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#0b1320;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#856315;">${BRAND.name}</p>
      <h1 style="font-size:26px;margin:8px 0;">${input.rewardLabel}</h1>
      <p style="font-size:15px;color:#394455;">Hello ${input.customerName}, ${input.visitCountLabel}.</p>
      <p style="font-size:22px;font-weight:800;letter-spacing:0.08em;background:#002768;color:#d9b65f;border-radius:10px;padding:16px;text-align:center;">${input.voucherCode}</p>
      <p style="font-size:14px;color:#394455;">Show this single-use code at reception on your next visit.</p>
    </div>`,
  });
}

export async function sendBookingConfirmationEmail(input: {
  to: string;
  customerName: string;
  bookingRef: string;
  serviceName: string;
  scheduledLabel: string;
}): Promise<EmailSendResult> {
  return sendEmail({
    to: input.to,
    subject: `Booking confirmed: ${input.bookingRef}`,
    text: `Hello ${input.customerName}, your Born Elite booking (${input.bookingRef}) for ${input.serviceName} is confirmed for ${input.scheduledLabel}.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#0b1320;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#856315;">${BRAND.name}</p>
      <h1 style="font-size:24px;margin:8px 0;">Booking confirmed</h1>
      <p style="font-size:15px;">Reference: <strong>${input.bookingRef}</strong></p>
      <p style="font-size:15px;">Service: <strong>${input.serviceName}</strong></p>
      <p style="font-size:15px;">Date &amp; time: <strong>${input.scheduledLabel}</strong></p>
    </div>`,
  });
}

export async function sendGiftCardEmail(input: {
  to: string;
  holderName: string;
  cardNumber: string;
  valueLabel: string;
  serviceName?: string;
  expiresLabel?: string;
}): Promise<EmailSendResult> {
  return sendEmail({
    to: input.to,
    subject: `Your Born Elite gift card (${input.cardNumber})`,
    text: `Hello ${input.holderName}, your Born Elite gift card code is ${input.cardNumber} worth ${input.valueLabel}${input.serviceName ? ` (${input.serviceName})` : ""}. Valid for one redemption${input.expiresLabel ? ` until ${input.expiresLabel}` : ""}.`,
    html: `<div style="font-family:system-ui,sans-serif;max-width:520px;margin:0 auto;padding:24px;color:#0b1320;">
      <p style="font-size:12px;font-weight:700;letter-spacing:0.12em;text-transform:uppercase;color:#856315;">${BRAND.name}</p>
      <h1 style="font-size:24px;margin:8px 0;">Your gift card</h1>
      <p style="font-size:15px;">Holder: <strong>${input.holderName}</strong></p>
      <p style="font-size:15px;">Value: <strong>${input.valueLabel}</strong>${input.serviceName ? ` (${input.serviceName})` : ""}</p>
      <p style="font-size:20px;font-weight:800;letter-spacing:0.08em;background:#002768;color:#d9b65f;border-radius:10px;padding:16px;text-align:center;">${input.cardNumber}</p>
      <p style="font-size:13px;color:#394455;">Single-use code. Do not share publicly.${input.expiresLabel ? ` Valid until ${input.expiresLabel}.` : ""}</p>
    </div>`,
  });
}
