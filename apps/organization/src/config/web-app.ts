/**
 * The organisation hub is browser-only: it cannot be installed, but keeps a service
 * worker for its offline page and notices. It keeps no data on the device.
 */
export const WEB_APP_CONFIGURATION = {
  name: "Okrena Health organisation",
  /** Forest green; the browser's toolbar colour where it supports one. */
  themeColour: "#13301E",
  offlinePagePath: "/offline",
  /** Plain HTML with no JavaScript, so it works whatever failed to load. */
  offlinePage: {
    title: "You are offline",
    description:
      "This page needs a connection. Check your Wi-Fi or mobile data, then try again.",
    retryLabel: "Try again",
    colours: {
      primary: "#13301E",
      onPrimary: "#FFFFFF",
      text: "#1E2420",
      secondaryText: "#5F6B64",
      background: "#FFFFFF",
    },
  },
  keepPagesForOffline: false,
} as const;
