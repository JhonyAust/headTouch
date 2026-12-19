const env = require("../../config/env");
const { escapeHtml } = require("../../core/validate");

/** Brevo's HTTPS API is used because Render blocks outgoing SMTP. */
async function sendEmail(to, subject, htmlContent) {
  const sender = { name: "HeadTouch", email: env.brevo.sender };
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { accept: "application/json", "content-type": "application/json", "api-key": env.brevo.apiKey },
    body: JSON.stringify({ sender, replyTo: sender, to: [{ email: to }], subject, htmlContent }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Brevo HTTP ${response.status}: ${(await response.text()).slice(0, 200)}`);
}

const layout = (title, body) => `<!DOCTYPE html>
<html lang="en">
<head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head>
<body style="margin:0;padding:24px 12px;background:#f4f5f7;font-family:Arial,Helvetica,sans-serif;color:#1f2937;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border:1px solid #e5e7eb;border-radius:8px;">
      <tr><td style="background:#11224D;border-radius:8px 8px 0 0;padding:24px 32px;color:#ffffff;font-size:20px;font-weight:bold;">HeadTouch</td></tr>
      <tr><td style="padding:32px;font-size:15px;line-height:1.6;">
        <h1 style="margin:0 0 16px;font-size:20px;color:#11224D;">${title}</h1>
        ${body}
      </td></tr>
      <tr><td style="padding:16px 32px;border-top:1px solid #e5e7eb;font-size:12px;color:#6b7280;">HeadTouch, Dhaka, Bangladesh</td></tr>
    </table>
  </td></tr></table>
</body></html>`;

const sendResetEmail = (user, link) =>
  sendEmail(
    user.email,
    "Reset your HeadTouch password",
    layout(
      "Reset your password",
      `<p>Hello ${escapeHtml(user.userName || "there")},</p>
       <p>We received a request to reset the password for your HeadTouch account. This link works for 1 hour.</p>
       <p style="margin:28px 0;"><a href="${link}" style="background:#EE751A;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 28px;border-radius:6px;display:inline-block;">Reset password</a></p>
       <p style="font-size:13px;color:#6b7280;">If the button does not work, open this address:<br><span style="word-break:break-all;">${link}</span></p>
       <p style="font-size:13px;color:#6b7280;">If you did not ask for this, you can ignore this email.</p>`
    )
  );

const sendPasswordChangedEmail = (user) =>
  sendEmail(
    user.email,
    "Your HeadTouch password was changed",
    layout(
      "Your password was changed",
      `<p>Hello ${escapeHtml(user.userName || "there")},</p>
       <p>The password for your HeadTouch account was just changed. You can now sign in with the new one.</p>
       <p>If this was not you, reply to this email straight away.</p>`
    )
  );

module.exports = { sendResetEmail, sendPasswordChangedEmail };
