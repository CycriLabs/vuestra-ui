import { ComponentFixture, TestBed } from '@angular/core/testing';
import { DividerComponent } from './divider';

describe('DividerComponent', () => {
  let component: DividerComponent;
  let fixture: ComponentFixture<DividerComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [DividerComponent],
    }).compileComponents();

    fixture = TestBed.createComponent(DividerComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should render horizontal divider by default', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr');

    expect(divider).toBeTruthy();
    expect(divider?.classList.contains('eamx-divider')).toBe(true);
    expect(divider?.classList.contains('eamx-divider--vertical')).toBe(false);
  });

  it('should render vertical divider when vertical prop is true', () => {
    fixture.componentRef.setInput('vertical', true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr');

    expect(divider?.classList.contains('eamx-divider--vertical')).toBe(true);
  });

  it('should render inset divider when inset prop is true', () => {
    fixture.componentRef.setInput('inset', true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr');

    expect(divider?.classList.contains('eamx-divider--inset')).toBe(true);
  });

  it('should apply color style', () => {
    fixture.componentRef.setInput('color', 'red');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr') as HTMLElement;

    expect(divider.style.color).toBe('red');
  });

  it('should apply thickness style', () => {
    fixture.componentRef.setInput('thickness', '2px');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr') as HTMLElement;

    expect(divider.style.borderTopWidth).toBe('2px');
  });

  it('should apply thickness style for vertical divider', () => {
    fixture.componentRef.setInput('vertical', true);
    fixture.componentRef.setInput('thickness', '3px');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr') as HTMLElement;

    expect(divider.style.borderRightWidth).toBe('3px');
  });

  it('should apply length style', () => {
    fixture.componentRef.setInput('length', '100px');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr') as HTMLElement;

    expect(divider.style.width).toBe('100px');
  });

  it('should apply length style for vertical divider', () => {
    fixture.componentRef.setInput('vertical', true);
    fixture.componentRef.setInput('length', '50px');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr') as HTMLElement;

    expect(divider.style.height).toBe('50px');
  });

  it('should apply opacity style', () => {
    fixture.componentRef.setInput('opacity', '0.5');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr') as HTMLElement;

    expect(divider.style.getPropertyValue('--eamx-border-opacity')).toBe('0.5');
  });

  it('should set correct aria-orientation for horizontal divider', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr');

    expect(divider?.getAttribute('aria-orientation')).toBe('horizontal');
  });

  it('should set correct aria-orientation for vertical divider', () => {
    fixture.componentRef.setInput('vertical', true);
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr');

    expect(divider?.getAttribute('aria-orientation')).toBe('vertical');
  });

  it('should set correct role attribute', () => {
    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr');

    expect(divider?.getAttribute('role')).toBe('separator');
  });

  it('should allow custom role', () => {
    fixture.componentRef.setInput('role', 'presentation');
    fixture.detectChanges();

    const compiled = fixture.nativeElement as HTMLElement;
    const divider = compiled.querySelector('hr');

    expect(divider?.getAttribute('role')).toBe('presentation');
  });
});
