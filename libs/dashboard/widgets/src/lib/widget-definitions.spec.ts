import { TestBed } from '@angular/core/testing';
import { WidgetDefinition } from './widget-definition';
import {
  DEFAULT_WIDGETS,
  provideWidgets,
  WIDGET_DEFINITIONS,
} from './widget-definitions';

function definition(type: string): WidgetDefinition {
  return {
    type,
    title: 'title',
    i18n: { scope: 'test', load: () => Promise.resolve({}) },
    icon: 'widgets',
    size: { w: 4, h: 4 },
    minSize: { w: 2, h: 2 },
    config: {},
    load: () => Promise.reject(new Error('not loaded in this test')),
  };
}

describe('provideWidgets', () => {
  it('should have no widgets by default', () => {
    expect(TestBed.inject(WIDGET_DEFINITIONS)).toEqual([]);
    expect(TestBed.inject(DEFAULT_WIDGETS)).toEqual([]);
  });

  it('should provide the widgets and the defaults', () => {
    const [a, b] = [definition('a'), definition('b')];
    TestBed.configureTestingModule({
      providers: [provideWidgets([a, b], [b])],
    });

    expect(TestBed.inject(WIDGET_DEFINITIONS)).toEqual([a, b]);
    expect(TestBed.inject(DEFAULT_WIDGETS)).toEqual([b]);
  });

  it('should reject two widgets with the same type', () => {
    expect(() => provideWidgets([definition('a'), definition('a')])).toThrow(
      'unique'
    );
  });
});
