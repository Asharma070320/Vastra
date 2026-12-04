/** Why a new MPIN cannot be used, or null when it is fine. */
export function newMpinProblem(current: string, next: string): string | null {
  if (!/^\d{6}$/.test(next)) {
    return 'The MPIN must be 6 digits';
  }
  if (next === current) {
    return 'The new MPIN must be different from the current one';
  }
  if (/^(\d)\1{5}$/.test(next)) {
    return 'Do not use the same digit six times';
  }
  const digits = [...next].map(Number);
  const step = digits[1] - digits[0];
  if (
    Math.abs(step) === 1 &&
    digits.every((d, i) => i === 0 || d - digits[i - 1] === step)
  ) {
    return 'Do not use digits in a row, like 123456';
  }
  return null;
}
