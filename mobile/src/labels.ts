export const PEST_LABELS: Record<string, string> = {
  healthy: 'Healthy',
  fruit_shoot_borer: 'Fruit and Shoot Borer',
  aphids: 'Aphids',
  whiteflies: 'Whiteflies',
  leafhopper: 'Leafhopper',
  flea_beetle: 'Flea Beetle',
  leaf_spot: 'Leaf Spot',
  other_defect: 'Other Defect',
};

export const PART_LABELS: Record<string, string> = {
  leaf: 'Eggplant leaf',
  stem: 'Eggplant stem',
  fruit: 'Eggplant fruit',
  whole: 'Whole plant',
};

export function pestLabel(name?: string | null): string {
  if (!name) {
    return 'Unknown';
  }
  return PEST_LABELS[name] ?? name.replace(/_/g, ' ');
}

export function partLabel(part?: string | null): string {
  if (!part) {
    return 'Eggplant';
  }
  return PART_LABELS[part] ?? 'Eggplant';
}

export function formatDate(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) {
    return '';
  }
  return d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
}

export function formatTime(iso: string): string {
  const d = new Date(iso);
  if (isNaN(d.getTime())) {
    return '';
  }
  return d.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
}

export function firstName(full?: string | null): string {
  if (!full) {
    return 'Farmer';
  }
  return full.trim().split(/\s+/)[0] || 'Farmer';
}