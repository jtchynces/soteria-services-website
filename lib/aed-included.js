const { isDevice } = require('../aed-sheet');

const BASIC = "What's included: 1 AED, 1 set of pads, a battery, a prep kit, and the manufacturer warranty.";
const PACKAGE = "What's included: 1 AED, 1 set of pads, a battery, a prep kit, a carry case, and the manufacturer warranty.";
const FRX = "What's included: 1 AED, 2 sets of pads, a battery, a prep kit, a carry case, and the manufacturer warranty.";

function partOf(product) {
  return String(product && product.part_number || '');
}

function nameOf(product) {
  return String(product && product.name || '');
}

function isAedDevice(product) {
  return isDevice(product) || product.category_id === 'aed-devices' || product.category === 'AED Devices' || product.category === 'AEDs';
}

function listsCarryCase(product) {
  const part = partOf(product);
  const name = nameOf(product);
  if (/\bpackage\b/i.test(name)) return true;
  if (/861304/i.test(part) || /861304/i.test(name)) return true;
  if (/M5066A\s*R01/i.test(part) || /M5066A\s*C01/i.test(part)) return true;
  if (/M5066A R01/i.test(name) || /M5066A C01/i.test(name)) return true;
  return false;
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
  return null;
}

function includedSentence(product) {
  const special = exception(product);
  if (special) return special;
  if (!isAedDevice(product)) return null;
  if (/861304/i.test(partOf(product)) || /861304/i.test(nameOf(product))) {
    return { text: FRX, flag: '' };
  }
  if (listsCarryCase(product)) return { text: PACKAGE, flag: '' };
  return { text: BASIC, flag: '' };
}

function withoutIncluded(description) {
  return String(description || '').replace(/\s*What's included:[\s\S]*$/i, '').trim();
}

function applyIncluded(product) {
  const result = includedSentence(product);
  if (!result || !result.text) return product;
  const description = [withoutIncluded(product.description), result.text].filter(Boolean).join(' ');
  if (description === String(product.description || '')) return product;
  return { ...product, description };
}

module.exports = { includedSentence, applyIncluded, PACKAGE, BASIC, FRX, listsCarryCase };
