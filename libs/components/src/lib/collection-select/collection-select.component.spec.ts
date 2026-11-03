import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { Select } from '../select/select';
import { CollectionSelectComponent } from './collection-select.component';

describe('CollectionSelectComponent', () => {
  it('is a block and passes read-only to its select', async () => {
    const fixture = TestBed.createComponent(CollectionSelectComponent);
    fixture.componentRef.setInput('readonly', true);
    await fixture.whenStable();

    const select = fixture.debugElement.query(By.directive(Select))
      .componentInstance as Select<unknown>;

    expect(fixture.nativeElement.classList).toContain('block');
    expect(select.readonly()).toBe(true);
  });
});
