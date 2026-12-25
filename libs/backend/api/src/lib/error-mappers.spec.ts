import { HttpErrorResponse, HttpRequest } from '@angular/common/http';
import {
  createQueryErrorMapper,
  processErrorMapper,
  queryErrorMapper,
} from './error-mappers';

describe('error mappers', () => {
  const request = new HttpRequest('POST', '/test', null);

  const processError = new HttpErrorResponse({
    status: 422,
    error: {
      data: {
        code: 'VALIDATION_ERROR',
        message: 'Validation failed',
        details: [
          {
            errorCode: 'NOT_BLANK',
            detail: 'darf nicht leer sein',
            source: 'name',
            value: '',
          },
        ],
      },
      metadata: { processId: 'create-milestone' },
    },
  });

  const queryError = (error: object) =>
    new HttpErrorResponse({ status: 400, statusText: 'Bad Request', error });

  describe('processErrorMapper', () => {
    it('should map process error responses', () => {
      const error = processErrorMapper(processError, request);

      expect(error?.message).toBe('Validation failed');
      expect(error?.code).toBe('VALIDATION_ERROR');
      expect(error?.status).toBe(422);
      expect(error?.details).toEqual([
        {
          code: 'NOT_BLANK',
          message: 'darf nicht leer sein',
          source: 'name',
          value: '',
        },
      ]);
    });

    it('should ignore query error responses', () => {
      expect(
        processErrorMapper(queryError({ message: 'x' }), request)
      ).toBeUndefined();
    });
  });

  describe('queryErrorMapper', () => {
    it('should ignore process error responses', () => {
      expect(queryErrorMapper(processError, request)).toBeUndefined();
    });

    it('should ignore non-object bodies', () => {
      expect(
        queryErrorMapper(
          new HttpErrorResponse({ status: 500, error: 'oops' }),
          request
        )
      ).toBeUndefined();
    });

    it('should use the single detail as message', () => {
      const error = queryErrorMapper(
        queryError({
          details: [{ errorCode: 'NOT_BLANK', detail: 'darf nicht leer sein' }],
        }),
        request
      );

      expect(error?.message).toBe('darf nicht leer sein');
      expect(error?.details).toHaveLength(1);
    });

    it('should hint at details if there are several', () => {
      const error = createQueryErrorMapper({ technical: false })(
        queryError({
          details: [
            { detail: 'darf nicht leer sein', source: 'create.person.email' },
            {
              detail: 'darf nicht leer sein',
              source: 'create.person.firstName',
            },
          ],
          family: 'CLIENT_ERROR',
          message: 'shortened message',
        }),
        request
      );

      expect(error?.message).toBe(
        'An error occurred. Please check the details.'
      );
    });

    it('should include family and code in technical mode', () => {
      const error = queryErrorMapper(
        queryError({
          family: 'SERVER_ERROR',
          errorCode: 'E42',
          message: 'No services found.',
        }),
        request
      );

      expect(error?.message).toBe('(SERVER_ERROR) E42 - No services found.');
    });

    it('should only show the message if there is no code', () => {
      const error = queryErrorMapper(
        queryError({ family: 'CLIENT_ERROR', message: 'Name already taken.' }),
        request
      );

      expect(error?.message).toBe('Name already taken.');
    });

    it('should strip exception prefixes in non-technical mode', () => {
      const error = createQueryErrorMapper({ technical: false })(
        queryError({ message: 'java.lang.IllegalStateException: Broken' }),
        request
      );

      expect(error?.message).toBe('Broken');
    });
  });
});
