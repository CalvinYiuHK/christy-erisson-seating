declare module 'qrcode-generator' {
  export type ErrorCorrectionLevel = 'L' | 'M' | 'Q' | 'H';
  export interface QRCode {
    addData(data: string, mode?: 'Numeric' | 'Alphanumeric' | 'Byte' | 'Kanji'): void;
    make(): void;
    getModuleCount(): number;
    isDark(row: number, col: number): boolean;
  }
  export default function qrcode(typeNumber: number, errorCorrectionLevel: ErrorCorrectionLevel): QRCode;
}
