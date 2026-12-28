// The sums of the free check. No page code here, so test.js can run it in Node.
(function (root) {
  'use strict';
  const MONEY = [
    // id, name, lowest, highest, 0 allowed, message when the number is out of range
    ['cash', 'Cash you have now', 0, 1e8, true, 'use an amount from 0 to 100,000,000.'],
    ['sign', 'Costs on signing day', 0, 1e7, true, 'use an amount from 0 to 10,000,000.'],
    ['open', 'Costs before opening', 0, 5e7, true, 'use an amount from 0 to 50,000,000.'],
    ['rent', 'Rent for 12 months', 5000, 5e7, false, 'use the rent for a full year, from 5,000 to 50,000,000. Not the rent of one month.'],
    ['shut', 'Monthly costs before opening', 0, 1e7, true, 'use an amount from 0 to 10,000,000.'],
    ['run', 'Monthly costs once open', 1000, 1e7, false, 'use all costs of one month, from 1,000 to 10,000,000.'],
    ['sales', 'Money from guests per month', 1000, 1e7, true, 'use the money of a whole month, from 1,000 to 10,000,000, or 0. Not guests, and not one day.'],
  ];

  // Takes the text of every field. Gives {ok, values, errors}; errors has one message per bad field.
  function read(raw) {
    const values = {}, errors = {};
    for (const [id, name, min, max, zero, range] of MONEY) {
      const t = String(raw[id] ?? '').trim();
      if (!t) errors[id] = name + ' is empty. Write an amount' + (zero ? ', or 0 if there is none.' : '.');
      else if (/^-/.test(t)) errors[id] = name + ' cannot be below 0.';
      else if (!/^(\d+|\d{1,3}(,\d{3})+)(\.\d{1,2})?$/.test(t)) errors[id] = name + ' is not a clear number. Use digits only, like 180000 or 180,000.';
      else {
        const n = Number(t.replace(/,/g, ''));
        if ((n < min && !(zero && n === 0)) || n > max) errors[id] = name + ' looks wrong: ' + range;
        else values[id] = n;
      }
    }
    const c = String(raw.cheques ?? '').trim(), b = String(raw.build ?? '').trim();
    if (!['1', '2', '3', '4', '6', '12'].includes(c)) errors.cheques = 'Choose the number of rent cheques: 1, 2, 3, 4, 6 or 12.';
    else values.cheques = Number(c);
    if (!b) errors.build = 'Months of building is empty. Write a whole number from 0 to 12.';
    else if (!/^\d{1,2}$/.test(b) || Number(b) > 12) errors.build = 'Months of building must be a whole number from 0 to 12.';
    else values.build = Number(b);
    return { ok: Object.keys(errors).length === 0, values, errors };
  }

  // Month 0 is signing day. Costs before opening are spread evenly over the building months.
  function check(v) {
    const cheque = v.rent / v.cheques, gap = 12 / v.cheques, months = [];
    let left = v.cash;
    for (let m = 0; m <= 12; m++) {
      const isOpen = m > v.build;
      const rent = m === 0 || (m > 1 && (m - 1) % gap === 0) ? cheque : 0;
      let other = 0;
      if (m === 0) other = v.sign + (v.build === 0 ? v.open : 0);
      else other = isOpen ? v.run : v.shut + v.open / v.build;
      const into = m > 0 && isOpen ? v.sales : 0;
      left += into - rent - other;
      months.push({ m, stage: m === 0 ? 'Signing' : isOpen ? 'Open' : 'Building', into, rent, other, left });
    }
    // Less than half a dirham is rounding, not a different month.
    let low = months[0];
    for (const x of months) if (x.left < low.left - 0.5) low = x;
    return {
      months, low, cheque,
      firstBelow: months.find(x => x.left <= -0.5) || null,
      afterNextCheque: left - cheque,          // the first cheque of year 2 is due right after month 12
      openMonth: v.sales - v.run - v.rent / 12, // one normal open month, with its share of the rent
    };
  }

  root.LeaseCheck = { read, check };
})(typeof module === 'object' ? module.exports : window);
