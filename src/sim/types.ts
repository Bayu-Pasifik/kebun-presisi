export type Stage =
  | 'kosong'
  | 'diolah'
  | 'ditanam'
  | 'vegetatif'
  | 'generatif'
  | 'matang'
  | 'siap_panen'

export type WeatherKind = 'cerah' | 'mendung' | 'hujan' | 'kemarau'

export type EventKind = 'hujan_deras' | 'kekeringan' | 'pompa_rusak'

export interface ActiveEvent {
  kind: EventKind
  left: number // tick tersisa
}

/** Kondisi lingkungan per tick: dihitung dari cuaca + event aktif. */
export interface Env {
  evap: number
  rain: number
}

export interface Plot {
  id: number
  moisture: number // 0-100
  nutrient: number // 0-100
  ph: number // 4.0-8.0
  health: number // 0-100
  pest: number // 0-100
  stage: Stage
  progress: number // 0-100, sejak ditanam
}

export type ActionKind = 'till' | 'plant' | 'irrigate' | 'fertilize' | 'spray' | 'harvest'

export const STAGE_LABEL: Record<Stage, string> = {
  kosong: 'Kosong',
  diolah: 'Diolah',
  ditanam: 'Ditanam',
  vegetatif: 'Vegetatif',
  generatif: 'Generatif',
  matang: 'Matang',
  siap_panen: 'Siap panen',
}
