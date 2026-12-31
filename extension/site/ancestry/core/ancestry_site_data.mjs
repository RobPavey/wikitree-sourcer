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

import { registerSite } from "../../../base/core/site_registry.mjs";

const siteData = {
  siteName: "ancestry",
  matches: [
    "*://*.ancestry.com/*",
    "*://*.ancestry.co.uk/*",
    "*://*.ancestry.ca/*",
    "*://*.ancestry.com.au/*",
    "*://*.ancestry.de/*",
    "*://*.ancestry.it/*",
    "*://*.ancestry.fr/*",
    "*://*.ancestry.se/*",
    "*://*.ancestry.mx/*",
    "*://*.ancestryclassroom.com/*",
    "*://*.ancestryclassroom.co.uk/*",
    "*://*.ancestryclassroom.ca/*",
    "*://*.ancestryclassroom.com.au/*",
    "*://*.ancestryinstitution.com/*",
    "*://*.ancestryinstitution.co.uk/*",
    "*://*.ancestryinstitution.ca/*",
    "*://*.ancestryinstitution.com.au/*",
    "*://*.ancestryinstitution.de/*",
    "*://*.ancestryinstitution.fr/*",
    "*://*.ancestryinstitution.se/*",
    "*://*.ancestrylibrary.com/*",
    "*://*.ancestrylibraryedition.co.uk/*",
    "*://*.ancestrylibrary.ca/*",
    "*://*.ancestrylibrary.com.au/*",
    "*://*.ancestryheritagequest.com/*",
    "*://www-ancestryinstitution-com.wikipedialibrary.idm.oclc.org/*",
  ],
  additionalContentJsFiles: ["base/browser/content/wt_icons_common", "ancestry_content_wt_icons"],
  repositoryName: "Ancestry",
  usPhoneNumber: "",
  email: "",
  address: "1300 West Traverse Parkway, Lehi, UT 84043",
  baseUrl: "https://www.ancestry.com/",
};

function register() {
  registerSite(siteData);
}

register();
