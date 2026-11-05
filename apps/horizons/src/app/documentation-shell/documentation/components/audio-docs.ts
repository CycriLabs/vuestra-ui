import { Component, DestroyRef, inject, signal } from '@angular/core';
import { Button } from '@vuestra/components/button';
import {
  AudioMarker,
  AudioPlayer,
  AudioRecorder,
  FormatDurationPipe,
  Recording,
} from '@vuestra/components/audio';
import { Icon } from '@vuestra/components/icon';
import { DemoComponents } from '../../../../components/demo-components';

interface DemoRecording {
  url: string;
  duration: number;
  markers: AudioMarker[];
}

@Component({
  imports: [
    AudioPlayer,
    AudioRecorder,
    Button,
    DemoComponents,
    FormatDurationPipe,
    Icon,
  ],
  template: `
    <demo-container>
      <demo-title>Audio Components</demo-title>
      <demo-description>
        <code>vx-audio-recorder</code> records from the microphone with pause, a
        level meter and markers for important moments.
        <code>vx-audio-player</code> plays a recording and shows its markers as
        chips that jump to the marked time; with <code>editable</code>, markers
        can be renamed.
      </demo-description>

      <demo-section id="basic-usage" title="Record & Play">
        @if (recording()) {
          @defer (on idle) {
            <vx-audio-recorder
              class="bg-card rounded-xl border"
              (cancelled)="recording.set(false)"
              (recorded)="onRecorded($event)"
            />
          } @placeholder {
            <div class="h-12"></div>
          }
          <p class="text-muted-foreground mt-2 text-xs">
            The browser asks for microphone access when recording starts.
            Nothing leaves this page.
          </p>
        } @else {
          <button
            size="sm"
            type="button"
            variant="outline"
            vxButton
            (click)="recording.set(true)"
          >
            <vx-icon size="s">mic</vx-icon>
            New recording
          </button>
        }

        @for (item of recordings(); track item.url) {
          <div class="mt-4 rounded-lg border p-3">
            <p class="text-muted-foreground mb-2 text-xs">
              Recording {{ $index + 1 }} · {{ item.duration | formatDuration }}
            </p>
            <vx-audio-player
              [editable]="true"
              [markers]="item.markers"
              [src]="item.url"
              (markersChange)="rename($index, $event)"
            />
          </div>
        }
      </demo-section>

      <api-docs>
        <h4>vx-audio-recorder</h4>
        <ul>
          <li>
            <code>start()</code> - Starts recording right away, e.g. from a
            parent's button
          </li>
          <li>
            <code>(recorded)</code>: Recording - {{ '{' }} blob, duration,
            markers {{ '}' }} after <em>Stop &amp; save</em>
          </li>
          <li><code>(cancelled)</code>: void</li>
        </ul>
        <h4>vx-audio-player</h4>
        <ul>
          <li><code>src</code>: string | null - Audio URL</li>
          <li><code>markers</code>: AudioMarker[] - Time and label</li>
          <li>
            <code>editable</code>: boolean - Allow renaming markers (default
            false)
          </li>
          <li><code>(markersChange)</code>: AudioMarker[]</li>
        </ul>
        <p>
          <code>formatDuration(seconds)</code> and the
          <code>formatDuration</code> pipe format times like <code>1:05</code>.
        </p>
      </api-docs>
    </demo-container>
  `,
})
export class AudioDocs {
  protected readonly recording = signal(false);
  protected readonly recordings = signal<DemoRecording[]>([]);

  constructor() {
    inject(DestroyRef).onDestroy(() =>
      this.recordings().forEach(item => URL.revokeObjectURL(item.url))
    );
  }

  protected onRecorded({ blob, duration, markers }: Recording) {
    this.recording.set(false);
    this.recordings.update(items => [
      ...items,
      { url: URL.createObjectURL(blob), duration, markers },
    ]);
  }

  protected rename(index: number, markers: AudioMarker[]) {
    this.recordings.update(items =>
      items.map((item, i) => (i === index ? { ...item, markers } : item))
    );
  }
}
