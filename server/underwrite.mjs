// DSCR and value-range math for POST /ai/underwrite.
// Kept apart from the Express app so the numbers can be tested without a server.

export const DEFAULT_CAP_RATE = 0.072;
export const CAP_RATE_BAND = 0.01;

export function numberOrNull(value) {
  if (value === undefined || value === null || value === "") return null;
  const number = Number(value);
  return Number.isFinite(number) ? number : null;
}

export function underwrite({ rentRoll, expenses, comps, loan }) {
  const grossRent = numberOrNull(rentRoll?.annualGrossRent);
  const annualExpenses = numberOrNull(expenses?.annual);
  if (grossRent === null || annualExpenses === null) {
    return {
      error: "rentRoll.annualGrossRent and expenses.annual must be numbers",
    };
  }

  const suppliedCapRate = numberOrNull(comps?.capRate);
  const capRate = suppliedCapRate ?? DEFAULT_CAP_RATE;
  const annualDebtService = numberOrNull(loan?.annualDebtService);
  const netRent = grossRent - annualExpenses;
  const dscr =
    annualDebtService !== null && annualDebtService > 0
      ? netRent / annualDebtService
      : null;
  const valueLow = capRate > 0 ? netRent / (capRate + CAP_RATE_BAND) : null;
  const valueHigh =
    capRate > CAP_RATE_BAND ? netRent / (capRate - CAP_RATE_BAND) : null;

  const risks = [];
  if (grossRent <= 0) risks.push("No rent roll provided");
  if (annualExpenses >= grossRent) {
    risks.push("Expenses meet or exceed gross rent");
  }
  if (suppliedCapRate === null) {
    risks.push("No comparable cap rate; used 7.2% demo");
  }
  if (dscr === null) {
    risks.push("No loan debt service; DSCR not calculated");
  } else if (dscr < 1.2) {
    risks.push("DSCR below 1.2");
  }

  const sources = [
    "rentRoll.annualGrossRent",
    "expenses.annual",
    "comps.capRate",
  ];
  if (annualDebtService !== null) sources.push("loan.annualDebtService");

  return {
    result: {
      grossRent,
      annualExpenses,
      netRent,
      annualDebtService,
      dscr,
      valueRange: {
        low: valueLow === null ? null : Math.max(0, Math.round(valueLow)),
        high: valueHigh === null ? null : Math.max(0, Math.round(valueHigh)),
      },
      risks,
      sources,
    },
  };
}
