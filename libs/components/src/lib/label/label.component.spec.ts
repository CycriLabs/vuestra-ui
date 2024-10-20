import { createComponentFactory, Spectator } from '@ngneat/spectator/jest';
import { LabelComponent } from './label.component';

describe('LabelComponent', () => {
  let spectator: Spectator<LabelComponent>;
  const createComponent = createComponentFactory({
    component: LabelComponent,
    imports: [LabelComponent],
    declareComponent: false,
  });

  beforeEach(() => {
    spectator = createComponent();
  });

  it('should create', () => {
    expect(spectator.component).toBeTruthy();
  });
});
