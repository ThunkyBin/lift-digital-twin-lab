import { describe, expect, it } from "vitest";
import { elevatorComponents } from "@/data/elevatorComponents";
import { faultScenarios } from "@/data/faultScenarios";
import { inspectionChecklist } from "@/data/inspectionChecklist";

const expectUniqueIds = (ids: string[]) => {
  expect(new Set(ids).size).toBe(ids.length);
};

describe("training data", () => {
  it("keeps elevator component ids unique", () => {
    expect(elevatorComponents.length).toBeGreaterThan(0);
    expectUniqueIds(elevatorComponents.map((component) => component.id));
  });

  it("keeps fault scenario ids unique and diagnosable", () => {
    expect(faultScenarios.length).toBeGreaterThan(0);
    expectUniqueIds(faultScenarios.map((scenario) => scenario.id));

    faultScenarios.forEach((scenario) => {
      expect(scenario.diagnosticSteps.length).toBeGreaterThan(0);
      expect(scenario.solution.length).toBeGreaterThan(0);
    });
  });

  it("keeps inspection checklist ids unique", () => {
    expect(inspectionChecklist.length).toBeGreaterThan(0);
    expectUniqueIds(inspectionChecklist.map((item) => item.id));
  });
});
