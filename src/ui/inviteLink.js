const PARAM = 'join';

export function buildInviteLink(code) {
  return `${window.location.origin}/?${PARAM}=${encodeURIComponent(code)}`;
}

export function readInviteCode() {
  return new URLSearchParams(window.location.search).get(PARAM)?.trim().toUpperCase() || null;
}

export function clearInviteCode() {
  const url = new URL(window.location.href);
  url.searchParams.delete(PARAM);
  window.history.replaceState(null, '', url.pathname + url.search + url.hash);
}

export async function shareInviteLink(trip) {
  const url  = buildInviteLink(trip.inviteCode);
  const text = `Sumate a "${trip.name}" en Viajechucu`;
  if (navigator.share) {
    try { await navigator.share({ title: 'Viajechucu', text, url }); }
    catch (e) { if (e.name !== 'AbortError') throw e; }
    return 'shared';
  }
  await navigator.clipboard.writeText(url);
  return 'copied';
}
