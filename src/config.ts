/**
 * HubSpot Forms API field names for the Government AI Navigator report form.
 *
 * These internal names are inferred from the visible labels on the live form
 * (portal 24211389, form 172f7965-64e6-448f-b7c9-090efd3722e6). They are
 * unconfirmed. Woz or AV must confirm them in HubSpot before merge, or after
 * one test submit on a preview. A wrong name makes the API reject the submit.
 *
 * Do not duplicate these strings in the form component. Read them from here.
 */
export const HUBSPOT_FIELD_NAMES = {
  firstName: "firstname",
  lastName: "lastname",
  email: "email",
} as const;

export const HUBSPOT_PORTAL_ID = "24211389";
export const HUBSPOT_FORM_ID = "172f7965-64e6-448f-b7c9-090efd3722e6";

export const HUBSPOT_SUBMIT_URL =
  `https://api.hsforms.com/submissions/v3/integration/submit/${HUBSPOT_PORTAL_ID}/${HUBSPOT_FORM_ID}`;

export const REPORT_EMAIL = "av@averoadvisors.com";

export const GA_MEASUREMENT_ID = "G-EVM3WEX15K";
