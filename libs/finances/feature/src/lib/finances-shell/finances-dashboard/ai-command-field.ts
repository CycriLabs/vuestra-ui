import {
  Component,
  computed,
  inject,
  InjectionToken,
  input,
  model,
  signal,
} from '@angular/core';
import { FormValueControl } from '@angular/forms/signals';
import { Button } from '@vuestra/components/button';
import { MarkdownToHtml } from '@vuestra/components/markdown-to-html';
import { NotificationBox } from '@vuestra/components/notification';
import { Textarea } from '@vuestra/components/textarea';
import { ApiError } from '@vuestra/core/http';
import { TranslocoDirective } from '@vuestra/core/i18n';
import { ChatResponseDto } from '@vuestra/finances/api';

export interface AiCommandService {
  suggest(text: string, signal?: AbortSignal): Promise<ChatResponseDto>;
}

export const AI_COMMAND_SERVICE = new InjectionToken<AiCommandService>(
  '[@vuestra/components/ai-command-service] AI Command Service'
);

type Status = 'idle' | 'loading' | 'ready' | 'error';

@Component({
  selector: 'ai-command-field',
  imports: [
    MarkdownToHtml,
    Button,
    Textarea,
    NotificationBox,
    TranslocoDirective,
  ],
  template: `
    <ng-container *transloco="let t; prefix: 'finances.ai'">
      <div class="relative inline-block w-full">
        <textarea
          class="resize-none pr-14 pb-14"
          rows="5"
          vxTextarea
          [placeholder]="placeholder()"
          [value]="value()"
          (blur)="onBlur()"
          (input)="onInput($event)"
          (keydown.enter)="$event.preventDefault()"
          (keyup.enter)="submitRequest()"
        >
        </textarea>
        <button
          class="absolute right-2 bottom-2"
          type="button"
          vxButton
          [attr.aria-label]="t('suggest')"
          [disabled]="isSubmitDisabled()"
          [title]="t('suggest')"
          (click)="submitRequest()"
        >
          <svg
            aria-hidden="true"
            fill="currentColor"
            focusable="false"
            height="18"
            viewBox="0 0 24 24"
            width="18"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              d="M1 12c6.075 0 11 4.925 11 11 0-6.075 4.925-11 11-11-6.075 0-11-4.925-11-11 0 6.075-4.925 11-11 11Z"
            />
          </svg>
        </button>
      </div>

      @if (status() !== 'idle') {
        <vx-notification-box [type]="suggestionType()">
          @if (status() === 'loading') {
            {{ t('thinking') }}
          } @else if (status() === 'ready' && suggestion()) {
            <div [innerHTML]="suggestion() | markdownToHtml"></div>
          } @else if (status() === 'error') {
            {{ error() }}
          }

          @if (status() === 'ready' && suggestion()) {
            <div class="text-right">
              <button vxButton (click)="accept()">{{ t('accept') }}</button>
            </div>
          }
        </vx-notification-box>
      }
    </ng-container>
  `,
})
export class AiCommandField implements FormValueControl<string> {
  readonly placeholder = input<string>('');
  readonly value = model<string>('');
  readonly touched = model<boolean>(false);

  private readonly service = inject(AI_COMMAND_SERVICE);
  private abortController: AbortController | null = null;

  protected readonly status = signal<Status>('idle');
  protected readonly suggestion = signal<string>('');
  protected readonly error = signal<string>('');
  protected readonly isSubmitDisabled = computed(
    () => this.status() === 'loading'
  );
  protected readonly suggestionType = computed(() => {
    switch (this.status()) {
      case 'loading':
        return 'info';
      case 'ready':
        return 'success';
      case 'error':
        return 'error';
      default:
        return 'info';
    }
  });

  protected onInput(event: Event) {
    const target = event.target as HTMLTextAreaElement;
    this.value.set(target.value);
  }

  protected onBlur() {
    this.touched.set(true);
  }

  protected submitRequest() {
    this.cancelPendingOperations();
    this.requestSuggestion(this.value());
  }

  protected accept() {
    this.value.set(this.suggestion());
    this.resetToIdle();
  }

  private cancelPendingOperations() {
    if (this.abortController) {
      this.abortController.abort();
      this.abortController = null;
    }
  }

  private resetToIdle() {
    this.status.set('idle');
    this.error.set('');
    this.suggestion.set('');
  }

  private async requestSuggestion(text: string) {
    this.abortController = new AbortController();
    this.status.set('loading');
    this.error.set('');

    try {
      const response = await this.service.suggest(
        text,
        this.abortController.signal
      );

      if (response.response?.length > 0) {
        this.suggestion.set(response.response);
        this.status.set('ready');
      } else {
        this.resetToIdle();
      }
    } catch (error: unknown) {
      if ((error as any).name === 'AbortError') {
        return;
      }
      this.status.set('error');
      this.error.set(
        error instanceof ApiError
          ? error.message
          : 'An unexpected error occurred.'
      );
      this.suggestion.set('');
    } finally {
      this.abortController = null;
    }
  }
}
