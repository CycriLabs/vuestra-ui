import { Pipe, PipeTransform } from '@angular/core';
import { formatDuration } from './format-duration';

/** Formats seconds as `m:ss` or `h:mm:ss`. */
@Pipe({ name: 'formatDuration' })
export class FormatDurationPipe implements PipeTransform {
  transform(seconds: number): string {
    return formatDuration(seconds);
  }
}
