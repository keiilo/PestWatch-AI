export type Severity = 'none' | 'low' | 'moderate' | 'high';

export type Pest = {
  id: number;
  name: string;
  local_name?: string | null;
  type: string;
  description?: string;
  symptoms?: string;
};

export type Detection = {
  id: number;
  confidence: number;
  bbox?: { x: number | null; y: number | null; width: number | null; height: number | null };
  pest?: Pest;
};

export type Recommendation = {
  id: number;
  pest_id?: number;
  severity: string;
  cultural_control?: string | null;
  physical_control?: string | null;
  biological_control?: string | null;
  chemical_option?: string | null;
  safety_notes?: string | null;
};

export type Scan = {
  id: number;
  image_url: string;
  // Larawang may marka ng pinsala mula sa AI (null kapag hindi nasukat)
  marked_image_url?: string | null;
  plant_part?: string;
  variety?: string;
  severity: Severity;
  damage_percent: number;
  scanned_at: string;
  recommendations_saved?: boolean;
  archived?: boolean;
  detections?: Detection[];
  recommendations?: Recommendation[];
};