import { Webhook } from "https://esm.sh/standardwebhooks@1.0.0";

const hookSecret = Deno.env.get("SEND_SMS_HOOK_SECRET");
const smsugKey = Deno.env.get("SMSUG_KEY");

function jsonError(message: string, status: number) {
  return new Response(JSON.stringify({ error: message }), {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") {
    return jsonError("Method not allowed", 405);
  }

  if (!hookSecret || !smsugKey) {
    console.error("SMS hook configuration is incomplete.");
    return jsonError("SMS service is not configured", 500);
  }

  const payload = await req.text();

  let event: { user?: { phone?: string }; sms?: { otp?: string } };
  try {
    const secret = hookSecret.replace(/^v1,whsec_/, "");
    const webhook = new Webhook(secret);
    event = webhook.verify(payload, Object.fromEntries(req.headers)) as typeof event;
  } catch (_error) {
    return jsonError("Invalid webhook signature", 401);
  }

  const phone = event.user?.phone;
  const otp = event.sms?.otp;

  if (!phone || !otp) {
    return jsonError("Missing phone number or OTP", 400);
  }

  // Balmart currently serves Uganda. SMSUG examples use local 07xxxxxxxx format.
  const ugandaPhone = phone.replace(/^\+256/, "0");
  if (!/^07[0--9]{8}$/.test(ugandaPhone)) {
    return jsonError("Only valid Ugandan mobile numbers are supported", 400);
  }

  const message = `Your Balmart verification code is ${otp}. Do not share this code with anyone.`;

  try {
    const smsResponse = await fetch("https://app.sms.ug/api/sms", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${smsugKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        message,
        contacts: [ugandaPhone],
      }),
    });

    if (!smsResponse.ok) {
      const providerMessage = await smsResponse.text();
      console.error("SMSUG rejected the OTP message:", smsResponse.status, providerMessage);
      return jsonError("SMS provider failed to send the verification code", 502);
    }

    // Supabase Auth treats an empty HTTP 200 response as successful delivery.
    return new Response(null, { status: 200 });
  } catch (error) {
    console.error("SMSUG request failed:", error);
    return jsonError("Unable to reach SMS provider", 502);
  }
});
