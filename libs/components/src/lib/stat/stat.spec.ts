import { ComponentFixture, TestBed } from '@angular/core/testing';
import { Stat } from './stat';

describe('Stat', () => {
  let fixture: ComponentFixture<Stat>;

  beforeEach(() => {
    fixture = TestBed.createComponent(Stat);
    fixture.componentRef.setInput('title', 'Overdue');
    fixture.componentRef.setInput('value', null);
    fixture.componentRef.setInput('description', 'Nothing overdue');
  });

  const text = (selector: string) =>
    fixture.nativeElement.querySelector(selector)?.textContent.trim();

  it('should show placeholders instead of value and description', async () => {
    fixture.componentRef.setInput('loading', true);
    await fixture.whenStable();

    expect(fixture.nativeElement.querySelectorAll('vx-skeleton')).toHaveLength(
      2
    );
    expect(fixture.nativeElement.textContent).not.toContain('Nothing overdue');
    expect(fixture.nativeElement.getAttribute('aria-busy')).toBe('true');
  });

  it('should show a dash without a value', async () => {
    await fixture.whenStable();

    expect(text('.stat-value')).toBe('—');
    expect(text('.stat-description')).toBe('Nothing overdue');
  });

  it('should show zero as a value', async () => {
    fixture.componentRef.setInput('value', 0);
    await fixture.whenStable();

    expect(text('.stat-value')).toBe('0');
  });
});
