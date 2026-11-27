const { isDevice } = require('../aed-sheet');

const PACKAGE = "What's included: 1 AED, 1 set of pads, a prep kit, a carry case, and a battery.";
const BASIC = "What's included: 1 AED, 1 battery, and 1 set of pads.";

function partOf(product) {
  return String(product && product.part_number || '');
}

function nameOf(product) {
  return String(product && product.name || '');
}

// Sheet lines that do not match either standard kit. The sentence uses only that line.
function exception(product) {
  const part = partOf(product);
  const name = nameOf(product);
  if (/PAD-PAK/i.test(part) || /pad-pak|pad\/battery pack/i.test(name)) {
    return {
      text: "What's included: one Pad-Pak. The battery and the pads are a single pack, not separate items.",
      flag: part + ' HeartSine Pad-Pak combines the battery and pads.'
    };
  }
  if (/861304/i.test(part)) {
    return {
      text: "What's included: the AED, a carry case, and 2 sets of pads, as listed on the supplier part. A separate battery is not listed.",
      flag: part + ' lists a carry case and 2 sets of pads, so the standard one-set kit was not used.'
    };
  }
  if (/M5066A\s*R01/i.test(part)) {
    return {
      text: "What's included: the AED with a case and spare pads, as listed on the supplier part.",
      flag: part + ' lists a case and spare pads, so the standard one-set kit was not used.'
    };
  }
  if (/M5066A\s*C01/i.test(part)) {
    return {
      text: "What's included: the AED and a carry case, as listed on the supplier part. Pads and a battery are not listed on that part.",
      flag: part + ' lists a carry case only. Pads and a battery are not on the supplier part.'
    };
  }
  return null;
}

function includedSentence(product) {
  const special = exception(product);
  if (special) return special;
  if (!isDevice(product) && product.category_id !== 'aed-devices' && product.category !== 'AED Devices') return null;
  if (/\bpackage\b/i.test(nameOf(product))) return { text: PACKAGE, flag: '' };
  return { text: BASIC, flag: '' };
}

function applyIncluded(product) {
  const result = includedSentence(product);
  if (!result || !result.text) return product;
  if (String(product.description || '').includes("What's included:")) return product;
  const description = [String(product.description || '').trim(), result.text].filter(Boolean).join(' ');
  return { ...product, description };
}

module.exports = { includedSentence, applyIncluded, PACKAGE, BASIC };
