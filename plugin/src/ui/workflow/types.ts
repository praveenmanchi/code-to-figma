// UI contracts of the workflow hooks: the component list (builder) and the variables of one component.
import type { MappingBuilderApi } from './builderTypes';
import type { VariablesApi } from './variables/types';

export * from './builderTypes';
export * from './variables/types';

export interface WorkflowApi {
  readonly builder: MappingBuilderApi;
  readonly variables: VariablesApi;
}
