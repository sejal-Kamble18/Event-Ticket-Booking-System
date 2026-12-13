import { brand } from '../config/brand';

export function formatInr(value: string | number | undefined): string {
  if (value === undefined || value === null || value === '') return '₹0';
  const amount = Number(value);
  if (!Number.isFinite(amount)) return `₹${String(value)}`;
  const hasDecimals = Math.round(amount * 100) % 100 !== 0;
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    minimumFractionDigits: hasDecimals ? 2 : 0,
    maximumFractionDigits: hasDecimals ? 2 : 0,
  }).format(amount);
}

export function formatEventDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  const datePart = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
  const timePart = new Intl.DateTimeFormat('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
    hour12: true,
  }).format(date);
  return `${datePart} · ${timePart}`;
}

export function toDateTimeLocalValue(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return '';
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getCategoryGradient(category: string): string {
  const normalized = category.toLowerCase();
  if (normalized.includes('music') || normalized.includes('concert')) {
    return 'from-[#0A1628] via-[#243B5C] to-[#C98F00]';
  }
  if (normalized.includes('comedy') || normalized.includes('culture') || normalized.includes('art')) {
    return 'from-[#0A1628] via-[#6C4B00] to-[#F5B800]';
  }
  if (normalized.includes('tech') || normalized.includes('idea') || normalized.includes('conference')) {
    return 'from-[#0A1628] via-[#243B5C] to-[#0A1628]';
  }
  if (normalized.includes('food') || normalized.includes('drink')) {
    return 'from-[#2E2012] via-[#C98F00] to-[#0A1628]';
  }
  return 'from-[#0A1628] via-[#243B5C] to-[#0A1628]';
}

export function downloadTicketPass(ticket: {
  bookingId: string;
  eventName: string;
  startsAt: string;
  venue: string;
  city: string;
  tickets: number;
  totalPriceInr: string;
  status: string;
  attendeeName?: string;
}): void {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Ticket Pass - ${escapeHtml(ticket.bookingId)}</title>
<style>
  body { font-family: system-ui, -apple-system, sans-serif; background: #fbfaf7; color: #17201f; padding: 40px; }
  .card { max-width: 640px; margin: 0 auto; background: #fff; border: 1px solid #d9d6ce; border-radius: 20px; overflow: hidden; }
  .head { background: #0A1628; color: #fff; padding: 28px 32px; border-bottom: 4px solid #F5B800; }
  .eyebrow { font-family: monospace; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; opacity: 0.8; margin: 0 0 8px; }
  h1 { margin: 0; font-size: 26px; }
  .body { padding: 28px 32px; display: grid; gap: 16px; }
  .row { display: flex; justify-content: space-between; border-bottom: 1px solid #f1eee8; padding-bottom: 12px; }
  .label { color: #5c6665; font-size: 13px; }
  .val { font-weight: 700; font-size: 14px; }
</style>
</head>
<body>
  <div class="card">
    <div class="head">
      <p class="eyebrow">${escapeHtml(brand.name)} · Official Ticket Pass</p>
      <h1>${escapeHtml(ticket.eventName)}</h1>
    </div>
    <div class="body">
      <div class="row"><span class="label">Booking ID</span><span class="val">${escapeHtml(ticket.bookingId)}</span></div>
      <div class="row"><span class="label">Status</span><span class="val">${escapeHtml(ticket.status)}</span></div>
      ${ticket.attendeeName ? `<div class="row"><span class="label">Attendee</span><span class="val">${escapeHtml(ticket.attendeeName)}</span></div>` : ''}
      <div class="row"><span class="label">Date & Time</span><span class="val">${escapeHtml(formatEventDate(ticket.startsAt))}</span></div>
      <div class="row"><span class="label">Venue</span><span class="val">${escapeHtml(ticket.venue)}, ${escapeHtml(ticket.city)}</span></div>
      <div class="row"><span class="label">Tickets</span><span class="val">${ticket.tickets}</span></div>
      <div class="row"><span class="label">Total Amount</span><span class="val">${escapeHtml(formatInr(ticket.totalPriceInr))}</span></div>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `ticket-${ticket.bookingId}.html`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function escapeHtml(text: string): string {
  return text
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

