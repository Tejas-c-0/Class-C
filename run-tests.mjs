import assert from "node:assert/strict";

import {
  formatParentNote,
  getAssessmentRubric,
  getConnectivityPlan,
  getGradeBandDefaults,
  getLanguageSupport
} from "../lib/tools.mjs";
import { buildDemoAnalysis } from "../lib/demo-data.mjs";

const tests = [
  {
    name: "grade band defaults return pacing for 3-5",
    run() {
      const profile = getGradeBandDefaults("3-5");
      assert.match(profile.pacing, /8 to 10 minute chunks/);
    }
  },
  {
    name: "connectivity plan explains offline-first delivery",
    run() {
      const plan = getConnectivityPlan("offline-first");
      assert.match(plan.delivery, /board work/i);
    }
  },
  {
    name: "assessment rubric includes success criteria",
    run() {
      const rubric = getAssessmentRubric("Math");
      assert.ok(rubric.successCriteria.length >= 3);
    }
  },
  {
    name: "language support returns one entry per language",
    run() {
      const support = getLanguageSupport(["English", "Hindi"]);
      assert.equal(support.languages.length, 2);
    }
  },
  {
    name: "parent note includes topic and action",
    run() {
      const note = formatParentNote({
        language: "English",
        topic: "equivalent fractions",
        action: "one short example"
      });

      assert.match(note.message, /equivalent fractions/i);
      assert.match(note.message, /one short example/i);
    }
  },
  {
    name: "demo analysis returns a complete pack",
    run() {
      const result = buildDemoAnalysis({
        scenarioId: "fractions-board",
        languages: ["English", "Hindi"]
      });

      assert.equal(result.mode, "demo");
      assert.ok(result.pack.teacherPlan.learningObjectives.length > 0);
      assert.equal(result.pack.studentPaths.length, 3);
      assert.ok(result.trace.length >= 3);
    }
  }
];

let passed = 0;

for (const test of tests) {
  try {
    test.run();
    console.log(`PASS ${test.name}`);
    passed += 1;
  } catch (error) {
    console.error(`FAIL ${test.name}`);
    console.error(error instanceof Error ? error.stack : String(error));
    process.exit(1);
  }
}

console.log(`\n${passed}/${tests.length} tests passed.`);
