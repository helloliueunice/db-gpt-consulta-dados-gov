import { ChatPt } from './chat';
import { CommonPt } from './common';
import FinancialPt from './financial';
import { FlowPt } from './flow';
import KsPt from './knowledgeSource';
import { ObservabilityPt } from './observability';
import { PluginsPt } from './plugins';
import { SemanticCenterPt } from './semanticCenter';
import { SemanticProvenancePt } from './semanticProvenance';
import { TaskflowPt } from './taskflow';
import WikiPt from './wiki';

const pt: Record<string, unknown> = {
  ...FinancialPt,
  ...ChatPt,
  ...FlowPt,
  ...CommonPt,
  ...ObservabilityPt,
  ...SemanticCenterPt,
  ...SemanticProvenancePt,
  ...TaskflowPt,
  ...WikiPt,
  ...KsPt,
  ...PluginsPt,
};

export default pt;
