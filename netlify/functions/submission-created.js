// Sends an acknowledgement email to the customer whenever a Netlify form
// (website-enquiry or transport-quote) is submitted.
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

  const firstName = (data.name || '').trim().split(/\s+/)[0];
  const greeting = firstName ? `Hi ${firstName},` : 'Hi there,';
  const isTransport = payload.form_name === 'transport-quote';
  const subject = isTransport
    ? 'We received your transport enquiry — Mehara Journeys'
    : 'We received your Sri Lanka enquiry — Mehara Journeys';
  const what = isTransport ? 'transport enquiry' : 'enquiry';

  const text = [
    greeting,
    '',
    `Thank you for contacting Mehara Journeys. We have received your ${what} and will get back to you shortly with the next steps.`,
    '',
    'If you need us sooner, message us on WhatsApp at +61 494 802 026.',
    '',
    'Warm regards,',
    'Mehara Journeys',
    'Tailor-made Sri Lanka tours for Australian travellers',
    'meharajourneys.com.au',
  ].join('\n');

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
    }),
  });

  if (!res.ok) {
    console.log('Resend error', res.status, await res.text());
    return { statusCode: 200, body: 'email failed, logged' };
  }
  return { statusCode: 200, body: 'acknowledgement sent' };
};
