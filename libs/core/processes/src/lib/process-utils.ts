import { ProcessRequestDto } from './process-models';

export function createPayload<T>(data: T): ProcessRequestDto<T> {
  return { data, metadata: {} };
}
