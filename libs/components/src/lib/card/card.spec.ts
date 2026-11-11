import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Card } from './card';

@Component({
  imports: [Card],
  template: `<vx-card class="mb-4" [flush]="flush()">Content</vx-card>`,
})
class TestHost {
  readonly flush = signal(false);
}

describe('Card', () => {
  it('pads the content unless flush', async () => {
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    const card: HTMLElement = fixture.nativeElement.querySelector('vx-card');

    expect(card.classList).toContain('vx-card');
    expect(card.classList).toContain('py-(--card-padding)');
    expect(card.classList).toContain('mb-4');

    fixture.componentInstance.flush.set(true);
    await fixture.whenStable();

    expect(card.classList).not.toContain('py-(--card-padding)');
    expect(card.classList).toContain('overflow-hidden');
    expect(card.classList).toContain('mb-4');
  });
});
