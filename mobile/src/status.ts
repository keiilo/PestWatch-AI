import { CONFIDENCE_THRESHOLD } from '@/constants';
import { Scan } from '@/types';

export type ScanStatus = {
  labelKey: string;
  tone: 'warning' | 'success' | 'neutral';
};

// Ang pangalan ng nakumpirmang peste o sakit (pasado sa threshold), o null kung wala.
export function confirmedPestName(scan: Scan): string | null {
  const top = [...(scan.detections ?? [])].sort((a, b) => b.confidence - a.confidence)[0];
  return top && top.confidence >= CONFIDENCE_THRESHOLD ? (top.pest?.name ?? null) : null;
}

// Ang badge sa listahan ng scans. Ang labelKey ay isasalin gamit ang t().
export function scanStatus(scan: Scan): ScanStatus {
  const top = [...(scan.detections ?? [])].sort((a, b) => b.confidence - a.confidence)[0];

  // Walang natukoy (hal. hindi talong ang litrato): hindi ito "Healthy"
  if (!top) {
    return { labelKey: 'status.notRecognized', tone: 'neutral' };
  }

  if (top.confidence < CONFIDENCE_THRESHOLD) {
    return { labelKey: 'status.notRecognized', tone: 'neutral' };
  }

  const type = top.pest?.type;

  if (type === 'healthy') {
    return { labelKey: 'status.healthy', tone: 'success' };
  }
  if (type === 'disease') {
    return { labelKey: 'status.disease', tone: 'warning' };
  }
  if (type === 'defect') {
    return { labelKey: 'status.defect', tone: 'warning' };
  }

  return { labelKey: 'status.pest', tone: 'warning' };
}