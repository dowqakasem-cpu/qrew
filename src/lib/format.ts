const nf = new Intl.NumberFormat("ar-QA-u-nu-latn");

export function qar(n: number) {
  return `${nf.format(n)} ر.ق`;
}

export function num(n: number) {
  return nf.format(n);
}

export function ago(ts: number) {
  const m = Math.max(1, Math.round((Date.now() - ts) / 60000));
  if (m < 60) return `منذ ${nf.format(m)} دقيقة`;
  const h = Math.round(m / 60);
  if (h < 24) return `منذ ${nf.format(h)} ساعة`;
  const d = Math.round(h / 24);
  return `منذ ${nf.format(d)} يوم`;
}
