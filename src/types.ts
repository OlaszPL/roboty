export type DocId = string; // W00–W07, L1…L18

export interface Ref { doc: DocId; page: number }

export type Topic =
  | 'Podstawy' | 'Sterowanie' | 'Lokomocja' | 'Percepcja' | 'Nawigacja'
  | 'Lokalizacja' | 'Planowanie' | 'Grupy robotów' | 'AI' | 'Laby';

export type WheelKind = 'diff' | 'omni' | 'mecanum';

interface Base {
  id: string;
  topic?: string;
  points?: number;
  prompt?: string;
  /** obraz pokazany nad zadaniem: "W05/p040" albo ścieżka "assets/…" */
  image?: string;
  imageWidth?: string;
  /** rysunek robota z gotowymi strzałkami kół (zadanie odwrotne) */
  fig?: { kind: WheelKind; motion: string };
  explanation?: string;
  refs?: Ref[];
  /** źródło, np. "Kolokwium 2024, zad. 3" */
  source?: string;
}

export interface QSingle extends Base { type: 'single'; options: string[]; answer: number; shuffle?: boolean }
export interface QMulti extends Base { type: 'multi'; options: string[]; answer: number[]; shuffle?: boolean }
/** Luka z listą (options) albo do wpisania (bez options; akceptowane: answer + accept). */
export interface Blank { options?: string[]; answer: string; accept?: string[] }
export interface QClozeSelect extends Base { type: 'cloze-select'; text: string; blanks: Blank[]; shuffleOptions?: boolean }
export interface QClozeDrag extends Base { type: 'cloze-drag'; text: string; answers: (string | string[])[]; distractors?: string[]; reuse?: boolean; keepBankOrder?: boolean }
export interface QClozeText extends Base { type: 'cloze-text'; text: string; answers: (string | string[])[] }
export interface QNumeric extends Base { type: 'numeric'; answer: number; tolerance?: number; unit?: string; alsoAccept?: number[] }
export interface QOrder extends Base { type: 'order'; items: string[]; orderLabel?: string }
export interface QMatch extends Base { type: 'match'; pairs: [string, string][]; distractors?: string[]; shuffle?: boolean }
export interface QSelf extends Base { type: 'self'; modelAnswer: string; draw?: boolean; refImages?: string[]; textarea?: boolean }
export interface QImgDrop extends Base {
  type: 'imgdrop'; img: string;
  zones: { x: number; y: number; w: number; h: number; answer: string }[];
  distractors?: string[]; reuse?: boolean;
}
export interface QGrid extends Base {
  type: 'grid';
  grid: { map: string[]; mode: 'astar' | 'wavefront'; moore?: boolean; metric?: 'max' | 'manhattan'; tokens?: number; startLabel?: string; goalLabel?: string };
}
export interface QWheels extends Base { type: 'wheels'; robots: { kind: WheelKind; motion: string; caption?: string }[] }

export type Question =
  | QSingle | QMulti | QClozeSelect | QClozeDrag | QClozeText | QNumeric
  | QOrder | QMatch | QSelf | QImgDrop | QGrid | QWheels;

export interface CheckResult { frac: number | null }
export interface Controller {
  check(): CheckResult;
  needsGrade?: boolean;
  key?(n: number): void;
}
