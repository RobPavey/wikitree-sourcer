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

import { getSites } from "../../../base/browser/common/site_registry_storage.mjs";

// Importing each of these site modules causes them to register their search menu items

// We have options to control which search items appear in the menu and in which order
// so the order of imports here does not affect that - unless two sites have the same
// priority set, in that case the order of import would probably control their order

async function importSearchPopups() {
  let sites = await getSites();
  if (!sites) {
    // This may happen if all local storage for the extension has been cleared
    // (by the debug menu for example)
    return;
  }

  for (const siteName of Object.keys(sites)) {
    const pathName = "site/" + siteName + "/browser/" + siteName + "_popup_search.mjs";
    // Note: Using chrome.runtime.getURL is considered "sanitizing" the pathName
    // so it avoids a validation warning for Firefox
    let module = await import(chrome.runtime.getURL(pathName));
  }
}

await importSearchPopups();
