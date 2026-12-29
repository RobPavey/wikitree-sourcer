/*
MIT License

Copyright (c) 2024 Robert M Pavey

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

import { registerSite } from "../../../base/core/site_registry.mjs";

const siteData = {
  siteName: "fs",
  matches: ["*://*.familysearch.org/*"],
  popupOriginsToRequest: ["*://www.familysearch.org/*"],
  additionalContentJsFiles: ["base/browser/content/wt_icons_common", "fs_content_wt_icons"],
  repositoryName: "FamilySearch",
  usPhoneNumber: "(866)406-1830",
  email: "nasupport@familysearch.org",
  address: "FamilySearch Library, 35 North West Temple Street, Salt Lake City, Utah 84150",
  baseUrl: "https://www.familysearch.org/",
  personDataSourceName: "The FamilySearch Family Tree",
};

function register() {
  registerSite(siteData);
}

register();
