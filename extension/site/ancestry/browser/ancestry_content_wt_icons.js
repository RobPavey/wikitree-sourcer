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

// The WT+ API documentation is here:
// https://www.wikitree.com/wiki/Help:WikiTree_Plus_API#wtAncestry

// Example Ancestry pages to test this on:/
//
// Person details:
//
// https://www.ancestry.com/family-tree/person/tree/86808578/person/46552200270/facts
//  William Henry Pavey
//
// Record:
//
// https://www.ancestry.com/search/collections/7619/records/899242
//  1871 England Census - George James
//  Many Similar Records
//
// https://www.ancestry.com/search/collections/1904/records/406588
//  England & Wales, National Probate Calendar - Alfred George Adams
//  Had FindAGrave record in similar records
//
// https://www.ancestry.com/search/collections/60526/records/243765154
//  UK and Ireland, Find a Grave® Index - Alfred George Adams
//  Not referenced directly by referenced from WT to FG directly
//
// https://www.ancestry.com/search/collections/8767/records/19302283
//  1861 England Census - Eliza Painer
//  Has back link
//
// Image:
//
// https://www.ancestry.com/imageviewer/collections/6061/images/4383750_00447
//    Image page referenced from https://www.wikitree.com/wiki/Van_Sickle-801
//
// Search results:
//
// https://www.ancestry.com/search?name=William+Henry_Pavey&birth=1806_Stoke+Damerel-Devon-England-United+Kingdom&death=1880_Pancras-Middlesex-England-United+Kingdom&father=Zechariah_Pavey&gender=m&marriage=1829_Maker-Devon-England-United+Kingdom&mother=Mary_Thorn+Pavey&priority=english&searchMode=advanced&spouse=Elizabeth_Ellacott+Pavey&types=r
//    William Henry Pavey
//
// Landscape pedigree:
//
// https://www.ancestry.com/family-tree/tree/86808578/family?cfpid=46552200270
//    William Henry Pavey
//

logDebug("ancestry_content_wt_icons.js loaded");

// Get the ID of the current extension instance
const currentExtensionId = chrome.runtime?.id;

// Check what ID (if any) was stored by a previous injection
const runningExtensionId = window.sourcerAncestryContentWtIconsId;

// Wrapper to put all icon injection in a scope and to prevent redefinition
// if content script loaded twice
if (runningExtensionId === currentExtensionId) {
  // This is a redundant injection of the SAME version.
  // We can safely exit.
  logDebug("ancestry_content_wt_icons.js: Same version already running.");
} else {
  // 1. This is either the first run OR a new version being injected.
  // 2. Kill the old observer if it exists to prevent "ghost" icons.
  if (window.sourcerWtMutationObserver) {
    window.sourcerWtMutationObserver.disconnect();
    logDebug("WikiTree Sourcer: Cleaned up old observer.");
  }

  // 3. Mark this window with the NEW ID so future redundant injections stop here.
  window.sourcerAncestryContentWtIconsId = currentExtensionId;

  logDebug("ancestry_content_wt_icons.js was not already loaded");

  // A person url should look like one of these:
  // https://www.ancestry.com/family-tree/person/tree/86808578/person/46552200270/facts
  // But an href can be:
  // /family-tree/person/tree/86808578/person/46552200270/facts
  const personFactsRegex = /^\/family\-tree\/person\/tree\/(?:[^\/]+\/person\/)?(\d+)\/facts.*$/;
  // A record URL  should look like one of these:
  // https://www.ancestry.com/search/collections/7619/records/899242
  const recordRegex = /^\/search\/collections\/(?<id>[\w\d]+)\/records\/(?<id2>\d+).*$/;
  // An image URL  should look like one of these:
  // https://www.ancestry.com/imageviewer/collections/7619/images/SOMRG10_2511_2515-0596?usePUB=true&usePUBJs=true&pId=899242
  const imageRegex = /^\/imageviewer\/collections\/(?<id>[\w\d]+)\/images\/(?<id2>[^/?]+).*$/;
  // A search results URL should look like one of these:
  // https://www.ancestry.com/search?name=William+Henry_Pavey&birth=1806_Stoke+Damerel-Devon-England-United+Kingdom&death=1880_Pancras-Middlesex-England-United+Kingdom&father=Zechariah_Pavey&gender=m&marriage=1829_Maker-Devon-England-United+Kingdom&mother=Mary_Thorn+Pavey&priority=english&searchMode=advanced&spouse=Elizabeth_Ellacott+Pavey&types=r
  const searchRegex = /^\/search\?.*$/;
  // A landscape tree should look like this:
  // https://www.ancestry.com/family-tree/tree/86808578/family?cfpid=46552200270
  const pedigreeLandscapeRegex = /^\/family\-tree\/tree\/(?:[^\/]+)\/family\?.*$/;
  // A portrait tree should look like this:
  // https://www.ancestry.com/family-tree/tree/86808578/family/familyview?cfpid=46552200270
  const pedigreePortraitRegex = /^\/family\-tree\/tree\/(?:[^\/]+)\/family\/familyview\?.*$/;

  function cleanWikiId(wikiId) {
    if (!wikiId) {
      return "";
    }
    wikiId = wikiId.trim();
    if (!wikiId) {
      return "";
    }

    if (wikiId.includes(" ")) {
      wikiId = wikiId.replace(/\s+/g, "_");
    }

    return wikiId;
  }

  let recordDataObjCache = {};

  async function fetchAncestryRecordDataObj(recordUrl) {}

  let personSourceIdsCache = {};

  function extractFindAGraveMemorialIdFromUrl(fgUrl) {
    if (!fgUrl) {
      return "";
    }

    // extract the memorial ID from the findagrave URL
    // e.g. http://www.findagrave.com/cgi-bin/fg.cgi?page=gr&GRid=51993416
    let regex1 = /^.*https?\:\/\/www\.findagrave\.com\/cgi\-bin\/fg\.cgi\?page\=gr\&GRid\=(\d+)$/;
    // e.g. https://www.findagrave.com/memorial/51993416/william-herron
    let regex2 = /^.*https?\:\/\/(?:www\.)?findagrave\.com\/memorial\/(\d+).*$/;

    let fgMemId = "";
    if (regex1.test(fgUrl)) {
      let memorialId = fgUrl.replace(regex1, "$1");
      if (memorialId) {
        fgMemId = memorialId;
      }
    } else if (regex2.test(fgUrl)) {
      let memorialId = fgUrl.replace(regex2, "$1");
      if (memorialId) {
        fgMemId = memorialId;
      }
    }

    return fgMemId;
  }

  function getFindAGraveUrlFromRecordDataObj(dataObj) {
    if (!dataObj) {
      return;
    }

    if (dataObj.sourceDescriptions) {
      for (let sourceDescription of dataObj.sourceDescriptions) {
        if (sourceDescription.about && sourceDescription.about.includes("findagrave")) {
          return sourceDescription.about;
        } else if (sourceDescription.identifiers && sourceDescription.identifiers["http://gedcomx.org/Persistent"]) {
          let persistentIds = sourceDescription.identifiers["http://gedcomx.org/Persistent"];
          for (let id of persistentIds) {
            if (id.includes("findagrave")) {
              return id;
            }
          }
        }
      }
    }
  }

  function extractSourceIdFromElement(element) {
    // 1. Traverse up to the main source card wrapper
    // The wrapper has the ID directly. We can look for the div that contains the heading section.
    const sourceWrapper = element.closest("div[id]");

    if (sourceWrapper && sourceWrapper.id) {
      // Regex check to ensure it's a real Ancestry ID and not a random UI ID
      const ancestryIdRegex = /^[A-Z0-9]{4}-[A-Z0-9]{3,4}$/;
      if (ancestryIdRegex.test(sourceWrapper.id)) {
        return sourceWrapper.id;
      }
    }
    return null;
  }

  async function getSourceInfosForLocationBatch(locationBatch, fetchProfile) {
    // make a list of the sourceIds that we need
    let sourceIdSet = new Set();

    // it is possible that we have the option for icons on source rows turned off
    // but we want to check for backlinks to WT.
    // Or the pageH1 can be in an earlier processing batch than the sourceRow locations
    logDebug("getSourceInfosForLocationBatch: fetchProfile is ", fetchProfile);

    // go through all the locations and find persons who want the sourceIds fetched
    for (let location of locationBatch.locations) {
      let locationType = location.locationType;
      if (locationType[fetchProfile]) {
        logDebug("getSourceInfosForLocationBatch: actual fetchProfile is ", locationType[fetchProfile]);

        let optionKey = locationType[fetchProfile].optionKey;
        if (!optionKey || pageMods.getOption(optionKey)) {
          if (location.id) {
            let idType = location.idType;
            if (idType == "person") {
              logDebug("getSourceInfosForLocationBatch: found person ", location);
              let personSourceIdList = location.personSourceIdList;
              if (!personSourceIdList) {
                personSourceIdList = await getSourceIdsForPerson(location.id);
                location.personSourceIdList = personSourceIdList;
              }
              logDebug("getSourceInfosForLocationBatch: personSourceIdList is ", personSourceIdList);
              personSourceIdList.forEach((item) => sourceIdSet.add(item));
            }
          } else if (locationType.locationTypeName == "sourceRow") {
            let sourceId = extractSourceIdFromElement(location.matchedElement);
            sourceIdSet.add(sourceId);
          }
        }
      }
    }

    let sourceIdList = [...sourceIdSet];

    logDebug("getSourceInfosForLocationBatch, sourceIdList", sourceIdList);

    let sourceInfos = await getSourceInfosForSourceIds(sourceIdList);

    logDebug("getSourceInfosForLocationBatch, sourceInfos", sourceInfos);

    return sourceInfos;
  }

  async function fetchBackLinksFromSources(locationBatch) {
    //logDebug("fetchBackLinksFromSources, locationBatch is", locationBatch);

    let sourceInfos = await getSourceInfosForLocationBatch(locationBatch, "fetchForBackLink");

    //logDebug("fetchBackLinksFromSources, sourceInfos is", sourceInfos);

    function addBackLinkWikiIdToLocation(location, wikiId) {
      if (wikiId) {
        wikiId = cleanWikiId(wikiId);
        location.backLinkWikiIds ??= [];
        if (!location.backLinkWikiIds.includes(wikiId)) {
          location.backLinkWikiIds.push(wikiId);
        }
      }
    }

    function checkLocationAndSourceId(location, sourceId) {
      let sourceInfo = sourceInfos[sourceId];
      //logDebug("checkLocationAndSourceId, sourceInfo is", sourceInfo);

      if (sourceInfo && sourceInfo.sourceType == "DEFAULT") {
        //logDebug("checkLocationAndSourceId, sourceInfo is DEFAULT");
        if (sourceInfo.uri) {
          let regex = /^.*wikitree.com\/wiki\/([^\s]+\-\d+).*$/;
          if (regex.test(sourceInfo.uri)) {
            let wikiId = sourceInfo.uri.replace(regex, "$1");
            logDebug(`fetchBackLinksFromSources: found WT uri, sourceId is ${sourceId}, wikiId is ${wikiId}`);
            addBackLinkWikiIdToLocation(location, wikiId);
            return true;
          }
        } else if (sourceInfo.title) {
          const title = sourceInfo.title;
          // This looks for both the text "wikitree" (any case) plus a valid WikiTree ID
          // in any order
          const wtIdRegex = /^(?=.*wikitree).*?([\p{L}]+-\d+)/iu;
          const match = wtIdRegex.exec(title);
          if (match) {
            let wikiId = match[1];
            if (wikiId) {
              logDebug(`fetchBackLinksFromSources: found WT title, sourceId is ${sourceId}, wikiId is ${wikiId}`);
              addBackLinkWikiIdToLocation(location, wikiId);
              return true;
            }
          }
        }
      }
      return false;
    }

    if (sourceInfos) {
      for (let location of locationBatch.locations) {
        if (location.personSourceIdList) {
          for (let sourceId of location.personSourceIdList) {
            checkLocationAndSourceId(location, sourceId);
          }
        } else if (location.locationType.locationTypeName == "sourceRow") {
          // if this source is actually the one that has a back link we would like an icon
          let sourceId = extractSourceIdFromElement(location.matchedElement);

          //logDebug(`fetchBackLinksFromSources, sourceId=${sourceId} location is `, location);
          if (checkLocationAndSourceId(location, sourceId)) {
            //logDebug(`fetchBackLinksFromSources, added to backLinkWikiIds`);
            if (!location.id) {
              location.id = sourceId;
              location.idType = "source";
            }
          }
        }
      }
    }
  }

  async function fetchSourceAncestryIdsFromSources(locationBatch) {
    logDebug("fetchSourceAncestryIdsFromSources", locationBatch);

    let sourceInfos = await getSourceInfosForLocationBatch(locationBatch, "fetchForSourceAncestryIds");

    logDebug("fetchSourceAncestryIdsFromSources, sourceInfos is", sourceInfos);

    if (sourceInfos) {
      for (let location of locationBatch.locations) {
        if (location.personSourceIdList) {
          for (let sourceId of location.personSourceIdList) {
            let sourceInfo = sourceInfos[sourceId];
            if (sourceInfo) {
              if (sourceInfo.uri && sourceInfo.sourceType != "DEFAULT") {
                // non-Ancestry sources can be mising a uri

                let idData = pageMods.getIdDataFromUrl(sourceInfo.uri);
                logDebug("fetchSourceAncestryIdsFromSources, idData is", idData);

                if (idData) {
                  location.sourceAncestryIds ??= [];
                  location.sourceAncestryIds.push({ idData: idData, sourceInfo: sourceInfo });
                  addLocationTopendingAncestryIds(locationBatch, idData.id, idData.idType, location);
                }
              }

              if (sourceInfo.externalSource) {
                logDebug(
                  "fetchSourceAncestryIdsFromSources, found externalSource (location,sourceInfo)",
                  location,
                  sourceInfo
                );

                if (!location.id) {
                  location.id = sourceId;
                  location.idType = "source";
                }

                location.externalSources ??= [];
                location.externalSources.push(sourceInfo.externalSource);
                let key = sourceInfo.externalSource.externalSiteName + "|" + sourceInfo.externalSource.externalId;
                addLocationToPendingExternalSources(locationBatch, key, location);
              }
            }
          }
        }
      }
    }
  }

  async function fetchExternalSourceForRecord(locationBatch) {
    logDebug("fetchExternalSourceForRecord, locationBatch", locationBatch);

    for (let location of locationBatch.locations) {
      let pageType = pageMods.pageProfile.pageType;
      let locationTypeName = location.locationType.locationTypeName;
      logDebug("fetchExternalSourceForRecord, location", location);
      if (pageType == "record" && locationTypeName == "pageH1") {
        // first check by looking at the page if this is a record with an external source
        let h1Element = location.matchedElement.parentElement;
        let containerElement = h1Element.parentElement;
        let recordTitleElement = containerElement.querySelector("h2 > div");
        logDebug("fetchExternalSourceForRecord, recordTitleElement", recordTitleElement);
        if (!recordTitleElement) {
          continue;
        }

        let recordTitle = recordTitleElement.textContent;

        if (recordTitle.includes("Find a Grave Index")) {
          logDebug("fetchExternalSourceForRecord: found Find a Grave source");
          let recordFetchResult = await fetchAncestryRecordDataObj(document.URL);
          logDebug("fetchExternalSourceForRecord: recordFetchResult is", recordFetchResult);
          if (recordFetchResult.success && recordFetchResult.json) {
            let fgUrl = getFindAGraveUrlFromRecordDataObj(recordFetchResult.json);
            let fgMemId = extractFindAGraveMemorialIdFromUrl(fgUrl);

            if (fgMemId) {
              let externalSource = {
                externalId: fgMemId,
                externalSiteName: "fg",
                externalSiteTitle: "Find a Grave",
                externalSourceTypeName: "memorial",
                externalUrl: fgUrl,
              };

              logDebug(
                "fetchExternalSourceForRecord, found externalSource (location, externalSource)",
                location,
                externalSource
              );
              location.externalSources ??= [];
              location.externalSources.push(externalSource);
              let key = externalSource.externalSiteName + "|" + externalSource.externalId;
              addLocationToPendingExternalSources(locationBatch, key, location);
            }
          }
        }
      }
    }
  }

  const pageProfiles = [
    {
      pageType: "record",
      pageIdType: "record",
      matchRegex: recordRegex,
      locationTypes: [
        {
          locationTypeName: "pageH1",
          selector: "main h1",
          optionKey: "recordShowWtIconH1",
          useAncestryIdFromPageUrl: true,
        },
        {
          locationTypeName: "otherPeople",
          selector: "tr > td:first-child > a, dl > dd > a",
          optionKey: "recordShowWtIconOtherPeople",
        },
        {
          locationTypeName: "suggestedRecords",
          selector: "ul.suggested-records-list > li > a > div.info > span",
          optionKey: "recordShowWtIconSuggestedRecords",
        },
      ],
    },
  ];

  function wtPlusApiGetProfilesUsingAncestryId(idString) {
    let referrer = document.URL;
    let url = `https://plus.wikitree.com/function/wtAncestry/Sourcer.json?query=${idString}`;
    return pageMods.wtPlusApiCall(url, referrer);
  }

  function wtPlusApiGetProfilesUsingFgId(idString) {
    let referrer = document.URL;
    let url = `https://plus.wikitree.com/function/wtFindAGrave4Bee/Sourcer.json?query=${idString}`;
    return pageMods.wtPlusApiCall(url, referrer);
  }

  function getElementToAddIconTo(location) {
    let element = location.matchedElement;

    let locationType = location.locationType;

    if (locationType.iconPlaceElementRule) {
      let rule = locationType.iconPlaceElementRule;
      if (rule.type == "same") {
        return element;
      } else if (rule.type == "parent") {
        return element.parentElement;
      } else if (rule.type == "closest") {
        let closestElement = element.closest(rule.selector);
        if (closestElement) {
          return closestElement;
        }
      } else if (rule.type == "child") {
        let childElement = element.querySelector(rule.selector);
        if (childElement) {
          return childElement;
        }
      } else if (rule.type == "closestThenChild") {
        let closestElement = element.closest(rule.closestSelector);
        if (closestElement) {
          let childElement = closestElement.querySelector(rule.childSelector);
          if (childElement) {
            return childElement;
          }
        }
      }

      console.warn("locationType has iconPlaceElementRule but it failed", location);
    } else {
      return element;
    }
  }

  let currentPageWikiIds = [];

  function addWikiTreeIcon(location, wikiIds) {
    pageMods.removeProcessingIcon(location);

    logDebug("addWikiTreeIcon", location, wikiIds);

    let backLinkWikiIds = location.backLinkWikiIds;

    let sourceAncestryIds = location.sourceAncestryIds;

    let externalSources = location.externalSources;

    if (!wikiIds) {
      wikiIds = [];
    }
    if (!backLinkWikiIds) {
      backLinkWikiIds = [];
    }
    if (!sourceAncestryIds) {
      sourceAncestryIds = [];
    }
    if (!externalSources) {
      externalSources = [];
    }

    if (
      wikiIds.length == 0 &&
      backLinkWikiIds.length == 0 &&
      sourceAncestryIds.length == 0 &&
      externalSources.length == 0 &&
      !location.error
    ) {
      return;
    }

    let locationType = location.locationType;
    let locationTypeName = locationType?.locationTypeName;
    let pageProfile = pageMods.pageProfile;
    let pageIdType = pageProfile.pageIdType;

    let iconConfig = {
      isMultiple: false,
      isConflict: false,
      includeSourceBox: false,
      mainArrowStyle: "none",
    };
    let titleText = "Ancestry " + location.idType + " " + location.id;
    let tooltipData = { title: titleText, listItems: [] };
    let clipboardText = "";
    let linkUrl = "";

    let primaryWikiId = "";

    if (wikiIds.length == 0 && location.error) {
      let error = location.error;
      iconConfig.isFetchError = true;
      let itemText = `could not get data from the WT+ API`;
      if (error.message == "Blocked request") {
        itemText += " because your IP address was blocked (see https://plus.wikitree.com/ for details)";
      } else {
        itemText += " due to " + error.message;
      }
      let tooltipListItem = { text: itemText, isError: true };
      tooltipData.listItems.push(tooltipListItem);
    }

    function buildWikiProfileUrl(wikiId) {
      return "https://www.wikitree.com/wiki/" + wikiId;
    }

    function buildWtPlusUrl(ancestryId, ancestryIdType) {
      let linkUrl = "";
      if (ancestryId) {
        linkUrl = "https://plus.wikitree.com/default.htm?report=srch1&Query=";
        if (ancestryIdType == "image") {
          linkUrl += "AncestryImage=";
        } else if (ancestryIdType == "record") {
          linkUrl += "AncestryRecord=";
        } else {
          linkUrl += "AncestryPerson=";
        }
        linkUrl += ancestryId;
        linkUrl += "&render=1";
      }
      return linkUrl;
    }

    function buildWtPlusUrlForSet(ancestryIdSet, ancestryIdType) {
      let linkUrl = "";
      if (ancestryIdSet.size > 0) {
        linkUrl = "https://plus.wikitree.com/default.htm?report=srch1&Query=";
        let keyword = "";
        if (ancestryIdType == "image") {
          keyword = "AncestryImage=";
        } else if (ancestryIdType == "record") {
          keyword = "AncestryRecord=";
        } else {
          keyword = "AncestryPerson=";
        }

        let added = false;
        for (let ancestryId of ancestryIdSet) {
          if (added) {
            linkUrl += " OR ";
          }
          linkUrl += keyword + ancestryId;
          added = true;
        }
        linkUrl += "&render=1";
      }
      return linkUrl;
    }

    function buildWtPlusUrlForWikiIdSet(allWikiIds) {
      let linkUrl = "";
      if (allWikiIds.size > 0) {
        linkUrl = "https://plus.wikitree.com/default.htm?report=srch1&Query=";
        let keyword = "WikiTreeID";
        let added = false;
        for (let wikiId of allWikiIds) {
          if (added) {
            linkUrl += " OR ";
          }
          let searchWikiId = wikiId.includes(" ") ? '"' + wikiId + '"' : wikiId;
          linkUrl += keyword + "=" + searchWikiId;
          added = true;
        }
        linkUrl += "&render=1";
      }
      return linkUrl;
    }

    if (pageIdType == "person" && locationTypeName == "pageH1") {
      currentPageWikiIds = [];
      if (wikiIds.length) {
        currentPageWikiIds = [...wikiIds];
      } else if (backLinkWikiIds.length) {
        currentPageWikiIds = [...backLinkWikiIds];
      } else if (sourceAncestryIds.length) {
        for (let sourceAncestryId of sourceAncestryIds) {
          let idType = sourceAncestryId.idData.idType;
          if (idType == "record") {
            if (sourceAncestryId.wikiIds) {
              for (let wikiId of sourceAncestryId.wikiIds) {
                if (!currentPageWikiIds.includes(wikiId)) {
                  currentPageWikiIds.push(wikiId);
                }
              }
            }
          }
        }
      }
    }

    let allWikiIds = new Set();
    let needToUseWtPlusUrlForAllWikiIds = false;

    // Direct links from WikiTree
    if (wikiIds.length > 1) {
      iconConfig.isMultiple = true;
      iconConfig.mainArrowStyle = "in";
      let tooltipListItem = { text: `is referenced from ${wikiIds.length} profiles` };
      tooltipData.listItems.push(tooltipListItem);

      for (let wikiId of wikiIds) {
        if (clipboardText) {
          clipboardText += ",";
        }
        clipboardText += wikiId;
      }

      linkUrl = buildWtPlusUrl(location.id, location.idType);

      // in case there are more WikiIds referenced indirectly or from backlinks we record them all
      wikiIds.forEach((item) => allWikiIds.add(item));

      if (location.idType == "person" || location.idType == "record") {
        iconConfig.isConflict = true;
        tooltipListItem.isError = true;
      } else if (pageIdType == "person" && locationTypeName == "sourceRow" && currentPageWikiIds) {
        if (currentPageWikiIds.length && currentPageWikiIds.length == 1) {
          if (!wikiIds.includes(currentPageWikiIds[0])) {
            iconConfig.isPartial = true;
            tooltipListItem.text += ` but not profile ${currentPageWikiIds[0]}`;
          }
        }
      }
    } else if (wikiIds.length == 1) {
      iconConfig.mainArrowStyle = "in";
      primaryWikiId = wikiIds[0];

      let tooltipListItem = { text: `is referenced from profile ${wikiIds[0]}` };
      tooltipData.listItems.push(tooltipListItem);

      clipboardText = wikiIds[0];
      linkUrl = buildWikiProfileUrl(wikiIds[0]);

      // in case there are more WikiIds referenced indirectly or from backlinks we record them all
      allWikiIds.add(wikiIds[0]);

      if (pageIdType == "person" && locationTypeName == "sourceRow" && currentPageWikiIds) {
        if (currentPageWikiIds.length && currentPageWikiIds.length == 1) {
          if (currentPageWikiIds[0] != wikiIds[0]) {
            iconConfig.isPartial = true;
            tooltipListItem.text += ` but not profile ${currentPageWikiIds[0]}`;
          }
        }
      }
    }

    // Back links
    if (backLinkWikiIds.length == 1) {
      if (wikiIds.length == 1) {
        let tooltipListItem = { text: `uses a source to reference profile ${backLinkWikiIds[0]}` };
        if (primaryWikiId == backLinkWikiIds[0]) {
          iconConfig.mainArrowStyle = "both";
        } else {
          iconConfig.mainArrowStyle = "split";
          iconConfig.isConflict = true;
          tooltipListItem.isError = true;
          allWikiIds.add(backLinkWikiIds[0]);
          needToUseWtPlusUrlForAllWikiIds = true;
        }
        tooltipData.listItems.push(tooltipListItem);
      } else if (wikiIds.length == 0) {
        primaryWikiId = backLinkWikiIds[0];
        iconConfig.mainArrowStyle = "out";
        if (location.idType == "source") {
          tooltipData.listItems.push({ text: `references profile ${backLinkWikiIds[0]}` });
        } else {
          tooltipData.listItems.push({ text: `uses a source to reference profile ${backLinkWikiIds[0]}` });
        }
        linkUrl = buildWikiProfileUrl(backLinkWikiIds[0]);
        allWikiIds.add(backLinkWikiIds[0]);
      } else {
        // there are multiple WT profiles referencing this Ancestry profile which in itself is an error
        // and we also reference a WT profile
        iconConfig.mainArrowStyle = "split";
        iconConfig.isConflict = true;
        tooltipData.listItems.push({ text: `uses a source to reference profile ${backLinkWikiIds[0]}`, isError: true });
        allWikiIds.add(backLinkWikiIds[0]);
        needToUseWtPlusUrlForAllWikiIds = true;
      }
    } else if (backLinkWikiIds.length > 1) {
      // this profile references multiple WT profiles.
      if (wikiIds.length > 0) {
        iconConfig.mainArrowStyle = "split";
        iconConfig.isConflict = true;
        tooltipData.listItems.push({ text: `uses sources to reference multiple profiles`, isError: true });
      } else {
        iconConfig.mainArrowStyle = "split";
        iconConfig.isConflict = true;
        tooltipData.listItems.push({ text: `uses sources to reference multiple profiles`, isError: true });
      }
      backLinkWikiIds.forEach((item) => allWikiIds.add(item));
      needToUseWtPlusUrlForAllWikiIds = true;
    }

    // links from WikiTree to attached sources
    let attachedSourceWikiIdCount = 0;
    if (sourceAncestryIds.length) {
      let recordWikiIds = new Set();
      let recordAncestryIds = new Set();
      let numRecordsUsedOnWt = 0;
      let imageWikiIds = new Set();
      let imageAncestryIds = new Set();
      let numImagesUsedOnWt = 0;
      for (let sourceAncestryId of sourceAncestryIds) {
        let idType = sourceAncestryId.idData.idType;
        let ancestryId = sourceAncestryId.idData.id;
        if (idType == "record") {
          if (sourceAncestryId.wikiIds) {
            numRecordsUsedOnWt++;
            recordAncestryIds.add(ancestryId);
            for (let wikiId of sourceAncestryId.wikiIds) {
              recordWikiIds.add(wikiId);
            }
          }
        } else if (idType == "image") {
          if (sourceAncestryId.wikiIds) {
            numImagesUsedOnWt++;
            imageAncestryIds.add(ancestryId);
            for (let wikiId of sourceAncestryId.wikiIds) {
              imageWikiIds.add(wikiId);
            }
          }
        }
      }

      attachedSourceWikiIdCount = recordWikiIds.size + imageWikiIds.size;

      if (attachedSourceWikiIdCount) {
        iconConfig.includeSourceBox = true;
        if (numRecordsUsedOnWt == 0) {
          iconConfig.sourceIsImage = true;
        }
      }

      if (recordWikiIds.size == 1) {
        let wikiId = recordWikiIds.values().next().value;
        let tooltipListItem = {
          text: `has ${numRecordsUsedOnWt} attached record sources referenced by profile ${wikiId}`,
        };

        if (primaryWikiId && wikiId != primaryWikiId) {
          iconConfig.isConflict = true;
          tooltipListItem.isError = true;
          tooltipListItem.text = `has ${numRecordsUsedOnWt} attached record sources referenced by a different profile ${wikiId}`;
          needToUseWtPlusUrlForAllWikiIds = true;
        } else if (!primaryWikiId) {
          primaryWikiId = wikiId;
        }

        tooltipData.listItems.push(tooltipListItem);

        allWikiIds.add(wikiId);
        if (!linkUrl) {
          linkUrl = buildWikiProfileUrl(wikiId);
        }

        if (!clipboardText) {
          clipboardText = wikiId;
        }

        if (imageWikiIds.size > 0) {
          let listItemText = `has ${numImagesUsedOnWt} attached image sources referenced by`;
          if (imageWikiIds.size == 1) {
            let imageWikiId = imageWikiIds.values().next().value;
            listItemText += ` profile ${imageWikiId}`;
          } else {
            listItemText += ` ${imageWikiIds.size} profiles`;
          }
          tooltipData.listItems.push({ text: listItemText });
        }
      } else if (recordWikiIds.size > 1) {
        if (iconConfig.mainArrowStyle == "none") {
          iconConfig.isMultiple = true;
        }
        iconConfig.isConflict = true;
        recordWikiIds.forEach((item) => allWikiIds.add(item));

        if (!linkUrl) {
          linkUrl = buildWtPlusUrlForSet(recordAncestryIds, "record");
        } else {
          needToUseWtPlusUrlForAllWikiIds = true;
        }

        if (!clipboardText) {
          for (let wikiId of recordWikiIds) {
            if (clipboardText) {
              clipboardText += ",";
            }
            clipboardText += wikiId;
          }
        }

        tooltipData.listItems.push({
          text: `has ${numRecordsUsedOnWt} attached record sources referenced by ${recordWikiIds.size} profiles`,
          isError: true,
        });

        if (imageWikiIds.size > 0) {
          let listItemText = `has ${numImagesUsedOnWt} attached image sources referenced by`;
          if (imageWikiIds.size == 1) {
            let imageWikiId = imageWikiIds.values().next().value;
            listItemText += ` profile ${imageWikiId}`;
          } else {
            listItemText += ` ${imageWikiIds.size} profiles`;
          }

          tooltipData.listItems.push({
            text: listItemText,
          });
        }
      } else if (imageWikiIds.size == 1) {
        let wikiId = imageWikiIds.values().next().value;
        let tooltipListItem = {
          text: `has ${numImagesUsedOnWt} attached image sources referenced by profile ${wikiId}`,
        };

        if (primaryWikiId && wikiId != primaryWikiId) {
          // this is not an error since multiple people can share an image
          tooltipListItem.text = `has ${numImagesUsedOnWt} attached image sources referenced by a different profile ${wikiId}`;
        }

        tooltipData.listItems.push(tooltipListItem);

        if (!linkUrl) {
          linkUrl = buildWikiProfileUrl(wikiId);
        }

        if (!clipboardText) {
          clipboardText = wikiId;
        }
      } else if (imageWikiIds.size > 1) {
        if (!linkUrl) {
          linkUrl = buildWtPlusUrlForSet(imageAncestryIds, "image");
        }

        if (iconConfig.mainArrowStyle == "none") {
          iconConfig.isMultiple = true;
        }

        if (!clipboardText) {
          for (let wikiId of imageWikiIds) {
            if (clipboardText) {
              clipboardText += ",";
            }
            clipboardText += wikiId;
          }
        }

        tooltipData.listItems.push({
          text: `has ${numImagesUsedOnWt} attached image sources referenced by ${imageWikiIds.size} profiles`,
        });
      }
    }

    // links from WikiTree to an external source referenced from Ancestry
    let externalWikiIdCount = 0;
    if (externalSources && externalSources.length) {
      for (let externalSource of externalSources) {
        if (externalSource.wikiIds && externalSource.wikiIds.length) {
          iconConfig.includeExternal = true;
          let title = externalSource.externalSiteTitle;
          let type = externalSource.externalSourceTypeName;
          let id = externalSource.externalId;
          let extWikiIds = externalSource.wikiIds;
          externalWikiIdCount += extWikiIds.length;
          if (extWikiIds.length > 1) {
            let tooltipListItem = {
              text: `references ${title} ${type} ${id} which is referenced by ${extWikiIds.size} profiles`,
            };

            iconConfig.isConflict = true;
            tooltipListItem.isError = true;
            tooltipData.listItems.push(tooltipListItem);

            extWikiIds.forEach((item) => allWikiIds.add(item));
            needToUseWtPlusUrlForAllWikiIds = true;
          } else {
            let wikiId = extWikiIds[0];
            let tooltipListItem = {
              text: `references ${title} ${type} ${id} which is referenced by profile ${wikiId}`,
            };

            if (primaryWikiId && wikiId != primaryWikiId) {
              iconConfig.isConflict = true;
              tooltipListItem.isError = true;
              tooltipListItem.text = `references ${title} ${type} ${id} which is referenced by a different profile ${wikiId}`;
              needToUseWtPlusUrlForAllWikiIds = true;
            }

            allWikiIds.add(wikiId);

            tooltipData.listItems.push(tooltipListItem);
            if (!linkUrl) {
              linkUrl = buildWikiProfileUrl(wikiId);
            }
          }
        }
      }
    }

    if (attachedSourceWikiIdCount == 0 && externalWikiIdCount == 0) {
      if (wikiIds.length == 0 && backLinkWikiIds.length == 0) {
        // we do not need an icon unless there was an error
        if (tooltipData.listItems.length == 0) {
          return;
        }
      }
    }

    if (needToUseWtPlusUrlForAllWikiIds) {
      // it should always have more than one WikiId at this point
      iconConfig.isMultiple = true;
      linkUrl = buildWtPlusUrlForWikiIdSet(allWikiIds);
    }

    const svgIcon = pageMods.buildIcon(iconConfig);

    const anchorElement = pageMods.createAnchorWithIconElement(svgIcon, tooltipData, clipboardText, linkUrl);

    pageMods.addIconAtLocation(location, anchorElement);
  }

  let cachedAncestryIdToWtIdsMap = new Map();

  let cachedExternalSourceToWtIdsMap = new Map();

  let pendingLocationsBatch = {};
  let debounceTimer = null;

  function addLocationTopendingAncestryIds(locationBatch, id, idType, location) {
    let key = id + "|" + idType;
    if (!locationBatch.pendingAncestryIds.has(key)) {
      locationBatch.pendingAncestryIds.set(key, []);
    }
    locationBatch.pendingAncestryIds.get(key).push(location);
  }

  function addLocationToPendingExternalSources(locationBatch, key, location) {
    if (!locationBatch.pendingExternalSources.has(key)) {
      locationBatch.pendingExternalSources.set(key, []);
    }
    locationBatch.pendingExternalSources.get(key).push(location);
  }

  function addLocationToPendingBatch(location) {
    if (!pendingLocationsBatch.locations) {
      pendingLocationsBatch.locations = [];
    }
    pendingLocationsBatch.locations.push(location);

    if (!pendingLocationsBatch.pendingAncestryIds) {
      pendingLocationsBatch.pendingAncestryIds = new Map();
    }
    if (!pendingLocationsBatch.pendingExternalSources) {
      pendingLocationsBatch.pendingExternalSources = new Map();
    }

    let locationType = location.locationType;

    const id = location.id;
    if (id) {
      addLocationTopendingAncestryIds(pendingLocationsBatch, id, location.idType, location);
    } else {
      if (locationType.needToFetchIds) {
        let fetchForId = locationType.fetchForId;
        let fetchFunction = fetchForId.fetchFunction;
        if (!pendingLocationsBatch.fetchFunctionsForAncestryIds) {
          pendingLocationsBatch.fetchFunctionsForAncestryIds = [];
        }
        if (!pendingLocationsBatch.fetchFunctionsForAncestryIds.includes(fetchFunction)) {
          pendingLocationsBatch.fetchFunctionsForAncestryIds.push(fetchFunction);
        }
      }
    }

    // if there are any fetches required to check for back links add them to a list
    if (locationType.fetchForBackLink) {
      let fetchForBackLink = locationType.fetchForBackLink;
      let optionKey = fetchForBackLink.optionKey;
      if (!optionKey || pageMods.getOption(optionKey)) {
        let fetchFunction = fetchForBackLink.fetchFunction;
        if (!pendingLocationsBatch.fetchFunctionsForBackLinks) {
          pendingLocationsBatch.fetchFunctionsForBackLinks = [];
        }
        if (!pendingLocationsBatch.fetchFunctionsForBackLinks.includes(fetchFunction)) {
          pendingLocationsBatch.fetchFunctionsForBackLinks.push(fetchFunction);
        }
      }
    }

    // if there are any fetches required to check for attached sources add them to a list
    if (locationType.fetchForSourceAncestryIds) {
      let fetchForSourceAncestryIds = locationType.fetchForSourceAncestryIds;

      let optionKey = fetchForSourceAncestryIds.optionKey;
      if (!optionKey || pageMods.getOption(optionKey)) {
        let fetchFunction = fetchForSourceAncestryIds.fetchFunction;
        if (!pendingLocationsBatch.fetchFunctionsForSourceWikiIds) {
          pendingLocationsBatch.fetchFunctionsForSourceWikiIds = [];
        }
        if (!pendingLocationsBatch.fetchFunctionsForSourceWikiIds.includes(fetchFunction)) {
          pendingLocationsBatch.fetchFunctionsForSourceWikiIds.push(fetchFunction);
        }
      }
    }

    // if there are any fetches required to check for external add them to a list
    if (locationType.fetchForExternalSource) {
      let fetchForExternalSource = locationType.fetchForExternalSource;

      let optionKey = fetchForExternalSource.optionKey;
      if (!optionKey || pageMods.getOption(optionKey)) {
        let fetchFunction = fetchForExternalSource.fetchFunction;
        if (!pendingLocationsBatch.fetchFunctionsForSourceWikiIds) {
          pendingLocationsBatch.fetchFunctionsForSourceWikiIds = [];
        }
        if (!pendingLocationsBatch.fetchFunctionsForSourceWikiIds.includes(fetchFunction)) {
          pendingLocationsBatch.fetchFunctionsForSourceWikiIds.push(fetchFunction);
        }
      }
    }
  }

  async function getWikiIdsForBatch(currentBatch) {
    logDebug("getWikiIdsForPendingBatch, currentBatch is", currentBatch);

    // we cache all the ancestryIds that we have queried about

    let pendingAncestryIds = currentBatch.pendingAncestryIds;
    if (pendingAncestryIds) {
      logDebug(`getWikiIdsForBatch, pendingAncestryIds size is ${pendingAncestryIds.size}`);
    } else {
      console.log(`getWikiIdsForBatch, pendingAncestryIds undefined`);
      return;
    }

    const ancestryIdsToCheck = Array.from(pendingAncestryIds.keys());
    let ancestryIdsToQuery = [];

    logDebug("getWikiIdsForPendingBatch, ancestryIdsToCheck is", ancestryIdsToCheck);

    for (let key of ancestryIdsToCheck) {
      if (!cachedAncestryIdToWtIdsMap.has(key)) {
        let keyParts = key.split("|");
        let id = keyParts[0];
        ancestryIdsToQuery.push(id);
      }
    }
    logDebug("getWikiIdsForPendingBatch, ancestryIdsToQuery is", ancestryIdsToQuery);

    if (ancestryIdsToQuery.length > 0) {
      const ancestryIdsString = ancestryIdsToQuery.join(",");

      logDebug("getWikiIdsForPendingBatch, ancestryIdsString is", ancestryIdsString);

      try {
        const response = await wtPlusApiGetProfilesUsingAncestryId(ancestryIdsString);
        logDebug("getWikiIdsForPendingBatch, response is: ", response);
        if (response.response?.profiles) {
          function addWikiIdToMap(idType, ancestryIdList, wikiId) {
            wikiId = cleanWikiId(wikiId);

            for (let id of ancestryIdList) {
              let key = id + "|" + idType;
              if (!cachedAncestryIdToWtIdsMap.has(key)) {
                cachedAncestryIdToWtIdsMap.set(key, []);
              }
              let wikiIdsForAncestryId = cachedAncestryIdToWtIdsMap.get(key);
              if (!wikiIdsForAncestryId.includes(wikiId)) {
                wikiIdsForAncestryId.push(wikiId);
              }
            }
          }

          // record the profiles that reference the elements id for the currentBatch
          response.response.profiles.forEach((profile) => {
            //addWikiIdToMap("person", profile.persons, profile.wikitreeID);
            addWikiIdToMap("record", profile.records, profile.wikitreeID);
            addWikiIdToMap("image", profile.images, profile.wikitreeID);
          });
        }
      } catch (error) {
        console.error("WT+ API Batch fetch failed", error);
        logDebug("ancestryIdsString is", ancestryIdsString);

        if (currentBatch.locations) {
          let locations = currentBatch.locations;
          for (let location of locations) {
            location.error = error;
          }
        }
      }
    }

    // check externalSources

    let pendingExternalSources = currentBatch.pendingExternalSources;
    if (pendingExternalSources) {
      logDebug(`getWikiIdsForBatch, pendingExternalSources size is ${pendingExternalSources.size}`);
    } else {
      console.log(`getWikiIdsForBatch, pendingExternalSources undefined`);
      return;
    }

    if (pendingExternalSources.size == 0) {
      return;
    }

    const externalSourcesToCheck = Array.from(pendingExternalSources.keys());
    let fgIdsToQuery = [];

    logDebug("getWikiIdsForPendingBatch, externalSourcesToCheck is", externalSourcesToCheck);

    for (let key of externalSourcesToCheck) {
      if (!cachedExternalSourceToWtIdsMap.has(key)) {
        let keyParts = key.split("|");
        let siteName = keyParts[0];
        let id = keyParts[1];
        if (siteName == "fg") {
          fgIdsToQuery.push("fgmem" + id);
        }
      }
    }
    logDebug("getWikiIdsForPendingBatch, fgIdsToQuery is", fgIdsToQuery);

    if (fgIdsToQuery.length > 0) {
      const fgIdsString = fgIdsToQuery.join(",");

      logDebug("getWikiIdsForPendingBatch, fgIdsString is", fgIdsString);

      try {
        const response = await wtPlusApiGetProfilesUsingFgId(fgIdsString);
        logDebug("getWikiIdsForPendingBatch, fg response is: ", response);

        if (response.response?.memorials) {
          // record the profiles that reference the elements id for the currentBatch
          response.response.memorials.forEach((memorial) => {
            let wikiId = cleanWikiId(memorial.WikiTreeID);
            let fgMemorialId = memorial.memorial.toString();
            let externalId = "fg|" + fgMemorialId;

            if (!cachedExternalSourceToWtIdsMap.has(externalId)) {
              cachedExternalSourceToWtIdsMap.set(externalId, []);
            }

            let wikiIdsForFgMemorialId = cachedExternalSourceToWtIdsMap.get(externalId);
            if (!wikiIdsForFgMemorialId.includes(wikiId)) {
              wikiIdsForFgMemorialId.push(wikiId);
            }
          });
        }
      } catch (error) {
        console.error("WT+ API Batch fetch failed", error);
        logDebug("fgIdsString is", fgIdsString);

        if (currentBatch.locations) {
          let locations = currentBatch.locations;
          for (let location of locations) {
            location.error = error;
          }
        }
      }
    }
  }

  async function processPendingLocations() {
    try {
      // Check if the extension is still "alive"
      if (!chrome.runtime?.id) {
        console.log("WikiTree Sourcer: Context invalidated, stopping batch.");
        return;
      }

      // Clear the pendingLocationsBatch immediately so new mutations start a fresh batch
      const currentBatch = pendingLocationsBatch;
      pendingLocationsBatch = {};

      if (!currentBatch.locations) {
        // this can happen whete switching back and forth quickly between Details and Sources
        return;
      }

      // Filter out locations where the element has been detached from the DOM
      // This happens if Ancestry/React re-rendered the area while we were waiting.
      // This is copied from FamilySearch code so may not be needed
      currentBatch.locations = currentBatch.locations.filter((location) => {
        const isConnected = location.matchedElement && location.matchedElement.isConnected;

        if (!isConnected) {
          logDebug("Pruning disconnected location from batch:", location);
        }
        return isConnected;
      });

      if (currentBatch.fetchFunctionsForAncestryIds) {
        for (let fetchFunction of currentBatch.fetchFunctionsForAncestryIds) {
          await fetchFunction(currentBatch);
        }
      }

      if (currentBatch.fetchFunctionsForBackLinks) {
        for (let fetchFunction of currentBatch.fetchFunctionsForBackLinks) {
          await fetchFunction(currentBatch);
        }
      }

      if (currentBatch.fetchFunctionsForSourceWikiIds) {
        for (let fetchFunction of currentBatch.fetchFunctionsForSourceWikiIds) {
          await fetchFunction(currentBatch);
        }
      }

      // Use WT+ API to get the WikiTree IDs that use these ancestryIds
      await getWikiIdsForBatch(currentBatch);

      logDebug("cachedAncestryIdToWtIdsMap is:", cachedAncestryIdToWtIdsMap);

      if (cachedExternalSourceToWtIdsMap.size) {
        logDebug("cachedExternalSourceToWtIdsMap is:", cachedExternalSourceToWtIdsMap);
      }

      // Go through the locations and set the WikiIds
      if (currentBatch.locations) {
        let locations = currentBatch.locations;
        for (let location of locations) {
          let wikiIds = [];
          if (location.id || location.externalSources) {
            if (location.id) {
              let key = location.id + "|" + location.idType;
              wikiIds = cachedAncestryIdToWtIdsMap.get(key);
              if (location.sourceAncestryIds) {
                for (let sourceAncestryId of location.sourceAncestryIds) {
                  let ancestryId = sourceAncestryId.idData.id;
                  let sourceKey = ancestryId + "|" + sourceAncestryId.idData.idType;
                  sourceAncestryId.wikiIds = cachedAncestryIdToWtIdsMap.get(sourceKey);
                }
              }
            }
            if (location.externalSources) {
              for (let externalSource of location.externalSources) {
                let sourceKey = externalSource.externalSiteName + "|" + externalSource.externalId;
                externalSource.wikiIds = cachedExternalSourceToWtIdsMap.get(sourceKey);
              }
            }
            addWikiTreeIcon(location, wikiIds);
          } else {
            pageMods.removeProcessingIcon(location);
          }
        }
      }
    } catch (error) {
      openExceptionPageForContentScript("Error in processPendingLocations for Ancestry page", pageMods, error, true);
    }
  }

  function extractAncestryIdFromLocation(location) {
    logDebug("extractAncestryIdFromLocation, location is:", location);

    if (location.locationType.useAncestryIdFromPageUrl) {
      logDebug("extractAncestryIdFromLocation, using id from location");
      let idData = pageMods.getIdDataFromUrl(document.URL);
      if (idData) {
        return idData;
      }
      return "";
    }

    let element = location.matchedElement;
    let hrefRule = location.locationType.hrefRule;

    let hrefElement = undefined;

    if (hrefRule) {
      if (hrefRule.type == "grandparentThenChild") {
        let parent = element.parentElement;
        let grandparent = parent.parentElement;
        hrefElement = grandparent.querySelector(hrefRule.childSelector);
      }
    } else {
      // Default is to find the enclosing anchor element
      hrefElement = element.closest("a");
    }

    if (hrefElement) {
      let href = hrefElement.getAttribute("href");
      if (href) {
        logDebug("extractAncestryIdFromLocation, using id from href", href);

        let idData = pageMods.getIdDataFromUrl(href, location);
        if (idData) {
          return idData;
        }
      }
    }

    console.log("no id found for location ", location);
  }

  function analyzeLocation(location) {
    location.hasIcon = false;

    let el = location.matchedElement;

    if (!el.dataset || el.dataset?.wtIconProcessed) {
      //logDebug("location matched element has processed flag");
      return false;
    }

    if (location.matchedElement.querySelector(".wt-sourcer-icon")) {
      location.hasIcon = true;
      logDebug("location matchedElement has icon already", location);
      return false;
    }

    location.iconPlaceElement = getElementToAddIconTo(location);
    if (!location.iconPlaceElement) {
      logDebug("location matched element has no span element", location);
      return false;
    }

    let iconParent = pageMods.findExistingIconParent(location);
    let hasIconAlready = iconParent.querySelector(".wt-sourcer-icon");
    if (hasIconAlready) {
      location.hasIcon = true;
      logDebug("location iconParent has icon already", location);
      return false;
    }

    if (!location.locationType.needToFetchIds) {
      let idData = extractAncestryIdFromLocation(location); // Helper to get ID from href or text
      if (idData) {
        location.id = idData.id;
        location.idType = idData.idType;
      } else {
        logDebug("location matched element has no id and does not require fetch");
        return false;
      }
    } else {
      logDebug("location has locationType.needToFetchIds", location);
    }

    pageMods.addProcessingIcon(location);
    el.dataset.wtIconProcessed = "true";

    return true;
  }

  let areOptionsForThisPageEnabled = false;

  function onMutation(mutations) {
    //logDebug("onMutation: mutations is: ", mutations);
    try {
      // Because FamilySearch is a Single Page Application (SPA), the URL can change
      // without a page reload. In that case the MutationObserver is still running
      // Not sure if this is needed for Ancestry
      if (window.sourcerWtIconsLastProcessedUrl !== document.URL) {
        window.sourcerWtIconsLastProcessedUrl = document.URL;

        // we have changed page so kill any pending locations
        pendingLocationsBatch = {};

        // clear globals
        currentPageWikiIds = [];

        pageMods.determinePageProfile(document.URL);
        let idData = pageMods.getIdDataFromUrl(document.URL);
        if (idData) {
          pageMods.id = idData.id;
          pageMods.idType = idData.idType;
        }

        logDebug("pageProfile is: ", pageMods.pageProfile);

        if (!pageMods.pageProfile) {
          console.log("initWtIconInjection could not identify pageProfile for URL:", document.URL);
          return;
        }

        // if none of the options for this profile are enabled return
        areOptionsForThisPageEnabled = false;
        for (let locationType of pageMods.pageProfile.locationTypes) {
          if (pageMods.isLocationTypeEnabled(locationType)) {
            areOptionsForThisPageEnabled = true;
            break;
          }
        }
      }

      if (!pageMods.pageProfile || !areOptionsForThisPageEnabled) {
        logDebug("areOptionsForThisPageEnabled is: ", areOptionsForThisPageEnabled, "returning");
        return;
      }

      let foundNew = false;

      let candidateLocations = [];

      for (let locationType of pageMods.pageProfile.locationTypes) {
        if (pageMods.isLocationTypeEnabled(locationType)) {
          let candidateElements = document.querySelectorAll(locationType.selector);
          //logDebug("locationType ", locationType);
          //logDebug("candidateElements ", candidateElements);
          for (let candidateElement of candidateElements) {
            let candidateLocation = { locationType: locationType, matchedElement: candidateElement };
            if (analyzeLocation(candidateLocation)) {
              //logDebug("pushing candidateLocation ", candidateLocation);

              candidateLocations.push(candidateLocation);
            } else {
              //logDebug("candidate location rejected:", candidateLocation);
            }
          }
        }
      }

      if (candidateLocations.length) {
        logDebug(`There are ${candidateLocations.length} candidateLocations`);
        logDebug(candidateLocations);
        foundNew = true;
      }

      candidateLocations.forEach((candidateLocation) => {
        addLocationToPendingBatch(candidateLocation);
      });

      if (foundNew) {
        clearTimeout(debounceTimer);
        debounceTimer = setTimeout(processPendingLocations, 300); // Wait 300ms of "silence"
      }
    } catch (error) {
      openExceptionPageForContentScript("Error in onMutation for Ancestry page", pageMods, error, true);
    }
  }

  let pageMods = undefined;

  function listenForAddSource() {
    document.addEventListener(
      "click",
      (e) => {
        let sourceSaveButton = e.target.closest("button[data-testid='source-save-button']");
        if (sourceSaveButton) {
          logDebug("clicked on save button");
          if (pageMods.pageProfile) {
            for (let locationType of pageMods.pageProfile.locationTypes) {
              if (locationType.locationTypeName == "pageH1") {
                let personId = pageMods.id;
                if (personSourceIdsCache[personId]) {
                  delete personSourceIdsCache[personId];
                }
                pageMods.removeWikiTreeIconsForLocationType(locationType, getElementToAddIconTo);
              }
            }
          }
        }
      },
      { capture: true, passive: true }
    );
  }

  function initWtIconInjection(options) {
    window.sourcerWtIconsLastProcessedUrl = "";

    // Check if we've already initialized to prevent double-observers
    if (window.hasSourcerWtIconInjectionStarted) return;

    window.hasSourcerWtIconInjectionStarted = true;

    logDebug("initWtIconInjection: document.URL is: " + document.URL);

    const domainRegex = /^https?:\/\/(?:[a-z0-9-]+\.)*ancestry[^\.]*\.(?:com|co\.uk|ca|com\.au|de|fr|es|it|mx)/i;

    let siteConfig = {
      siteName: "ancestry",
      pageProfiles: pageProfiles,
      domainRegex: domainRegex,
    };
    pageMods = new WikiTreeSourcerPageModsHelper(siteConfig);
    pageMods.setOptions(options);

    const observer = new MutationObserver((mutations) => {
      // Check if the extension is still "alive"
      if (!chrome || !chrome.runtime?.id) {
        console.log("WikiTree Sourcer: Context invalidated, stopping observer.");
        // Stop observing mutations
        if (observer) {
          observer.disconnect();
        }
        return;
      }

      //logDebug("MutationObserver called", mutations);
      onMutation(mutations);
    });

    window.sourcerWtMutationObserver = observer;

    observer.observe(document.body, {
      childList: true,
      subtree: true,
      //attributes: true, // Catch class or style changes (like 'hidden' being removed)
      //characterData: true, // Catch cases where text is swapped out inside a node
    });

    // add a listener for adding a new source
    listenForAddSource();

    // NEW: Add a safety-net poll for the first 5 seconds
    // This is to handle case where a FamilySearch page was not triggering and mutation
    // events due to an internal Ancestry SDK error:
    // "flags-js client SDK_READY_TIMED_OUT event received, resolving timeout Promise but flags will return control treatment"
    let pollCount = 0;
    const maxPolls = 10; // 10 polls * 500ms = 5 seconds

    const safetyPoll = setInterval(() => {
      pollCount++;
      logDebug(`WikiTree Sourcer: Safety poll ${pollCount}/${maxPolls}`);

      // Manually trigger the scan
      onMutation(options, null);

      if (pollCount >= maxPolls) {
        clearInterval(safetyPoll);
      }
    }, 500);

    logDebug("WikiTree Sourcer: Observer started. Performing initial scan");
    onMutation(options, null);
  }

  async function checkOptionsAndInitWtIconInjection() {
    // send message to background script to get options
    // This can fail with the error:
    //  Uncaught (in promise) Error: Extension context invalidated.
    // if the extension has been updated. So we do a try/catch
    try {
      chrome.runtime.sendMessage(
        {
          type: "getOptions",
        },
        function (response) {
          // We get a response with the loaded options
          if (response && response.success) {
            const options = response.options;
            if (options) {
              if (options.ui_pageMods_allowPageMods) {
                initWtIconInjection(options);
              }
            }
          }
        }
      );
    } catch (error) {
      // possibly there is no background script loaded, this should never happen
      // Could also be that the extension was just reloaded/updated
      console.log("ancestry: No response from background script, error is:");
      console.log(error);
    }
  }

  // Only start once the window is fully loaded
  if (document.readyState === "complete") {
    checkOptionsAndInitWtIconInjection();
  } else {
    window.addEventListener("load", checkOptionsAndInitWtIconInjection);
  }
}
