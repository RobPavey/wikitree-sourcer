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

// No imports or requires allowed. See docs/dev_notes/extract_data_design

// GEDCOM Desk (https://apps.wikitree.com/apps/robinson27225/gedcom-desk/) reads a GEDCOM file in the
// browser. When a person is open in its detail panel, the page holds that person as JSON in
// <script type="application/json" id="gedcom-desk-person-data">. Dates are already in Sourcer's
// form ("12 Feb 1919", "about 1850", "before 1900").
function extractData(document, url) {
  let result = { url: url, success: false };

  const script = document.querySelector("script#gedcom-desk-person-data");
  if (!script || !script.textContent) {
    return result;
  }

  let data = undefined;
  try {
    data = JSON.parse(script.textContent);
  } catch (e) {
    return result;
  }
  if (!data || typeof data.schema != "string" || !data.schema.startsWith("gedcom-desk-person/") || !data.name) {
    return result;
  }

  function str(value) {
    return typeof value == "string" ? value : "";
  }
  function event(e) {
    e = e || {};
    return { date: str(e.date), place: str(e.place) };
  }
  function person(p) {
    if (!p || (!p.given && !p.surname)) {
      return undefined;
    }
    return { given: str(p.given), surname: str(p.surname) };
  }

  // A person with no name at all is not worth saving.
  if (!str(data.name.given) && !str(data.name.surname)) {
    return result;
  }

  result.gedcomId = str(data.gedcomId);
  result.givenNames = str(data.name.given);
  result.lastNameAtBirth = str(data.name.surname);
  result.currentLastName = str(data.name.current);
  result.otherLastNames = Array.isArray(data.name.married) ? data.name.married.map(str).filter((n) => n) : [];
  result.gender = str(data.gender);
  result.birth = event(data.birth);
  result.death = event(data.death);

  let father = person(data.father);
  let mother = person(data.mother);
  if (father) {
    result.father = father;
  }
  if (mother) {
    result.mother = mother;
  }

  result.spouses = [];
  if (Array.isArray(data.spouses)) {
    for (let s of data.spouses) {
      let spouse = person(s);
      if (spouse) {
        spouse.marriageDate = str(s.marriageDate);
        spouse.marriagePlace = str(s.marriagePlace);
        result.spouses.push(spouse);
      }
    }
  }

  // Only a well-formed FamilySearch ID, since it goes into a {{FamilySearch}} template
  let familySearchId = str(data.familySearchId).trim().toUpperCase();
  result.familySearchId = /^[A-Z0-9]{4}-[A-Z0-9]{3,4}$/.test(familySearchId) ? familySearchId : "";

  // One line per source, so that each one stays a single bullet in the Sources section
  result.sources = Array.isArray(data.sources)
    ? data.sources
        .map((t) =>
          str(t)
            .replace(/\s*\n\s*/g, " ")
            .trim()
        )
        .filter((t) => t)
    : [];

  result.success = true;
  return result;
}

// No exports allowed. See docs/dev_notes/extract_data_design
