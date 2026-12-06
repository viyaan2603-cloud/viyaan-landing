// Instant phone alert to the owner through a Telegram bot (free, push notification).
// Server only. The token never reaches the browser. A failure here must never break saving an enquiry.
export async function notifyOwner(message: string): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  const chat = process.env.TELEGRAM_CHAT_ID;
  if (!token || !chat) return false;
  try {
    const res = await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      // No parse_mode: visitor text is sent as plain text, so nothing in it can change the formatting or links.
      body: JSON.stringify({ chat_id: chat, text: message.slice(0, 3500), disable_web_page_preview: true }),
      signal: AbortSignal.timeout(3000),
    });
    return res.ok;
  } catch {
    return false;
  }
}
