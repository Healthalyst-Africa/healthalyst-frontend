/* eslint-disable no-undef */
import { fileURLToPath } from "node:url";
import { withOkrenaHealthPwa } from "@okrenahealth/pwa/next-config";
import { createPlatformApiRewritesFromEnvironment } from "@okrenahealth/platform-api/next-config";

const nextConfiguration = {
  reactStrictMode: true,
  rewrites() {
    return createPlatformApiRewritesFromEnvironment();
  },
  headers() {
    return [
      {
        source: "/v1/:path*",
        headers: [{ key: "Cache-Control", value: "no-store" }],
      },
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
