import { Component, DestroyRef, inject, output, signal } from '@angular/core';
import { TranslocoDirective } from '@eam-js/core/i18n';
import { Button } from '../button';
import { Icon } from '../icon';
import { AudioMarker } from './audio-types';
import { formatDuration } from './format-duration';
import { FormatDurationPipe } from './format-duration.pipe';

export interface Recording {
  blob: Blob;
  duration: number;
  markers: AudioMarker[];
}

const MIME_TYPES = [
  'audio/webm;codecs=opus',
  'audio/ogg;codecs=opus',
  'audio/mp4',
];

function supportedMimeType(): string | undefined {
  return MIME_TYPES.find(type => MediaRecorder.isTypeSupported?.(type));
}

/**
 * Records audio from the microphone. Markers can be set while recording to
 * find important moments later.
 */
@Component({
  selector: 'audio-recorder',
  imports: [TranslocoDirective, Button, Icon, FormatDurationPipe],
  template: `
    <ng-container *transloco="let t; prefix: 'audio'">
      @switch (state()) {
        @case ('idle') {
          <button eamxButton size="sm" (click)="start()">
            <eamx-icon size="s">mic</eamx-icon>
            {{ t('start') }}
          </button>

          <button
            eamxButton
            size="sm"
            variant="none"
            (click)="cancelled.emit()"
          >
            {{ t('cancel') }}
          </button>
        }
        @case ('error') {
          <eamx-icon class="text-error" size="s">mic_off</eamx-icon>
          <span class="text-sm">{{ t('error') }}</span>
          <button
            eamxButton
            size="sm"
            variant="none"
            (click)="cancelled.emit()"
          >
            {{ t('cancel') }}
          </button>
        }
        @default {
          <span
            class="size-3 rounded-full"
            [class.animate-pulse]="state() === 'recording'"
            [class.bg-error]="state() === 'recording'"
            [class.bg-on-muted]="state() === 'paused'"
          ></span>

          <span class="w-14 font-mono text-sm tabular-nums">{{
            seconds() | formatDuration
          }}</span>

          <span class="bg-muted h-1.5 w-24 overflow-hidden rounded-full">
            <span
              class="bg-primary block h-full"
              [style.width.%]="level()"
            ></span>
          </span>

          <button eamxButton size="sm" variant="outline" (click)="mark()">
            <eamx-icon size="s">bookmark_add</eamx-icon>
            {{ t('mark') }}
          </button>

          <button
            eamxButton
            size="icon-s"
            variant="none"
            [attr.aria-label]="t(state() === 'paused' ? 'resume' : 'pause')"
            (click)="togglePause()"
          >
            <eamx-icon size="s">
              {{ state() === 'paused' ? 'play_arrow' : 'pause' }}
            </eamx-icon>
          </button>

          <button eamxButton size="sm" (click)="stop()">
            <eamx-icon size="s">stop_circle</eamx-icon>
            {{ t('stop') }}
          </button>

          @if (markers().length) {
            <span class="eamx-text-muted-xs">
              {{ t('markers', { count: markers().length }) }}
            </span>
          }
        }
      }
    </ng-container>
  `,
  host: {
    class: 'flex flex-wrap items-center gap-3 px-3 py-2',
  },
})
export class AudioRecorder {
  readonly recorded = output<Recording>();
  readonly cancelled = output<void>();

  protected readonly state = signal<'idle' | 'recording' | 'paused' | 'error'>(
    'idle'
  );
  protected readonly seconds = signal(0);
  protected readonly level = signal(0);
  protected readonly markers = signal<AudioMarker[]>([]);

  private recorder: MediaRecorder | null = null;
  private stream: MediaStream | null = null;
  private audioContext: AudioContext | null = null;
  private chunks: Blob[] = [];
  private elapsed = 0;
  private startedAt = 0;
  private frame = 0;

  constructor() {
    inject(DestroyRef).onDestroy(() => this.release());
  }

  async start() {
    try {
      this.stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    } catch {
      this.state.set('error');
      return;
    }
    const mimeType = supportedMimeType();
    this.recorder = new MediaRecorder(
      this.stream,
      mimeType ? { mimeType } : {}
    );
    this.chunks = [];
    this.recorder.ondataavailable = event => {
      if (event.data.size > 0) {
        this.chunks.push(event.data);
      }
    };
    this.recorder.onstop = () => {
      const blob = new Blob(this.chunks, {
        type: this.recorder?.mimeType || mimeType || 'audio/webm',
      });
      this.recorded.emit({
        blob,
        duration: Math.round(this.elapsed * 10) / 10,
        markers: this.markers(),
      });
      this.release();
    };
    this.recorder.start(1000);
    this.elapsed = 0;
    this.startedAt = performance.now();
    this.state.set('recording');
    this.meter(this.stream);
  }

  protected mark() {
    const time = Math.round(this.currentTime() * 10) / 10;
    this.markers.update(markers => [
      ...markers,
      { time, label: formatDuration(time) },
    ]);
  }

  protected togglePause() {
    if (!this.recorder) {
      return;
    }
    if (this.state() === 'recording') {
      this.recorder.pause();
      this.elapsed = this.currentTime();
      this.state.set('paused');
    } else {
      this.recorder.resume();
      this.startedAt = performance.now();
      this.state.set('recording');
    }
  }

  protected stop() {
    this.elapsed = this.currentTime();
    this.recorder?.stop();
  }

  private currentTime(): number {
    return this.state() === 'recording'
      ? this.elapsed + (performance.now() - this.startedAt) / 1000
      : this.elapsed;
  }

  private meter(stream: MediaStream) {
    this.audioContext = new AudioContext();
    const analyser = this.audioContext.createAnalyser();
    analyser.fftSize = 256;
    this.audioContext.createMediaStreamSource(stream).connect(analyser);
    const data = new Uint8Array(analyser.frequencyBinCount);
    const tick = () => {
      analyser.getByteTimeDomainData(data);
      let peak = 0;
      for (const value of data) {
        peak = Math.max(peak, Math.abs(value - 128));
      }
      this.level.set(Math.min(100, (peak / 128) * 160));
      this.seconds.set(this.currentTime());
      this.frame = requestAnimationFrame(tick);
    };
    tick();
  }

  private release() {
    cancelAnimationFrame(this.frame);
    this.stream?.getTracks().forEach(track => track.stop());
    this.audioContext?.close().catch(() => undefined);
    this.stream = null;
    this.audioContext = null;
    this.recorder = null;
  }
}
