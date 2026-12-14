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

import {
  registerSubsectionForOptions,
  registerSubheadingForOptions,
  registerOptionsGroup,
  registerSiteSearchPopupOptionsGroup,
} from "../../../base/core/options/options_registry.mjs";

const searchOptionsGroup = {
  category: "search",
  subcategory: "fs",
  tab: "search",
  subsection: "fs",
  subheading: "parameters",
  options: [
    {
      optionName: "birthYearExactness",
      type: "select",
      label: "Search exactness to use for birth year",
      values: [
        { value: "none", text: "Do not specify a birth year" },
        { value: "auto", text: "Set automatically based on source" },
        { value: "exact", text: "Exact year only" },
        { value: 1, text: "+/- 1 years" },
        { value: 2, text: "+/- 2 years" },
        { value: 5, text: "+/- 5 years" },
        { value: 10, text: "+/- 10 years" },
      ],
      defaultValue: "auto",
    },
    {
      optionName: "deathYearExactness",
      type: "select",
      label: "Search exactness to use for death year",
      values: [
        { value: "none", text: "Do not specify a death year" },
        { value: "auto", text: "Set automatically based on source" },
        { value: "exact", text: "Exact year only" },
        { value: 1, text: "+/- 1 years" },
        { value: 2, text: "+/- 2 years" },
        { value: 5, text: "+/- 5 years" },
        { value: 10, text: "+/- 10 years" },
      ],
      defaultValue: "auto",
    },
    {
      optionName: "marriageYearExactness",
      type: "select",
      label: "Search exactness to use for marriage year",
      values: [
        { value: "none", text: "Do not specify a marriage year" },
        { value: "auto", text: "Set automatically based on source" },
        { value: "exact", text: "Exact year only" },
        { value: 1, text: "+/- 1 years" },
        { value: 2, text: "+/- 2 years" },
        { value: 5, text: "+/- 5 years" },
        { value: 10, text: "+/- 10 years" },
      ],
      defaultValue: "auto",
    },
    {
      optionName: "residenceYearExactness",
      type: "select",
      label: "Search exactness to use for residence year",
      values: [
        { value: "none", text: "Do not specify a residence year" },
        { value: "auto", text: "Set automatically based on source" },
        { value: "exact", text: "Exact year only" },
        { value: 1, text: "+/- 1 years" },
        { value: 2, text: "+/- 2 years" },
        { value: 5, text: "+/- 5 years" },
        { value: 10, text: "+/- 10 years" },
      ],
      defaultValue: "auto",
    },
    {
      optionName: "genderSearchTerm",
      type: "checkbox",
      label:
        "When not searching a specific collection should the sex be specified (can exclude results with no gender specified)",
      defaultValue: false,
      unitTestValue: true,
    },
  ],
};

const citationOptionsGroup = {
  category: "citation",
  subcategory: "fs",
  tab: "citation",
  subsection: "fs",
  options: [
    {
      optionName: "sourceRef",
      type: "select",
      label: "Build source reference",
      values: [
        { value: "record", text: "From record data" },
        {
          value: "fsCitationShort",
          text: "Reuse & abbreviate reference from citation on FamilySearch page",
        },
        {
          value: "fsCitationLong",
          text: "Reuse full reference from citation on FamilySearch page",
        },
      ],
      defaultValue: "fsCitationShort",
    },
    {
      optionName: "dataStyle",
      type: "select",
      label: "Include record data at end of citation as",
      values: [
        { value: "none", text: "Do not include data" },
        {
          value: "string",
          text: "Sentence (fall back to list if no sentence)",
        },
        { value: "list", text: "List of field names/values" },
        { value: "table", text: "Table of field names/values" },
        {
          value: "fsCitation",
          text: "Reuse parts of the citation on the FamilySearch page",
        },
      ],
      defaultValue: "string",
    },
    /* decided to remove external links 31 Jan 2024 because they can make bad links
    {
      optionName: "includeExternalImageLink",
      type: "checkbox",
      label: "Include a link to an external image if available",
      defaultValue: true,
    },
    {
      optionName: "subscriptionRequired",
      type: "select",
      label: "Indicate that a subscription is required with FMP link",
      values: [
        { value: "none", text: "Do not add any such indication" },
        {
          value: "subscriptionRequired",
          text: 'Include the text "subscription required"',
        },
        {
          value: "requiresSubscription",
          text: 'Include the text "requires subscription"',
        },
        { value: "dollar", text: 'Include the text "$"' },
        { value: "paywall", text: 'Include the text "paywall"' },
      ],
      defaultValue: "none",
      unitTestValue: "subscriptionRequired",
    },
    */
  ],
};

const buildAllCitationsOptionsGroup = {
  category: "buildAll",
  subcategory: "fs",
  tab: "buildAll",
  subsection: "fs",
  options: [
    {
      optionName: "citationType",
      type: "select",
      label: "Type of citations to generate",
      values: [
        { value: "narrative", text: "Narrative plus inline citation" },
        { value: "inline", text: "Inline citation" },
        { value: "source", text: "Source citation" },
        { value: "fsSourceInfoInline", text: "Inline citation using text on FS Sources page only" },
        { value: "fsSourceInfoSource", text: "Source citation using text on FS Sources page only" },
      ],
      defaultValue: "narrative",
    },
    {
      optionName: "groupCitations",
      type: "checkbox",
      label: "Group Sourcer inline citations by fact and merge narratives",
      defaultValue: true,
    },
    {
      optionName: "includeNotes",
      type: "checkbox",
      label: "Include FS Source Notes when not using a full Sourcer citation",
      defaultValue: true,
    },
    {
      optionName: "excludeNonFsSources",
      type: "checkbox",
      label: "Exclude sources that do not have a valid link to a FamilySearch page",
      defaultValue: false,
      comment: "Note that sources that link to WikiTree are always excluded.",
    },
    {
      optionName: "excludeFsImageSources",
      type: "checkbox",
      label: "Exclude sources that reference a FamilySearch image page",
      defaultValue: false,
    },
    {
      optionName: "excludeOtherRoleSources",
      type: "checkbox",
      label:
        "For Sourcer style citations, exclude sources where the source person is not a primary person for the event",
      defaultValue: false,
      comment:
        "Be careful with this option because sometimes the wrong person in a source is connected to the profile.",
    },
    {
      optionName: "excludeRetiredSources",
      type: "select",
      label: "For Sourcer style citations, exclude sources that are marked as retired duplicate sources",
      values: [
        { value: "never", text: "Never" },
        { value: "ifDuplicate", text: "If the current source is also in source list" },
        { value: "always", text: "Always" },
      ],
      defaultValue: "ifDuplicate",
    },
    {
      optionName: "promptForSourceInfo",
      type: "checkbox",
      label:
        "When a source is encountered that doesn't have enough data for the citation type and options, prompt the user",
      defaultValue: true,
      comment:
        "If this is disabled please be careful to check the generated narratives for any incomplete ones as you will not be reminded automatically.",
    },
    {
      optionName: "promptForAlternateFieldValues",
      type: "checkbox",
      label: "When a source is encountered that has alternate field values, prompt the user to choose",
      defaultValue: false,
    },
    {
      optionName: "fetchSpeed",
      type: "select",
      label: "Fetch speed (faster has more risk of 429 errors)",
      values: [
        { value: "fast", text: "Fast" },
        { value: "medium", text: "Medium" },
        { value: "slow", text: "Slow" },
        { value: "verySlow", text: "Very slow" },
      ],
      defaultValue: "medium",
    },
  ],
};

const uiOptionsPageModBehaviourGroup = {
  category: "ui",
  subcategory: "fs",
  tab: "ui",
  subsection: "fs",
  subheading: "wtIconPageModBehaviour",

  options: [
    {
      optionName: "showProcessingIcon",
      type: "checkbox",
      label: "Show a processing icon while determining if a WikiTree usage icon should be shown",
      defaultValue: true,
    },
    {
      optionName: "animateProcessingIcon",
      type: "checkbox",
      label: "Animate the processing icon",
      defaultValue: true,
    },
    {
      optionName: "rightClickCopy",
      type: "checkbox",
      label: "Override right-click on icons to copy the wikiID or other relevant text",
      defaultValue: true,
    },
  ],
};

const uiOptionsPageModPersonPageLocationsGroup = {
  category: "ui",
  subcategory: "fs",
  tab: "ui",
  subsection: "fs",
  subheading: "wtIconPageModPersonPageLocations",
  options: [
    {
      optionName: "personShowWtIconH1",
      type: "checkbox",
      label: "Show icon next to top-level heading",
      defaultValue: true,
    },
    {
      optionName: "personShowWtIconH1BackLink",
      type: "checkbox",
      label: "In icon next to top-level heading, indicate if there are links back to WT",
      defaultValue: true,
    },
    {
      optionName: "personShowWtIconH1SourceRef",
      type: "checkbox",
      label:
        "In icon next to top-level heading, indicate if there are attached sources that are used on WT (requires fetches)",
      defaultValue: true,
    },
    {
      optionName: "personDetailsShowWtIconFamily",
      type: "checkbox",
      label: "On 'Details' pages show icons for family members",
      defaultValue: true,
    },
    {
      optionName: "personSourcesShowWtIconOnSourceRow",
      type: "checkbox",
      label: "On 'Sources' pages show icons for source rows",
      defaultValue: true,
    },
    {
      optionName: "personAboutShowWtIconFamily",
      type: "checkbox",
      label: "On 'About' pages show icons for family members",
      defaultValue: true,
    },
    {
      optionName: "personShowWtIconFamilyBackLink",
      type: "checkbox",
      label: "In icons for family members, indicate if there are links back to WT (requires fetches)",
      defaultValue: true,
    },
    {
      optionName: "personShowWtIconFamilySourceRef",
      type: "checkbox",
      label:
        "In icons for family members, indicate if there are attached sources that are used on WT (requires fetches)",
      defaultValue: true,
    },
  ],
};

const uiOptionsPageModRecordPageLocationsGroup = {
  category: "ui",
  subcategory: "fs",
  tab: "ui",
  subsection: "fs",
  subheading: "wtIconPageModRecordPageLocations",
  options: [
    {
      optionName: "recordShowWtIconH1",
      type: "checkbox",
      label: "Show icon next to top-level heading",
      defaultValue: true,
    },
    {
      optionName: "recordShowWtIconH1ExternalSource",
      type: "checkbox",
      label:
        "In icon next to top-level heading, if record references an external source, indicate if they are used on WT (requires fetches)",
      defaultValue: true,
    },
    {
      optionName: "recordShowWtIconOtherPeople",
      type: "checkbox",
      label: "Show icon for other people in record",
      defaultValue: true,
    },
    {
      optionName: "recordShowWtIconAttached",
      type: "checkbox",
      label: "Show icon for people record is attached to",
      defaultValue: true,
    },
    {
      optionName: "recordShowWtIconSimilarRecords",
      type: "checkbox",
      label: "Show icon for 'Similar Records'",
      defaultValue: true,
    },
    {
      optionName: "recordShowWtIconSimilarRecordsAttached",
      type: "checkbox",
      label: "Show icon for people 'Similar Records' are attached to",
      defaultValue: true,
    },
    {
      optionName: "recordShowWtIconForPersonBackLink",
      type: "checkbox",
      label: "In icons for other people in FS tree, indicate if there are links back to WT (requires fetches)",
      defaultValue: true,
    },
    {
      optionName: "recordShowWtIconForPersonSourceRef",
      type: "checkbox",
      label:
        "In icons for other people in FS tree, indicate if there are attached sources that are used on WT (requires fetches)",
      defaultValue: true,
    },
  ],
};

const uiOptionsPageModImagePageLocationsGroup = {
  category: "ui",
  subcategory: "fs",
  tab: "ui",
  subsection: "fs",
  subheading: "wtIconPageModImagePageLocations",
  options: [
    {
      optionName: "imageShowWtIconH1",
      type: "checkbox",
      label: "Show icon next to top-level heading",
      defaultValue: true,
    },
    {
      optionName: "imageShowWtIconSidebar",
      type: "checkbox",
      label: "Show icon next to names in sidebar",
      defaultValue: true,
    },
    {
      optionName: "imageShowWtIconPeopleBackLink",
      type: "checkbox",
      label: "In icon next to names in sidebar, indicate if there are links back to WT (requires fetches)",
      defaultValue: true,
    },
    {
      optionName: "imageShowWtIconPeopleSourceRef",
      type: "checkbox",
      label:
        "In icon next to names in sidebar, indicate if there are attached sources that are used on WT (requires fetches)",
      defaultValue: true,
    },
  ],
};

const uiOptionsPageModPedigreeLandscapeLocationsGroup = {
  category: "ui",
  subcategory: "fs",
  tab: "ui",
  subsection: "fs",
  subheading: "wtIconPageModPedigreeLandscapeLocations",
  options: [
    {
      optionName: "pedigreeLandscapeShowWtIcon",
      type: "checkbox",
      label: "Show icon next to names",
      defaultValue: true,
    },
    {
      optionName: "pedigreeLandscapeShowWtIconSidebar",
      type: "checkbox",
      label: "Show icon next to name in sidebar",
      defaultValue: true,
    },
    {
      optionName: "pedigreeLandscapeShowWtIconPeopleBackLink",
      type: "checkbox",
      label: "For links to people, indicate if there are links back to WT (requires fetches)",
      defaultValue: true,
    },
    {
      optionName: "pedigreeLandscapeShowWtIconPeopleSourceRef",
      type: "checkbox",
      label: "For links to people, indicate if there are attached sources that are used on WT (requires fetches)",
      defaultValue: true,
    },
  ],
};

const uiOptionsPageModPedigreePortraitLocationsGroup = {
  category: "ui",
  subcategory: "fs",
  tab: "ui",
  subsection: "fs",
  subheading: "wtIconPageModPedigreePortraitLocations",
  options: [
    {
      optionName: "pedigreePortraitShowWtIcon",
      type: "checkbox",
      label: "Show icon next to names",
      defaultValue: true,
    },
    {
      optionName: "pedigreePortraitShowWtIconSidebar",
      type: "checkbox",
      label: "Show icon next to name in sidebar",
      defaultValue: true,
    },
    {
      optionName: "pedigreePortraitShowWtIconPeopleBackLink",
      type: "checkbox",
      label: "For links to people, indicate if there are links back to WT (requires fetches)",
      defaultValue: true,
    },
    {
      optionName: "pedigreePortraitShowWtIconPeopleSourceRef",
      type: "checkbox",
      label: "For links to people, indicate if there are attached sources that are used on WT (requires fetches)",
      defaultValue: true,
    },
  ],
};

const uiOptionsPageModSearchLocationsGroup = {
  category: "ui",
  subcategory: "fs",
  tab: "ui",
  subsection: "fs",
  subheading: "wtIconPageModSearchLocations",
  options: [
    {
      optionName: "searchResultsShowWtIconResultRow",
      type: "checkbox",
      label: "Show icons on result rows",
      defaultValue: true,
    },
    {
      optionName: "searchResultsShowWtIconPersonInTree",
      type: "checkbox",
      label: "Show icon on suggested person in family tree",
      defaultValue: true,
    },
    {
      optionName: "searchResultsShowWtIconSidebar",
      type: "checkbox",
      label: "Show icon on name in sidebar",
      defaultValue: true,
    },
    {
      optionName: "searchResultsShowWtIconPersonInTreeBackLink",
      type: "checkbox",
      label: "For links to people, indicate if there are links back to WT (requires fetches)",
      defaultValue: true,
    },
    {
      optionName: "searchResultsShowWtIconPersonInTreeSourceRef",
      type: "checkbox",
      label: "For links to people, indicate if there are attached sources that are used on WT (requires fetches)",
      defaultValue: true,
    },
  ],
};

registerSubsectionForOptions("search", "fs", "FamilySearch");
registerSiteSearchPopupOptionsGroup("fs");
registerSubheadingForOptions("search", "fs", "parameters", "Search Parameters");
registerOptionsGroup(searchOptionsGroup);

registerOptionsGroup(citationOptionsGroup);
registerSubsectionForOptions("citation", "fs", "FamilySearch");

registerSubsectionForOptions(
  "buildAll",
  "fs",
  "FamilySearch",
  "NOTE: Some FamilySearch profiles have many incorrect sources - please check the generated citations."
);
registerOptionsGroup(buildAllCitationsOptionsGroup);

registerSubsectionForOptions("ui", "fs", "FamilySearch");
registerSubheadingForOptions(
  "ui",
  "fs",
  "wtIconPageModBehaviour",
  "Page Modifications for WikiTree usage icons (behaviour)"
);
registerOptionsGroup(uiOptionsPageModBehaviourGroup);

registerSubheadingForOptions(
  "ui",
  "fs",
  "wtIconPageModPersonPageLocations",
  "Page Modifications for WikiTree usage icons (Person page locations)"
);
registerOptionsGroup(uiOptionsPageModPersonPageLocationsGroup);

registerSubheadingForOptions(
  "ui",
  "fs",
  "wtIconPageModRecordPageLocations",
  "Page Modifications for WikiTree usage icons (Record page locations)"
);
registerOptionsGroup(uiOptionsPageModRecordPageLocationsGroup);

registerSubheadingForOptions(
  "ui",
  "fs",
  "wtIconPageModImagePageLocations",
  "Page Modifications for WikiTree usage icons (Image page locations)"
);
registerOptionsGroup(uiOptionsPageModImagePageLocationsGroup);

registerSubheadingForOptions(
  "ui",
  "fs",
  "wtIconPageModPedigreeLandscapeLocations",
  "Page Modifications for WikiTree usage icons (Pedigree landscape tree page locations)"
);
registerOptionsGroup(uiOptionsPageModPedigreeLandscapeLocationsGroup);

registerSubheadingForOptions(
  "ui",
  "fs",
  "wtIconPageModPedigreePortraitLocations",
  "Page Modifications for WikiTree usage icons (Pedigree portrait tree page locations)"
);
registerOptionsGroup(uiOptionsPageModPedigreePortraitLocationsGroup);

registerSubheadingForOptions(
  "ui",
  "fs",
  "wtIconPageModSearchLocations",
  "Page Modifications for WikiTree usage icons (Search Results page locations)"
);
registerOptionsGroup(uiOptionsPageModSearchLocationsGroup);
