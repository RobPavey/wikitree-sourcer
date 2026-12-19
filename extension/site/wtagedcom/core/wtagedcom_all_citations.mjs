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

// The GEDCOM's source citations for this person, as GEDCOM Desk lists them (title, then page).
// They are saved with the person data so that "Set Fields from Person Data" puts them in the
// Sources section, one bullet each. Sourcer only does this when its option
// 'Automatically do "Build All Citations" during "Save Person Data"' is on (it is by default).
function buildAllCitationsString(sources) {
  return getSourceLines(sources)
    .map((source) => "* " + source + "\n")
    .join("");
}

function getSourceLines(sources) {
  return (sources || []).map((source) => source.replace(/\s*\n\s*/g, " ").trim()).filter((source) => source);
}

async function getAllCitationsForSavePersonData(data) {
  let text = buildAllCitationsString(data.extractedData.sources);
  if (text) {
    data.allCitationsCount = getSourceLines(data.extractedData.sources).length;
    data.allCitationsString = text;
    data.allCitationsType = "source";
  }
  return { success: true };
}

export { buildAllCitationsString, getAllCitationsForSavePersonData };
