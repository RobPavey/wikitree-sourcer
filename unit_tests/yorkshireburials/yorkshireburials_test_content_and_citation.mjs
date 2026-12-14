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

import { generalizeData } from "../../extension/site/yorkshireburials/core/yorkshireburials_generalize_data.mjs";
import { buildCitation } from "../../extension/site/yorkshireburials/core/yorkshireburials_build_citation.mjs";

import { runExtractDataTests } from "../test_utils/test_extract_data_utils.mjs";
import { runGeneralizeDataTests } from "../test_utils/test_generalize_data_utils.mjs";
import { runBuildCitationTests } from "../test_utils/test_build_citation_utils.mjs";

const regressionData = [
  {
    caseName: "bur_1875_john_smith",
    url: "https://yorkshireburials.uk/records/?surname=smith&surname_match=exact&forenames=john&event_year=1880&year_range=5",
  },
  {
    caseName: "bur_1875_john_smith_infant",
    url: "https://yorkshireburials.uk/records/?surname=smith&surname_match=exact&forenames=john&event_year=1880&year_range=5",
  },
  {
    caseName: "bur_1875_john_edward_smith_single",
    url: "https://yorkshireburials.uk/records/?surname=smith&surname_match=exact&forenames=john+edward&event_year=1875&year_range=0",
  },
  {
    caseName: "bur_1886_william_battersby",
    url: "https://yorkshireburials.uk/records/view_record.php?uuid=844e975b-30d9-11f0-848c-02013c789f03",
  },
  {
    caseName: "cre_1945_william_john_battersby",
    url: "https://yorkshireburials.uk/records/view_record.php?uuid=84f847e5-30d9-11f0-848c-02013c789f03",
  },
  {
    caseName: "bur_1918_annie_bagshaw",
    url: "https://yorkshireburials.uk/records/view_record.php?uuid=8619f067-30d9-11f0-848c-02013c789f03",
  },
  {
    caseName: "bur_1787_mary_burlinson",
    url: "https://yorkshireburials.uk/archive/record?uuid=5e43728f-33dd-11f0-848c-02013c789f03",
  },
  {
    caseName: "bur_1931_alan_smith",
    url: "https://yorkshireburials.uk/records/view_record.php?uuid=00000000-0000-0000-0000-000000000000",
  },
];

async function runTests(testManager) {
  await runExtractDataTests("yorkshireburials", regressionData, testManager);

  await runGeneralizeDataTests("yorkshireburials", generalizeData, regressionData, testManager);

  const functions = { buildCitation: buildCitation };
  await runBuildCitationTests("yorkshireburials", functions, regressionData, testManager);
}

export { runTests };
