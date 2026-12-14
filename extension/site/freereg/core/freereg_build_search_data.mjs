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

import { DateUtils } from "../../../base/core/date_utils.mjs";
import { RT, Role } from "../../../base/core/record_type.mjs";
import { countyNameToCountyCode } from "../../freecen/core/freecen_chapman_codes.mjs";
import { dateQualifiers } from "../../../base/core/generalize_data_utils.mjs";

function addStartAndEndYearFromEventYear(gd, options, eventYear, dateQualifier, fieldData) {
  // compute the start and end birth dates
  let optYearRange = options.search_freereg_yearRange;
  if (optYearRange != "none") {
    let startAndEndDates = {
      startYear: undefined,
      endYear: undefined,
    };

    if (optYearRange == "auto") {
      gd.setDatesUsingQualifier(startAndEndDates, eventYear, dateQualifier);
    } else {
      let range = 2;
      if (optYearRange == "exact") {
        range = 0;
      } else if (optYearRange == "2") {
        range = 2;
      } else if (optYearRange == "5") {
        range = 5;
      } else if (optYearRange == "10") {
        range = 10;
      }
      let yearNum = DateUtils.getYearNumFromYearString(eventYear);
      if (yearNum) {
        startAndEndDates.startYear = yearNum - range;
        startAndEndDates.endYear = yearNum + range;
      }
    }

    if (startAndEndDates.startYear) {
      fieldData["start_year"] = startAndEndDates.startYear;
    }
    if (startAndEndDates.endYear) {
      fieldData["end_year"] = startAndEndDates.endYear;
    }
  }
}

function marriageDatesBelongToSelectedPerson(gd) {
  // A parent, witness or other relative on someone else's marriage has that
  // couple's date. Only the people who married should use it.
  return !gd.role || gd.role == Role.Primary || gd.role == Role.Spouse;
}

function getKnownMarriageYearEntries(gd) {
  let entries = [];
  if (!marriageDatesBelongToSelectedPerson(gd)) {
    return entries;
  }

  function addDateObj(dateObj) {
    if (!dateObj || !dateObj.getYearString) {
      return;
    }
    let year = dateObj.getYearString();
    if (!year) {
      return;
    }
    // A plain date is stored with no qualifier. That is the same as NONE,
    // which Automatic treats as a few years either side, not one year.
    let qualifier = dateObj.qualifier;
    if (qualifier == undefined) {
      qualifier = dateQualifiers.NONE;
    }
    entries.push({
      year: year,
      qualifier: qualifier,
    });
  }

  if (gd.spouses) {
    for (let spouse of gd.spouses) {
      addDateObj(spouse.marriageDate);
    }
  }

  // A marriage record's own date is the marriage year, including when it was
  // not also stored on a spouse.
  if (gd.recordType == RT.Marriage || gd.recordType == RT.MarriageRegistration) {
    addDateObj(gd.inferEventDateObj());
  }

  return entries;
}

function addStartAndEndYearForMarriage(gd, options, fieldData) {
  // Use the same year window as a baptism or burial, centred on each known
  // marriage year. Several marriages become one search from the earliest
  // window to the latest. If no marriage year is known, search adult life.
  let marriageYears = getKnownMarriageYearEntries(gd);

  let bestStart = undefined;
  let bestEnd = undefined;
  for (let entry of marriageYears) {
    let oneField = {};
    addStartAndEndYearFromEventYear(gd, options, entry.year, entry.qualifier, oneField);
    if (oneField.start_year != undefined && (bestStart == undefined || oneField.start_year < bestStart)) {
      bestStart = oneField.start_year;
    }
    if (oneField.end_year != undefined && (bestEnd == undefined || oneField.end_year > bestEnd)) {
      bestEnd = oneField.end_year;
    }
  }

  if (bestStart == undefined && bestEnd == undefined) {
    addStartAndEndYearFromBirthAndDeath(gd, options, fieldData, 14);
    return;
  }

  if (bestStart != undefined) {
    fieldData["start_year"] = bestStart;
  }
  if (bestEnd != undefined) {
    fieldData["end_year"] = bestEnd;
  }
}

function addStartAndEndYearFromBirthAndDeath(gd, options, fieldData, startOffset) {
  // compute the start and end birth dates
  let optYearRange = options.search_freereg_yearRange;
  if (optYearRange != "none") {
    let maxLifespan = Number(options.search_general_maxLifespan);
    let startAndEndDates = gd.inferPossibleLifeYearRange(maxLifespan);

    if (optYearRange == "auto") {
      let birthDateQualifier = gd.inferBirthDateQualifier();
      let deathDateQualifier = gd.inferDeathDateQualifier();

      let birthStartAndEndDates = {
        startYear: undefined,
        endYear: undefined,
      };
      let deathStartAndEndDates = {
        startYear: undefined,
        endYear: undefined,
      };

      gd.setDatesUsingQualifierAndYearNum(birthStartAndEndDates, startAndEndDates.startYear, birthDateQualifier);
      gd.setDatesUsingQualifierAndYearNum(deathStartAndEndDates, startAndEndDates.endYear, deathDateQualifier);
      startAndEndDates.startYear = birthStartAndEndDates.startYear + startOffset;
      startAndEndDates.endYear = deathStartAndEndDates.endYear;
    } else {
      let startYearNum = startAndEndDates.startYear + startOffset;
      let endYearNum = startAndEndDates.endYear;

      let range = 2;
      if (optYearRange == "exact") {
        range = 0;
      } else if (optYearRange == "2") {
        range = 2;
      } else if (optYearRange == "5") {
        range = 5;
      } else if (optYearRange == "10") {
        range = 10;
      }
      if (startYearNum && endYearNum) {
        startAndEndDates.startYear = startYearNum - range;
        startAndEndDates.endYear = endYearNum + range;
      }
    }

    if (startAndEndDates.startYear) {
      fieldData["start_year"] = startAndEndDates.startYear;
    }
    if (startAndEndDates.endYear) {
      fieldData["end_year"] = startAndEndDates.endYear;
    }
  }
}

function buildSearchData(input) {
  //console.log("buildSearchData, input is:");
  //console.log(input);

  const gd = input.generalizedData;
  const options = input.options;

  let fieldData = {
    utf8: true,
  };

  let parameters = undefined;

  let type = "baptism";
  let countyCode = undefined;
  if (input.typeOfSearch) {
    if (input.typeOfSearch == "SpecifiedParameters") {
      parameters = input.searchParameters;
      if (parameters.category != "all") {
        type = parameters.category;
      }
      if (parameters.subcategory != "allCounties") {
        countyCode = parameters.subcategory;
      }
    } else {
      type = input.typeOfSearch.toLowerCase();
    }
  }

  let lastName = gd.inferLastName();
  let eventYear = gd.inferEventYear();
  let dateQualifier = dateQualifiers.NONE;
  let county = undefined;

  if (type == "baptism") {
    lastName = gd.inferLastNameAtBirth();
    eventYear = gd.inferBirthYear();
    dateQualifier = gd.inferBirthDateQualifier();
    county = gd.inferBirthCounty();
    addStartAndEndYearFromEventYear(gd, options, eventYear, dateQualifier, fieldData);
    fieldData["ba"] = true;
  } else if (type == "burial") {
    lastName = gd.inferLastNameAtDeath(options);
    eventYear = gd.inferDeathYear();
    dateQualifier = gd.inferDeathDateQualifier();
    county = gd.inferDeathCounty();
    addStartAndEndYearFromEventYear(gd, options, eventYear, dateQualifier, fieldData);
    fieldData["bu"] = true;
  } else if (type == "marriage") {
    addStartAndEndYearForMarriage(gd, options, fieldData);
    county = gd.inferBirthCounty();
    if (!county) {
      county = gd.inferDeathCounty();
    }
    fieldData["ma"] = true;
  } else if (type == "all") {
    addStartAndEndYearFromBirthAndDeath(gd, options, fieldData, 0);
    county = gd.inferBirthCounty();
    if (!county) {
      county = gd.inferDeathCounty();
    }
    fieldData["all"] = true;
  }

  if (!county) {
    county = gd.inferEventCounty();
  }

  let forenames = gd.inferForenames();
  if (forenames) {
    fieldData["first_name"] = forenames;
  }

  if (parameters) {
    let lastNamesArray = gd.inferPersonLastNamesArray(gd);
    if (lastNamesArray.length > 0) {
      if (lastNamesArray.length == 1) {
        lastName = lastNamesArray[0];
      } else if (lastNamesArray.length > parameters.lastNameIndex) {
        lastName = lastNamesArray[parameters.lastNameIndex];
      }
    }
  }

  if (lastName) {
    fieldData["last_name"] = lastName;
  }

  let optFuzzy = options.search_freereg_fuzzy;
  fieldData["search_query_fuzzy"] = optFuzzy;

  if (countyCode) {
    fieldData["search_query_chapman_codes"] = countyCode;
  } else {
    let optCounty = options.search_freereg_includeCounty;
    if (optCounty) {
      if (county) {
        let chapmanCode = countyNameToCountyCode(county);
        if (chapmanCode) {
          fieldData["search_query_chapman_codes"] = chapmanCode;
        }
      }
    }
  }

  //console.log("fieldData is:");
  //console.log(fieldData);

  var result = {
    fieldData: fieldData,
  };

  return result;
}

export { buildSearchData };
