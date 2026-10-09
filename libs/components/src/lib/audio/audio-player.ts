import { Component, ElementRef, input, output, viewChild } from '@angular/core';
import { Icon } from '../icon';
import { AudioMarker } from './audio-types';
import { formatDuration } from './format-duration';

/** Audio with clickable markers that jump to the marked moments. */
@Component({
  selector: 'audio-player',
  imports: [Icon],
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
          <span
            class="bg-muted flex items-center gap-1 rounded-full py-0.5 pr-1 pl-2 text-xs"
          >
            <button
              class="flex items-center gap-1"
              type="button"
              (click)="seek(marker.time)"
            >
              <eamx-icon size="xs">play_arrow</eamx-icon>
              <span class="font-mono tabular-nums">{{
                format(marker.time)
              }}</span>
            </button>
            @if (editable()) {
              <input
                class="w-28 bg-transparent outline-none"
                [attr.aria-label]="format(marker.time)"
                [value]="
                  marker.label === format(marker.time) ? '' : marker.label
                "
                (change)="rename($index, $any($event.target).value)"
              />
            } @else if (marker.label !== format(marker.time)) {
              <span>{{ marker.label }}</span>
            }
          </span>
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

  protected format(time: number) {
    return formatDuration(time);
  }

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
