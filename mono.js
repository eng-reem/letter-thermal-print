/*
 * Canvas pixels -> 1-bit thermal image.
 * From Cat-Printer www/image.js via cat-printer-web.
 * Copyright © 2021-2023 NaitLee Soft. License GPL-3.0-or-later.
 */

'use strict';

function monoGrayscale(rgba, brightness, alphaAsWhite) {
  const mono = new Uint8ClampedArray(rgba.length);
  let r = 0.0, g = 0.0, b = 0.0, a = 0.0, m = 0.0, n = 0;
  for (let i = 0; i < mono.length; ++i) {
    n = rgba[i];
    r = n & 0xff, g = (n >> 8) & 0xff, b = (n >> 16) & 0xff;
    a = ((n >> 24) & 0xff) / 0xff;
    if (a < 1 && alphaAsWhite) {
      a = 1 - a;
      r += (0xff - r) * a;
      g += (0xff - g) * a;
      b += (0xff - b) * a;
    } else {
      r *= a;
      g *= a;
      b *= a;
    }
    m = r * 0.2125 + g * 0.7154 + b * 0.0721;
    m += (brightness - 0x80) * (1 - m / 0xff) * (m / 0xff) * 2;
    mono[i] = m;
  }
  return mono;
}

function monoDirect(mono) {
  for (let i = 0; i < mono.length; ++i) mono[i] = mono[i] > 0x80 ? 0xff : 0x00;
  return mono;
}

function monoToRgba(mono) {
  const rgba = new Uint32Array(mono.length);
  for (let i = 0; i < mono.length; ++i) {
    rgba[i] = 0xff000000 | (mono[i] << 16) | (mono[i] << 8) | mono[i];
  }
  return rgba;
}
