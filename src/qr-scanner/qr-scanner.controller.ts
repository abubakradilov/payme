import { Controller, Get, Header } from '@nestjs/common';
import { qrScannerPage } from './qr-scanner.page.js';

@Controller('qr-scanner')
export class QrScannerController {
  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  getScannerPage(): string {
    return qrScannerPage;
  }
}
