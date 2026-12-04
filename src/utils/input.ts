/** Keeps digits only, e.g. for HSN code or quantities. */
export function digitsOnly(text: string): string {
  return text.replace(/\D/g, '');
}

/** Keeps digits and at most one decimal point, e.g. for prices. */
export function decimalOnly(text: string): string {
  const cleaned = text.replace(/[^0-9.]/g, '');
  const firstDot = cleaned.indexOf('.');
  if (firstDot === -1) {
    return cleaned;
  }
  return (
    cleaned.slice(0, firstDot + 1) +
    cleaned.slice(firstDot + 1).replace(/\./g, '')
  );
}
