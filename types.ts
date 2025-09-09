
export enum ItemType {
  Kimono = "kimono",
  Obi = "obi",
  Obijime = "obijime",
  Obiage = "obiage",
  Obidome = "obidome",
  Haneri = "haneri",
  Zori = "zori",
  Bag = "bag",
  Juban = "juban",
  Others = "others",
}

export enum KimonoKind {
  Homongi = "訪問着",
  Tsukesage = "付下げ",
  Iromuji = "色無地",
  Komon = "小紋",
  Tsumugi = "紬",
  Furisode = "振袖",
  Tomesode = "留袖",
  Yukata = "浴衣",
  EdoKomon = "江戸小紋",
}

export enum ObiKind {
  Fukuro = "袋帯",
  Nagoya = "名古屋帯",
  Hanhaba = "半幅帯",
  Kaku = "角帯",
}

export enum Season {
  Awase = "袷",
  Hitoe = "単衣",
  Usumono = "薄物",
}

export enum Formality {
  Formal = "礼装",
  SemiFormal = "準礼装",
  SmartCasual = "略礼装",
  Casual = "カジュアル",
}

export enum Pattern {
  Solid = "無地",
  FinePattern = "小紋",
  Classic = "古典",
  Geometric = "幾何",
  Floral = "花",
  Abstract = "抽象",
  Checkered = "市松",
  Striped = "縞",
  Dots = "ドット",
  Animal = "動物",
  Landscape = "風景",
}

export enum StylePref {
  Subdued = "落ち着き",
  Gorgeous = "華やか",
  Modern = "モダン",
  Classic = "古典",
  Chic = "渋め",
  Cute = "かわいい",
}

export enum TpoTag {
  Everyday = "普段",
  TeaCeremony = "茶席",
  Theatre = "観劇",
  Dining = "食事会",
  EntranceCeremony = "入学式",
  GraduationCeremony = "卒業式",
  Wedding = "婚礼",
  NewYear = "初詣",
  Shichigosan = "七五三",
  Mourning = "弔事",
}

export type Material = "正絹" | "麻" | "綿" | "化繊" | "混";

export interface Item {
  id: string;
  type: ItemType;
  name: string;
  images: string[];
  colors: { primary: string; secondary: string[] };
  pattern: Pattern;
  material: Material;
  season: Season;
  formality: Formality;
  use_tags: TpoTag[];
  notes?: string;
  kimono_kind?: KimonoKind;
  obi_kind?: ObiKind;
}

export interface CoordinationRequest {
  tpo: TpoTag[];
  season: Season;
  style_pref: StylePref;
  anchor_item_id?: string | null;
}

export interface SuggestedItemSet {
  kimono?: string;
  obi?: string;
  obijime?: string;
  obiage?: string;
  obidome?: string;
  haneri?: string;
  zori?: string;
  bag?: string;
}

export interface CoordinationCandidate {
  score: number;
  items: SuggestedItemSet;
  reasons: string[];
  conflicts: string[];
  alternatives: { replace: keyof SuggestedItemSet; with: string }[];
}

export interface SuggestCoordinationResponse {
  candidates: CoordinationCandidate[];
  explanations: {
    rules_checked: string[];
    notes: string;
  };
}
