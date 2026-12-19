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

import { setupSimplePopupMenu } from "/base/browser/popup/popup_simple_base.mjs";
import { initPopup } from "/base/browser/popup/popup_init.mjs";
import { generalizeData } from "../core/wtagedcom_generalize_data.mjs";
import { getAllCitationsForSavePersonData } from "../core/wtagedcom_all_citations.mjs";

// GEDCOM Desk shows people from a GEDCOM file who are not on WikiTree yet. Each person is a
// profile (sourceType "profile"), so the menu offers Save Person Data, for use with
// "Set Fields from Person Data" on WikiTree's Add Person page. The sources listed in the GEDCOM go
// along as a list for the Sources section.
async function setupWtagedcomPopupMenu(extractedData) {
  let input = {
    extractedData: extractedData,
    extractFailedMessage: "It looks like a GEDCOM Desk page, but no person is open. Click a person in the list first.",
    generalizeFailedMessage: "It looks like a GEDCOM Desk page, but the person shown has no usable data.",
    generalizeDataFunction: generalizeData,
    getAllCitationsForSavePersonDataFunction: getAllCitationsForSavePersonData,
    siteNameToExcludeFromSearch: "wtagedcom",
  };
  setupSimplePopupMenu(input);
}

initPopup("wtagedcom", setupWtagedcomPopupMenu);
