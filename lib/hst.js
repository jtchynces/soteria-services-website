// Ontario HST is 13%. Each taxable line and a taxable shipping charge is rounded to the cent on its own.
var Hst = {
  rateLabel: 'HST (13%)',
  on(cents) {
    const amount = Number(cents);
    if (!Number.isInteger(amount) || amount <= 0) return 0;
    return Math.round(amount * 13 / 100);
  },
  taxable(product) {
    return !product || product.tax_behavior !== 'non_taxable';
  },
  summarize(lines, shippingCents, installationCents) {
    const details = [];
    let itemTax = 0;
    let taxableMerchandise = 0;
    for (const line of lines || []) {
      const quantity = Number(line.quantity) || 0;
      const unit = Number(line.amountCents) || 0;
      const extended = unit * quantity;
      const taxable = line.taxable === true || (line.taxable !== false && Hst.taxable(line));
      const tax = taxable ? Hst.on(extended) : 0;
      if (taxable && extended > 0) taxableMerchandise += extended;
      itemTax += tax;
      details.push({ extended, taxable, tax });
    }
    const shipping = Number(shippingCents) || 0;
    const installation = Number(installationCents) || 0;
    const shippingTaxable = taxableMerchandise > 0 && shipping > 0;
    const shippingTax = shippingTaxable ? Hst.on(shipping) : 0;
    const installationTax = taxableMerchandise > 0 && installation > 0 ? Hst.on(installation) : 0;
    return {
      itemTax,
      shippingTax,
      installationTax,
      shippingTaxable,
      taxCents: itemTax + shippingTax + installationTax,
      lines: details
    };
  }
};

if (typeof module !== 'undefined') module.exports = Hst;
