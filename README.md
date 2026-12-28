# UAE cafe lease check

A free, rough cash check for people about to sign a cafe or restaurant lease in the UAE: https://p32929.github.io/uae-cafe-lease-check/

It shows the cash left each month for a year and the lowest month. One static page: no tracking, no outside scripts, nothing sent or saved. Planning aid, not financial or legal advice.

- `index.html` page and text, `calc.js` the sums, `page.js` the form and the result
- `node test.js` runs the checks (a case worked out by hand, every cheque plan, wrong inputs)

## Compared with the paid workbook

Made-up cafes, 28 December 2026, the same inputs in both. Amounts in AED; M0 is signing day. The workbook's formulas were run with HyperFormula.

| Case | Lowest: page | Lowest: workbook | After month 12: page | After month 12: workbook | Largest gap in any month |
|---|---|---|---|---|---|
| Small coffee shop | 62,930 in M2 | 62,930 in M2 | 179,955 | 179,955 | 0.00 |
| One cheque a year | -30,170 in M3 | -30,170 in M3 | 365,659 | 365,659 | 0.00 |
| Twelve cheques | 176,180 in M4 | 176,180 in M4 | 500,508 | 500,508 | 0.00 |
| Opens at once | 100,655 in M0 | 100,655 in M0 | 433,385 | 433,385 | 0.00 |
| Busy restaurant, six cheques | 403,780 in M5 | 403,780 in M5 | 1,209,130 | 1,209,130 | 0.00 |
| Too few guests, three cheques | -47,245 in M12 | -47,245 in M12 | -47,245 | -47,245 | 0.00 |
| VAT registered, big fit-out | 109,850 in M4 | 109,850 in M4 | 379,510 | 379,510 | 0.00 |
| VAT registered, small fit-out, busy | 131,080 in M1 | 131,080 in M1 | 1,212,530 | 1,165,130 | 47400.00 |
| Two rent-free months | 108,311 in M4 | 139,811 in M4 | 365,659 | 397,159 | 31500.00 |

Why the last two differ:
- **VAT:** the page does not work out VAT payments; the workbook does. With a big fit-out, the VAT paid on it covered the first year, so nothing differed. With a small fit-out, AED 47,400 was due.
- **Rent-free months:** the workbook takes them off the first cheque; the page has no field for them.

The workbook is a separate, paid product by the same maker and is not in this repository.
