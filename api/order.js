export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).end('Method Not Allowed');
  }

  try {
    const data = req.body;

    const fields = data?.data?.fields || [];
    const getValue = (label) => {
      const field = fields.find(f => f.label?.toLowerCase().includes(label.toLowerCase()));
      return field?.value || field?.options?.map(o => o.text).join(', ') || '—';
    };

    const rows = fields.map(f => {
      const val = Array.isArray(f.options)
        ? f.options.map(o => o.text).join(', ')
        : f.value || '—';
      return `<tr><td style="padding:6px 12px;border-bottom:1px solid #eee;color:#666">${f.label}</td><td style="padding:6px 12px;border-bottom:1px solid #eee;font-weight:500">${val}</td></tr>`;
    }).join('');

    await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        from: 'Sipariş <onboarding@resend.dev>',
        to: 'selmanurkeskin@gmail.com',
        subject: `Yeni Sipariş — ${getValue('marka') || getValue('ad')}`,
        html: `
          <div style="font-family:sans-serif;max-width:600px;margin:0 auto">
            <h2 style="color:#361528">Yeni Web Sitesi Siparişi</h2>
            <table style="width:100%;border-collapse:collapse">
              ${rows}
            </table>
            <p style="color:#999;font-size:12px;margin-top:24px">
              Tally form verisi — ${new Date().toLocaleString('tr-TR')}
            </p>
          </div>
        `,
      }),
    });

    return res.status(200).json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: e.message });
  }
}
