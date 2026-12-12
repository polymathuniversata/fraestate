import test from "node:test";
import assert from "node:assert/strict";
import { underwrite } from "../underwrite.mjs";

const baseInput = {
  rentRoll: { annualGrossRent: 120000 },
  expenses: { annual: 40000 },
  comps: { capRate: 0.07 },
};

test("DSCR is net rent divided by annual debt service", () => {
  const { result } = underwrite({
    ...baseInput,
    loan: { annualDebtService: 50000 },
  });
  assert.equal(result.netRent, 80000);
  assert.equal(result.annualDebtService, 50000);
  assert.equal(result.dscr, 1.6);
  assert.equal(result.risks.includes("DSCR below 1.2"), false);
});

test("DSCR below 1.2 adds a risk note", () => {
  const { result } = underwrite({
    ...baseInput,
    loan: { annualDebtService: 80000 },
  });
  assert.equal(result.dscr, 1);
  assert.equal(result.risks.includes("DSCR below 1.2"), true);
});

test("DSCR is null when there is no debt service", () => {
  const { result } = underwrite(baseInput);
  assert.equal(result.dscr, null);
  assert.equal(result.annualDebtService, null);
  assert.equal(result.risks.includes("No loan debt service; DSCR not calculated"), true);
  assert.equal(result.sources.includes("loan.annualDebtService"), false);
});

test("DSCR is null when debt service is zero or negative", () => {
  for (const annualDebtService of [0, -1000]) {
    const { result } = underwrite({
      ...baseInput,
      loan: { annualDebtService },
    });
    assert.equal(result.dscr, null);
  }
});

test("value range uses net rent over cap rate plus and minus one point", () => {
  const { result } = underwrite(baseInput);
  // 80000 / 0.08 = 1,000,000 and 80000 / 0.06 = 1,333,333.33
  assert.deepEqual(result.valueRange, { low: 1000000, high: 1333333 });
});

test("value range falls back to the 7.2% demo cap rate", () => {
  const { result } = underwrite({
    rentRoll: baseInput.rentRoll,
    expenses: baseInput.expenses,
  });
  // 80000 / 0.082 = 975,609.76 and 80000 / 0.062 = 1,290,322.58
  assert.deepEqual(result.valueRange, { low: 975610, high: 1290323 });
  assert.equal(result.risks.includes("No comparable cap rate; used 7.2% demo"), true);
});

test("value range has no high end when the cap rate is not above the band", () => {
  const { result } = underwrite({
    ...baseInput,
    comps: { capRate: 0.01 },
  });
  assert.equal(result.valueRange.low, 4000000); // 80000 / 0.02
  assert.equal(result.valueRange.high, null);
});

test("a negative net rent never gives a negative value", () => {
  const { result } = underwrite({
    rentRoll: { annualGrossRent: 30000 },
    expenses: { annual: 40000 },
    comps: { capRate: 0.07 },
  });
  assert.equal(result.netRent, -10000);
  assert.deepEqual(result.valueRange, { low: 0, high: 0 });
  assert.equal(result.risks.includes("Expenses meet or exceed gross rent"), true);
});

test("gross rent and expenses are required numbers", () => {
  assert.match(underwrite({}).error, /annualGrossRent and expenses\.annual/);
  assert.match(
    underwrite({ rentRoll: { annualGrossRent: "abc" }, expenses: { annual: 1 } }).error,
    /must be numbers/,
  );
  assert.match(
    underwrite({ rentRoll: { annualGrossRent: 1 } }).error,
    /must be numbers/,
  );
});

test("numeric strings are accepted", () => {
  const { result } = underwrite({
    rentRoll: { annualGrossRent: "120000" },
    expenses: { annual: "40000" },
    comps: { capRate: "0.07" },
    loan: { annualDebtService: "50000" },
  });
  assert.equal(result.netRent, 80000);
  assert.equal(result.dscr, 1.6);
});

test("sources list only the fields that were used", () => {
  const { result } = underwrite(baseInput);
  assert.deepEqual(result.sources, [
    "rentRoll.annualGrossRent",
    "expenses.annual",
    "comps.capRate",
  ]);
});
