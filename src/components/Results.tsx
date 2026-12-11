import { useState } from "react";
import {
  completedCompetitionMatches,
  matches,
  playoffBreakdown,
  recordFor,
  type Match,
  type Team,
} from "../matches";

function DateLabel({ match }: { match: Match }) {
  if (!match.dateSuperscript) return <>{match.dateLabel}</>;
  const parts = match.dateLabel.match(/^(.*\d)(st|nd|rd|th)(.*)$/);
  if (!parts) throw new Error(`Invalid ordinal date: ${match.dateLabel}`);
  return (
    <>
      {parts[1]}
      <sup>{parts[2]}</sup>
      {parts[3]}
    </>
  );
}

function CompetitionLabel({ match }: { match: Match }) {
  if (match.competitionUrl) {
    return <a href={match.competitionUrl}>{match.competitionLabel}</a>;
  }
  if (match.competitionAbbreviation) {
    const [before, after] = match.competitionLabel.split("UN");
    return (
      <>
        {before}
        <abbr title={match.competitionAbbreviation}>UN</abbr>
        {after}
      </>
    );
  }
  return <>{match.competitionLabel}</>;
}

function HomeAwayTable({ competition }: { competition: "regular" | "cup" }) {
  const games = completedCompetitionMatches(matches, competition);
  const home = (team: Team) => games.filter((match) => match.home === team);
  const away = (team: Team) => games.filter((match) => match.home !== team);
  return (
    <table
      className={`all-time all-time--${competition === "cup" ? "open-cup" : "regular"}`}
    >
      <caption>
        {competition === "regular"
          ? "All Time Regular Season Records"
          : "All Time US Open Cup Records"}
      </caption>
      <thead>
        <tr>
          <td>Indy Overall (W-L-D)</td>
          <td>Lou Overall (W-L-D)</td>
          <td>Indy Home</td>
          <td>Lou Home</td>
          <td>Indy Away</td>
          <td>Lou Away</td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td data-name="Indy Overall">{recordFor(games, "indy")}</td>
          <td data-name="Lou Overall">{recordFor(games, "louisville")}</td>
          <td data-name="Indy Home">{recordFor(home("indy"), "indy")}</td>
          <td data-name="Lou Home">
            {recordFor(home("louisville"), "louisville")}
          </td>
          <td data-name="Indy Away">{recordFor(away("indy"), "indy")}</td>
          <td data-name="Lou Away">
            {recordFor(away("louisville"), "louisville")}
          </td>
        </tr>
      </tbody>
    </table>
  );
}

function PlayoffTable() {
  const { games, extraTime, penalties, last } = playoffBreakdown(matches);
  return (
    <table className="all-time all-time--playoffs">
      <caption>All Time USL-C Playoffs Records</caption>
      <thead>
        <tr>
          <td>Indy Overall (W-L-D)</td>
          <td>Lou Overall (W-L-D)</td>
          <td>Lou Extra Time</td>
          <td>Indy Extra Time</td>
          <td>Lou PKs</td>
          <td>Indy PKs</td>
          <td>Last Meeting</td>
          <td>Round</td>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td data-name="Indy Overall">{recordFor(games, "indy")}</td>
          <td data-name="Lou Overall">{recordFor(games, "louisville")}</td>
          <td data-name="Lou X-Time">{recordFor(extraTime, "louisville")}</td>
          <td data-name="Indy X-Time">{recordFor(extraTime, "indy")}</td>
          <td data-name="Lou PKs">{recordFor(penalties, "louisville")}</td>
          <td data-name="Indy PKs">{recordFor(penalties, "indy")}</td>
          <td data-name="Last Match">{last?.year ?? "N/A"}</td>
          <td data-name="Round">{last?.round ?? "N/A"}</td>
        </tr>
      </tbody>
    </table>
  );
}

export function Results() {
  const years = [...new Set(matches.map((match) => match.year))];
  const modernYears = years
    .filter((year) =>
      matches.some(
        (match) => match.year === year && match.kind !== "historical",
      ),
    )
    .sort((a, b) => Number(b) - Number(a));
  const classicalYears = years
    .filter((year) => !modernYears.includes(year))
    .sort((a, b) =>
      a === "ancient" ? 1 : b === "ancient" ? -1 : Number(b) - Number(a),
    );
  const currentYear = String(new Date().getFullYear());
  const [year, setYear] = useState(
    modernYears.includes(currentYear)
      ? currentYear
      : (modernYears[0] ?? years[0] ?? ""),
  );
  const visibleMatches = matches.filter((match) => match.year === year);

  return (
    <section id="results" className="results">
      <div className="container">
        <h1>LIPAFC Match History</h1>
        <h2>Stat Breakdowns</h2>
        <HomeAwayTable competition="regular" />
        <PlayoffTable />
        <HomeAwayTable competition="cup" />
        <hr />
        <h2>Match Info</h2>
        <nav aria-label="Match history navigation">
          <label htmlFor="year-select" className="year-select-label">
            Select Year
          </label>
          <select
            id="year-select"
            className="year-select"
            aria-controls="match-results"
            value={year}
            onChange={(event) => setYear(event.target.value)}
          >
            <optgroup label="Modern Era">
              {modernYears.map((value) => (
                <option key={value} value={value}>
                  {value}
                </option>
              ))}
            </optgroup>
            <optgroup label="Classical Era">
              {classicalYears.map((value) => (
                <option key={value} value={value}>
                  {value === "ancient" ? "Ancient History" : value}
                </option>
              ))}
            </optgroup>
          </select>
        </nav>
        <table id="match-results" className="match-results" aria-live="polite">
          <caption className="visuallyhidden">LIPAFC Match Results</caption>
          <thead>
            <tr>
              <th>Date</th>
              <th>Score</th>
              <th>Winner</th>
              <th>Location</th>
              <th>Competition</th>
            </tr>
          </thead>
          <tbody>
            {visibleMatches.map((match) => (
              <tr
                key={`${match.year}-${match.dateLabel}`}
                data-year={match.year}
              >
                <td>
                  {match.dateUrl ? (
                    <a
                      href={match.dateUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      <DateLabel match={match} />
                    </a>
                  ) : (
                    <DateLabel match={match} />
                  )}
                </td>
                <td>{match.scoreLabel}</td>
                <td>{match.winnerLabel}</td>
                <td>
                  {match.venueNote ? (
                    <>
                      {match.venue.replace(/\s*\*$/, "")}{" "}
                      <sup title={match.venueNote}>*</sup>
                    </>
                  ) : (
                    match.venue
                  )}
                </td>
                <td>
                  <CompetitionLabel match={match} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
