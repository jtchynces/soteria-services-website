const fs = require('fs');
const path = require('path');

const FILE = path.join(__dirname, '../config/image-dimensions.json');
const PLACEHOLDER = { width: 640, height: 480 };

let cache;

function load() {
  if (cache) return cache;
  try {
    cache = JSON.parse(fs.readFileSync(FILE, 'utf8'));
  } catch (error) {
    cache = {};
  }
  return cache;
}

function positive(value) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 && number < 20000 ? number : 0;
}

function sizeFromBuffer(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 10) return null;
  if (buf[0] === 0x89 && buf.toString('ascii', 1, 4) === 'PNG' && buf.length >= 24) {
    return { width: buf.readUInt32BE(16), height: buf.readUInt32BE(20) };
  }
  if (buf.toString('ascii', 0, 3) === 'GIF') {
    return { width: buf.readUInt16LE(6), height: buf.readUInt16LE(8) };
  }
  if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
    const type = buf.toString('ascii', 12, 16);
    if (type === 'VP8X' && buf.length >= 30) {
      return {
        width: 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16)),
        height: 1 + (buf[27] | (buf[28] << 8) | (buf[29] << 16))
      };
    }
    if (type === 'VP8L' && buf.length >= 25 && buf[20] === 0x2f) {
      return {
        width: 1 + (((buf[22] & 0x3f) << 8) | buf[21]),
        height: 1 + (((buf[24] & 0x0f) << 10) | (buf[23] << 2) | ((buf[22] & 0xc0) >> 6))
      };
    }
    const start = buf.indexOf(Buffer.from([0x9d, 0x01, 0x2a]));
    if (type === 'VP8 ' && start >= 0 && buf.length >= start + 7) {
      return { width: buf.readUInt16LE(start + 3) & 0x3fff, height: buf.readUInt16LE(start + 5) & 0x3fff };
    }
  }
  const ispe = buf.indexOf('ispe');
  if (buf.toString('ascii', 4, 8) === 'ftyp' && ispe >= 0 && buf.length >= ispe + 16) {
    return { width: buf.readUInt32BE(ispe + 8), height: buf.readUInt32BE(ispe + 12) };
  }
  if (buf[0] === 0xff && buf[1] === 0xd8) {
    let i = 2;
    while (i + 8 < buf.length) {
      if (buf[i] !== 0xff) { i += 1; continue; }
      const marker = buf[i + 1];
      if (marker === 0xd8 || marker === 0xd9) { i += 2; continue; }
      if (marker === 0x01 || (marker >= 0xd0 && marker <= 0xd7)) { i += 2; continue; }
      if (i + 4 > buf.length) return null;
      const length = buf.readUInt16BE(i + 2);
      if (length < 2) return null;
      if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
        if (i + 9 > buf.length) return null;
        return { width: buf.readUInt16BE(i + 7), height: buf.readUInt16BE(i + 5) };
      }
      i += 2 + length;
    }
  }
  return null;
}

function checked(size) {
  const width = positive(size && size.width);
  const height = positive(size && size.height);
  if (!width || !height) return null;
  return { width, height };
}

function localAssetSize(url) {
  const raw = String(url || '').split('?')[0].split('#')[0];
  if (!raw.startsWith('/assets/') || raw.includes('..')) return null;
  if (!/\.(?:jpe?g|png|gif|webp)$/i.test(raw)) return null;
  const assetsRoot = path.resolve(__dirname, '..', 'assets');
  const file = path.resolve(assetsRoot, raw.slice('/assets/'.length));
  if (file !== assetsRoot && !file.startsWith(assetsRoot + path.sep)) return null;
  try {
    return checked(sizeFromBuffer(fs.readFileSync(file)));
  } catch (error) {
    return null;
  }
}

function imageSize(url, placeholder) {
  if (placeholder || !url || /\.svg(?:$|\?)/i.test(String(url))) return PLACEHOLDER;
  return checked(load()[String(url)]) || localAssetSize(url) || PLACEHOLDER;
}

module.exports = { FILE, PLACEHOLDER, sizeFromBuffer, imageSize };
