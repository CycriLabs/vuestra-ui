import { AgentSessionFileDto } from '@vuestra/agent-sessions/api';

/** Folder with the transcripts of the subagents. */
const SUBAGENTS_FOLDER = 'subagents';

export type TranscriptKind = 'main' | 'subagent';

/**
 * Whether a file is a transcript, decided by its name: Vuestra does not look
 * into the files. The tools that upload them follow the same rule.
 */
export function transcriptKind(name: string): TranscriptKind | null {
  if (!/\.jsonl(\.gz)?$/.test(name)) {
    return null;
  }
  const folders = name.split('/').slice(0, -1);
  if (folders.length === 0) {
    return 'main';
  }
  return folders.at(-1) === SUBAGENTS_FOLDER ? 'subagent' : null;
}

/** The transcripts among the files, the main ones first. */
export function transcriptFiles(files: AgentSessionFileDto[]) {
  return (['main', 'subagent'] as const).flatMap(kind =>
    files.filter(({ name }) => transcriptKind(name) === kind)
  );
}
