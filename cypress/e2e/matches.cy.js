import {
  completedCompetitionMatches,
  latestMatch,
  matches,
  playoffBreakdown,
  recordFor,
} from "../../src/matches";

describe("match data and results", () => {
  beforeEach(() => {
    cy.clock(new Date(2026, 11, 11, 12).getTime());
    cy.viewport(1280, 900);
    cy.visit("/");
  });

  it("loads the JSON data and displays the latest recorded score", () => {
    cy.readFile("src/data/matches.json").then((data) => {
      expect(data.length).to.be.at.least(42);
      expect(data.find((match) => match.date === "2026-10-17")).to.include({
        indyGoals: 1,
        louisvilleGoals: 4,
        result: "louisville",
      });
    });
    cy.get("#latest-results").within(() => {
      cy.contains("Oct 17, 2026")
        .should("have.attr", "href")
        .and("include", "youtu.be/Le-rQb6Dqx8");
      cy.get(".latest-results__score").eq(0).should("have.text", "1");
      cy.get(".latest-results__score").eq(1).should("have.text", "4");
      cy.contains("Next Match: TBD");
    });
    cy.get("#match-results tbody tr").should("have.length", 2);
    cy.get("#match-results tbody tr")
      .last()
      .should("contain", "October 17th, 2026")
      .and("contain", "4-1");
  });

  it("calculates competitive records independently of the year filter", () => {
    const check = (selector, values) => {
      cy.get(`${selector} tbody td`).then((cells) => {
        expect([...cells].map((cell) => cell.textContent.trim())).to.deep.equal(
          values,
        );
      });
    };
    check(".all-time--regular", [
      "5-11-7",
      "11-5-7",
      "4-5-2",
      "6-1-5",
      "1-6-5",
      "5-4-2",
    ]);
    check(".all-time--playoffs", [
      "0-2-0",
      "2-0-0",
      "1-0-0",
      "0-1-0",
      "0-0-0",
      "0-0-0",
      "2019",
      "Eastern Conference Final",
    ]);
    check(".all-time--open-cup", [
      "1-1-0",
      "1-1-0",
      "1-1-0",
      "0-0-0",
      "0-0-0",
      "1-1-0",
    ]);
    cy.get("#year-select").select("1942");
    cy.get(".all-time--regular tbody td").first().should("have.text", "5-11-7");
  });

  it("navigates to history and filters modern, classical, and ancient matches", () => {
    cy.contains('nav[aria-label="main navigation"] a', /^Results$/).click();
    cy.location("hash").should("eq", "#results");
    cy.get("#year-select").select("2024");
    cy.get("#match-results tbody tr").should("have.length", 2);
    cy.get("#match-results tbody tr")
      .last()
      .find("a")
      .should(
        "have.attr",
        "href",
        "https://www.youtube.com/watch?v=YzvzdhkLkxU",
      );
    cy.get("#year-select").select("1942");
    cy.get("#match-results tbody tr")
      .should("have.length", 1)
      .find("abbr")
      .should("have.attr", "title", "United Nations");
    cy.get("#year-select").select("1868");
    cy.get("#match-results tbody tr").should("contain", "The Bloody Affair");
    cy.get("#year-select").select("ancient");
    cy.get("#match-results tbody tr")
      .should("have.length", 1)
      .and("contain", "Lost to history");
  });

  it("chooses results by date and excludes future, scheduled, and historical matches", () => {
    const current = matches.find((match) => match.date === "2026-10-17");
    const future = { ...current, date: "2027-01-01", status: "completed" };
    const scheduled = { ...current, date: "2026-12-10", status: "scheduled" };
    expect(
      latestMatch([future, scheduled, current], "2026-12-11").date,
    ).to.equal("2026-10-17");
    expect(latestMatch([scheduled], "2026-12-11")).to.equal(undefined);
    expect(
      completedCompetitionMatches(
        [future, scheduled, current],
        "regular",
        "2026-12-11",
      ),
    ).to.have.length(1);
  });

  it("counts extra time and shootouts for both teams consistently", () => {
    const base = matches.find((match) => match.date === "2019-11-09");
    const shootout = {
      ...base,
      date: "2020-11-09",
      indyGoals: 1,
      louisvilleGoals: 1,
      result: "indy",
      decidedBy: "penalties",
      wentToExtraTime: true,
    };
    const { games, extraTime, penalties, last } = playoffBreakdown(
      [shootout, base],
      "2026-12-11",
    );
    expect(recordFor(games, "indy")).to.equal("1-1-0");
    expect(recordFor(games, "louisville")).to.equal("1-1-0");
    expect(recordFor(extraTime, "indy")).to.equal("1-1-0");
    expect(recordFor(penalties, "indy")).to.equal("1-0-0");
    expect(last.date).to.equal("2020-11-09");
  });
});

it("uses the current date for the latest result and statistics", () => {
  cy.clock(new Date(2026, 8, 1, 12).getTime());
  cy.visit("/");
  cy.get("#latest-results").should("contain", "Aug 22, 2026");
  cy.get("#latest-results .latest-results__score")
    .first()
    .should("have.text", "2");
  cy.get(".all-time--regular tbody td").first().should("have.text", "5-10-7");
});
