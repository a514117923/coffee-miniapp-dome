import { Module } from '@nestjs/common';
import { PrinterController } from './printer.controller';
import { PrinterService } from './printer.service';
import { FeiePrinterAdapter } from './adapters/feie-printer.adapter';

@Module({
  controllers: [PrinterController],
  providers: [PrinterService, FeiePrinterAdapter],
  exports: [PrinterService],
})
export class PrinterModule {}
