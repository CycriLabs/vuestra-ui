import { CommonModule } from '@angular/common';
import { NgModule } from '@angular/core';
import {
  Logger,
  LoggingConfiguration,
  LoggingLevel,
  MemoryLogger,
} from '@eam-js/common/logging';

@NgModule({
  imports: [CommonModule],
  providers: [
    { provide: Logger, useClass: MemoryLogger },
    {
      provide: LoggingConfiguration,
      useValue: {
        level: LoggingLevel.trace,
        details: true,
      },
    },
  ],
})
export class LoggingTestingModule {}
