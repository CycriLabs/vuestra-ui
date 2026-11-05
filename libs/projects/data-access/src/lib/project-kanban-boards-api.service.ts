import { HttpContext } from '@angular/common/http';
import { inject, Service } from '@angular/core';
import {
  CollectionDto,
  CollectionRequestDto,
  ProcessRequestDto,
  ProcessResponseDto,
} from '@vuestra/backend/api';
import { RequestBuilder } from '@vuestra/core/http';
import {
  CreateKanbanBoardDto,
  KanbanBoardDto,
  KanbanBoardIssuesDto,
  ProjectKanbanBoardsApi,
  UpdateKanbanBoardDto,
} from '@vuestra/projects/api';
import { map, Observable } from 'rxjs';

export const PROJECT_KANBAN_BOARDS_KEYS = {
  all: () => ['projectKanbanBoards'] as const,
  boards: (projectSlug: string) =>
    [...PROJECT_KANBAN_BOARDS_KEYS.all(), projectSlug] as const,
  board: (projectSlug: string, boardId: string) =>
    [...PROJECT_KANBAN_BOARDS_KEYS.all(), projectSlug, boardId] as const,
  issues: (projectSlug: string, boardId: string) =>
    [
      ...PROJECT_KANBAN_BOARDS_KEYS.board(projectSlug, boardId),
      'issues',
    ] as const,
};

@Service()
export class ProjectKanbanBoardsApiService {
  private readonly rb = inject(RequestBuilder);

  create(
    projectSlug: string,
    payload: ProcessRequestDto<CreateKanbanBoardDto>
  ): Observable<KanbanBoardDto> {
    return this.rb
      .post<
        ProcessResponseDto<KanbanBoardDto>,
        ProcessRequestDto<CreateKanbanBoardDto>
      >(
        ProjectKanbanBoardsApi.COMMAND_KANBAN_BOARDS,
        { value: payload },
        {
          path: { projectSlug },
        }
      )
      .pipe(map(response => response.data));
  }

  read(
    projectSlug: string,
    collectionParams?: CollectionRequestDto
  ): Observable<CollectionDto<KanbanBoardDto>> {
    return this.rb.get<CollectionDto<KanbanBoardDto>>(
      ProjectKanbanBoardsApi.QUERY_KANBAN_BOARDS,
      {
        path: { projectSlug },
        query: collectionParams,
      }
    );
  }

  readOne(
    projectSlug: string,
    boardId: string,
    options?: { context?: HttpContext }
  ): Observable<KanbanBoardDto> {
    return this.rb.get<KanbanBoardDto>(
      ProjectKanbanBoardsApi.QUERY_KANBAN_BOARD,
      {
        path: { projectSlug, id: boardId },
        context: options?.context,
      }
    );
  }

  /**
   * Issues shown on the board, grouped by swimlane and workflow state.
   */
  readIssues(
    projectSlug: string,
    boardId: string
  ): Observable<KanbanBoardIssuesDto> {
    return this.rb.get<KanbanBoardIssuesDto>(
      ProjectKanbanBoardsApi.QUERY_KANBAN_BOARD_ISSUES,
      {
        path: { projectSlug, id: boardId },
      }
    );
  }

  update(
    projectSlug: string,
    boardId: string,
    payload: ProcessRequestDto<UpdateKanbanBoardDto>
  ): Observable<void> {
    return this.rb.post<void, ProcessRequestDto<UpdateKanbanBoardDto>>(
      ProjectKanbanBoardsApi.COMMAND_KANBAN_BOARD,
      { value: payload },
      {
        path: { projectSlug, id: boardId },
      }
    );
  }

  delete(projectSlug: string, boardId: string): Observable<void> {
    return this.rb.delete<void>(ProjectKanbanBoardsApi.COMMAND_KANBAN_BOARD, {
      path: { projectSlug, id: boardId },
    });
  }
}
