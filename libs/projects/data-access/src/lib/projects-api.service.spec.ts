import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideHttp } from '@eam-js/core/http';
import { ProcessRequestDto, ProcessResponseDto } from '@eam-js/core/processes';
import { CreateProjectPayloadDto } from '@eam-js/projects/api';
import { lastValueFrom } from 'rxjs';
import { ProjectsApiService } from './projects-api.service';

describe('ProjectsApiService', () => {
  let service: ProjectsApiService;
  let httpTesting: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        provideHttp({
          apiUrl: 'http://localhost:3333',
          batchesUrl: 'http://localhost:4444',
        }),
        provideHttpClientTesting(),
        ProjectsApiService,
      ],
    });

    service = TestBed.inject(ProjectsApiService);
    httpTesting = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    // Verify that none of the tests make any extra HTTP requests.
    httpTesting.verify();
  });

  describe('command operations', () => {
    it('should create new project', async () => {
      const payload = {
        data: {
          project: {
            title: '',
            description: null,
            state: 'ACTIVE',
            type: 'SOFTWARE',
          },
          identifierDefinition: {
            patternId: '',
            pattern: '',
          },
        },
        metadata: {},
      } satisfies ProcessRequestDto<CreateProjectPayloadDto>;

      const mockResponse = {
        data: undefined,
        metadata: {
          processId: '',
          processName: '',
          processStartTime: '',
        },
      } satisfies ProcessResponseDto<void>;

      const result = lastValueFrom(service.create(payload));

      const req = httpTesting.expectOne({
        method: 'POST',
        url: 'http://localhost:3333/business/command/projects',
      });

      req.flush(mockResponse);

      expect(await result).toEqual(mockResponse);
    });
  });
});
