const BASE_URL = 'http://10.0.2.2:8000';

export type ParsedDtc = {
  code: string;
  system: 'powertrain' | 'chassis' | 'body' | 'network';
  status?: string | null;
  description?: string | null;
  confidence?: number;

  title?: string | null;
  severity?: number | null;
  drive_advice?: string | null;
  purchase_impact?: 'low' | 'medium' | 'high' | null;
  cost_range_mxn?: number[] | null;
  common_causes?: {cause: string; weight?: number}[] | null;
  quick_tests?: string[] | null;
  kb_source?: string | null;
};

export type RiskResultApi = {
  level: 'low' | 'medium' | 'high';
  score: number;
  confidence: 'low' | 'medium' | 'high';
  reasons: string[];
  actionPlan: string[];
};

export type VehicleDetected = {
  vin?: string | null;
  vinLast6?: string | null;
  year?: number | null;
  make?: string | null;
  model?: string | null;
  engine?: string | null;
  confidence?: number;
  auction?: {vin?: string | null; links?: {label: string; url: string}[]};
};

export type AnalyzeReportResponse = {
  dtcs: ParsedDtc[];
  risk: RiskResultApi;
  meta: Record<string, any> & {vehicleDetected?: VehicleDetected};
};

export async function analyzeReportPdf(params: {
  uri: string;
  name: string;
  type?: string;
}): Promise<AnalyzeReportResponse> {
  const form = new FormData();

  form.append('file', {
    uri: params.uri,
    name: params.name,
    type: params.type || 'application/pdf',
  } as any);

  const res = await fetch(`${BASE_URL}/analyze-report`, {
    method: 'POST',
    body: form,
    headers: {Accept: 'application/json'},
  });

  if (!res.ok) {
    const msg = await res.text().catch(() => 'Unknown error');
    throw new Error(`Backend error (${res.status}): ${msg}`);
  }

  return res.json();
}