import { Component, signal } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Input } from './input';

@Component({
  selector: 'vx-test-host',
  imports: [Input],
  template: `<input vxInput [size]="size()" />`,
})
class TestHostComponent {
  readonly size = signal<'sm' | 'default' | 'lg'>('default');
}

describe('Input', () => {
  let fixture: ComponentFixture<TestHostComponent>;
  let host: TestHostComponent;

  const input = () =>
    fixture.nativeElement.querySelector('input') as HTMLInputElement;

  beforeEach(async () => {
    fixture = TestBed.createComponent(TestHostComponent);
    host = fixture.componentInstance;
    await fixture.whenStable();
  });

  it.each([
    ['sm', 'h-8', 'px-2.5'],
    ['default', 'h-9', 'px-3'],
    ['lg', 'h-10', 'px-4'],
  ] as const)('sizes the input for size %s', async (size, height, padding) => {
    host.size.set(size);
    await fixture.whenStable();

    expect(input().classList).toContain(height);
    expect(input().classList).toContain(padding);
  });

  it('does not set the native size attribute', () => {
    expect(input().hasAttribute('size')).toBe(false);
  });
});
