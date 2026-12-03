import { fileURLToPath } from "node:url";
import { withOkrenaHealthPwa } from "@okrenahealth/pwa/next-config";
import {
  createHealthScheduleApiRewritesFromEnvironment,
  createPlatformApiRewritesFromEnvironment,
} from "@okrenahealth/platform-api/next-config";
import { getHealthScheduleApiBrowserAddress } from "@okrenahealth/config/platform-api-environment";

const NO_STORE_HEADERS = [{ key: "Cache-Control", value: "no-store" }];
const healthScheduleApiAddress = getHealthScheduleApiBrowserAddress();

const nextConfiguration = {
  reactStrictMode: true,
  rewrites() {
    return [
      ...createPlatformApiRewritesFromEnvironment(),
      ...createHealthScheduleApiRewritesFromEnvironment(),
    ];
  },
  headers() {
    return [
      { source: "/v1/:path*", headers: NO_STORE_HEADERS },
      ...(healthScheduleApiAddress.startsWith("/")
        ? [
            {
              source: `${healthScheduleApiAddress}/v1/:path*`,
              headers: NO_STORE_HEADERS,
            },
          ]
        : []),
    ];
  },
  output: "standalone",
  outputFileTracingRoot: fileURLToPath(new URL("../..", import.meta.url)),
  transpilePackages: [
    "@okrenahealth/config",
    "@okrenahealth/ui",
    "@okrenahealth/icons",
    "@okrenahealth/platform-api",
    "@okrenahealth/pwa",
  ],
  typescript: {
    ignoreBuildErrors: false,
  },
};

export default withOkrenaHealthPwa(nextConfiguration);
