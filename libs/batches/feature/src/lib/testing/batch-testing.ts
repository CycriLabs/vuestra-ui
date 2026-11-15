import { TestRequest } from '@angular/common/http/testing';
import { expectRequest } from '@vuestra/core/http/testing';
import { TranslocoTestingModule } from '@vuestra/core/i18n';
import { PROPERTIES_TEST_TRANSLATIONS } from '@vuestra/properties/ui';
import en from '../../i18n/en.json';

/**
 * Translations of the batch management and the global property texts it uses,
 * for specs.
 */
export function batchesTranslocoTesting() {
  return TranslocoTestingModule.forRoot({
    langs: { en: { batches: en, ...PROPERTIES_TEST_TRANSLATIONS } },
    translocoConfig: { availableLangs: ['en'], defaultLang: 'en' },
  });
}

/** Waits for the request, given by its URL or a predicate, and answers it. */
export async function flush(
  url: Parameters<typeof expectRequest>[0],
  body: Parameters<TestRequest['flush']>[0],
  options?: Parameters<TestRequest['flush']>[1]
): Promise<TestRequest> {
  const request = await expectRequest(url);
  request.flush(body, options);
  return request;
}

/** The text of an element with collapsed whitespace. */
export function textOf(element: Element): string {
  return element.textContent?.replace(/\s+/g, ' ') ?? '';
}
