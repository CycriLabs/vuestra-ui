import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { Button } from '../button';
import { Icon } from '../icon';
import { AudioMarker } from './audio-types';
import { formatDuration } from './format-duration';
import { FormatDurationPipe } from './format-duration.pipe';

/** Audio with clickable markers that jump to the marked moments. */
@Component({
  selector: 'audio-player',
  imports: [Button, Icon, FormatDurationPipe],
  template: `
    <audio
      #audio
      class="w-full"
      controls
      preload="metadata"
      [src]="src()"
    ></audio>

    @if (markers().length) {
      <div class="flex flex-wrap gap-1.5 pt-2">
        @for (marker of markers(); track $index) {
          @let time = marker.time | formatDuration;
          <div class="flex items-center gap-1">
            <button
              eamxButton
              size="sm"
              type="button"
              variant="outline"
              (click)="seek(marker.time)"
            >
              <eamx-icon size="xs">play_arrow</eamx-icon>
              <span class="font-mono tabular-nums">{{ time }}</span>
              @if (!editable() && marker.label !== time) {
                <span class="font-normal">{{ marker.label }}</span>
              }
            </button>
            @if (editable()) {
              <input
                class="bg-background h-8 w-32 rounded-md border px-2 text-sm"
                [attr.aria-label]="time"
                [value]="marker.label === time ? '' : marker.label"
                (change)="rename($index, $any($event.target).value)"
              />
            }
          </div>
        }
      </div>
    }
  `,
  host: { class: 'block' },
})
export class AudioPlayer {
  readonly src = input<string | null>(null);
  readonly markers = input<AudioMarker[]>([]);
  readonly editable = input(false);
  readonly markersChange = output<AudioMarker[]>();

  private readonly audio =
    viewChild.required<ElementRef<HTMLAudioElement>>('audio');

  protected seek(time: number) {
    const audio = this.audio().nativeElement;
    audio.currentTime = time;
    audio.play().catch(() => undefined);
  }

  protected rename(index: number, label: string) {
    this.markersChange.emit(
      this.markers().map((marker, i) =>
        i === index
          ? { ...marker, label: label.trim() || formatDuration(marker.time) }
          : marker
      )
    );
  }
}
