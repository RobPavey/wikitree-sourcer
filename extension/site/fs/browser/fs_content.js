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

async function doFetch() {
  //console.log("doFetch, document.location is: " + document.location);

  let fssessionid = document.cookie
    .split("; ")
    .find((row) => row.startsWith("fssessionid="))
    ?.split("=")[1];
  //console.log("doFetch, fssessionid: " + fssessionid);

  let fetchType = "record";

  let fetchUrl = document.location.href;
  //console.log("doFetch, fetchUrl is: " + fetchUrl);

  // sometimes the URL has an extra / on the end. This causes the fetch to fail. So remove it
  fetchUrl = fetchUrl.replace(/\/\?/, "?");
  fetchUrl = fetchUrl.replace(/\/$/, "");

  if (fetchUrl.indexOf("/search/record/results?") != -1) {
    //console.log('doFetch, looks like a search page, checking sidebar');
    // this looks like a search page, see if a record is selected in sidebar
    let viewRecord = document.querySelector("a[data-testid=viewSimilarRecordButton]");
    if (viewRecord) {
      //console.log("found view record");
      let text = viewRecord.textContent;
      let viewRecordUrl = viewRecord.getAttribute("href");
      if (viewRecordUrl) {
        // strangely on firefox viewRecordUrl can be something like:
        // /ark:/61903/1:1:J39Y-3Q6
        // while on Chrome it is:
        // https://www.familysearch.org/ark:/61903/1:1:J39Y-3Q6
        // Recently (25 May 2022) on Chrome it looks like:
        // /search/ark:/61903/1:1:QVJP-4T6V

        //console.log("viewRecordUrl = " + viewRecordUrl);

        if (viewRecordUrl.startsWith("/ark:/") || viewRecordUrl.startsWith("/search/ark:/")) {
          viewRecordUrl = "https://www.familysearch.org" + viewRecordUrl;
        }

        fetchUrl = viewRecordUrl;
      }
    }
  } else if (
    personDetailsRegex.test(fetchUrl) ||
    personSourcesRegex.test(fetchUrl) ||
    personVitalsRegex.test(fetchUrl)
  ) {
    let personId = "";
    if (personDetailsRegex.test(fetchUrl)) {
      personId = fetchUrl.replace(personDetailsRegex, "$1");
    } else if (personSourcesRegex.test(fetchUrl)) {
      personId = fetchUrl.replace(personSourcesRegex, "$1");
    } else if (personVitalsRegex.test(fetchUrl)) {
      personId = fetchUrl.replace(personVitalsRegex, "$1");
    }
    let slashOrQueryIndex = personId.search(/[/?]/);
    if (slashOrQueryIndex != -1) {
      personId = personId.substring(0, slashOrQueryIndex);
    }

    // API URL looks like this: https://api.familysearch.org/platform/tree/persons/K2F9-F5Z
    if (personId) {
      fetchUrl = "https://www.familysearch.org/platform/tree/persons/" + personId + "?relatives";
      fetchType = "person";
    }
  } else if (imageWithSidebarUrlRegEx.test(fetchUrl)) {
    //console.log("This is an image with a sidebar");

    // This is an image with a person details selected.
    let newUrl = fetchUrl.replace(imageWithSidebarUrlRegEx, "https://www.familysearch.org/ark:/$1/1:1:$2");
    if (newUrl && newUrl != fetchUrl) {
      fetchUrl = newUrl;

      // we have the URL for the person record in the URL, But the user can change to a different person without the URL
      // changing.
      let selectedPersonLinkNode = document.querySelector(
        "#root > div > div > div > div > div:nth-child(1) > div > div > div > div.spacerCss_sqhrtfm > aside > div > div > div:nth-child(4) > aside > div > div > div.contentWrapper_cfjslsq > div > div.contentCss_czb43rf > div > div > div.bleedCss_b1cy5i06 > div > div > div > div > h2 > span > a"
      );
      if (selectedPersonLinkNode) {
        let link = selectedPersonLinkNode.getAttribute("href");
        if (link) {
          if (/\/ark\:\/\d+\/1\:1\:\w\w\w\w\-\w\w\w/.test(link)) {
            fetchUrl = "https://www.familysearch.org" + link;
          }
        }
      }
    }
  }

  // This seems like a recent change on FamilySearch (noticed on 25 May 2022).
  // Sometimes the URL contains "/search/" and this stops the fetch working
  if (fetchUrl.indexOf("www.familysearch.org/search/ark:/") != -1) {
    fetchUrl = fetchUrl.replace("www.familysearch.org/search/ark:/", "www.familysearch.org/ark:/");
  }

  //console.log("doFetch, fetchUrl is: " + fetchUrl);

  let fetchOptionsHeaders = {
    accept: "application/x-gedcomx-v1+json, application/json",
    "accept-language": "en",
    from: "fsSearch.record.getGedcomX@familysearch.org",
    "sec-fetch-dest": "empty",
    "sec-fetch-mode": "cors",
    "sec-fetch-site": "same-origin",
    authorization: "Bearer " + fssessionid,
  };

  let fetchOptions = {
    headers: fetchOptionsHeaders,
    referrerPolicy: "strict-origin-when-cross-origin",
    body: null,
    method: "GET",
    mode: "cors",
    credentials: "include",
  };

  try {
    let response = await fetch(fetchUrl, fetchOptions);

    //console.log("doFetch, response.status is: " + response.status);

    if (response.status !== 200) {
      console.log("Looks like there was a problem. Status Code: " + response.status);
      console.log("Fetch URL is: " + fetchUrl);
      return {
        success: false,
        errorCondition: "FetchError",
        status: response.status,
        fetchUrl: fetchUrl,
      };
    }

    let jsonData = await response.text();

    //console.log("doFetch: response text is:");
    //console.log(jsonData);

    if (!jsonData || jsonData[0] != `{`) {
      console.log("The response text does not look like JSON");
      //console.log(jsonData);
      return { success: false, errorCondition: "NotJSON" };
    }

    const dataObj = JSON.parse(jsonData);

    //console.log("dataObj is:");
    //console.log(dataObj);

    // suport having multiple data objects for separate API queries
    let dataObjects = {
      dataObj: dataObj,
    };

    return { success: true, dataObjects: dataObjects, fetchType: fetchType, sessionId: fssessionid };
  } catch (error) {
    console.log("fetch failed, error is:");
    console.log(error);
    console.log("Fetch URL is: " + fetchUrl);

    return { success: false, errorCondition: "Exception", exceptionObject: error };
  }
}

async function extractDataFromFetchAndRespond(document, dataObjects, fetchType, sessionId, options, sendResponse) {
  //console.log('extractDataFromFetchAndRespond entered');

  // Extract the data.
  let extractedData = extractDataFromFetch(document, "", dataObjects, fetchType, sessionId, options);

  // respond with the type of content and the extracted data
  sendResponse({
    success: true,
    contentType: "fs",
    extractedData: extractedData,
  });
}

async function doFetchAndSendResponse(sendResponse, options) {
  let result = await doFetch();

  if (result.success) {
    // Extract the data.
    extractDataFromFetchAndRespond(
      document,
      result.dataObjects,
      result.fetchType,
      result.sessionId,
      options,
      sendResponse
    );
  } else {
    if (result.errorCondition == "NotJSON") {
      // This is normal for some pages that could be records but are not.
      // For example:
      // https://www.familysearch.org/search/genealogies
      let extractedData = { pageType: "unknown" };
      sendResponse({
        success: true,
        contentType: "fs",
        extractedData: extractedData,
      });
    } else if (result.errorCondition == "FetchError" && result.status == 401) {
      // This is normal if the login has expired, so don't raise an unexpected
      // error message. It will be handled in FS popup.
      let extractedData = { pageType: "unknown" };
      sendResponse({
        success: true,
        contentType: "fs",
        extractedData: extractedData,
      });
    } else {
      // treat this as a serious error
      let errorMessage = "Fetch failed.\nStatus code: " + result.status;
      errorMessage += "\nError condition: " + result.errorCondition;
      errorMessage += "\nFetch URL: " + result.fetchUrl;

      sendResponse({
        success: false,
        errorMessage: errorMessage,
        exceptionObject: result.exceptionObject,
        wasFetchError: true,
        fetchStatus: result.status,
        contentType: "fs",
        fetchUrl: result.fetchUrl,
      });
    }
  }
}

function shouldUseFetch() {
  // There are many kinds of pages on the FamilySearch site.
  // We only want to use fetch for record pages (and not images)
  // So not for search results, collection pages etc

  // An image page has:
  // #main-content-section
  // Many pages have:
  // #main
  // On the element with id #main the record pages have aria-label="Main Content"
  // However this is true for other pages like this:
  // https://www.familysearch.org/search/genealogies
  // For thise we return true and it will just fail when it doesn't get JSON data back from the fetch.

  let useFetch = false;
  let createSourceDialog = document.querySelector("div[aria-modal='true'][role='dialog'][aria-label='Create Source']");

  if (createSourceDialog) {
    useFetch = false;
  } else if (personDetailsRegex.test(location.href)) {
    useFetch = true;
  } else if (personSourcesRegex.test(location.href)) {
    useFetch = true;
  } else if (imageWithSidebarUrlRegEx.test(location.href)) {
    // This is an image with a person details selected
    useFetch = true;
  } else {
    let main = document.querySelector("#main");
    if (main) {
      //console.log("shouldUseFetch, main found");

      //  Commented out check below because it fails if website is in another language
      //if (main.getAttribute("aria-label") == "Main Content") {
      //console.log("shouldUseFetch, aria-label of Main Content found");

      // Image URL looks like:
      // https://www.familysearch.org/ark:/61903/3:1:3QSQ-G9MR-NFZL
      // Record URL looks like:
      // https://www.familysearch.org/ark:/61903/1:1:VTHY-ZB3

      if (location.href.startsWith("https://www.familysearch.org/ark:/")) {
        let url = location.href;
        let recordId = url.replace(/^https\:\/\/www\.familysearch\.org\/ark\:\/\d+\/([^/?&]+).*$/, "$1");
        if (recordId && recordId != url) {
          if (recordId.startsWith("1:1:")) {
            useFetch = true;
          }
        }
      }
    }
  }

  //console.log("shouldUseFetch, returning useFetch = " + useFetch);

  return useFetch;
}

function extractHandler(request, sendResponse) {
  const useFetch = shouldUseFetch();

  //console.log("received extract request, useFetch = " + useFetch);

  if (useFetch) {
    // extract the data via a fetch that returns JSON data
    doFetchAndSendResponse(sendResponse, request.options);
    return true; // will respond async
  } else {
    // Extract the data via DOM scraping
    let isAsync = extractDataAndRespond(document, location.href, "fs", sendResponse);
    if (isAsync) {
      return true;
    }
  }
}

async function setFields(fieldData) {
  //console.log("setFields, fieldData is:");
  //console.log(fieldData);

  let createSourceDialog = document.querySelector("div[aria-modal='true'][role='dialog'][aria-label='Create Source']");

  async function setTextValue(selector, value, useListBox) {
    let inputElement = createSourceDialog.querySelector(selector);

    if (inputElement && value) {
      inputElement.focus();
      document.execCommand("selectAll", false);
      document.execCommand("insertText", false, value);
      if (useListBox) {
        await sleep(300);
        let overlays = document.querySelector("div[portal='overlays']");
        //console.log(overlays);

        if (overlays) {
          //let childrenOverlaysDivs = overlays.querySelectorAll("div[data-portal='children-overlays']");
          //console.log("number of children-overlays = " + childrenOverlaysDivs.length);

          let childrenOverlaysListBox = document.querySelector(
            "div[data-portal='children-overlays'] div[role='listbox']"
          );

          if (childrenOverlaysListBox) {
            //console.log("num children of childrenOverlays is: " + childrenOverlaysListBox.childElementCount);
            if (childrenOverlaysListBox.childElementCount) {
              let firstListItem = childrenOverlaysListBox.children[0];
              let interactable = firstListItem.querySelector("div[interactable]");
              if (interactable) {
                //console.log("Found interactable");
                interactable.click();
              }
            }
          }
        }
      }
    }
  }

  function setEventButton(selector, value) {
    let buttonElement = createSourceDialog.querySelector(selector);

    if (buttonElement) {
      if (value) {
        if (buttonElement.classList.contains("grayTheme_gucfp3a")) {
          buttonElement.click();
        }
      } else {
        if (buttonElement.classList.contains("blueTheme_b1udqlrf")) {
          buttonElement.click();
        }
      }
    }
  }

  if (createSourceDialog) {
    await setTextValue("input[data-testid='source-date-field']", fieldData.eventDate, true);
    await setTextValue("input[data-testid='source-title-field']", fieldData.sourceTitle);
    await setTextValue("input[data-testid='source-web-page-field']", fieldData.webPageUrl);
    await setTextValue("textarea[data-testid='source-citation-field']", fieldData.citation);
    await setTextValue("textarea[data-testid='source-notes-field']", fieldData.notes);
    await setTextValue("textarea[data-testid='source-change-reason-field']", fieldData.reason);

    setEventButton("button[data-testid='source-vital-tag-chip-Name']", fieldData.hasNameEvent);
    setEventButton("button[data-testid='source-vital-tag-chip-Gender']", fieldData.hasSexEvent);
    setEventButton("button[data-testid='source-vital-tag-chip-Birth']", fieldData.hasBirthEvent);
    setEventButton("button[data-testid='source-vital-tag-chip-Christening']", fieldData.hasBaptismEvent);
    setEventButton("button[data-testid='source-vital-tag-chip-Death']", fieldData.hasDeathEvent);
    setEventButton("button[data-testid='source-vital-tag-chip-Burial']", fieldData.hasBurialEvent);
  }
}

function additionalMessageHandler(request, sender, sendResponse) {
  if (request.type == "setFields") {
    setFields(request.fieldData);
    sendResponse({ success: true });
    return { wasHandled: true, returnValue: true };
  } else if (request.type == "doFetch") {
    fetch(request.url, request.options)
      .then(async (response) => {
        const status = response.status;
        const ok = response.ok;
        const text = await response.text();
        sendResponse({ success: true, ok: ok, status: status, text: text });
      })
      .catch((err) => sendResponse({ success: false, error: err.message }));

    return { wasHandled: true, returnValue: true };
  }

  return { wasHandled: false };
}

const PENDING_SEARCH_STORAGE_KEY = "wikitreeSourcerPendingFamilySearch";
const PENDING_SEARCH_TTL_MS = 10 * 60 * 1000; // 10 minutes
const SIGNIN_CLICK_GRACE_MS = 5000; // 5 seconds after clicking Sign In
const CLEAN_SIGNIN_URL = "https://www.familysearch.org/en/";

function getExtensionStorageLocal() {
  const api = globalThis.browser || globalThis.chrome;
  return api?.storage?.local || null;
}

async function updatePendingSearchState(updater) {
  const storage = getExtensionStorageLocal();
  if (!storage) return null;

  const result = await storage.get(PENDING_SEARCH_STORAGE_KEY);
  const current = result?.[PENDING_SEARCH_STORAGE_KEY] || null;
  const next = updater(current);

  if (next === null) {
    await storage.remove(PENDING_SEARCH_STORAGE_KEY);
    return null;
  }

  await storage.set({ [PENDING_SEARCH_STORAGE_KEY]: next });
  return next;
}

async function savePendingSearchUrl() {
  if (!window.location.pathname.includes("/search/record/results")) return;

  await updatePendingSearchState((current) => {
    const isSameUrl = current?.url === window.location.href;
    return {
      url: window.location.href,
      savedAt: isSameUrl && typeof current?.savedAt === "number" ? current.savedAt : Date.now(),
      signInClickedAt: isSameUrl ? current?.signInClickedAt ?? null : null,
    };
  });
}

async function markSignInClicked() {
  await updatePendingSearchState((current) => {
    if (!current?.url) return current;
    return {
      ...current,
      signInClickedAt: Date.now(),
    };
  });
}

async function readPendingSearchState() {
  const storage = getExtensionStorageLocal();
  if (!storage) return null;

  const result = await storage.get(PENDING_SEARCH_STORAGE_KEY);
  const parsed = result?.[PENDING_SEARCH_STORAGE_KEY];

  if (!parsed || typeof parsed.url !== "string" || typeof parsed.savedAt !== "number") {
    await storage.remove(PENDING_SEARCH_STORAGE_KEY);
    return null;
  }

  if (Date.now() - parsed.savedAt > PENDING_SEARCH_TTL_MS) {
    await storage.remove(PENDING_SEARCH_STORAGE_KEY);
    return null;
  }

  return parsed;
}

async function clearPendingSearchUrl() {
  const storage = getExtensionStorageLocal();
  if (!storage) return;
  await storage.remove(PENDING_SEARCH_STORAGE_KEY);
}

function hasSignedInIndicator() {
  if (document.querySelector("#signInLink")) return false;

  // Look for common signed-in account/profile triggers in the header/nav
  const accountEl = document.querySelector(
    'header [aria-label*="account" i], header [aria-label*="profile" i], header button[data-testid*="user" i], header button[data-testid*="account" i], #userMenu, [data-testid="user-menu"]'
  );
  return Boolean(accountEl);
}

async function resumePendingSearchIfSignedIn() {
  // Never interrupt a search results page mid-click or while viewing results.
  if (window.location.pathname.includes("/search/record/results")) {
    return false;
  }

  if (Boolean(document.querySelector("#signInLink"))) {
    return false;
  }

  const state = await readPendingSearchState();
  if (!state?.url || state.url === window.location.href) {
    return false;
  }

  // If the user just clicked Sign In, give the auth transition time to leave the page.
  if (typeof state.signInClickedAt === "number" && Date.now() - state.signInClickedAt < SIGNIN_CLICK_GRACE_MS) {
    return false;
  }

  // Prefer confirming a signed-in header indicator when available.
  if (!hasSignedInIndicator()) {
    return false;
  }

  await clearPendingSearchUrl();
  window.location.assign(state.url);
  return true;
}

function isBadRequestErrorPage() {
  const bodyText = (document.body?.innerText || "").toLowerCase();
  const titleText = (document.title || "").toLowerCase();
  return bodyText.includes("http status 400") || bodyText.includes("bad request") || titleText.includes("bad request");
}

async function handleBadRequestRecovery() {
  if (!isBadRequestErrorPage()) return false;

  const state = await readPendingSearchState();
  if (!state?.url) return false;

  const isFamilySearchHost = window.location.hostname.endsWith("familysearch.org");
  const alreadyOnCleanEntry =
    window.location.href === CLEAN_SIGNIN_URL || window.location.href === "https://www.familysearch.org/";

  if (isFamilySearchHost && !alreadyOnCleanEntry) {
    window.location.replace(CLEAN_SIGNIN_URL);
    return true;
  }

  return false;
}

function promptFamilySearchSignInMessage({ timeoutMs = 15000 } = {}) {
  const BANNER_ATTR = "data-wikitree-sourcer-signin-notice";
  const SIGNIN_MSG =
    'Your FamilySearch session has expired. Click "SIGN IN" at the top of the page (or in the menu) to view your search results.';

  const isSignedOut = () => Boolean(document.querySelector("#signInLink"));

  const findNoResultsBlock = () => {
    const headings = document.querySelectorAll("section[aria-label='Search Results'] h1");
    for (const heading of headings) {
      if ((heading.textContent || "").trim() !== "No Results Found") continue;

      const parent = heading.parentElement;
      if (!parent) continue;

      const paragraphs = Array.from(parent.querySelectorAll("p"));
      const subtextP = paragraphs.find((p) => (p.textContent || "").trim().startsWith("Sometimes in life"));

      if (subtextP) {
        return { heading, subtextP, parent };
      }
    }
    return null;
  };

  let inFlight = false;

  const updateNoResultsMessage = async () => {
    if (inFlight) return false;
    inFlight = true;

    try {
      // If user already signed in and we have a saved search URL, resume it.
      if (await resumePendingSearchIfSignedIn()) {
        return true;
      }

      // If FamilySearch rendered a 400/Bad Request page, recover via clean page.
      if (await handleBadRequestRecovery()) {
        return true;
      }

      if (!isSignedOut()) return false;

      // check if this is a search results page
      //if (!document.URL.includes("/search/")) {
      //  return false;
      //}

      // check for the message saying no results were found
      const block = findNoResultsBlock();
      if (!block) return false;

      // Save the search URL now in case signing in triggers a 400 error.
      await savePendingSearchUrl();

      const { heading, subtextP, parent } = block;
      if (subtextP.getAttribute(BANNER_ATTR) === "true") return true;

      heading.textContent = "Sign In Required to View Results";
      subtextP.textContent = SIGNIN_MSG;
      subtextP.setAttribute(BANNER_ATTR, "true");

      const img = parent.querySelector('img[alt="No Results"]');
      if (img) {
        img.alt = "Sign In Required";
      }

      return true;
    } finally {
      inFlight = false;
    }
  };

  const observer = new MutationObserver(() => {
    updateNoResultsMessage().then((done) => {
      if (done) {
        cleanup();
      }
    });
  });

  const timeoutId = window.setTimeout(() => {
    cleanup();
  }, timeoutMs);

  function cleanup() {
    observer.disconnect();
    window.clearTimeout(timeoutId);
  }

  const signInBtn = document.querySelector("#signInLink");
  if (signInBtn && !signInBtn.dataset.sourcerClickTracked) {
    signInBtn.dataset.sourcerClickTracked = "true";
    signInBtn.addEventListener(
      "click",
      () => {
        markSignInClicked();
      },
      { capture: true, once: true }
    );
  }

  updateNoResultsMessage().then((done) => {
    if (!done && document.documentElement) {
      observer.observe(document.documentElement, {
        childList: true,
        subtree: true,
      });
    }
  });
}

// This is a workaround for a "400 - Bad Request" page that can come up after the
// use signs in after a search - it only seems to happen after signing out and in a lot and
// might not be needed for normal use cases.
handleBadRequestRecovery();

siteContentInit("fs", extractHandler, additionalMessageHandler);

// Sinnce fall 2026 if we have opened a tab with the search URL but the
// user is not signed in it says there are no search results. We want to change that message
// to something more useful.
promptFamilySearchSignInMessage();
