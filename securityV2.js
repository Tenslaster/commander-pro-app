export function securityV2Device(row, t) {
  const fields = [row.os || row.device, row.os_ver, row.model, row.player];
  const seen = new Set();
  const label = fields.filter((field) => {
    if (typeof field !== 'string' || !field.trim()) return false;
    const key = field.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).join(' · ');
  return label || t('securityV2.deviceUnknown');
}

export function applySecurityV2Page(previous, page, offset) {
  if (offset === 0) return page;
  if (!previous || page.updated !== previous.updated) return null;
  return {
    ...page,
    people: [...(previous.people || []), ...(page.people || [])],
    unmatched: [...(previous.unmatched || []), ...(page.unmatched || [])],
    double_groups: [...(previous.double_groups || []), ...(page.double_groups || [])],
    pending_matches: [...(previous.pending_matches || []), ...(page.pending_matches || [])],
  };
}
