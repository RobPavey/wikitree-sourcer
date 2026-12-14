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

// The site only covers Yorkshire so the county is rarely shown on the page
const defaultCounty = "Yorkshire";

// Maps the ed field names to the labels that the site uses for them.
// Search result column headings and record page labels are both included.
const fieldLabels = {
  name: ["christian name and surname", "christian name & surname", "name", "full name", "deceased"],
  surname: ["surname", "last name"],
  forenames: [
    "forenames",
    "forename",
    "forename(s)",
    "christian name",
    "christian names",
    "given names",
    "first names",
  ],
  sex: ["sex", "gender"],
  eventType: ["event type"],
  burialDate: ["date of burial", "when buried", "burial date", "date buried", "event date", "date"],
  cremationDate: ["date of cremation", "cremation date", "when cremated"],
  deathDate: ["date of death", "death date", "died"],
  maritalStatus: ["whether married or unmarried", "marital status", "condition"],
  age: ["age", "age at death"],
  birthYear: ["birth year", "year of birth"],
  cemetery: ["cemetery", "burial ground", "churchyard", "church"],
  parish: ["parish", "area", "township"],
  county: ["county"],
  grave: ["grave", "grave reference", "grave details", "grave ref", "plot"],
  graveType: ["grave type", "consecration", "type"],
  graveSection: ["grave section", "section"],
  graveNumber: ["no. of grave", "no of grave", "grave number", "grave no", "grave no.", "number"],
  register: ["register", "register book", "register volume"],
  registerPage: ["page", "register page", "page no", "page no."],
  registerEntry: ["register entry", "entry", "entry no", "entry no.", "entry number", "no"],
  receiptNumber: ["receipt no", "receipt number"],
  disease: ["disease", "cause of death"],
  trade: [
    "occupation of deceased",
    "rank, trade, or profession",
    "rank, trade or profession",
    "rank, profession or occupation",
    "rank or profession",
    "trade",
    "occupation",
    "profession",
    "description",
  ],
  residence: ["residence of deceased", "residence", "abode", "address", "last residence"],
  deathRegistrationDistrict: ["district where death has been registered", "district where death registered"],
  ashesDisposal: ["how ashes were disposed of", "disposal of ashes"],
  applicantName: ["name of person who applied for cremation"],
  applicantOccupation: ["occupation of person who applied for cremation"],
  applicantAddress: ["address of person who applied for cremation"],
  applicantRelation: ["relation of person who applied for cremation"],
  whereBorn: ["where born", "place of birth", "birth place", "birthplace"],
  parentsNames: [
    "christian name and surname of father and mother",
    "christian names and surname of father and mother",
    "names of parents",
    "parents",
  ],
  parentsOccupation: [
    "addition of father or mother",
    "addition of father and mother",
    "occupation of father or mother",
  ],
  informant: ["signature of informant", "informant"],
  minister: ["officiating minister", "minister", "by whom buried", "ceremony performed by"],
  transcriberNotes: ["transcriber's notes", "transcriber’s notes", "transcriber notes", "notes"],
};

const ignoredLabels = ["no. buried this year", "no buried this year", "uuid"];

const missingValues = ["-", "–", "—", "unknown"];

function cleanText(inputText) {
  let text = inputText;
  if (text) {
    text = text.trim();
    text = text.replace(/\s+/g, " ");
    text = text.replace(/\s([,;.])/g, "$1");
  }
  return text;
}

// Each value cell on the record page has click-to-copy feedback text that is in the DOM
// even when it is not visible, e.g. "William BATTERSBY Copied!"
function removeCopyFeedbackText(text) {
  if (!text) {
    return text;
  }
  return text.replace(/\s*\bcopied!/gi, "");
}

function cleanLabel(inputText) {
  let label = cleanText(removeCopyFeedbackText(inputText));
  if (label) {
    // Record page labels end in a full stop, e.g. "Date of Death." or "No. of Grave."
    label = label.replace(/\s*[:.]+$/, "");
  }
  return label;
}

function isMissingValue(value) {
  return !value || missingValues.includes(value.toLowerCase());
}

function isKnownLabel(label) {
  const lcLabel = cleanLabel(label).toLowerCase();
  if (ignoredLabels.includes(lcLabel)) {
    return true;
  }
  for (let fieldName of Object.keys(fieldLabels)) {
    if (fieldLabels[fieldName].includes(lcLabel)) {
      return true;
    }
  }
  return false;
}

function addRecordDataValue(result, label, value) {
  label = cleanLabel(label);
  value = cleanText(removeCopyFeedbackText(value));
  if (!label || ignoredLabels.includes(label.toLowerCase())) {
    return;
  }
  if (!isMissingValue(value) && !result.recordData[label]) {
    result.recordData[label] = value;
  }
}

function cleanCemeteryName(cemetery) {
  // The cemetery cell can have a summary after the name, e.g.
  // "Beckett Street Cemetery 2 sections · 25 registers"
  let name = cemetery.replace(/\s*[·•|].*$/, "");
  name = name.replace(/\s+\d+\s+(?:sections?|registers?|records?|burials?)\b.*$/i, "");
  return cleanText(name);
}

function getCellText(cell, label) {
  const clone = cell.cloneNode(true);
  for (let element of clone.querySelectorAll("script, style, button, input, select, textarea")) {
    element.remove();
  }
  for (let element of clone.querySelectorAll("*")) {
    if (/^\s*(?:copied!?|copy)\s*$/i.test(element.textContent)) {
      element.remove();
    }
  }

  if (cleanLabel(label).toLowerCase() == "cemetery") {
    // The cemetery name may be a link followed by secondary links or muted subtext
    const link = clone.querySelector("a");
    if (link && cleanText(link.textContent)) {
      return cleanCemeteryName(link.textContent);
    }
    for (let element of clone.querySelectorAll("small, .small, .text-muted, .form-text")) {
      element.remove();
    }
    let text = "";
    for (let node of clone.childNodes) {
      if (node.nodeName == "BR") {
        break;
      }
      text += node.textContent;
    }
    return cleanCemeteryName(text);
  }

  return clone.textContent;
}

function getRecordDataValueForField(recordData, fieldName) {
  // labels are in priority order, e.g. "date of burial" is preferred over a generic "date"
  const keys = Object.keys(recordData);
  for (let label of fieldLabels[fieldName]) {
    for (let key of keys) {
      if (key.toLowerCase() == label) {
        return recordData[key];
      }
    }
  }
  return "";
}

function buildGraveReference(result) {
  let grave = getRecordDataValueForField(result.recordData, "grave");
  if (grave) {
    return grave;
  }

  // Build it in the same style as the Grave column in the search results
  // e.g. "Unconsecrated, Sec Old, No. 5928"
  let parts = [];
  let graveType = getRecordDataValueForField(result.recordData, "graveType");
  if (graveType) {
    parts.push(graveType);
  }
  let graveSection = getRecordDataValueForField(result.recordData, "graveSection");
  if (graveSection) {
    parts.push("Sec " + graveSection);
  }
  let graveNumber = getRecordDataValueForField(result.recordData, "graveNumber");
  if (graveNumber) {
    parts.push("No. " + graveNumber);
  }
  return parts.join(", ");
}

function buildRegisterReference(result) {
  let parts = [];
  let register = getRecordDataValueForField(result.recordData, "register");
  if (register) {
    parts.push(register);
  }
  let registerPage = getRecordDataValueForField(result.recordData, "registerPage");
  if (registerPage) {
    parts.push("Page " + registerPage);
  }
  let registerEntry = getRecordDataValueForField(result.recordData, "registerEntry");
  if (registerEntry) {
    if (parts.length) {
      parts.push("Entry " + registerEntry);
    } else {
      parts.push(registerEntry);
    }
  }
  return parts.join(", ");
}

function buildRecordUrl(href, pageUrl) {
  if (!href) {
    return "";
  }

  let recordUrl = href;
  try {
    let urlObj = new URL(href, pageUrl);
    let uuid = urlObj.searchParams.get("uuid");
    if (uuid) {
      urlObj.search = "?uuid=" + uuid;
    }
    urlObj.hash = "";
    recordUrl = urlObj.toString();
  } catch (error) {
    // leave it as the original href
  }
  return recordUrl;
}

function setStandardFields(result) {
  const recordData = result.recordData;

  let name = getRecordDataValueForField(recordData, "name");
  let surname = getRecordDataValueForField(recordData, "surname");
  let forenames = getRecordDataValueForField(recordData, "forenames");
  if (!name && (surname || forenames)) {
    name = [forenames, surname].filter(Boolean).join(" ");
  }
  if (name) {
    result.name = name;
  }
  if (surname) {
    result.surname = surname;
  }
  if (forenames) {
    result.forenames = forenames;
  }

  const simpleFields = [
    "eventType",
    "sex",
    "burialDate",
    "cremationDate",
    "deathDate",
    "maritalStatus",
    "age",
    "birthYear",
    "cemetery",
    "parish",
    "disease",
    "trade",
    "residence",
    "whereBorn",
    "parentsNames",
    "parentsOccupation",
    "informant",
    "minister",
    "deathRegistrationDistrict",
    "ashesDisposal",
    "applicantName",
    "applicantOccupation",
    "applicantAddress",
    "applicantRelation",
    "receiptNumber",
    "transcriberNotes",
  ];
  for (let fieldName of simpleFields) {
    let value = getRecordDataValueForField(recordData, fieldName);
    if (value) {
      result[fieldName] = value;
    }
  }

  if (!result.informant && result.transcriberNotes) {
    // The informant is sometimes only in the notes, e.g. "Informants Signature: A. Bagshaw"
    const informantRegex = /(?:informant'?s?\s+signature|signature\s+of\s+informant|informant)\s*:\s*([^;\n]+)/i;
    const informantMatch = result.transcriberNotes.match(informantRegex);
    if (informantMatch) {
      result.informant = cleanText(informantMatch[1]).replace(/[.,]$/, "");
    }
  }

  let county = getRecordDataValueForField(recordData, "county");
  result.county = county ? county : defaultCounty;

  let graveReference = buildGraveReference(result);
  if (graveReference) {
    result.graveReference = graveReference;
  }

  let registerReference = buildRegisterReference(result);
  if (registerReference) {
    result.registerReference = registerReference;
  }
}

////////////////////////////////////////////////////////////////////////////////
// Search results page
////////////////////////////////////////////////////////////////////////////////

function getResultsTable(document) {
  // The old site used table#resultsTable. The rebuilt site uses table.results-table.
  return document.querySelector("table#resultsTable, table.results-table");
}

function getSelectedRow(resultsTable) {
  const tbody = resultsTable.querySelector("tbody");
  if (!tbody) {
    return undefined;
  }

  let selectedRow = tbody.querySelector("tr.sourcerSelected");
  if (!selectedRow) {
    // With only one result there is no ambiguity so no need to click on it
    const rows = tbody.querySelectorAll("tr");
    if (rows.length == 1) {
      selectedRow = rows[0];
    }
  }
  return selectedRow;
}

function extractDataFromSearchResultRow(resultsTable, row, result) {
  // The second header row contains the column filter inputs
  const headerRow = resultsTable.querySelector("thead tr");
  if (!headerRow) {
    return;
  }

  const headings = headerRow.querySelectorAll("th");
  const cells = row.querySelectorAll("td");
  if (!headings.length || headings.length != cells.length) {
    return;
  }

  for (let index = 0; index < cells.length; index++) {
    const label = headings[index].textContent;
    addRecordDataValue(result, label, getCellText(cells[index], label));

    const link = cells[index].querySelector("a[href*='view_record'], a[href*='/record']");
    if (link) {
      result.recordUrl = buildRecordUrl(link.getAttribute("href"), result.url);
    }

    const sortableDate = cells[index].getAttribute("data-order");
    if (sortableDate && /^\d\d\d\d-\d\d-\d\d$/.test(sortableDate)) {
      result.burialDateIso = sortableDate;
    }
  }
}

////////////////////////////////////////////////////////////////////////////////
// Record page
////////////////////////////////////////////////////////////////////////////////

function isHeaderOnlyRow(row) {
  const cells = row.querySelectorAll("th, td");
  return cells.length > 0 && row.querySelectorAll("th").length == cells.length;
}

function getRowCells(row) {
  // only direct cells so that nested tables are not mixed in
  return Array.from(row.children).filter((cell) => cell.tagName == "TH" || cell.tagName == "TD");
}

function getTableRows(table) {
  return Array.from(table.querySelectorAll("tr")).filter((row) => row.closest("table") == table);
}

function countKnownLabelsInTable(table) {
  let count = 0;
  for (let row of getTableRows(table)) {
    for (let cell of getRowCells(row)) {
      if (isKnownLabel(cell.textContent)) {
        count++;
      }
    }
  }
  return count;
}

function findRecordTable(container) {
  // The record page can have other tables (e.g. other burials in the grave) so pick the
  // table that has the most recognized field labels
  let bestTable = undefined;
  let bestCount = 0;
  for (let table of container.querySelectorAll("table")) {
    const count = countKnownLabelsInTable(table);
    if (count > bestCount) {
      bestTable = table;
      bestCount = count;
    }
  }
  return bestTable;
}

function extractLabelValuePairsFromTable(table, result) {
  const rows = getTableRows(table);
  for (let rowIndex = 0; rowIndex < rows.length; rowIndex++) {
    const row = rows[rowIndex];
    const cells = getRowCells(row);

    // Column layout: a row of labels followed by a row of values
    // e.g. | Register | Page | No. of Grave |
    //      | 12       | 34   | 5678         |
    if (isHeaderOnlyRow(row) && cells.length > 2 && rowIndex + 1 < rows.length) {
      const valueRow = rows[rowIndex + 1];
      const valueCells = getRowCells(valueRow);
      if (!isHeaderOnlyRow(valueRow) && valueCells.length == cells.length) {
        for (let cellIndex = 0; cellIndex < cells.length; cellIndex++) {
          const label = cells[cellIndex].textContent;
          addRecordDataValue(result, label, getCellText(valueCells[cellIndex], label));
        }
        rowIndex++;
        continue;
      }
    }

    // Row layout: one or more label/value pairs per row
    // e.g. | Date of Burial | 20 April 1875 | Date of Death | 17 April 1875 |
    if (cells.length >= 2 && cells.length % 2 == 0) {
      for (let cellIndex = 0; cellIndex < cells.length; cellIndex += 2) {
        const label = cells[cellIndex].textContent;
        addRecordDataValue(result, label, getCellText(cells[cellIndex + 1], label));
      }
    }
  }
}

function extractLabelValuePairsFromTables(container, result) {
  for (let table of container.querySelectorAll("table")) {
    extractLabelValuePairsFromTable(table, result);
  }
}

function extractLabelValuePairsFromDefinitionLists(container, result) {
  const terms = container.querySelectorAll("dl dt");
  for (let term of terms) {
    const definition = term.nextElementSibling;
    if (definition && definition.tagName == "DD") {
      addRecordDataValue(result, term.textContent, definition.textContent);
    }
  }
}

function extractLabelValuePairsFromBoldLabels(container, result) {
  // Handles layouts like "<p><strong>Age:</strong> 41 years</p>" or
  // "<div><strong>Age</strong></div><div>41 years</div>"
  const labelElements = container.querySelectorAll("strong, b, label");
  for (let labelElement of labelElements) {
    const label = cleanLabel(labelElement.textContent);
    if (!label || label.length > 40) {
      continue;
    }

    let value = "";
    const parent = labelElement.parentElement;
    if (parent) {
      const parentText = cleanText(parent.textContent);
      const labelText = cleanText(labelElement.textContent);
      if (parentText.startsWith(labelText)) {
        value = parentText.substring(labelText.length);
      }
    }
    if (!cleanText(value)) {
      let sibling = labelElement.nextElementSibling;
      if (!sibling && parent) {
        sibling = parent.nextElementSibling;
      }
      if (sibling) {
        value = sibling.textContent;
      }
    }
    addRecordDataValue(result, label, value);
  }
}

// Other tables on a record page can hold real fields, such as "Cause of death"
// under "Also recorded". Transcription bookkeeping (who transcribed the row)
// is not a field we cite, so only known labels are kept.
function extractKnownFieldsFromOtherTables(container, recordTable, result) {
  for (let table of container.querySelectorAll("table")) {
    if (table == recordTable) {
      continue;
    }
    for (let row of getTableRows(table)) {
      const cells = getRowCells(row);
      // Only a single label/value row. A wider table is a list of other people,
      // and pairing its cells would treat the next column heading as a value.
      if (cells.length != 2) {
        continue;
      }
      for (let cellIndex = 0; cellIndex < cells.length; cellIndex += 2) {
        const label = cleanLabel(cells[cellIndex].textContent);
        if (!label || ignoredLabels.includes(label.toLowerCase()) || !isKnownFieldLabel(label)) {
          continue;
        }
        addRecordDataValue(result, label, getCellText(cells[cellIndex + 1], label));
      }
    }
  }
}

function isKnownFieldLabel(label) {
  const lcLabel = cleanLabel(label).toLowerCase();
  for (let fieldName of Object.keys(fieldLabels)) {
    if (fieldLabels[fieldName].includes(lcLabel)) {
      return true;
    }
  }
  return false;
}

// The notes are in the separate "Transcription Details" table
function extractTranscriberNotes(container, recordTable, result) {
  for (let table of container.querySelectorAll("table")) {
    if (table == recordTable) {
      continue;
    }
    for (let row of getTableRows(table)) {
      const cells = getRowCells(row);
      if (cells.length == 2 && fieldLabels.transcriberNotes.includes(cleanLabel(cells[0].textContent).toLowerCase())) {
        addRecordDataValue(result, cells[0].textContent, getCellText(cells[1], cells[0].textContent));
      }
    }
  }
}

function extractNameFromHeading(container) {
  const genericHeadingWords = /yorkshire burials|burial record|cremation record|record details|search|report/i;
  const headings = container.querySelectorAll("h1, h2");
  for (let heading of headings) {
    // e.g. "Burial Record: Alan SMITH" or "Cremation Record: William John BATTERSBY"
    const text = cleanText(heading.textContent).replace(/^\w+ record\s*:\s*/i, "");
    if (text && !genericHeadingWords.test(text)) {
      return text;
    }
  }
  return "";
}

// The rebuilt record page puts the cemetery in a side card, not in the field table.
// e.g. a "Cemetery" heading, a link "Leeds Parish Church (St. Peter)", then the area.
function extractCemeteryCard(container, result) {
  if (getRecordDataValueForField(result.recordData, "cemetery")) {
    return;
  }

  const headings = container.querySelectorAll("h2, h3, h4, .card-header");
  for (let heading of headings) {
    if (cleanLabel(heading.textContent).toLowerCase() != "cemetery") {
      continue;
    }

    const card = heading.closest("section, .card, aside") || heading.parentElement;
    if (!card) {
      continue;
    }

    for (let link of card.querySelectorAll("a")) {
      const linkText = cleanText(link.textContent);
      const lcLinkText = linkText.toLowerCase();
      if (!linkText || lcLinkText == "about this cemetery" || lcLinkText == "directions" || lcLinkText == "website") {
        continue;
      }
      addRecordDataValue(result, "Cemetery", cleanCemeteryName(linkText));
      break;
    }

    if (!getRecordDataValueForField(result.recordData, "parish")) {
      const swatch = card.querySelector(".area-swatch");
      if (swatch && swatch.parentElement) {
        // e.g. "Leeds" or "Leeds · Church Ln, Adel, Leeds"
        const area = cleanText(swatch.parentElement.textContent).split(/\s*[·•|]\s*/)[0];
        if (area) {
          addRecordDataValue(result, "Area", area);
        }
      }
    }
    break;
  }
}

// e.g. the line under the name: "Burial, 15 February 1787 at Leeds Parish Church (St. Peter)"
function extractEventTypeFromSubtitle(container, result) {
  if (getRecordDataValueForField(result.recordData, "eventType")) {
    return;
  }

  for (let heading of container.querySelectorAll("h1")) {
    const sibling = heading.nextElementSibling;
    const text = sibling ? cleanText(sibling.textContent) : "";
    const match = text.match(/^(burial|cremation|ashes interment|ashes strewn|grave purchase)\b/i);
    if (match) {
      const eventType = match[1].charAt(0).toUpperCase() + match[1].slice(1).toLowerCase();
      addRecordDataValue(result, "Event Type", eventType);
      break;
    }
  }
}

function extractDataFromRecordPage(document, result) {
  let container = document.querySelector("main");
  if (!container) {
    container = document.body;
  }
  if (!container) {
    return;
  }

  // Read the table with the most field labels first. Other tables (for example
  // "Also recorded", which holds Cause of death) fill in anything still missing.
  // The first value found for a label is kept.
  const recordTable = findRecordTable(container);
  if (recordTable) {
    extractLabelValuePairsFromTable(recordTable, result);
    extractKnownFieldsFromOtherTables(container, recordTable, result);
    extractTranscriberNotes(container, recordTable, result);
  } else {
    extractLabelValuePairsFromTables(container, result);
    extractLabelValuePairsFromDefinitionLists(container, result);
    extractLabelValuePairsFromBoldLabels(container, result);
  }

  extractCemeteryCard(container, result);
  extractEventTypeFromSubtitle(container, result);

  if (!getRecordDataValueForField(result.recordData, "name")) {
    const name = extractNameFromHeading(container);
    if (name) {
      result.recordData["Name"] = name;
    }
  }

  result.recordUrl = buildRecordUrl(result.url, result.url);
}

////////////////////////////////////////////////////////////////////////////////
// Main entry point
////////////////////////////////////////////////////////////////////////////////

function isRecordPage(url) {
  if (!url) {
    return false;
  }

  // The site was rebuilt: records moved from /records/view_record.php to /archive/record
  const recordPathRegex = /\/(?:records\/view_record\.php|archive\/record)\/?$/i;
  try {
    return recordPathRegex.test(new URL(url).pathname);
  } catch (error) {
    return /\/(?:records\/view_record\.php|archive\/record)(?:[/?#]|$)/i.test(url);
  }
}

function extractData(document, url) {
  let result = { url: url, success: false, recordData: {} };

  if (isRecordPage(url)) {
    result.pageType = "record";
    extractDataFromRecordPage(document, result);
  } else {
    const resultsTable = getResultsTable(document);
    if (!resultsTable) {
      return result;
    }
    const selectedRow = getSelectedRow(resultsTable);
    if (!selectedRow) {
      return result;
    }
    result.pageType = "searchResult";
    extractDataFromSearchResultRow(resultsTable, selectedRow, result);
  }

  setStandardFields(result);

  if (result.name) {
    result.success = true;
  }

  return result;
}

// No exports allowed. See docs/dev_notes/extract_data_design
