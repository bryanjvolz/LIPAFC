import rawMatches from "./data/matches.json";

export type Team = "indy" | "louisville";
type Competition = "regular" | "playoff" | "cup";
type Decision = "regulation" | "extra-time" | "penalties";

export interface Match {
  year: string;
  dateLabel: string;
  scoreLabel: string;
  winnerLabel: string;
  venue: string;
  competitionLabel: string;
  kind: Competition | "friendly" | "historical";
  status: "completed" | "scheduled" | "historical";
  date?: string;
  dateUrl?: string;
  latestUrl?: string;
  dateSuperscript?: boolean;
  venueNote?: string;
  competitionUrl?: string;
  competitionAbbreviation?: string;
  home?: Team;
  result?: Team | "draw";
  decidedBy?: Decision;
  wentToExtraTime?: boolean;
  indyGoals?: number;
  louisvilleGoals?: number;
  round?: string;
}

type CompetitiveMatch = Match & {
  kind: Competition;
  status: "completed";
  date: string;
  home: Team;
  result: Team | "draw";
  decidedBy: Decision;
  indyGoals: number;
  louisvilleGoals: number;
};

function isCompetitiveMatch(match: Match): match is CompetitiveMatch {
  return (
    (match.kind === "regular" ||
      match.kind === "playoff" ||
      match.kind === "cup") &&
    match.status === "completed" &&
    typeof match.date === "string" &&
    (match.home === "indy" || match.home === "louisville") &&
    (match.result === "indy" ||
      match.result === "louisville" ||
      match.result === "draw") &&
    (match.decidedBy === "regulation" ||
      match.decidedBy === "extra-time" ||
      match.decidedBy === "penalties") &&
    Number.isInteger(match.indyGoals) &&
    Number.isInteger(match.louisvilleGoals)
  );
}

type CompletedResult = Match & {
  date: string;
  indyGoals: number;
  louisvilleGoals: number;
};

function isCompletedResult(match: Match): match is CompletedResult {
  return (
    match.status === "completed" &&
    match.kind !== "historical" &&
    typeof match.date === "string" &&
    Number.isInteger(match.indyGoals) &&
    Number.isInteger(match.louisvilleGoals)
  );
}

function isMatch(value: unknown): value is Match {
  if (typeof value !== "object" || value === null) return false;
  const match = value as Record<string, unknown>;
  return (
    [
      "year",
      "dateLabel",
      "scoreLabel",
      "winnerLabel",
      "venue",
      "competitionLabel",
    ].every((key) => typeof match[key] === "string") &&
    ["regular", "playoff", "cup", "friendly", "historical"].includes(
      String(match.kind),
    ) &&
    ["completed", "scheduled", "historical"].includes(String(match.status)) &&
    [
      "date",
      "dateUrl",
      "latestUrl",
      "venueNote",
      "competitionUrl",
      "competitionAbbreviation",
      "round",
    ].every(
      (key) => match[key] === undefined || typeof match[key] === "string",
    ) &&
    (match.dateSuperscript === undefined ||
      typeof match.dateSuperscript === "boolean") &&
    (match.wentToExtraTime === undefined ||
      typeof match.wentToExtraTime === "boolean") &&
    ["indyGoals", "louisvilleGoals"].every(
      (key) =>
        match[key] === undefined ||
        (Number.isInteger(match[key]) && Number(match[key]) >= 0),
    )
  );
}

function loadMatches(data: unknown): Match[] {
  if (!Array.isArray(data) || !data.every(isMatch)) {
    throw new Error("Invalid match data: expected an array of match records.");
  }
  for (const match of data) {
    if (
      match.date &&
      (!/^\d{4}-\d{2}-\d{2}$/.test(match.date) ||
        Number.isNaN(Date.parse(`${match.date}T00:00:00Z`)) ||
        new Date(`${match.date}T00:00:00Z`).toISOString().slice(0, 10) !==
          match.date)
    ) {
      throw new Error(`Invalid match date: ${match.dateLabel}`);
    }
    if (match.status === "completed" && !isCompletedResult(match)) {
      throw new Error(`Invalid completed match data: ${match.dateLabel}`);
    }
    if (
      match.status === "completed" &&
      match.kind !== "historical" &&
      match.kind !== "friendly" &&
      !isCompetitiveMatch(match)
    ) {
      throw new Error(`Invalid competitive match data: ${match.dateLabel}`);
    }
    if (isCompetitiveMatch(match)) {
      const scoreResult =
        match.indyGoals === match.louisvilleGoals
          ? "draw"
          : match.indyGoals > match.louisvilleGoals
            ? "indy"
            : "louisville";
      if (
        match.decidedBy === "penalties"
          ? scoreResult !== "draw" || match.result === "draw"
          : scoreResult !== match.result
      ) {
        throw new Error(
          `Match result disagrees with scores: ${match.dateLabel}`,
        );
      }
    }
    if (
      match.status === "completed" &&
      match.kind === "playoff" &&
      typeof match.wentToExtraTime !== "boolean"
    ) {
      throw new Error(
        `Missing playoff extra-time information: ${match.dateLabel}`,
      );
    }
  }
  return data;
}

export const matches = loadMatches(rawMatches);

export function completedCompetitionMatches(
  data: Match[],
  competition: Competition,
  today = localDate(),
): CompetitiveMatch[] {
  return data
    .filter(isCompetitiveMatch)
    .filter((match) => match.kind === competition && match.date <= today);
}

export function recordFor(data: CompetitiveMatch[], team: Team): string {
  const wins = data.filter((match) => match.result === team).length;
  const draws = data.filter((match) => match.result === "draw").length;
  return `${wins}-${data.length - wins - draws}-${draws}`;
}

export function playoffBreakdown(data: Match[], today = localDate()) {
  const games = completedCompetitionMatches(data, "playoff", today);
  return {
    games,
    extraTime: games.filter((match) => match.wentToExtraTime),
    penalties: games.filter((match) => match.decidedBy === "penalties"),
    last: [...games].sort((a, b) => b.date.localeCompare(a.date))[0],
  };
}

export function latestMatch(
  data: Match[],
  today: string,
): CompletedResult | undefined {
  return data
    .filter(isCompletedResult)
    .filter((match) => match.date <= today)
    .sort((a, b) => b.date.localeCompare(a.date))[0];
}

export function localDate(): string {
  const date = new Date();
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}
