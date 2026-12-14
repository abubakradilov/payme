import { Controller, Get, Header } from '@nestjs/common';
import { Public } from '@nestjs/authentication';
import { qrScannerPage } from './qr-scanner.page.js';

@Controller('qr-scanner')
export class QrScannerController {
  @Get()
  @Public()
  @Header('Content-Type', 'text/html; charset=utf-8')
  getScannerPage(): string {
    return qrScannerPage;
  }
}
