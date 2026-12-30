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

import { loadDataCache, cachedDataCache, isCachedDataCacheReady } from "/base/browser/common/data_cache.mjs";
import {
  addBuildCitationMenuItems,
  addMenuItemWithSubtitle,
  addMenuItem,
  addMenuItemWithSubmenu,
  addBackMenuItem,
  addMenuDivider,
  beginMainMenu,
  endMainMenu,
  displayBusyMessage,
  doAsyncActionWithCatch,
  closePopup,
  keepPopupOpenForDebug,
  displayMessageWithIcon,
  displayMessageWithIconThenClosePopup,
  saveUnitTestData,
} from "/base/browser/popup/popup_menu_building.mjs";

import {
  addStandardMenuEnd,
  addShowCitationAssistantMenuItem,
  buildMinimalMenuWithMessage,
  addAlternateSelectorMenuItems,
} from "/base/browser/popup/popup_menu_blocks.mjs";

import { logDebug } from "/base/core/log_debug.mjs";

import { addSearchMenus } from "/base/browser/popup/popup_search.mjs";

import { addSavePersonDataMenuItem } from "/base/browser/popup/popup_person_data.mjs";
import { getCollectedCitations } from "/base/browser/common/collected_citations.mjs";
import { addCollectCitationsMenuItem } from "/base/browser/popup/popup_collect_citations.mjs";

import {
  clearCitation,
  saveCitation,
  buildHouseholdTableString,
  buildCitationObjectForTable,
} from "/base/browser/popup/popup_citation.mjs";
import { addBuildListsMenuItem } from "/base/browser/popup/popup_build_lists.mjs";

import { getDefaultOptions } from "/base/core/options/options_database.mjs";

import { options } from "/base/browser/options/options_loader.mjs";

import { writeToClipboard, clearClipboard } from "/base/browser/popup/popup_clipboard.mjs";
import { initPopup } from "/base/browser/popup/popup_init.mjs";

import { RT } from "/base/core/record_type.mjs";
import {
  generalizeData,
  generalizeDataGivenRecordType,
  regeneralizeDataWithAlternatesSelected,
} from "../core/fs_generalize_data.mjs";
import { buildCitation } from "../core/fs_build_citation.mjs";
import { buildHouseholdTable } from "/base/core/table_builder.mjs";

import { fsGetAllCitations } from "./fs_get_all_citations.mjs";

import { GeneralizedData, dateQualifiers, NameObj, DateObj } from "/base/core/generalize_data_utils.mjs";

import {
  convertTimestampDiffToText,
  getPersonDataSubtitleText,
  getCitationObjectSubtitleText,
} from "/base/browser/popup/popup_utils.mjs";
import { getLatestPersonData } from "/base/browser/popup/popup_person_data.mjs";
import { getLatestCitation } from "/base/browser/popup/popup_citation.mjs";

var contentTabId;

//////////////////////////////////////////////////////////////////////////////////////////
// Menu actions
//////////////////////////////////////////////////////////////////////////////////////////

async function fsBuildCitation(data) {
  clearCitation();

  if (!isCachedDataCacheReady) {
    // dependencies not ready, wait a few milliseconds and try again
    //console.log("fsBuildCitation, waiting another 10ms")
    setTimeout(function () {
      fsBuildCitation(data);
    }, 10);
    return;
  }

  let householdTableString = buildHouseholdTableString(
    data.extractedData,
    data.generalizedData,
    data.type,
    buildHouseholdTable
  );

  doAsyncActionWithCatch("Building Citation", data, async function () {
    const input = {
      extractedData: data.extractedData,
      generalizedData: data.generalizedData,
      runDate: new Date(),
      type: data.type,
      dataCache: cachedDataCache,
      options: options,
      householdTableString: householdTableString,
    };
    const citationObject = buildCitation(input);
    citationObject.generalizedData = data.generalizedData;
    //console.log("fsBuildCitation, citationObject is:");
    //console.log(citationObject);

    saveCitation(citationObject);
  });
}

async function fsBuildHouseholdTable(data) {
  clearClipboard();

  if (!isCachedDataCacheReady) {
    // dependencies not ready, wait a few milliseconds and try again
    console.log("fsBuildHouseholdTable, waiting another 10ms");
    setTimeout(function () {
      fsBuildHouseholdTable(data);
    }, 10);
    return;
  }

  // There is an option to put an inline citation at the end of the table caption
  // If this is set then generate the citation string.
  let citationObject = buildCitationObjectForTable(data.extractedData, data.generalizedData, undefined, buildCitation);

  doAsyncActionWithCatch("Building Table", data, async function () {
    const input = {
      extractedData: data.extractedData,
      generalizedData: data.generalizedData,
      dataCache: cachedDataCache,
      options: options,
      citationObject: citationObject,
    };
    const tableObject = buildHouseholdTable(input);

    writeToClipboard(tableObject.tableString, "Household Table");
  });
}

function fsOpenExternalImage(data) {
  // currently the externalImageUrl always points to findmypast.co.ok
  // This is not easy to fix in extractData because options are not available there
  let externalImageUrl = data.extractedData.externalImageUrl;

  if (externalImageUrl) {
    chrome.tabs.create({ url: externalImageUrl });
    closePopup();
  }
}

async function fsBuildPersonTemplate(data) {
  let ed = data.extractedData;
  let url = ed.url;
  if (url) {
    let treePrefix = "/tree/person/details/";
    let treePrefixIndex = url.indexOf(treePrefix);
    if (treePrefixIndex == -1) {
      treePrefix = "/tree/person/sources/";
      treePrefixIndex = url.indexOf(treePrefix);
    }
    if (treePrefixIndex == -1) {
      treePrefix = "/tree/person/vitals/";
      treePrefixIndex = url.indexOf(treePrefix);
    }
    if (treePrefixIndex != -1) {
      let treeIndex = treePrefixIndex + treePrefix.length;
      let endIndex = url.indexOf("/", treeIndex);
      if (endIndex == -1) {
        endIndex = url.indexOf("?", treeIndex);
      }
      if (endIndex == -1) {
        endIndex = url.length;
      }
      let personId = url.substring(treeIndex, endIndex);
      const linkString = "{{FamilySearch|" + personId + "}}";

      writeToClipboard(linkString, "FamilySearch Template");
    }
  }
}

async function fsSaveUnitTestDataForAllCitations(input, response) {
  // delete all the data that was generated by fsGetAllCitations keeping
  // just the data that was fetched.

  let saveObj = {};
  saveObj.fsSources = response.fsSources;
  let sourceData = {};
  for (let source of response.sources) {
    sourceData[source.uri] = source.dataObjects;
  }
  saveObj.sourceData = sourceData;

  let debugText = JSON.stringify(saveObj, null, 2);
  let message = "unit test data";
  writeToClipboard(debugText, message);
}

function getExcludedSourcesString(response) {
  let message = "";

  function addMessage(numExcluded, reason) {
    if (numExcluded) {
      message += "\n\nNote: " + numExcluded;
      if (numExcluded == 1) {
        message += " source was";
      } else {
        message += " sources were";
      }
      message += " excluded " + reason;
    }
  }

  addMessage(
    response.numExcludedNonFsSources,
    "due to option settings because there was no valid link to a FamilySearch page."
  );

  addMessage(
    response.numExcludedFsImageSources,
    "due to option settings because the link was to a FamilySearch image."
  );

  addMessage(
    response.numExcludedOtherRoleSources,
    "due to option settings because the source person was not a primary person for the event."
  );

  addMessage(
    response.numExcludedRetiredSources,
    "due to option settings because the source is marked as a retired duplicate source."
  );

  addMessage(response.numExcludedDuplicateSources, "because the source is a duplicate.");

  addMessage(response.numExcludedTreeSources, "because the source just references another family tree.");

  addMessage(response.numUserExcludedSources, "by responses to the previous dialogs.");

  addMessage(response.numExcludedWikiTreeSources, "because the source is a link to WikiTree.");

  return message;
}

function getIncompleteCitationsString(response) {
  let message = "";

  if (!response.fetchFailedSources || response.fetchFailedSources.length == 0) {
    return message;
  }

  message +=
    "\nWarning: Some data could not be retrieved from FamilySearch so the citations may be incomplete or excluded. See below:";
  if (response.failureCount == 1) {
    message += "\n\nThere was " + response.failureCount + " failure getting sources:";
  } else {
    message += "\n\nThere were " + response.failureCount + " failures getting sources:";
  }
  for (let source of response.fetchFailedSources) {
    let status = source.fetchStatus.statusCode;
    let title = source.title;
    let uri = source.uri;
    let reason = " could not be fetched";
    if (status == 410) {
      reason = " has been removed from the FamilySearch site";
    }
    message += `\n• Source "${title} with URL ${uri} ${reason} (status code: ${status})`;
  }

  return message;
}

async function fsBuildAllCitationsAction(data, citationType) {
  try {
    clearClipboard();

    displayBusyMessage("Getting sources...");

    let input = Object.assign({}, data);
    input.options = options;
    input.runDate = new Date();
    input.citationType = citationType;
    input.tabId = contentTabId;

    if (saveUnitTestData) {
      // if saving unit test data we don't want to exclude any sources
      let testOptions = await getDefaultOptions();
      testOptions.buildAll_fs_excludeRetiredSources = "never";
      testOptions.buildAll_fs_excludeNonFsSources = false;
      testOptions.buildAll_fs_excludeFsImageSources = false;
      testOptions.buildAll_fs_excludeOtherRoleSources = false;
      input.options = testOptions;
    }

    let response = await fsGetAllCitations(input);

    if (response.success) {
      //console.log("fsBuildAllCitationsAction, response is");
      //console.log(response);
      //keepPopupOpenForDebug();

      let excludedSourcesMessage = getExcludedSourcesString(response);

      if (data.collectedCitations) {
        // the citations were added to the collection
        let message1 = response.citationCount + " citations were added to the collection";
        let message2 = "";
        if (response.citationsStringType == "source") {
          message2 = "\nThese are source type citations and should be pasted after the Sources heading.";
        } else {
          message2 = "\nThese are inline citations and should be pasted before the Sources heading.";
          if (response.citationsStringType == "narrative") {
            message2 += "\n\nNote that the narrative strings generated are just starting points for you to add detail.";
          }
        }

        if (excludedSourcesMessage) {
          message2 += excludedSourcesMessage;
        }

        let iconType = "check";
        let errorMessage = "";
        if (response.failureCount || response.linkedRecordFailureCount || response.sharingLinksFailureCount) {
          iconType = "warning";
          errorMessage = getIncompleteCitationsString(response);
        }

        if (iconType == "check") {
          displayMessageWithIconThenClosePopup(iconType, message1, message2);
        } else {
          displayMessageWithIcon(iconType, message1, message2, errorMessage1);
        }
      } else if (response.citationsString) {
        if (saveUnitTestData) {
          fsSaveUnitTestDataForAllCitations(input, response);
        } else {
          let message = response.citationCount + " citations";
          let message2 = "";
          if (response.citationsStringType == "source" || response.citationsStringType == "fsSourceInfoSource") {
            message2 = "\nThese are source type citations and should be pasted after the Sources heading.";
          } else {
            message2 = "\nThese are inline citations and should be pasted before the Sources heading.";
            if (response.citationsStringType == "narrative") {
              message2 +=
                "\n\nNote that the narrative strings generated are just starting points for you to add detail.";
            }
          }

          if (excludedSourcesMessage) {
            message2 += excludedSourcesMessage;
          }

          let iconType = "check";
          let errorMessage = "";
          if (response.failureCount) {
            iconType = "warning";
            errorMessage = getIncompleteCitationsString(response);
          }

          writeToClipboard(response.citationsString, message, false, message2, iconType, errorMessage);
        }
      } else {
        let message = "All sources were excluded due to option settings.";
        if (response.wasAborted) {
          message = "The action was terminated due to errors or by the user and no citations were built.";
        }

        displayMessageWithIcon("warning", message, excludedSourcesMessage);
      }
    } else {
      const message = "An error occurred getting sources.";
      displayMessageWithIcon("warning", message, response.errorMessage);
    }
  } catch (e) {
    console.log("fsBuildAllCitationsAction caught exception on fsGetAllCitations:");
    console.log(e);
    keepPopupOpenForDebug();

    const message = "An exception occurred getting sources.";
    let message2 = "";
    if (e && e.message) {
      message2 = e.message;
    }
    displayMessageWithIcon("warning", message, message2);
  }
}

async function fsGetAllCitationsForSavePersonData(data) {
  try {
    if (!data.extractedData.sourceIds || data.extractedData.sourceIds.length <= 0) {
      // no sources - nothing to do
      return { success: true };
    }

    let input = Object.assign({}, data);
    input.options = options;
    input.runDate = new Date();
    input.citationType = options.buildAll_fs_citationType;

    displayBusyMessage("Getting sources...");
    let response = await fsGetAllCitations(input);

    if (response.success) {
      //console.log("fsGetAllCitations, response is");
      //console.log(response);

      data.allCitationsCount = response.citationCount;
      data.allCitationsString = response.citationsString;
      data.allCitationsType = response.citationsStringType;
      data.allCitationsNoteMessage = getExcludedSourcesString(response);
      data.allCitationsErrorMessage = getIncompleteCitationsString(response);

      return { success: true };
    } else {
      // If it fails we want to let the user know
      return { success: false, errorMessage: response.errorMessage };
    }
  } catch (e) {
    console.log("fsGetAllCitationsForSavePersonData caught exception on fsGetAllCitations:");
    console.log(e);
    return { success: false, errorMessage: e.message };
  }
}

async function setCreateSourceFieldsFromPersonData(data, personData, tabId, citationObject, backFunction) {
  displayBusyMessage("Setting fields ...");

  let fieldData = {};
  let ed = undefined;
  let gd = undefined;

  if (personData) {
    ed = personData.extractedData;
    gd = personData.generalizedData;
  } else if (citationObject) {
    gd = citationObject.generalizedData;
  }

  if (gd) {
    if (personData) {
      if (ed && gd.sourceOfData == "wikitree") {
        if (ed.wikiId) {
          fieldData.sourceTitle = ed.wikiId + " on WikiTree";
          fieldData.webPageUrl = "https://www.wikitree.com/wiki/" + ed.wikiId;
        }

        if (ed.citation) {
          fieldData.citation = ed.citation;
        }
      }
    } else if (citationObject) {
      if (gd.eventDate) {
        fieldData.eventDate = gd.eventDate.getDateString();
      }
      fieldData.sourceTitle = citationObject.sourceTitle;
      fieldData.webPageUrl = citationObject.url;
      fieldData.citation = citationObject.sourceReference;
      fieldData.notes = citationObject.standardDataString;

      if (citationObject.plainSharingLink) {
        fieldData.notes += "\n\nSharing link:\n" + citationObject.plainSharingLink;
      }
    }

    if (gd.name) {
      fieldData.hasNameEvent = true;
    }
    if (gd.personGender) {
      fieldData.hasSexEvent = true;
    }
    if (gd.birthDate) {
      fieldData.hasBirthEvent = true;
    } else if (gd.recordType == RT.Birth || gd.recordType == RT.BirthRegistration) {
      fieldData.hasBirthEvent = true;
    }

    if (gd.recordType == RT.Baptism) {
      fieldData.hasBaptismEvent = true;
    }

    if (gd.deathDate) {
      fieldData.hasDeathEvent = true;
    } else if (gd.recordType == RT.Death || gd.recordType == RT.DeathRegistration) {
      fieldData.hasDeathEvent = true;
    }

    if (gd.recordType == RT.Burial) {
      fieldData.hasBurialEvent = true;
    }
  }

  // send a message to content script
  try {
    //console.log("setCreateSourceFieldsFromPersonData");
    //console.log(tabId);
    //console.log(fieldData);

    chrome.tabs.sendMessage(tabId, { type: "setFields", fieldData: fieldData }, function (response) {
      displayBusyMessage("Setting fields ...");

      //console.log("setCreateSourceFieldsFromPersonData, chrome.runtime.lastError is:");
      //console.log(chrome.runtime.lastError);
      //console.log("setCreateSourceFieldsFromPersonData, response is:");
      //console.log(response);

      // NOTE: must check lastError first in the if below so it doesn't report an unchecked error
      if (chrome.runtime.lastError || !response) {
        // possibly there is no content script loaded, this could be an error that should be reported
        // By testing edge cases I have found the if you reload the page and immediately click the
        // extension button sometimes this will happen. Presumably because the content script
        // just got unloaded prior to the reload but we got here because the popup had not been reset.
        // In this case we are seeing the response being undefined.
        // What to do in this case? Don't want to leave the "Initializing menu..." up.
        let message = "setCreateSourceFieldsFromPersonData failed";
        if (chrome.runtime.lastError && chrome.runtime.lastError.message) {
          message += ": " + chrome.runtime.lastError.message;
        }
        displayMessageWithIcon("warning", message);
      } else if (response.success) {
        // Used to display a message on success but that meant an extra click to close popup
        //displayMessageWithIconThenClosePopup("check", "Fields updated");
        closePopup();
      } else {
        let message = response.errorMessage;
        console.log(message);
      }
    });
  } catch (error) {
    console.log(error);
  }
}

//////////////////////////////////////////////////////////////////////////////////////////
// Menu items
//////////////////////////////////////////////////////////////////////////////////////////

function addFsBuildHouseholdTableMenuItem(menu, data) {
  let fieldNames = data.generalizedData.householdArrayFields;
  let objectArray = data.generalizedData.householdArray;

  if (fieldNames && objectArray) {
    addMenuItem(menu, "Build Household Table", function (element) {
      displayBusyMessage("Building table...");
      fsBuildHouseholdTable(data);
    });
  }
}

function addFsOpenExternalImageMenuItem(menu, data) {
  let extImageUrl = data.extractedData.externalImageUrl;

  if (extImageUrl) {
    let title = extImageUrl.includes("findmypast") ? "Open Image on FindMyPast" : "Open Image on External Site";
    addMenuItem(menu, title, function (element) {
      fsOpenExternalImage(data);
    });
  }
}

function addBuildFsTemplateMenuItem(menu, data) {
  addMenuItem(menu, "Build FamilySearch Template", function (element) {
    fsBuildPersonTemplate(data);
  });
}

function addBuildBookCitationMenuItems(menu, data) {
  addMenuItem(menu, "Build Inline Citation", function (element) {
    // This is a bit hacky. We don't want to change the input data object but we need a different type in
    // the one for each menu item
    let input = Object.assign({}, data);
    input.type = "inline";

    displayBusyMessage("Building citation...");
    fsBuildCitation(input);
  });
  addMenuItem(menu, "Build Source Citation", function (element) {
    let input = Object.assign({}, data);
    input.type = "source";
    displayBusyMessage("Building citation...");
    fsBuildCitation(input);
  });
}

async function addSetCreateSourceFieldsFromPersonDataMenuItem(menu, data, tabId, backFunction) {
  console.log("addSetCreateSourceFieldsFromPersonDataMenuItem");

  let personData = await getLatestPersonData();
  if (!personData) {
    return; // no saved data, do not add menu item
  }

  let timeText = convertTimestampDiffToText(personData.timeStamp);
  if (!timeText) {
    return;
  }

  console.log("addSetCreateSourceFieldsFromPersonDataMenuItem: personData is:");
  console.log(personData);

  if (personData.generalizedData) {
    let gd = GeneralizedData.createFromPlainObject(personData.generalizedData);
    personData.generalizedData = gd;
    let menuText = "Set Fields from Person Data for:";
    let subtitleText = getPersonDataSubtitleText(gd, timeText);

    addMenuItemWithSubtitle(
      menu,
      menuText,
      function (element) {
        setCreateSourceFieldsFromPersonData(data, personData, tabId, null, backFunction);
      },
      subtitleText
    );
  }
}

async function addSetCreateSourceFieldsFromCitationMenuItem(menu, data, tabId, backFunction) {
  let storedObject = await getLatestCitation();
  if (!storedObject) {
    return; // no saved data, do not add menu item
  }

  let citationObject = storedObject.latestCitation;
  if (!citationObject) {
    return;
  }

  let timeText = convertTimestampDiffToText(citationObject.timeStamp);
  if (!timeText) {
    return;
  }

  if (citationObject && citationObject.generalizedData) {
    let gd = GeneralizedData.createFromPlainObject(citationObject.generalizedData);
    citationObject.generalizedData = gd;

    let menuText = "Set Fields from Citation Data for:";
    let subtitleText = getCitationObjectSubtitleText(gd, timeText);

    addMenuItemWithSubtitle(
      menu,
      menuText,
      function (element) {
        setCreateSourceFieldsFromPersonData(data, null, tabId, citationObject, backFunction);
      },
      subtitleText
    );
  }
}

async function addCreateSourceMenuItems(menu, data, tabId, backFunction) {
  await addSetCreateSourceFieldsFromPersonDataMenuItem(menu, data, tabId, backFunction);

  await addSetCreateSourceFieldsFromCitationMenuItem(menu, data, tabId, backFunction);
}

async function addBuildAllCitationsMenuItem(menu, data, backFunction) {
  if (data.extractedData.sourceIds && data.extractedData.sourceIds.length > 0) {
    let collectedCitations = await getCollectedCitations();

    let menuText = "Build All Citations";
    if (collectedCitations && collectedCitations.citations) {
      menuText = "Add All Citations to Collection";
      data.collectedCitations = collectedCitations;
    }

    addMenuItemWithSubmenu(
      menu,
      menuText,
      function (element) {
        let citationType = options.buildAll_fs_citationType;
        fsBuildAllCitationsAction(data, citationType);
      },
      function () {
        setupBuildAllCitationsSubmenu(data, backFunction);
      }
    );
  }

  await addCollectCitationsMenuItem(menu, data, backFunction);
}

function addBuildAllCitationsSubmenuMenuItem(menu, data, text, citationType) {
  if (data.extractedData.sourceIds && data.extractedData.sourceIds.length > 0) {
    addMenuItem(menu, text, function (element) {
      fsBuildAllCitationsAction(data, citationType);
    });
  }
}

//////////////////////////////////////////////////////////////////////////////////////////
// Submenus
//////////////////////////////////////////////////////////////////////////////////////////

function addFsImageBuildCitationMenuItems(menu, data) {
  addMenuItemWithSubtitle(
    menu,
    "Build Inline Image Citation",
    function (element) {
      data.type = "inline";
      fsBuildCitation(data);
    },
    "It is recommended to Build Inline Citation on the Record Page instead if one exists."
  );
  addMenuItemWithSubtitle(
    menu,
    "Build Source Image Citation",
    function (element) {
      data.type = "source";
      fsBuildCitation(data);
    },
    "It is recommended to Build Source Citation on the Record Page instead if one exists."
  );
}

function setupBuildAllCitationsSubmenu(data, backFunction) {
  let menu = beginMainMenu();

  addBackMenuItem(menu, backFunction);

  addBuildAllCitationsSubmenuMenuItem(menu, data, "Narratives plus inline citations", "narrative");
  addBuildAllCitationsSubmenuMenuItem(menu, data, "Inline citations", "inline");
  addBuildAllCitationsSubmenuMenuItem(menu, data, "Source citations", "source");
  if (!data.collectedCitations) {
    addBuildAllCitationsSubmenuMenuItem(
      menu,
      data,
      "Inline citations using text on FS Sources page only",
      "fsSourceInfoInline"
    );
    addBuildAllCitationsSubmenuMenuItem(
      menu,
      data,
      "Source citations using text on FS Sources page only",
      "fsSourceInfoSource"
    );
  }

  endMainMenu(menu);
}

//////////////////////////////////////////////////////////////////////////////////////////
// Main Menu
//////////////////////////////////////////////////////////////////////////////////////////

async function setupFsPopupMenu(extractedData, tabId) {
  let backFunction = function () {
    setupFsPopupMenu(extractedData);
  };

  contentTabId = tabId;

  //console.log("setupFsPopupMenu: extractedData is:");
  //console.log(extractedData);

  if (typeof extractDataFromFetch !== "function") {
    // this function should be defined because fs_extract_data.js is included as a script
    // is fs_popup.html. However, it is possible to get here when the extension popup uses the generic
    // popup.html. In this case we should prompt the user to reload the page in the browser.
    let message = "WikiTree Sourcer is not properly initialized for this page.";
    message += "\n\nIt looks like a FamilySearch page but the extension may have updated after this page";
    message += " was loaded.";
    message += "\n\nTry reloading the current page in the browser.";
    let data = { extractedData: extractedData };
    buildMinimalMenuWithMessage(message, data, backFunction);
    return;
  }

  if (
    !extractedData ||
    (extractedData.pageType != "record" &&
      extractedData.pageType != "image" &&
      extractedData.pageType != "person" &&
      extractedData.pageType != "book" &&
      extractedData.pageType != "createSource")
  ) {
    let message = "WikiTree Sourcer doesn't know how to extract data from this page.";
    message += "\n\nIt looks like a FamilySearch page but not a record, image or person page.";
    message += " Sometimes this is because you are no longer logged into FamilySearch.";
    message += " If that may be the case try reloading this page and see if it asks you to login.";
    message += "\n\nSometimes this is because the page had not finished loading when you clicked the extension icon.";
    message += " If that may be the case try clicking the extension icon again.";
    let data = { extractedData: extractedData };
    buildMinimalMenuWithMessage(message, data, backFunction);
    return;
  }

  // get generalized data
  let generalizedData = generalizeData({ extractedData: extractedData });
  let data = { extractedData: extractedData, generalizedData: generalizedData };

  if (!generalizedData || !generalizedData.hasValidData) {
    let message = "WikiTree Sourcer could not interpret the data on this page.";
    message += "\n\nIt looks like a supported FamilySearch page but the data generalize failed.";
    buildMinimalMenuWithMessage(message, data, backFunction);
    return;
  }

  logDebug("generalizedData is ", generalizedData);

  // do async prefetches
  loadDataCache();

  let menu = beginMainMenu();

  if (extractedData.pageType == "record") {
    addAlternateSelectorMenuItems(menu, data.generalizedData, data, function () {
      regeneralizeDataWithAlternatesSelected(data);
    });

    await addSearchMenus(menu, data, backFunction, "fs");
    addMenuDivider(menu);

    await addBuildCitationMenuItems(menu, data, fsBuildCitation, backFunction, generalizeDataGivenRecordType);
    addFsBuildHouseholdTableMenuItem(menu, data);
    addFsOpenExternalImageMenuItem(menu, data);
  } else if (extractedData.pageType == "image") {
    let count = await addSearchMenus(menu, data, backFunction, "fs");
    if (count) {
      addMenuDivider(menu);
    }
    addFsImageBuildCitationMenuItems(menu, data);
  } else if (extractedData.pageType == "person") {
    await addSearchMenus(menu, data, backFunction, "fs");
    addMenuDivider(menu);
    addSavePersonDataMenuItem(menu, data, fsGetAllCitationsForSavePersonData);
    await addBuildAllCitationsMenuItem(menu, data, backFunction);
    addBuildListsMenuItem(menu, data, backFunction);
    addBuildFsTemplateMenuItem(menu, data);
  } else if (extractedData.pageType == "book") {
    addBuildBookCitationMenuItems(menu, data);
  } else if (extractedData.pageType == "createSource") {
    await addCreateSourceMenuItems(menu, data, tabId, backFunction);
  } else {
    addMenuDivider(menu);
    addShowCitationAssistantMenuItem(menu);
  }

  addStandardMenuEnd(menu, data, backFunction);
}

initPopup("fs", setupFsPopupMenu);
