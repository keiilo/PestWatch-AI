// Ang "utak" ng PestWatch Assistant: simpleng FAQ bot na walang AI API.
// Hinahanap nito sa tanong ang pangalan ng peste, sintomas, o paksa (hal. pag-spray),
// at sumasagot gamit ang datos ng peste at IPM na nasa database na.
import { translate as t } from '@/i18n/LanguageContext';
import { pestLabel, typeLabel } from '@/labels';
import { Pest, Recommendation } from '@/types';

export type PestInfo = Pest & { recommendations?: Recommendation[] };

export type ChatAction =
  | { kind: 'menu'; key: 'symptom' | 'control' | 'safety' | 'scan' | 'office' }
  | { kind: 'symptom'; key: SymptomKey }
  | { kind: 'pest'; id: number };

export type Chip = { label: string; action: ChatAction };

export type Card = {
  title: string;
  text: string;
  icon: 'eye-outline' | 'leaf-outline' | 'hand-left-outline' | 'bug-outline' | 'flask-outline' | 'shield-checkmark-outline';
  tone?: 'purple';
};

export type ChatMessage = {
  id: number;
  from: 'bot' | 'user';
  text: string;
  cards?: Card[];
  chips?: Chip[];
  pestId?: number;
};

// Mga sintomas at ang mga peste o sakit na maaaring sanhi nito
const SYMPTOMS = {
  hole: ['flea_beetle', 'epilachna_beetle', 'tobacco_caterpillar', 'fruit_shoot_borer'],
  spot: ['leaf_spot', 'bacterial_leaf_spot', 'phomopsis_blight'],
  powder: ['powdery_mildew', 'whiteflies'],
  yellow: ['mosaic_virus', 'aphids', 'leafhopper', 'whiteflies'],
  wilt: ['wilt', 'bacterial_blight', 'fruit_shoot_borer'],
  curl: ['leafhopper', 'aphids', 'mosaic_virus', 'melon_thrips'],
  rot: ['fruit_rot', 'phomopsis_blight'],
  web: ['spider_mite'],
  small: ['little_leaf'],
} as const;

export type SymptomKey = keyof typeof SYMPTOMS;
export const SYMPTOM_KEYS = Object.keys(SYMPTOMS) as SymptomKey[];

// Mga salitang hinahanap sa tanong (English, Tagalog, Bisaya at iba pa)
const SYMPTOM_WORDS: Record<SymptomKey, string[]> = {
  hole: ['hole', 'holes', 'butas', 'bitak', 'kinain', 'kagat', 'buslot', 'lungag', 'eaten', 'chewed'],
  spot: ['spot', 'spots', 'batik', 'mantsa', 'tuldok', 'lesion', 'blotch', 'pekas'],
  powder: ['powder', 'pulbos', 'puting', 'white', 'puti', 'abo', 'harina', 'mildew'],
  yellow: ['yellow', 'dilaw', 'naninilaw', 'nanilaw', 'yellowing', 'dalag', 'nagdalag', 'duyaw'],
  wilt: ['wilt', 'wilting', 'lanta', 'nalalanta', 'nalanta', 'laya', 'nalaya', 'droop', 'luyloy'],
  curl: ['curl', 'curling', 'kulot', 'kumukulot', 'baluktot', 'kurog', 'nakurog', 'twisted'],
  rot: ['rot', 'rotting', 'bulok', 'nabubulok', 'malata', 'lata', 'dunot', 'madunot'],
  web: ['web', 'webs', 'sapot', 'agiw', 'lawa-lawa', 'mite', 'mites'],
  small: ['small leaf', 'maliit na dahon', 'maliliit', 'gamay', 'tiny leaves', 'little leaf'],
};

// Ibang tawag sa peste (dagdag sa pangalan at local_name mula sa database)
const ALIASES: Record<string, string[]> = {
  aphids: ['aphid', 'dapulak', 'kuto ng halaman', 'plant lice'],
  fruit_shoot_borer: ['borer', 'fsb', 'shoot borer', 'fruit borer', 'uod sa bunga', 'uod'],
  whiteflies: ['whitefly', 'white fly', 'puting langaw'],
  leafhopper: ['hopper', 'jassid', 'leaf hopper'],
  flea_beetle: ['flea', 'pulgas'],
  epilachna_beetle: ['epilachna', 'ladybird', 'ladybug', 'kulisap'],
  melon_thrips: ['thrips', 'thrip'],
  spider_mite: ['mite', 'mites', 'red spider'],
  tobacco_caterpillar: ['caterpillar', 'armyworm', 'higad', 'spodoptera'],
  leaf_spot: ['leafspot', 'cercospora'],
  fruit_rot: ['rot'],
  mosaic_virus: ['mosaic', 'virus'],
  phomopsis_blight: ['phomopsis'],
  wilt: ['bacterial wilt', 'fusarium'],
  little_leaf: ['phytoplasma'],
  powdery_mildew: ['mildew', 'powdery'],
  bacterial_leaf_spot: ['bacterial spot'],
  bacterial_blight: ['blight'],
};

const WORDS = {
  safety: ['spray', 'pesticide', 'insecticide', 'fungicide', 'chemical', 'kemikal', 'lason', 'gamot', 'pang-spray', 'safe', 'ligtas', 'mask', 'gloves'],
  scan: ['scan', 'camera', 'picture', 'photo', 'litrato', 'larawan', 'kuha', 'retrato', 'how to use', 'paano gamitin'],
  office: ['office', 'technician', 'agriculturist', 'mao', 'contact', 'opisina', 'tekniko', 'tulong', 'help'],
  greet: ['hi', 'hello', 'hey', 'kumusta', 'kamusta', 'musta', 'magandang', 'maayong', 'good morning', 'good evening'],
  thanks: ['thanks', 'thank you', 'salamat', 'ty'],
};

let nextId = 1;
function bot(text: string, extra: Partial<ChatMessage> = {}): ChatMessage {
  return { id: nextId++, from: 'bot', text, ...extra };
}
export function userMessage(text: string): ChatMessage {
  return { id: nextId++, from: 'user', text };
}

function normalize(s: string): string {
  return ` ${s.toLowerCase().replace(/[^a-z0-9ñ\s-]/g, ' ').replace(/\s+/g, ' ').trim()} `;
}

// Buong salita lang ang tugma (para hindi tumugma ang "hi" sa "chili")
function hasWord(text: string, word: string): boolean {
  return text.includes(` ${normalize(word).trim()} `);
}

export function menuChips(): Chip[] {
  return [
    { label: t('chat.chipSymptom'), action: { kind: 'menu', key: 'symptom' } },
    { label: t('chat.chipControl'), action: { kind: 'menu', key: 'control' } },
    { label: t('chat.chipSafety'), action: { kind: 'menu', key: 'safety' } },
    { label: t('chat.chipScan'), action: { kind: 'menu', key: 'scan' } },
    { label: t('chat.chipOffice'), action: { kind: 'menu', key: 'office' } },
  ];
}

export function welcome(): ChatMessage {
  return bot(t('chat.welcome'), { chips: menuChips() });
}

function pestChips(pests: PestInfo[]): Chip[] {
  return pests.map((p) => ({ label: pestLabel(p.name), action: { kind: 'pest', id: p.id } }));
}

// Buong sagot tungkol sa isang peste: paglalarawan, palatandaan at IPM (moderate)
function pestAnswer(p: PestInfo): ChatMessage {
  const rec = p.recommendations?.find((r) => r.severity === 'moderate') ?? p.recommendations?.[0];
  const cards: Card[] = [];
  if (p.symptoms) cards.push({ title: t('pest.signs'), text: p.symptoms, icon: 'eye-outline' });
  if (rec?.cultural_control) cards.push({ title: t('rec.cultural'), text: rec.cultural_control, icon: 'leaf-outline' });
  if (rec?.physical_control) cards.push({ title: t('rec.physical'), text: rec.physical_control, icon: 'hand-left-outline' });
  if (rec?.biological_control) cards.push({ title: t('rec.biological'), text: rec.biological_control, icon: 'bug-outline' });
  if (rec?.chemical_option)
    cards.push({ title: t('rec.chemical'), text: rec.chemical_option, icon: 'flask-outline', tone: 'purple' });

  const head = `${pestLabel(p.name)} (${typeLabel(p.type)})`;
  return bot(p.description ? `${head}\n${p.description}` : head, {
    cards,
    pestId: p.id,
    chips: [
      { label: t('chat.chipSafety'), action: { kind: 'menu', key: 'safety' } },
      { label: t('chat.chipOffice'), action: { kind: 'menu', key: 'office' } },
    ],
  });
}

function symptomAnswer(key: SymptomKey, pests: PestInfo[]): ChatMessage {
  const names: readonly string[] = SYMPTOMS[key];
  const found = pests.filter((p) => names.includes(p.name));
  if (found.length === 0) return bot(t('chat.notUnderstood'), { chips: menuChips() });
  return bot(t('chat.symptomMatches', { symptom: t(`chat.sym.${key}`) }), { chips: pestChips(found) });
}

// Sagot sa pinindot na button
export function respondToAction(action: ChatAction, pests: PestInfo[]): ChatMessage {
  if (action.kind === 'pest') {
    const p = pests.find((x) => x.id === action.id);
    return p ? pestAnswer(p) : bot(t('chat.notUnderstood'), { chips: menuChips() });
  }
  if (action.kind === 'symptom') return symptomAnswer(action.key, pests);

  switch (action.key) {
    case 'symptom':
      return bot(t('chat.askSymptom'), {
        chips: SYMPTOM_KEYS.map((k) => ({ label: t(`chat.sym.${k}`), action: { kind: 'symptom', key: k } })),
      });
    case 'control':
      return bot(t('chat.askPest'), { chips: pestChips(pests) });
    case 'safety':
      return bot(t('chat.safety'), { chips: menuChips() });
    case 'scan':
      return bot(`${t('help.scan')}\n\n${t('result.tryClearerBody')}`, { chips: menuChips() });
    case 'office':
      return bot(t('office.body'), { chips: menuChips() });
  }
}

// Sagot sa tinype na tanong
export function respondToText(input: string, pests: PestInfo[]): ChatMessage {
  const text = normalize(input);

  // 1. Pangalan ng peste o sakit (pinakamahabang tugma ang panalo)
  let best: { pest: PestInfo; len: number } | null = null;
  for (const p of pests) {
    const names = [p.name.replace(/_/g, ' '), pestLabel(p.name), p.local_name ?? '', ...(ALIASES[p.name] ?? [])];
    for (const n of names) {
      const w = normalize(n).trim();
      if (w.length >= 3 && text.includes(` ${w} `) && (!best || w.length > best.len)) {
        best = { pest: p, len: w.length };
      }
    }
  }
  // Mas tiyak ang sintomas kaysa sa maikling alias (hal. "uod" vs "butas sa bunga")
  const symptom = SYMPTOM_KEYS.find((k) => SYMPTOM_WORDS[k].some((w) => hasWord(text, w)));
  if (best && (best.len >= 5 || !symptom)) return pestAnswer(best.pest);

  // 2. Mga paksa
  if (WORDS.safety.some((w) => hasWord(text, w))) return respondToAction({ kind: 'menu', key: 'safety' }, pests);
  if (symptom) return symptomAnswer(symptom, pests);
  if (best) return pestAnswer(best.pest);
  if (WORDS.scan.some((w) => hasWord(text, w))) return respondToAction({ kind: 'menu', key: 'scan' }, pests);
  if (WORDS.office.some((w) => hasWord(text, w))) return respondToAction({ kind: 'menu', key: 'office' }, pests);
  if (WORDS.thanks.some((w) => hasWord(text, w))) return bot(t('chat.thanks'), { chips: menuChips() });
  if (WORDS.greet.some((w) => hasWord(text, w))) return welcome();

  // 3. Hindi naintindihan
  return bot(t('chat.notUnderstood'), { chips: menuChips() });
}
