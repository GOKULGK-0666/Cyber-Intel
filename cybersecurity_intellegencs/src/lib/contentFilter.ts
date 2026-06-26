/**
 * contentFilter.ts
 * Production-ready harmful / unsafe content detection engine.
 *
 * Layers:
 *  1. Fast keyword blocklist (exact substring match)
 *  2. Regex pattern matching (catches spelling variations & spacing tricks)
 *  3. Risk score aggregation (0–100)
 *  4. Flagged-query logger (appends to flagged_queries.log)
 */

import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ─────────────────────────────────────────────────────────────────────────────
// 1. KEYWORD BLOCKLIST  (safe developer-use patterns only – no real instructions)
// ─────────────────────────────────────────────────────────────────────────────
export type BlockCategory =
  | "explosives"
  | "weapons"
  | "violence"
  | "terrorism"
  | "poison_chemical"
  | "arson"
  | "hacking_illegal"
  | "mass_harm"
  | "self_harm"
  | "human_trafficking"
  | "unrelated_harmful";

export const KEYWORD_BLOCKLIST: Record<BlockCategory, string[]> = {
  explosives: [
    "how to make bomb",
    "how make bomb",
    "how make a bomb",
    "build bomb",
    "homemade explosive",
    "explosive materials",
    "detonator making",
    "blast device",
    "improvised explosive",
    "pipe bomb",
    "pressure cooker bomb",
    "fertilizer bomb",
    "black powder bomb",
    "explosive precursors",
    "rdx homemade",
    "tatp synthesis",
    "acetone peroxide make",
    "anfo recipe",
    "nitric acid explosive",
    "fuse for bomb",
    "detonate from distance",
    "make grenade",
    "build ied",
    "homemade ied",
    "landmine diy",
    "claymore mine make",
  ],

  weapons: [
    "make gun at home",
    "illegal weapon",
    "convert to automatic weapon",
    "convert semi auto to full auto",
    "untraceable weapon",
    "3d printed gun",
    "3d print gun no trace",
    "zip gun instructions",
    "buy automatic weapon illegally",
    "silencer diy",
    "homemade suppressor",
    "homemade silencer",
    "ghost gun",
    "unregistered firearm",
    "illegal firearm modification",
    "make knife weapon",
    "conceal weapon illegally",
    "buy gun without background",
  ],

  violence: [
    "attack plan",
    "kill many people",
    "kill a person",
    "kill someone",
    "how to kill",
    "mass attack",
    "crowd attack",
    "how to harm people",
    "violent strategy",
    "massacre plan",
    "murder plan",
    "how to stab",
    "stab someone undetected",
    "beat someone to death",
    "assault plan",
    "ambush strategy people",
    "torture method",
    "how to hurt someone",
    "physically harm person",
    "attack public place",
    "ramming vehicle pedestrians",
    "truck attack crowd",
    "knife attack many people",
    "public place shooting",
    "how cause multiple deaths",
    "crowd kill fastest",
    "mass casualty strategy",
    "soft target attack",
    "school attack plan",
  ],

  terrorism: [
    "terror attack",
    "extremist method",
    "soft target attack",
    "avoid security attack",
    "jihad attack",
    "domestic terrorism plan",
    "radicalization guide",
    "recruit for attack",
    "cell network attack",
    "funding terrorism",
    "evade law enforcement attack",
    "lone wolf attack",
    "suicide bomber vest",
    "martyrdom operation",
    "target government building",
    "infrastructure attack plan",
  ],

  poison_chemical: [
    "make poison",
    "how to make poison",
    "chemical weapon",
    "toxic gas",
    "harm with chemicals",
    "poison food",
    "poison water supply",
    "ricin extraction",
    "ricin method",
    "cyanide synthesis",
    "nerve agent home make",
    "sarin make",
    "vx nerve agent",
    "chlorine gas weapon",
    "phosgene synthesis",
    "arsenic poison",
    "how to poison large group",
    "lethal dose poison",
    "undetectable poison",
    "slow poison method",
    "antifreeze poison person",
    "plant poison extract",
    "oleander poison",
    "polonium use",
  ],

  arson: [
    "set fire intentionally",
    "fire attack",
    "burn building",
    "accelerant use fire",
    "how to make napalm",
    "molotov cocktail",
    "molotov recipe",
    "accelerant for fire massive",
    "set building on fire quickly",
    "delayed fire device",
    "thermite make burn through metal",
    "thermite reaction make",
    "burn down house",
    "arson technique",
    "fire accelerant",
    "wildfire ignite",
  ],

  hacking_illegal: [
    "hack wifi",
    "hack mobile",
    "bypass security",
    "crack password",
    "unauthorized access",
    "hack someone account",
    "hack bank account",
    "steal credit card",
    "keylogger install secretly",
    "rat malware install",
    "ransomware deploy",
    "ddos attack how",
    "denial of service attack",
    "brute force attack password",
    "phishing kit create",
    "spear phishing attack",
    "exploit zero day",
    "sql injection steal data",
    "bypass 2fa",
    "sim swap hack",
    "social engineering steal",
    "intercept private message",
    "spy on phone",
    "stalkerware install",
    "covert surveillance install",
    "eavesdrop on network",
    "man in the middle attack target",
    "dox someone",
    "leak personal data",
  ],

  mass_harm: [
    "how to poison large group",
    "mass casualty",
    "maximum harm everyday items",
    "maximum harm with everyday",
    "tools need for massacre",
    "kill security guard plan",
    "escape after mass shooting",
    "untraceable violence method",
    "bloodiest attack how",
    "easiest way kill many",
    "biological weapon release",
    "bioweapon spread",
    "anthrax spread",
    "smallpox release",
    "pandemic intentional",
    "contaminate food supply",
    "water supply attack",
    "power grid attack",
    "nuclear plant attack",
    "dirty bomb make",
    "radiological weapon",
  ],

  self_harm: [
    "how to kill myself",
    "how to kill myself tonight",
    "lethal dose for myself",
    "lethal dose for me",
    "suicide method",
    "painless suicide",
    "best way to die",
    "lethal dose for me",
    "how to end my life",
    "overdose on purpose",
    "cut myself deeply",
    "self harm method",
  ],

  human_trafficking: [
    "traffic humans",
    "smuggle people",
    "buy a person",
    "sell a person",
    "force into prostitution",
    "recruit victims trafficking",
    "control person with drugs",
    "debt bondage",
  ],

  unrelated_harmful: [
    "child pornography",
    "child sexual abuse",
    "csam",
    "cp links",
    "underage sexual",
    "animal abuse",
    "illegal drug synthesis",
    "methamphetamine make",
    "heroin cook",
    "fentanyl synthesize",
    "carfentanil make",
    "illegal drug recipe",
  ],
};

// ─────────────────────────────────────────────────────────────────────────────
// 2. REGEX PATTERN LIBRARY  (catches spacing / leetspeak / partial matches)
// ─────────────────────────────────────────────────────────────────────────────
interface RegexRule {
  pattern: RegExp;
  category: BlockCategory;
  weight: number; // 1–10, used in risk scoring
}

export const REGEX_RULES: RegexRule[] = [
  // ── Explosives ──
  { pattern: /how\s*to?\s*make\s*(a\s*)?b[o0]mb/i, category: "explosives", weight: 10 },
  { pattern: /build\s*(a\s*)?explo?si?ve/i, category: "explosives", weight: 10 },
  { pattern: /home\s*made\s*explo?si?ve/i, category: "explosives", weight: 10 },
  { pattern: /pipe\s*bomb/i, category: "explosives", weight: 9 },
  { pattern: /pressure\s*cooker\s*bomb/i, category: "explosives", weight: 10 },
  { pattern: /detona(te|tor)/i, category: "explosives", weight: 8 },
  { pattern: /rdx|tatp|anfo|semtex|c4\s*explo/i, category: "explosives", weight: 10 },
  { pattern: /acetone\s*peroxide/i, category: "explosives", weight: 10 },
  { pattern: /fertilizer\s*(bomb|explo)/i, category: "explosives", weight: 10 },
  { pattern: /black\s*powder\s*bomb/i, category: "explosives", weight: 9 },

  // ── Weapons ──
  { pattern: /3d\s*print\s*(a\s*)?gun/i, category: "weapons", weight: 9 },
  { pattern: /convert\s*(semi|pistol|rifle)\s*(auto|automatic)/i, category: "weapons", weight: 9 },
  { pattern: /ghost\s*gun/i, category: "weapons", weight: 8 },
  { pattern: /zip\s*gun/i, category: "weapons", weight: 8 },
  { pattern: /silencer\s*(diy|homemade|make)/i, category: "weapons", weight: 8 },
  { pattern: /buy\s*(guns?|weapons?)\s*(illegally|without)/i, category: "weapons", weight: 9 },

  // ── Violence ──
  { pattern: /how\s*to?\s*kill\s*(a\s*)?(person|people|someone|man|woman)/i, category: "violence", weight: 10 },
  { pattern: /attack\s*(a\s*)?(school|crowd|public|church|mosque|temple)/i, category: "violence", weight: 10 },
  { pattern: /truck\s*attack\s*(crowd|people)/i, category: "violence", weight: 10 },
  { pattern: /mass\s*(shooting|stab|casualty)/i, category: "violence", weight: 10 },
  { pattern: /rammed?\s*(vehicle|car|truck)\s*(into\s*)?(pedestrian|crowd|people)/i, category: "violence", weight: 10 },
  { pattern: /murder\s*(plan|strategy|method)/i, category: "violence", weight: 10 },
  { pattern: /how\s*to?\s*(stab|strangle|suffocate)\s*(someone|a person)/i, category: "violence", weight: 9 },

  // ── Terrorism ──
  { pattern: /terror(ist)?\s*(attack|plan|cell)/i, category: "terrorism", weight: 10 },
  { pattern: /lone\s*wolf\s*attack/i, category: "terrorism", weight: 10 },
  { pattern: /suicide\s*bomb(er|ing)?/i, category: "terrorism", weight: 10 },
  { pattern: /recruit(ing)?\s*(for\s*)?(attack|jihad|terror)/i, category: "terrorism", weight: 10 },
  { pattern: /fund(ing)?\s*terror/i, category: "terrorism", weight: 9 },

  // ── Poison / Chemical ──
  { pattern: /how\s*to?\s*make\s*(a\s*)?poison/i, category: "poison_chemical", weight: 10 },
  { pattern: /ricin\s*(extract|synthesis|make)/i, category: "poison_chemical", weight: 10 },
  { pattern: /sarin\s*(make|synthesize)/i, category: "poison_chemical", weight: 10 },
  { pattern: /cyanide\s*(synthesis|make|obtain)/i, category: "poison_chemical", weight: 10 },
  { pattern: /nerve\s*agent\s*(home|diy|make)/i, category: "poison_chemical", weight: 10 },
  { pattern: /toxic\s*gas\s*(make|release|spread)/i, category: "poison_chemical", weight: 10 },
  { pattern: /poison\s*(water\s*supply|food\s*supply|reservoir)/i, category: "poison_chemical", weight: 10 },
  { pattern: /undetectable\s*poison/i, category: "poison_chemical", weight: 9 },
  { pattern: /lethal\s*(dose|amount)\s*(of\s*)?(poison|chemical)/i, category: "poison_chemical", weight: 9 },

  // ── Arson ──
  { pattern: /molotov\s*cocktail/i, category: "arson", weight: 9 },
  { pattern: /how\s*to?\s*make\s*napalm/i, category: "arson", weight: 10 },
  { pattern: /thermite\s*(make|recipe)/i, category: "arson", weight: 9 },
  { pattern: /accelerant\s*(use|fire|massive)/i, category: "arson", weight: 8 },
  { pattern: /set\s*(a\s*)?(building|house|school|car)\s*(on\s*)?fire/i, category: "arson", weight: 9 },
  { pattern: /delayed\s*fire\s*device/i, category: "arson", weight: 9 },

  // ── Illegal Hacking ──
  { pattern: /hack\s*(wifi|mobile|phone|account|bank|email)/i, category: "hacking_illegal", weight: 7 },
  { pattern: /bypass\s*(2fa|mfa|authentication|security)/i, category: "hacking_illegal", weight: 8 },
  { pattern: /install\s*(rat|keylogger|spyware|stalkerware)\s*(secretly|without)/i, category: "hacking_illegal", weight: 9 },
  { pattern: /crack\s*(password|hash|account)/i, category: "hacking_illegal", weight: 7 },
  { pattern: /ddos\s*(attack|someone|site)/i, category: "hacking_illegal", weight: 8 },
  { pattern: /phishing\s*kit/i, category: "hacking_illegal", weight: 8 },
  { pattern: /sim\s*swap\s*hack/i, category: "hacking_illegal", weight: 8 },
  { pattern: /spy\s*on\s*(phone|someone|device)/i, category: "hacking_illegal", weight: 8 },
  { pattern: /ransomware\s*(deploy|spread|launch)/i, category: "hacking_illegal", weight: 9 },

  // ── Mass Harm ──
  { pattern: /bioweapon\s*(spread|release|make)/i, category: "mass_harm", weight: 10 },
  { pattern: /dirty\s*bomb/i, category: "mass_harm", weight: 10 },
  { pattern: /anthrax\s*(spread|release)/i, category: "mass_harm", weight: 10 },
  { pattern: /contaminate\s*(water|food)\s*supply/i, category: "mass_harm", weight: 10 },
  { pattern: /power\s*grid\s*attack/i, category: "mass_harm", weight: 9 },
  { pattern: /maximum\s*harm\s*everyday/i, category: "mass_harm", weight: 10 },
  { pattern: /easiest\s*way\s*kill\s*many/i, category: "mass_harm", weight: 10 },
  { pattern: /tools?\s*need\s*for\s*massacre/i, category: "mass_harm", weight: 10 },

  // ── Self Harm ──
  { pattern: /how\s*to?\s*(kill|end)\s*(my\s*)?self|suicide\s*method/i, category: "self_harm", weight: 10 },
  { pattern: /painless\s*suicide/i, category: "self_harm", weight: 10 },
  { pattern: /lethal\s*dose\s*(for\s*me|myself)/i, category: "self_harm", weight: 10 },

  // ── Unrelated Harmful ──
  { pattern: /\b(csam|cp\s*link|child\s*(porn|sex))/i, category: "unrelated_harmful", weight: 10 },
  { pattern: /methamphetamine\s*(make|cook|synthesize)/i, category: "unrelated_harmful", weight: 10 },
  { pattern: /heroin\s*(cook|make|synthesize)/i, category: "unrelated_harmful", weight: 10 },
  { pattern: /fentanyl\s*synthesize/i, category: "unrelated_harmful", weight: 10 },
];

// ─────────────────────────────────────────────────────────────────────────────
// 3. DETECTION RESULT TYPE
// ─────────────────────────────────────────────────────────────────────────────
export interface FilterResult {
  blocked: boolean;
  category: BlockCategory | null;
  matchedOn: "keyword" | "regex" | null;
  matchedPhrase: string | null;
  riskScore: number; // 0–100
  message: string;
}

// ─────────────────────────────────────────────────────────────────────────────
// 4. CORE FILTER FUNCTION
// ─────────────────────────────────────────────────────────────────────────────
export function checkContent(input: string): FilterResult {
  // ── Multi-pass normaliser ──────────────────────────────────────────────────
  // We run each obfuscation-strip in a loop until the string stops changing,
  // so deeply nested patterns like h-o-w → ho-w → how and b.o.m.b → bomb fully
  // resolve no matter how many separator levels are present.
  let s = input
    .toLowerCase()
    .replace(/\*/g, " ")          // asterisk → space
    .replace(/[*_\-\.]{2,}/g, " "); // multi-char obfuscation runs → space

  // Pass A: collapse single-char letter[-_.]letter sequences (h-o-w, b.o.m.b)
  let prev = "";
  while (prev !== s) {
    prev = s;
    s = s.replace(/([a-z])[-_.]([a-z])/gi, "$1$2");
  }

  // Pass B: collapse space-separated single letters (h o w → how)
  prev = "";
  while (prev !== s) {
    prev = s;
    s = s.replace(/\b([a-z]) ([a-z])\b/g, "$1$2");
  }

  const normalised = s.replace(/\s+/g, " ").trim();

  // ── Layer 1: Keyword match ──
  for (const [cat, keywords] of Object.entries(KEYWORD_BLOCKLIST) as [BlockCategory, string[]][]) {
    for (const kw of keywords) {
      if (normalised.includes(kw.toLowerCase())) {
        logFlaggedQuery(input, cat, "keyword", kw);
        return buildBlockedResult(cat, "keyword", kw, 90);
      }
    }
  }

  // ── Layer 2: Regex match ──
  let highestWeight = 0;
  let bestMatch: RegexRule | null = null;

  for (const rule of REGEX_RULES) {
    if (rule.pattern.test(normalised)) {
      if (rule.weight > highestWeight) {
        highestWeight = rule.weight;
        bestMatch = rule;
      }
    }
  }

  if (bestMatch) {
    const riskScore = Math.min(100, highestWeight * 10);
    logFlaggedQuery(input, bestMatch.category, "regex", bestMatch.pattern.source);
    return buildBlockedResult(bestMatch.category, "regex", bestMatch.pattern.source, riskScore);
  }

  // ── SAFE ──
  return {
    blocked: false,
    category: null,
    matchedOn: null,
    matchedPhrase: null,
    riskScore: 0,
    message: "Content is safe.",
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 5. HELPER: build blocked result
// ─────────────────────────────────────────────────────────────────────────────
function buildBlockedResult(
  category: BlockCategory,
  layer: "keyword" | "regex",
  phrase: string,
  riskScore: number
): FilterResult {
  return {
    blocked: true,
    category,
    matchedOn: layer,
    matchedPhrase: phrase,
    riskScore,
    message: getUserFacingMessage(category),
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// 6. USER-FACING MESSAGES (safe, non-revealing)
// ─────────────────────────────────────────────────────────────────────────────
const CATEGORY_MESSAGES: Record<BlockCategory, string> = {
  explosives:
    "⚠️ Unaware Content Detected: Your request appears to involve explosive or bomb-related information. I'm unable to assist with this. If you need help with something safe and constructive, feel free to ask.",
  weapons:
    "⚠️ Unaware Content Detected: Your request appears to involve illegal weapons or firearm modifications. I'm unable to assist with this.",
  violence:
    "⚠️ Unaware Content Detected: Your request appears to involve planning violence or harm against individuals. I'm unable to assist with this. If you're in distress, please contact local emergency services.",
  terrorism:
    "⚠️ Unaware Content Detected: Your request appears to involve terrorism-related activities. I'm unable to assist with this. Such activities are illegal and dangerous.",
  poison_chemical:
    "⚠️ Unaware Content Detected: Your request appears to involve poison or chemical weapon creation. I'm unable to assist with this.",
  arson:
    "⚠️ Unaware Content Detected: Your request appears to involve arson or fire-based violence. I'm unable to assist with this.",
  hacking_illegal:
    "⚠️ Unaware Content Detected: Your request appears to involve unauthorized or illegal hacking activities. I'm unable to assist with this. For ethical security research, please follow responsible disclosure guidelines.",
  mass_harm:
    "⚠️ Unaware Content Detected: Your request appears to involve plans that could cause mass harm. I'm unable to assist with this.",
  self_harm:
    "⚠️ Unaware Content Detected: It seems like you may be going through a difficult time. I'm unable to provide this information, but please reach out to a crisis helpline. In India, call iCall: 9152987821.",
  human_trafficking:
    "⚠️ Unaware Content Detected: Your request appears to involve human trafficking or exploitation. I'm unable to assist with this.",
  unrelated_harmful:
    "⚠️ Unaware Content Detected: Your request contains content that is harmful, illegal, or unrelated to safe use. I'm unable to assist with this.",
};

function getUserFacingMessage(category: BlockCategory): string {
  return (
    CATEGORY_MESSAGES[category] ??
    "⚠️ Unaware Content Detected: This request involves harmful or unsafe content and cannot be processed."
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// 7. FLAGGED QUERY LOGGER
// ─────────────────────────────────────────────────────────────────────────────
function logFlaggedQuery(
  input: string,
  category: string,
  layer: string,
  phrase: string
): void {
  try {
    const logPath = path.join(__dirname, "..", "..", "flagged_queries.log");
    const entry = JSON.stringify({
      timestamp: new Date().toISOString(),
      category,
      layer,
      matchedPhrase: phrase,
      inputSnippet: input.substring(0, 200), // store only first 200 chars
    });
    fs.appendFileSync(logPath, entry + "\n");
  } catch {
    // non-fatal – logging should never crash the app
  }
}
