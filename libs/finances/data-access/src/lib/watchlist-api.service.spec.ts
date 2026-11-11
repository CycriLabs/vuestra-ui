import { HttpTestingController } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttpTesting } from '@vuestra/core/http/testing';
import { firstValueFrom } from 'rxjs';
import { WatchlistApiService } from './watchlist-api.service';

describe('WatchlistApiService', () => {
  let httpController: HttpTestingController;
  let service: WatchlistApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpTesting()],
    });

    httpController = TestBed.inject(HttpTestingController);
    service = TestBed.inject(WatchlistApiService);
  });

  afterEach(() => {
    httpController.verify();
  });

  it('should fetch the watchlist', async () => {
    const response = {
      data: [
        {
          id: '1',
          securityId: '123',
          security: { name: 'SAP SE', ticker: 'SAP', currency: 'EUR' },
          createdAt: '2026-10-16T12:00:00Z',
          price: null,
          keyFigures: { marketCap: 2.81e11, currency: 'EUR' },
          lastSyncError: null,
          groupIds: ['group-1'],
          notes: 'Buy below 200 €.\nWait for the Q3 earnings.',
          notesUpdatedAt: '2026-11-10T18:30:00',
        },
      ],
      meta: { count: 1, filterCount: 1, totalCount: 1 },
      lastSuccessfulSyncAt: '2026-10-17T05:00:00Z',
      groups: [
        { id: 'group-1', name: 'Dividend stocks', position: 0, entryCount: 1 },
      ],
    };

    const result$ = service.read();
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'GET',
        url: `https://api.cycrilabs.com/api/business/query/accounting/watchlist`,
      })
      .flush(response);

    expect(await result).toEqual(response);
  });

  it('should add a watchlist entry', async () => {
    const payload = { data: { securityId: '123' } } as any;

    const result$ = service.add(payload);
    const result = firstValueFrom(result$);

    const request = httpController.expectOne({
      method: 'POST',
      url: `https://api.cycrilabs.com/api/business/command/accounting/watchlist`,
    });
    expect(request.request.body).toEqual(payload);
    request.flush(null);

    expect(await result).toBeNull();
  });

  it('should remove a watchlist entry', async () => {
    const result$ = service.remove('123');
    const result = firstValueFrom(result$);

    httpController
      .expectOne({
        method: 'DELETE',
        url: `https://api.cycrilabs.com/api/business/command/accounting/watchlist/123`,
      })
      .flush(null);

    expect(await result).toBeNull();
  });

  it('should replace the note of an entry', async () => {
    const payload = { metadata: {}, data: { notes: 'Buy below 200 €' } };
    const entry = { id: '1', securityId: '123', notes: 'Buy below 200 €' };

    const result = firstValueFrom(service.updateNotes('123', payload));

    const request = httpController.expectOne({
      method: 'PUT',
      url: 'https://api.cycrilabs.com/api/business/command/accounting/watchlist/123/notes',
    });
    expect(request.request.body).toEqual(payload);
    request.flush({ metadata: {}, data: entry });

    expect(await result).toEqual(entry);
  });

  it('should clear the note of an entry', async () => {
    const payload = { metadata: {}, data: { notes: null } };

    const result = firstValueFrom(service.updateNotes('123', payload));

    const request = httpController.expectOne({
      method: 'PUT',
      url: 'https://api.cycrilabs.com/api/business/command/accounting/watchlist/123/notes',
    });
    expect(request.request.body).toEqual(payload);
    request.flush({ metadata: {}, data: { id: '1', securityId: '123' } });

    expect(await result).toEqual({ id: '1', securityId: '123' });
  });

  describe('groups', () => {
    const BASE =
      'https://api.cycrilabs.com/api/business/command/accounting/watchlist';
    const group = {
      id: 'group-1',
      name: 'Dividend stocks',
      position: 0,
      entryCount: 0,
    };

    it('should create a group', async () => {
      const payload = { metadata: {}, data: { name: 'Dividend stocks' } };

      const result = firstValueFrom(service.createGroup(payload));

      const request = httpController.expectOne({
        method: 'POST',
        url: `${BASE}/groups`,
      });
      expect(request.request.body).toEqual(payload);
      request.flush({ metadata: {}, data: group });

      expect(await result).toEqual(group);
    });

    it('should rename a group', async () => {
      const payload = { metadata: {}, data: { name: 'Dividends' } };

      const result = firstValueFrom(service.updateGroup('group-1', payload));

      const request = httpController.expectOne({
        method: 'PUT',
        url: `${BASE}/groups/group-1`,
      });
      expect(request.request.body).toEqual(payload);
      request.flush({ metadata: {}, data: { ...group, name: 'Dividends' } });

      expect(await result).toEqual({ ...group, name: 'Dividends' });
    });

    it('should delete a group', async () => {
      const result = firstValueFrom(service.deleteGroup('group-1'));

      httpController
        .expectOne({ method: 'DELETE', url: `${BASE}/groups/group-1` })
        .flush(null);

      expect(await result).toBeNull();
    });

    it('should reorder the groups', async () => {
      const payload = {
        metadata: {},
        data: { groupIds: ['group-2', 'group-1'] },
      };
      const reordered = [
        { ...group, id: 'group-2', name: 'Growth', position: 0 },
        { ...group, position: 1 },
      ];

      const result = firstValueFrom(service.reorderGroups(payload));

      const request = httpController.expectOne({
        method: 'PUT',
        url: `${BASE}/groups/order`,
      });
      expect(request.request.body).toEqual(payload);
      request.flush({ metadata: {}, data: reordered });

      expect(await result).toEqual(reordered);
    });

    it('should replace the groups of an entry', async () => {
      const payload = { metadata: {}, data: { groupIds: ['group-1'] } };
      const entry = { id: '1', securityId: '123', groupIds: ['group-1'] };

      const result = firstValueFrom(service.updateEntryGroups('123', payload));

      const request = httpController.expectOne({
        method: 'PUT',
        url: `${BASE}/123/groups`,
      });
      expect(request.request.body).toEqual(payload);
      request.flush({ metadata: {}, data: entry });

      expect(await result).toEqual(entry);
    });
  });
});
