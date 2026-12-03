import { startOkrenaHealthServiceWorker } from "@okrenahealth/pwa/service-worker";
import { WEB_APP_CONFIGURATION } from "~/config/web-app";

startOkrenaHealthServiceWorker({
  offlinePagePath: WEB_APP_CONFIGURATION.offlinePagePath,
  keepPagesForOffline: WEB_APP_CONFIGURATION.keepPagesForOffline,
});
