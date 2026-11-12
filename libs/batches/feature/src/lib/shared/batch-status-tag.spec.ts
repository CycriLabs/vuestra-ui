import { TestBed } from '@angular/core/testing';
import { batchesTranslocoTesting, textOf } from '../testing/batch-testing';
import { BatchStatusTag } from './batch-status-tag';

describe('BatchStatusTag', () => {
  async function render(status: string, exitStatus: string | null = null) {
    TestBed.configureTestingModule({
      imports: [BatchStatusTag, batchesTranslocoTesting()],
    });
    const fixture = TestBed.createComponent(BatchStatusTag);
    fixture.componentRef.setInput('status', status);
    fixture.componentRef.setInput('exitStatus', exitStatus);
    await fixture.whenStable();
    return fixture.nativeElement as HTMLElement;
  }

  it('shows the status with its colour', async () => {
    const element = await render('FAILED', 'FAILED');

    expect(textOf(element)).toContain('Failed');
    expect(element.querySelector('vx-tag')?.className).toContain(
      '--tag-error-'
    );
  });

  it('warns about a completed execution with failures', async () => {
    const element = await render('COMPLETED', 'COMPLETED_WITH_FAILURES');

    expect(textOf(element)).toContain('Completed with failures');
    expect(element.querySelector('vx-tag')?.className).toContain(
      '--tag-warning-'
    );
  });
});
