export type ComponentType =
  | 'resistor'
  | 'capacitor'
  | 'inductor'
  | 'diode'
  | 'led'
  | 'transistor'
  | 'mosfet'
  | 'ic'
  | 'microcontroller'
  | 'regulator'
  | 'fuse'
  | 'crystal'
  | 'connector'
  | 'relay'
  | 'transformer'
  | 'varistor'
  | 'potentiometer'
  | 'optocoupler'
  | 'sensor'
  | 'other';

export type ComponentCondition =
  | 'healthy'
  | 'burnt'
  | 'missing'
  | 'marking_erased'
  | 'shorted'
  | 'open'
  | 'corroded'
  | 'unknown';

export type Severity = 'low' | 'medium' | 'high';

export interface Alternative {
  name: string;
  value: string;
  reason: string;
  notes?: string;
}

export interface ComponentAnalysis {
  ref: string;
  name: string;
  type: ComponentType;
  value: string;
  condition: ComponentCondition;
  confidence: number;
  function: string;
  symptoms: string[];
  cause: string;
  bestAlternative: Alternative;
  replacementSteps: string[];
  safetyNote?: string;
}

export interface SuspectArea {
  ref: string;
  location: string;
  issue: string;
  severity: Severity;
}

export interface AnalysisResult {
  mode: 'board' | 'component';
  device: string;
  boardDescription: string;
  boardGuess: string;
  summary: string;
  confidence: number;
  components: ComponentAnalysis[];
  suspects: SuspectArea[];
  tips: string[];
  safetyNote: string;
}

export interface PickedImage {
  uri: string;
  base64: string;
  width: number;
  height: number;
}

export interface TapPoint {
  x: number;
  y: number;
}

export interface AnalysisSession {
  image: PickedImage;
  device: string;
  boardDescription: string;
  point?: TapPoint;
  result?: AnalysisResult;
}

export interface HistoryItem {
  id: string;
  createdAt: number;
  device: string;
  boardDescription: string;
  mode: 'board' | 'component';
  thumbnail: string;
  result: AnalysisResult;
}
