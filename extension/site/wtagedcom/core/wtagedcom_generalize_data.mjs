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

import { commonGeneralizeData } from "../../../base/core/generalize_data_creation.mjs";
import { WtagedcomEdReader } from "./wtagedcom_ed_reader.mjs";

// This function generalizes the data extracted from the page content.
function generalizeData(input) {
  let edReader = new WtagedcomEdReader(input.extractedData);
  let result = commonGeneralizeData("wtagedcom", edReader);

  // A GEDCOM Desk page shows a person from a GEDCOM file loaded in the browser, so its URL means
  // nothing to other people. The person's GEDCOM ID names them instead, for example in the
  // change explanation: "... from GEDCOM Desk profile #I55".
  let gedcomId = input.extractedData && input.extractedData.gedcomId;
  if (result && gedcomId) {
    result.personRepoRef = "#" + gedcomId.replace(/@/g, "");
  }
  return result;
}

export { generalizeData };
