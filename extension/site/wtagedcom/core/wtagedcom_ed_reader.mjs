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

import { ExtractedDataReader } from "../../../base/core/extracted_data_reader.mjs";

class WtagedcomEdReader extends ExtractedDataReader {
  constructor(ed) {
    super(ed);
  }

  ////////////////////////////////////////////////////////////////////////////////////////////////////
  // Overrides of the relevant get functions used in commonGeneralizeData
  ////////////////////////////////////////////////////////////////////////////////////////////////////

  // A GEDCOM Desk person is a person in a family tree, not a record, so Sourcer offers Save Person Data.
  getSourceType() {
    return "profile";
  }

  getNameObj() {
    let nameObj = this.makeNameObjFromForenamesAndLastName(this.ed.givenNames, this.ed.lastNameAtBirth);
    if (nameObj) {
      // other married names, beyond the current last name
      let lnab = this.ed.lastNameAtBirth;
      let cln = this.ed.currentLastName;
      let others = (this.ed.otherLastNames || []).filter((n, i, a) => n != lnab && n != cln && a.indexOf(n) == i);
      if (others.length) {
        nameObj.otherLastNames = others.join(", ");
      }
    }
    return nameObj;
  }

  makePlace(placeString) {
    return placeString ? this.makePlaceObjFromFullPlaceName(placeString) : undefined;
  }

  getGender() {
    let gender = (this.ed.gender || "").toLowerCase();
    if (gender == "male" || gender == "female") {
      return gender;
    }
    return "";
  }

  getLastNameAtBirth() {
    return this.ed.lastNameAtBirth || "";
  }

  getLastNameAtDeath() {
    return this.ed.currentLastName || "";
  }

  getBirthDateObj() {
    return this.makeDateObjFromDateString(this.ed.birth ? this.ed.birth.date : "");
  }

  getBirthPlaceObj() {
    return this.makePlace(this.ed.birth ? this.ed.birth.place : "");
  }

  getDeathDateObj() {
    return this.makeDateObjFromDateString(this.ed.death ? this.ed.death.date : "");
  }

  getDeathPlaceObj() {
    return this.makePlace(this.ed.death ? this.ed.death.place : "");
  }

  getSpouses() {
    let spouses = [];
    for (let s of this.ed.spouses || []) {
      let nameObj = this.makeNameObjFromForenamesAndLastName(s.given, s.surname);
      let spouse = this.makeSpouseObj(
        nameObj,
        this.makeDateObjFromDateString(s.marriageDate),
        this.makePlace(s.marriagePlace)
      );
      if (spouse) {
        spouses.push(spouse);
      }
    }
    return spouses.length ? spouses : undefined;
  }

  getParents() {
    let f = this.ed.father;
    let m = this.ed.mother;
    return this.makeParentsFromForenamesAndLastNames(
      f ? f.given : "",
      f ? f.surname : "",
      m ? m.given : "",
      m ? m.surname : ""
    );
  }
}

export { WtagedcomEdReader };
