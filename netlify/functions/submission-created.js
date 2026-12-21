// Sends a branded acknowledgement email to the customer whenever a Netlify
// form (website-enquiry or transport-quote) is submitted.
// Requires RESEND_API_KEY in Netlify environment variables, with the
// meharajourneys.com.au domain verified in Resend.
exports.handler = async (event) => {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    console.log('RESEND_API_KEY not set; skipping acknowledgement email.');
    return { statusCode: 200, body: 'skipped: no api key' };
  }

  let payload;
  try {
    payload = JSON.parse(event.body).payload;
  } catch (e) {
    return { statusCode: 400, body: 'bad payload' };
  }

  const data = payload.data || {};
  const email = (data.email || '').trim();
  if (!email) return { statusCode: 200, body: 'skipped: no email' };

  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  }[c]));
  const firstName = (data.name || '').trim().split(/\s+/)[0];
  const greeting = firstName ? `Hi ${esc(firstName)},` : 'Hi there,';
  const isTransport = payload.form_name === 'transport-quote';
  const subject = isTransport
    ? 'Thank you — we received your transport enquiry | Mehara Journeys'
    : 'Thank you — we received your Sri Lanka enquiry | Mehara Journeys';
  const what = isTransport ? 'transport enquiry' : 'enquiry';

  const text = [
    firstName ? `Hi ${firstName},` : 'Hi there,',
    '',
    `Thank you for choosing Mehara Journeys. We have received your ${what}, and one of our agents will be contacting you as soon as possible.`,
    '',
    'If you need us sooner, message us on WhatsApp at +61 494 802 026.',
    '',
    'Warm regards,',
    'Mehara Journeys',
    'Sri Lanka. Authentically Yours.',
    'meharajourneys.com.au',
  ].join('\n');

  const html = `<!doctype html>
<html><body style="margin:0;padding:0;background:#f4ead8;font-family:Georgia,'Times New Roman',serif;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f4ead8;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#fffaf1;border-radius:16px;overflow:hidden;">
        <tr><td style="background:#173f3a;padding:28px 32px;text-align:center;">
          <img src="https://meharajourneys.com.au/assets/img/elephant-mark.png" alt="Mehara Journeys" width="72" style="display:block;margin:0 auto 10px;">
          <div style="color:#fffaf1;font-size:24px;letter-spacing:2px;">MEHARA JOURNEYS</div>
          <div style="color:#efb94f;font-size:12px;letter-spacing:3px;margin-top:6px;">SRI LANKA. AUTHENTICALLY YOURS.</div>
        </td></tr>
        <tr><td style="padding:32px;color:#173f3a;font-size:16px;line-height:1.6;">
          <p style="margin:0 0 16px;">${greeting}</p>
          <p style="margin:0 0 16px;">Thank you for choosing <strong>Mehara Journeys</strong>. We have received your ${what}, and one of our agents will be contacting you as soon as possible.</p>
          <p style="margin:0 0 24px;">In the meantime, if you would like to reach us sooner, message us on WhatsApp.</p>
          <p style="margin:0 0 28px;text-align:center;">
            <a href="https://wa.me/61494802026" style="display:inline-block;background:#c85e3e;color:#ffffff;text-decoration:none;padding:12px 28px;border-radius:999px;font-family:Arial,sans-serif;font-weight:bold;font-size:15px;">WhatsApp +61 494 802 026</a>
          </p>
          <p style="margin:0;">Warm regards,<br>Mehara Journeys<br>
          <a href="https://meharajourneys.com.au" style="color:#c85e3e;">meharajourneys.com.au</a></p>
        </td></tr>
        <tr><td style="background:#173f3a;padding:16px 32px;text-align:center;color:#f4ead8;font-size:12px;font-family:Arial,sans-serif;">
          Tailor-made private-driver Sri Lanka tours for Australian travellers
        </td></tr>
      </table>
    </td></tr>
  </table>
</body></html>`;

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      from: 'Mehara Journeys <hello@meharajourneys.com.au>',
      to: [email],
      reply_to: 'hello@meharajourneys.com.au',
      subject,
      text,
      html,
    }),
  });

  if (!res.ok) {
    console.log('Resend error', res.status, await res.text());
    return { statusCode: 200, body: 'email failed, logged' };
  }
  return { statusCode: 200, body: 'acknowledgement sent' };
};
