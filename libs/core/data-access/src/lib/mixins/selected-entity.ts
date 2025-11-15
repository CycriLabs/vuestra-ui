import { linkedQueryParam } from 'ngxtension/linked-query-param';
import { Constructor } from './base';

export function SelectedEntity<TBase extends Constructor>(
  entityKey = 'transaction'
) {
  return (Base: TBase) => SelectedEntityInternal<TBase>(Base, entityKey);
}

function SelectedEntityInternal<TBase extends Constructor>(
  Base: TBase,
  entityKey: string
) {
  return class extends Base {
    readonly selectedEntityId = linkedQueryParam<string>(entityKey);

    selectEntity(entity: { id: string }) {
      this.selectedEntityId.update(current =>
        current !== entity.id ? entity.id : null
      );
    }

    deselectEntity() {
      this.selectedEntityId.set(null);
    }
  };
}
