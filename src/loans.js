// @ts-check
// Money borrowed from the three lenders (docs/design/loans.md). It keeps what
// is owed and when; program.js keeps the money itself. Every number is a guess.
import { YEAR_DAYS } from './colony.js';

// fee is a share of the amount, however long the loan runs. wait is how many
// days the money takes to come: 0 at once, 1 the next morning.
/** @type {Record<LenderId, Lender>} */
export const LENDERS = {
  fund: { amounts: [500, 1000], days: 14, fee: 0.03, confidence: 40, onlyLoan: false, wait: 1 },
  bank: { amounts: [1500, 3000], days: 28, fee: 0.06, confidence: 60, onlyLoan: true, wait: 3 },
  quick: {
    amounts: [1000, 2500, 5000],
    days: 14,
    fee: 0.25,
    confidence: 0,
    onlyLoan: false,
    wait: 0,
  },
};
export const LATE = {
  fee: 0.1, // added to what is left when a loan is not paid back on its day
  days: 7, // until it is due again
  confidence: -5,
  share: 0.5, // of donations and grants, which goes to the lender after the second time
  dollarsAPoint: 100, // owed when the year ends, for each point of confidence lost
  warning: 3, // days before a loan is due that the player is warned
};
/**
 * @param {LenderId} lender
 * @param {number} amount
 */
export const toPayBack = (lender, amount) => Math.round(amount * (1 + LENDERS[lender].fee));

export function createLoans() {
  /** @type {Loan[]} */
  const open = [];
  /** @param {Loan} loan */
  const close = loan => open.splice(open.indexOf(loan), 1);

  return {
    open,
    owed: () => open.reduce((sum, loan) => sum + loan.owed, 0),
    // Why a lender says no today, or null if they would lend.
    /**
     * @param {LenderId} id
     * @param {number} day
     * @param {number} confidence
     * @returns {'open' | 'year' | 'confidence' | 'other' | null}
     */
    refusal(id, day, confidence) {
      const { days, onlyLoan, confidence: needed } = LENDERS[id];
      if (open.some(loan => loan.lender === id)) return 'open';
      if (day + days > YEAR_DAYS) return 'year';
      if (confidence < needed) return 'confidence';
      if (onlyLoan && open.length) return 'other';
      return null;
    },
    // Returns the money that comes at once.
    /**
     * @param {LenderId} lender
     * @param {number} amount
     * @param {number} day
     */
    borrow(lender, amount, day) {
      const { days, wait } = LENDERS[lender];
      open.push({
        lender,
        owed: toPayBack(lender, amount),
        due: day + days,
        coming: wait ? amount : 0,
        comes: day + wait,
        missed: 0,
      });
      return wait ? 0 : amount;
    },
    // Money that has come by the morning of this day.
    /** @param {number} day */
    arrivals(day) {
      let sum = 0;
      for (const loan of open)
        if (loan.coming && day >= loan.comes) {
          sum += loan.coming;
          loan.coming = 0;
        }
      return sum;
    },
    // The part of donations or a grant that goes to a lender who was not paid twice.
    /** @param {number} income */
    claim(income) {
      let left = income * LATE.share;
      const start = left;
      for (const loan of [...open]) {
        if (loan.missed < 2) continue;
        const part = Math.min(left, loan.owed);
        loan.owed -= part;
        left -= part;
        if (loan.owed < 0.5) close(loan);
      }
      return start - left;
    },
    // Pays a loan back early, for the same fee.
    /** @param {Loan} loan */
    settle(loan) {
      close(loan);
      return loan.owed;
    },
    // At the end of a day: collects what is due from this much money. Returns
    // what was taken and what became of each loan that was due.
    /**
     * @param {number} day
     * @param {number} money
     */
    collect(day, money) {
      /** @type {{ loan: Loan, paid: boolean }[]} */
      const results = [];
      let taken = 0;
      for (const loan of [...open]) {
        if (day < loan.due || loan.missed >= 2) continue;
        const part = Math.min(money - taken, loan.owed),
          paid = part === loan.owed;
        taken += part;
        loan.owed -= part;
        if (paid) close(loan);
        else {
          loan.missed++;
          loan.owed = Math.round(loan.owed * (1 + LATE.fee));
          loan.due = day + LATE.days;
        }
        results.push({ loan, paid });
      }
      return { taken, results };
    },
    // On the last day of the year every lender takes what they can, due or not.
    // Returns what was taken; owed() is what is left.
    /** @param {number} money */
    collectAll(money) {
      let left = money;
      for (const loan of [...open]) {
        const part = Math.min(left, loan.owed);
        loan.owed -= part;
        left -= part;
        if (loan.owed < 0.5) close(loan);
      }
      return money - left;
    },
    // confidence lost for what is owed when the year ends
    pointsLost: () =>
      Math.ceil(open.reduce((sum, loan) => sum + loan.owed, 0) / LATE.dollarsAPoint),
    // loans the player should be warned about on the morning of this day
    /** @param {number} day */
    dueSoon: day => open.filter(loan => loan.missed < 2 && loan.due - day === LATE.warning),
  };
}
