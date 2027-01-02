import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Dialog } from '../dialog';
import { onSidePanelEscape } from './side-panel-escape';

const close = vi.fn();

@Component({
  template: `
    <input />
    <button aria-expanded="false" aria-haspopup="true">Menu</button>
  `,
})
class TestHost {
  constructor() {
    onSidePanelEscape(close);
  }
}

describe('onSidePanelEscape', () => {
  const openDialogs: unknown[] = [];

  function render() {
    const fixture = TestBed.createComponent(TestHost);
    document.body.append(fixture.nativeElement);
    return fixture;
  }

  function press(target: Element, key = 'Escape') {
    target.dispatchEvent(
      new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true })
    );
  }

  beforeEach(() => {
    close.mockReset();
    openDialogs.length = 0;
    TestBed.configureTestingModule({
      providers: [{ provide: Dialog, useValue: { openDialogs } }],
    });
  });

  it('closes on Escape until it is destroyed', () => {
    const fixture = render();
    press(document.body, 'Enter');
    expect(close).not.toHaveBeenCalled();
    press(document.body);
    expect(close).toHaveBeenCalledTimes(1);

    fixture.destroy();
    press(document.body);
    expect(close).toHaveBeenCalledTimes(1);
  });

  it('leaves the key to a dialog and to others that handle it', () => {
    const input = render().nativeElement.querySelector('input');
    input.addEventListener(
      'keydown',
      (event: Event) => event.preventDefault(),
      {
        once: true,
      }
    );
    press(input);
    openDialogs.push({});
    press(input);
    expect(close).not.toHaveBeenCalled();
  });

  it('closes although the trigger of a closed menu stops the key', () => {
    const trigger = render().nativeElement.querySelector('button');
    trigger.addEventListener('keydown', (event: Event) =>
      event.stopPropagation()
    );
    press(trigger);
    expect(close).toHaveBeenCalledTimes(1);
  });
});
