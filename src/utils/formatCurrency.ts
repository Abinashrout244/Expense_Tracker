export function formatCurrency(
  amount: number | string,
  symbol: string,
  options?: Intl.NumberFormatOptions,
) {
  const num = typeof amount === "string" ? Number(amount) : amount;
  if (Number.isNaN(num)) return `${symbol}${amount}`;
  const fmtOptions = options || { maximumFractionDigits: 2 };
  return `${symbol}${num.toLocaleString(undefined, fmtOptions)}`;
}

export default formatCurrency;
