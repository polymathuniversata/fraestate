// The demo offering. Testnet only. One place for every price and term.
// A real product quotes the rate from the bank or the payment provider, several
// times a day. This one number is a fixed demo rate, and every screen says so.

export const OFFERING = "Sinza 2-bedroom flat (demo), Dar es Salaam";

export const TZS_PER_USDC = 2600; // demo rate
export const UNIT_TZS = 10000; // one unit: the smallest ticket a person can buy
export const FLAT_VALUE_TZS = 200_000_000; // demo flat price: a two-bedroom in Sinza
export const TOTAL_UNITS = FLAT_VALUE_TZS / UNIT_TZS; // 20,000 units in one flat
export const UNIT_USDC = "3.85"; // 10,000 TZS at the demo rate, rounded to the cent
export const UNITS_PER_TICKET = 1;

export const GAS_FLOAT = "0.05"; // USDC left in the buyer's wallet for the deposit fee
export const RENT_PER_UNIT_TZS = 60; // 0.6% a month = 7.2% a year gross; the flat rents for 1,200,000 TZS a month

export const ISSUER_UNITS = 1; // the unit the issuer keeps; the first mint creates token 0
export const TOKEN_ID = "0";
export const METADATA_URI = "ipfs://fraestate-sinza-demo/{id}.json";
