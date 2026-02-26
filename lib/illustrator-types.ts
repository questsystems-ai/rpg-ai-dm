export interface CharacterEntry {
  name: string;
  aliases: string[];            // "Rhys", "Rhysand", "The High Lord"
  role: "protagonist" | "love_interest" | "antagonist" | "supporting";
  species: string;              // "High Fae", "human", "half-blood"
  appearance: string;           // physical description for image prompts
  personality: string;          // for behavioral cues
  speechPattern: string;        // how they talk (terse, formal, teasing)
  promptKeywords: string;       // assembled image generation keywords
}

export interface LocationEntry {
  name: string;
  aliases: string[];
  atmosphere: string;           // "candlelit", "oppressive marble", "wild forest"
  lighting: string;             // typical lighting for this location
  promptKeywords: string;       // assembled image generation keywords
}

export interface StyleFingerprint {
  tone: string;                 // "dark romantic", "slow burn tension", "witty banter"
  colorPalette: string;         // "jewel tones, deep shadows, gold accents"
  artistMatch: string;          // best matching artist from our artist db
  visualStyle: string;          // "painterly fantasy", "cinematic", "ethereal"
}

export interface SceneEntry {
  sceneIndex: number;
  chapterNumber: number;
  startParagraph: number;
  endParagraph: number;
  location: string;             // references LocationEntry.name
  charactersPresent: string[];  // references CharacterEntry.name
  sceneType: SceneType;
  emotionalBeat: string;        // "first meeting — recognition", "almost-kiss interrupted"
  isKeyMoment: boolean;         // true = animation candidate
  illustrationPriority: "high" | "medium" | "low";
  generatedPrompt?: string;     // assembled after world bible pass
  imageUrl?: string;
  videoUrl?: string;
}

export type SceneType =
  | "first_meeting"
  | "charged_conversation"
  | "almost_kiss"
  | "kiss"
  | "romantic_tension"
  | "emotional_confession"
  | "betrayal"
  | "reconciliation"
  | "action_combat"
  | "court_intrigue"
  | "quiet_moment"
  | "creature_encounter"
  | "magic_scene"
  | "establishing_location"
  | "chapter_opener"
  | "general";

export interface WorldBible {
  bookId: string;
  characters: CharacterEntry[];
  locations: LocationEntry[];
  styleFingerprint: StyleFingerprint;
  relationshipMap: Record<string, Record<string, string>>; // char→char→relationship
}

export interface BookProcessingJob {
  bookId: string;
  token: string;
  status: "uploading" | "extracting" | "building_world_bible" |
          "parsing_scenes" | "generating_illustrations" | "ready" | "error";
  progress: number;   // 0–100
  currentTask: string;
}
