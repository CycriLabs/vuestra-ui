import { buttonVariants } from '../button/button';
import { inputVariants } from '../input/input';
import { selectTriggerVariants } from '../select/select-utils';
import {
  CONTROL_HEIGHTS,
  CONTROL_MIN_HEIGHTS,
  ControlSize,
} from './control-sizes';

const classesOf = (classes: string) => classes.split(' ');

describe('control sizes', () => {
  it.each(['sm', 'default', 'lg'] as ControlSize[])(
    'gives buttons and form controls the same height for size %s',
    size => {
      expect(classesOf(buttonVariants({ size }))).toContain(
        CONTROL_HEIGHTS[size]
      );
      expect(classesOf(inputVariants({ size }))).toContain(
        CONTROL_HEIGHTS[size]
      );
      expect(classesOf(selectTriggerVariants({ size }))).toContain(
        CONTROL_MIN_HEIGHTS[size]
      );
    }
  );
});
