import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { ChatResponseDto } from '@eam-js/finances/api';
import { AccountingAiApiService } from '@eam-js/finances/data-access';
import { lastValueFrom } from 'rxjs';
import {
  AI_COMMAND_SERVICE,
  AiCommandField,
  AiCommandService,
} from './ai-command-field';

export class AiNexusCommandService implements AiCommandService {
  private readonly client = inject(AccountingAiApiService);

  async suggest(userMessage: string): Promise<ChatResponseDto> {
    const response = await lastValueFrom(
      this.client.chat({ userMessage, systemMessage: 'overwrite' })
    );
    return response;
  }
}

@Component({
  selector: 'finances-dashboard',
  imports: [AiCommandField],
  template: ` <ai-command-field [placeholder]="'Enter your command'" /> `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [{ provide: AI_COMMAND_SERVICE, useClass: AiNexusCommandService }],
})
export class FinancesDashboard {}
