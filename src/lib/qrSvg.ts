import qrcode from 'qrcode-generator';

export function buildQrSvg(
  url: string,
  darkColor = '#3D0303',
  lightColor = '#F4F0E8'
): string {
  const qr = qrcode(0, 'M');
  qr.addData(url);
  qr.make();

  const count = qr.getModuleCount();
  const margin = 4;
  const size = count + margin * 2;
  let rects = `<rect width="${size}" height="${size}" fill="${lightColor}"/>`;

  for (let r = 0; r < count; r += 1) {
    for (let c = 0; c < count; c += 1) {
      if (qr.isDark(r, c)) {
        rects += `<rect x="${c + margin}" y="${r + margin}" width="1" height="1" fill="${darkColor}"/>`;
      }
    }
  }

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${size} ${size}" shape-rendering="crispEdges" role="img" aria-label="Scannable QR code">${rects}</svg>`;
}
