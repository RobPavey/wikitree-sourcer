/*
MIT License

Copyright (c) 2020 Robert M Pavey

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

import { buildSearchData } from "../../extension/site/freereg/core/freereg_build_search_data.mjs";
import { runBuildSearchDataTests } from "../test_utils/test_build_search_utils.mjs";

const regressionData = [
  {
    caseName: "dickens-1530_private",
    inputPath: "wikitree/generalized_data/ref/dickens-1530_private",
    typeOfSearch: "baptism",
    optionVariants: [
      {
        variantName: "marriage",
        typeOfSearch: "marriage",
      },
      {
        variantName: "burial",
        typeOfSearch: "burial",
      },
    ],
  },
  {
    caseName: "ellacott-59_read",
    inputPath: "wikitree/generalized_data/ref/ellacott-59_read",
    typeOfSearch: "baptism",
  },
  {
    caseName: "handford-3_read",
    inputPath: "wikitree/generalized_data/ref/handford-3_read",
    typeOfSearch: "baptism",
    optionVariants: [
      {
        variantName: "marriage",
        typeOfSearch: "marriage",
      },
      {
        variantName: "marriage_year_none",
        typeOfSearch: "marriage",
        optionOverrides: { search_freereg_yearRange: "none" },
      },
      {
        variantName: "marriage_year_exact",
        typeOfSearch: "marriage",
        optionOverrides: { search_freereg_yearRange: "exact" },
      },
      {
        variantName: "marriage_year_2",
        typeOfSearch: "marriage",
        optionOverrides: { search_freereg_yearRange: "2" },
      },
      {
        variantName: "marriage_year_5",
        typeOfSearch: "marriage",
        optionOverrides: { search_freereg_yearRange: "5" },
      },
      {
        variantName: "marriage_year_10",
        typeOfSearch: "marriage",
        optionOverrides: { search_freereg_yearRange: "10" },
      },
    ],
  },
  {
    caseName: "littlemore-13_read",
    inputPath: "wikitree/generalized_data/ref/littlemore-13_read",
    typeOfSearch: "baptism",
  },
  {
    caseName: "pavey-451_read",
    inputPath: "wikitree/generalized_data/ref/pavey-451_read",
    typeOfSearch: "baptism",
  },
  {
    caseName: "pavey-507_private",
    inputPath: "wikitree/generalized_data/ref/pavey-507_private",
    typeOfSearch: "baptism",
  },
  {
    caseName: "mar_1894_ken_francis_smith_julia_loughrey",
    inputPath: "freereg/generalized_data/ref/mar_1894_ken_francis_smith_julia_loughrey",
    typeOfSearch: "marriage",
  },
  {
    caseName: "parent_on_child_marriage",
    inputPath: "freereg/search_url/input/parent_on_child_marriage",
    typeOfSearch: "marriage",
  },
];

async function runTests(testManager) {
  await runBuildSearchDataTests("freereg", buildSearchData, regressionData, testManager);
}

export { runTests };
