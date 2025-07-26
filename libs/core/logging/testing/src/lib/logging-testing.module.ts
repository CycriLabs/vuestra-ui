import { NgModule } from '@angular/core';
import {
  Logger,
  LoggingConfiguration,
  LoggingLevel,
  MemoryLogger,
} from '@eam-js/core/logging';

@NgModule({
  providers: [
    { provide: Logger, useClass: MemoryLogger },
    {
      provide: LoggingConfiguration,
      useValue: {
        level: LoggingLevel.TRACE,
        details: true,
      },
    },
  ],
})
export class LoggingTestingModule {}
