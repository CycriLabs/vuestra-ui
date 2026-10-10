import { ComponentFixture, TestBed } from '@angular/core/testing';
import { TranslocoTestingModule } from '@eam-js/core/i18n';
import { NoteDto } from '@eam-js/notes/api';
import { NoteForm, NoteFormValue } from './note-form';

describe('NoteForm', () => {
  let fixture: ComponentFixture<NoteForm>;
  let saved: NoteFormValue[];

  beforeEach(async () => {
    TestBed.configureTestingModule({
      imports: [TranslocoTestingModule.forRoot({ langs: { en: {} } })],
    });

    fixture = TestBed.createComponent(NoteForm);
    saved = [];
    fixture.componentInstance.saved.subscribe(value => saved.push(value));
    await fixture.whenStable();
  });

  function nameInput(): HTMLInputElement {
    return fixture.nativeElement.querySelector('#note-name');
  }

  function submit() {
    fixture.nativeElement
      .querySelector('form')
      .dispatchEvent(new Event('submit', { cancelable: true }));
  }

  it('should not save without a name', async () => {
    submit();
    await fixture.whenStable();

    expect(saved).toEqual([]);
  });

  it('should save the trimmed name', async () => {
    nameInput().value = '  New note  ';
    nameInput().dispatchEvent(new Event('input'));
    submit();
    await fixture.whenStable();

    expect(saved).toEqual([{ name: 'New note', content: '' }]);
  });

  it('should prefill an existing note', async () => {
    fixture.componentRef.setInput('note', {
      id: '1',
      name: 'Existing',
      content: '<p>Text</p>',
      status: 'ACTIVE',
    } as NoteDto);
    await fixture.whenStable();

    expect(nameInput().value).toBe('Existing');

    submit();
    await fixture.whenStable();

    expect(saved).toEqual([{ name: 'Existing', content: '<p>Text</p>' }]);
  });

  it('should emit cancel', () => {
    const cancelled = vi.fn();
    fixture.componentInstance.cancelled.subscribe(cancelled);

    fixture.nativeElement
      .querySelector('button[eamx-button][type="button"]')
      .click();

    expect(cancelled).toHaveBeenCalledTimes(1);
  });
});
