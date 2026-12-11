export type AircraftCategory = "SEP" | "MEP" | "JET" | "SIM";

interface AircraftDef {
  category: AircraftCategory;
  engineType: "SE" | "ME";
  isMultiPilot: boolean;
}

const AIRCRAFT_MAP: Record<string, AircraftDef> = {
  "PA28 Worrior": { category: "SEP", engineType: "SE", isMultiPilot: false },
  "PA28 Cadett": { category: "SEP", engineType: "SE", isMultiPilot: false },
  "C172SP": { category: "SEP", engineType: "SE", isMultiPilot: false },
  "PA28R - 200 ARRW": { category: "SEP", engineType: "SE", isMultiPilot: false },
  DA40: { category: "SEP", engineType: "SE", isMultiPilot: false },
  PA28: { category: "SEP", engineType: "SE", isMultiPilot: false },
  C172: { category: "SEP", engineType: "SE", isMultiPilot: false },
  C152: { category: "SEP", engineType: "SE", isMultiPilot: false },
  SR20: { category: "SEP", engineType: "SE", isMultiPilot: false },
  A320: { category: "JET", engineType: "ME", isMultiPilot: true },

  "BE76 -Duchess": { category: "MEP", engineType: "ME", isMultiPilot: false },
  "PA34-200 Seneca": { category: "MEP", engineType: "ME", isMultiPilot: false },
  "PA44- Seminole": { category: "MEP", engineType: "ME", isMultiPilot: false },
  "PA30 - Twin comm": { category: "MEP", engineType: "ME", isMultiPilot: false },

  C25A: { category: "JET", engineType: "ME", isMultiPilot: true },
  C25C: { category: "JET", engineType: "ME", isMultiPilot: true },
  C525: { category: "JET", engineType: "ME", isMultiPilot: true },
  C25B: { category: "JET", engineType: "ME", isMultiPilot: true },
  c25B: { category: "JET", engineType: "ME", isMultiPilot: true },

  "SIM - FNTPII": { category: "SIM", engineType: "ME", isMultiPilot: false },
  "SIM - Full m B734": { category: "SIM", engineType: "ME", isMultiPilot: false },
  "SIM -  B734 FNTPII": { category: "SIM", engineType: "ME", isMultiPilot: false },
  SIM: { category: "SIM", engineType: "ME", isMultiPilot: false },
};

export function classifyAircraft(model: string): AircraftDef {
  const normalized = model.trim();
  if (AIRCRAFT_MAP[normalized]) return AIRCRAFT_MAP[normalized];

  const lower = normalized.toLowerCase();
  if (lower.startsWith("sim")) return { category: "SIM", engineType: "ME", isMultiPilot: false };
  if (lower.startsWith("c25") || lower.startsWith("c525")) return { category: "JET", engineType: "ME", isMultiPilot: true };
  if (lower.startsWith("a3") || lower.startsWith("b7")) return { category: "JET", engineType: "ME", isMultiPilot: true };

  return { category: "SEP", engineType: "SE", isMultiPilot: false };
}

export const CATEGORY_LABELS: Record<AircraftCategory, string> = {
  SEP: "Single Engine Piston",
  MEP: "Multi Engine Piston",
  JET: "Multi Engine Turbine (Jet)",
  SIM: "Simulator",
};
