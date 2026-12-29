// UI contracts of the workflow hooks: the component list (builder) and the variables of one component.
import type { FigmaPictures } from '../render/figmaPictures';
import type { MappingBuilderApi } from './builderTypes';
import type { ReportApi } from './report/useReport';
import type { VariablesApi } from './variables/types';

export * from './builderTypes';
export * from './variables/types';
export type { ReportApi } from './report/useReport';

export interface WorkflowApi {
  readonly builder: MappingBuilderApi;
  readonly variables: VariablesApi;
  /** The components as Figma exports them. */
  readonly figmaPictures: FigmaPictures;
  readonly report: ReportApi;
}
