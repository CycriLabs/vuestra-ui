import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { IssueKey, IssueKeyModel } from './issue-key';
import { provideUiTesting, text } from './testing';

@Component({
  imports: [IssueKey],
  template: `<issue-key [issue]="issue" [plain]="plain()" />`,
})
class TestHost {
  readonly issue: IssueKeyModel = {
    businessId: 'asdf-8',
    type: 'BUG',
    project: { slug: 'asdf' },
  };
  readonly plain = signal(false);
}

describe('IssueKey', () => {
  async function create() {
    const testing = provideUiTesting();
    TestBed.configureTestingModule({
      imports: testing.imports,
      providers: [...testing.providers, provideRouter([])],
    });
    const fixture = TestBed.createComponent(TestHost);
    await fixture.whenStable();
    return { fixture, element: fixture.nativeElement as HTMLElement };
  }

  it('links the key to the issue', async () => {
    const { element } = await create();

    const link = element.querySelector('issue-key a');
    expect(link?.getAttribute('href')).toBe('/projects/asdf/issues/asdf-8');
    expect(text(link?.querySelector('.leading-none') ?? null)).toBe('asdf-8');
  });

  it('renders the key without link when plain', async () => {
    const { fixture, element } = await create();

    fixture.componentInstance.plain.set(true);
    await fixture.whenStable();

    expect(element.querySelector('issue-key a')).toBeNull();
    expect(text(element.querySelector('issue-key .leading-none'))).toBe(
      'asdf-8'
    );
  });
});
