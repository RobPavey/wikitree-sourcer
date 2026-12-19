/*
MIT License

Copyright (c) 2020-2025 Robert M Pavey and the wikitree-sourcer contributors.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
*/

import { generalizeData } from "../../extension/site/wtagedcom/core/wtagedcom_generalize_data.mjs";

import { runExtractDataTests } from "../test_utils/test_extract_data_utils.mjs";
import { runGeneralizeDataTests } from "../test_utils/test_generalize_data_utils.mjs";

const regressionData = [
  {
    // A person with parents, an "about" birth year and a FamilySearch ID (all invented)
    caseName: "hans_mustermann",
    url: "https://apps.wikitree.com/apps/robinson27225/gedcom-desk/#person=I3",
  },
  {
    // A woman with two marriages, a baptism date standing in for birth, and only a father
    caseName: "anna_schulz",
    url: "https://apps.wikitree.com/apps/robinson27225/gedcom-desk/#person=I20",
  },
  {
    // A FamilySearch ID that is not well formed, a source split over two lines, and a blank source
    caseName: "greta_beispiel_messy",
    url: "https://apps.wikitree.com/apps/robinson27225/gedcom-desk/#person=I7",
  },
  {
    // A person with no name at all: nothing to save
    caseName: "no_name",
    url: "https://apps.wikitree.com/apps/robinson27225/gedcom-desk/#person=I9",
  },
  {
    // The page before anyone is picked: nothing to save
    caseName: "no_person_open",
    url: "https://apps.wikitree.com/apps/robinson27225/gedcom-desk/",
  },
];

async function runTests(testManager) {
  await runExtractDataTests("wtagedcom", regressionData, testManager);

  await runGeneralizeDataTests("wtagedcom", generalizeData, regressionData, testManager);
}

export { runTests };
