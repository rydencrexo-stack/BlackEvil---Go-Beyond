export function downloadCsv(filename: string, rows: Record<string, string | number | boolean | undefined>[]) {
  if (rows.length === 0) return;
  const headers = Object.keys(rows[0]);
  const escape = (val: string | number | boolean | undefined) => {
    const s = String(val ?? '');
    if (s.includes(',') || s.includes('"') || s.includes('\n')) {
      return `"${s.replace(/"/g, '""')}"`;
    }
    return s;
  };
  const csv = [
    headers.join(','),
    ...rows.map((row) => headers.map((h) => escape(row[h])).join(',')),
  ].join('\n');

  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function downloadHtmlReport(title: string, subtitle: string, sections: { heading: string; rows: [string, string][] }[]) {
  const esc = (str: string) =>
    str
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');

  const bodyHtml = sections
    .map(
      (sec) => `
      <section style="margin-top:24px;">
        <h2 style="font-size:15px;letter-spacing:0.04em;text-transform:uppercase;color:#e11d48;border-bottom:1px solid #262936;padding-bottom:6px;margin-bottom:12px;">${esc(sec.heading)}</h2>
        <table style="width:100%;border-collapse:collapse;font-size:13px;">
          ${sec.rows
            .map(
              ([k, v]) =>
                `<tr><td style="padding:8px 0;color:#858797;width:32%;border-bottom:1px solid #1f222d;">${esc(k)}</td><td style="padding:8px 0;color:#f8fafc;border-bottom:1px solid #1f222d;font-family:ui-monospace,monospace;">${esc(v)}</td></tr>`,
            )
            .join('')}
        </table>
      </section>`,
    )
    .join('');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>${esc(title)} — BLACKEVIL Report</title>
</head>
<body style="margin:0;padding:40px;background:#08090d;color:#f8fafc;font-family:system-ui,-apple-system,sans-serif;">
  <div style="max-width:860px;margin:0 auto;background:#15161d;border:1px solid #232531;border-radius:10px;padding:32px;">
    <div style="display:flex;justify-content:space-between;align-items:flex-start;border-bottom:1px solid #232531;padding-bottom:20px;">
      <div>
        <div style="font-size:11px;letter-spacing:0.18em;color:#e11d48;font-weight:700;">BLACKEVIL · GO BEYOND THIS.</div>
        <h1 style="margin:8px 0 4px;font-size:24px;">${esc(title)}</h1>
        <p style="margin:0;color:#858797;font-size:13px;">${esc(subtitle)}</p>
      </div>
      <div style="font-size:12px;color:#858797;text-align:right;font-family:ui-monospace,monospace;">
        Executive Report<br/>${new Date().toISOString().slice(0, 19).replace('T', ' ')} UTC
      </div>
    </div>
    ${bodyHtml}
    <p style="margin-top:32px;font-size:11px;color:#858797;border-top:1px solid #232531;padding-top:14px;">
      BLACKEVIL — Cyber Defence Intelligence Platform.
    </p>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${title.toLowerCase().replace(/[^a-z0-9]+/g, '-')}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
