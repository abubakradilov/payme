import { Module } from '@nestjs/common';
import { QrScannerController } from './qr-scanner.controller.js';

@Module({
  controllers: [QrScannerController],
})
export class QrScannerModule {}
