import { afterEach, describe, expect, it, vi as mockUtilities } from "vitest";
import {
  getHealthScheduleApplicationAddress,
  getOrganizationHubAddress,
} from "@okrenahealth/config/environment";
import { getPlatformApiBrowserAddress } from "@okrenahealth/config/platform-api-environment";
import {
  createHealthScheduleApiRewritesFromEnvironment,
  createPlatformApiRewrites,
  createPlatformApiRewritesFromEnvironment,
  createProductApiRewrites,
} from "../../../next-config.mjs";
import {
  validatePlatformApiAddress,
  validateProductApiAddress,
} from "../config/api-address";

const API_ORIGIN = "https://healthalyst-platform-api-dev.onrender.com";

describe("API addresses and transparent /v1 proxy", () => {
  it.each(["/", API_ORIGIN, "http://localhost:3000"])(
    "accepts a configured browser origin: %s",
    (address) => {
      expect(validatePlatformApiAddress(address)).toBe(address);
    }
  );

  it.each([
    undefined,
    "",
    "/api/platform",
    "//api.example.test",
    "https://api.example.test/v1",
    "http://api.example.test",
    "https://user:password@api.example.test",
    "https://api.example.test?token=value",
    "https://api.example.test#fragment",
  ])("rejects an invalid browser address: %s", (address) => {
    expect(() => validatePlatformApiAddress(address)).toThrow();
  });

  it("preserves the API paths and cookie path with a fixed upstream origin", () => {
    expect(
      createPlatformApiRewrites({
        browserAddress: "/",
        upstreamAddress: API_ORIGIN,
      })
    ).toEqual([
      { source: "/v1/:path*", destination: `${API_ORIGIN}/v1/:path*` },
    ]);
  });

  it("does not add a proxy when a same-site API is called directly", () => {
    expect(
      createPlatformApiRewrites({
        browserAddress: "https://platform-api.dev.okrenahealth.com",
      })
    ).toEqual([]);
  });

  it("rejects a missing proxy target instead of selecting a different backend", () => {
    expect(() => createPlatformApiRewrites({ browserAddress: "/" })).toThrow(
      "OKRENA_HEALTH_PLATFORM_API_URL"
    );
  });

  it.each([
    "http://untrusted.example.test",
    "https://api.example.test/v1",
    "https://user:password@api.example.test",
  ])("rejects an invalid proxy target: %s", (upstreamAddress) => {
    expect(() =>
      createPlatformApiRewrites({ browserAddress: "/", upstreamAddress })
    ).toThrow();
  });
});

const PRODUCT_API_ORIGIN =
  "https://healthalyst-healthschedule-api-dev.onrender.com";
const PRODUCT_VARIABLE_NAMES = {
  browserVariableName: "NEXT_PUBLIC_OKRENA_HEALTH_HEALTH_SCHEDULE_API_URL",
  upstreamVariableName: "OKRENA_HEALTH_HEALTH_SCHEDULE_API_URL",
};

describe("Product API addresses and proxy", () => {
  it.each([
    "/health-schedule-api",
    PRODUCT_API_ORIGIN,
    "http://localhost:4000",
  ])("accepts a product API origin or proxy path: %s", (address) => {
    expect(validateProductApiAddress(address)).toBe(address);
  });

  it.each([
    undefined,
    "",
    "/",
    "/v1",
    "/health-schedule-api/",
    "/health/schedule",
    "/Health-Schedule",
    "//api.example.test",
    "https://api.example.test/v1",
    "http://api.example.test",
  ])("rejects an invalid product API address: %s", (address) => {
    expect(() => validateProductApiAddress(address)).toThrow();
  });

  it("proxies the product's /v1 paths from the app's own origin", () => {
    expect(
      createProductApiRewrites({
        browserAddress: "/health-schedule-api",
        upstreamAddress: PRODUCT_API_ORIGIN,
        ...PRODUCT_VARIABLE_NAMES,
      })
    ).toEqual([
      {
        source: "/health-schedule-api/v1/:path*",
        destination: `${PRODUCT_API_ORIGIN}/v1/:path*`,
      },
    ]);
  });

  it("does not add a proxy when the product API is called directly", () => {
    expect(
      createProductApiRewrites({
        browserAddress: PRODUCT_API_ORIGIN,
        ...PRODUCT_VARIABLE_NAMES,
      })
    ).toEqual([]);
  });

  it("names the missing proxy target", () => {
    expect(() =>
      createProductApiRewrites({
        browserAddress: "/health-schedule-api",
        ...PRODUCT_VARIABLE_NAMES,
      })
    ).toThrow("OKRENA_HEALTH_HEALTH_SCHEDULE_API_URL");
  });

  it("rejects an insecure proxy target", () => {
    expect(() =>
      createProductApiRewrites({
        browserAddress: "/health-schedule-api",
        upstreamAddress: "http://untrusted.example.test",
        ...PRODUCT_VARIABLE_NAMES,
      })
    ).toThrow("OKRENA_HEALTH_HEALTH_SCHEDULE_API_URL");
  });
});

describe("Renamed environment variables", () => {
  afterEach(() => {
    mockUtilities.unstubAllEnvs();
  });

  it("reads the Okrena Health name before the HealthAlyst name", () => {
    mockUtilities.stubEnv("NEXT_PUBLIC_OKRENA_HEALTH_PLATFORM_API_URL", "/");
    mockUtilities.stubEnv(
      "NEXT_PUBLIC_HEALTHALYST_PLATFORM_API_URL",
      "https://legacy.example.test"
    );
    mockUtilities.stubEnv("OKRENA_HEALTH_PLATFORM_API_URL", API_ORIGIN);
    mockUtilities.stubEnv(
      "HEALTHALYST_PLATFORM_API_URL",
      "https://legacy.example.test"
    );

    expect(getPlatformApiBrowserAddress()).toBe("/");
    expect(createPlatformApiRewritesFromEnvironment()).toEqual([
      { source: "/v1/:path*", destination: `${API_ORIGIN}/v1/:path*` },
    ]);
  });

  it("falls back to the HealthAlyst names while deployments are renamed", () => {
    mockUtilities.stubEnv("NEXT_PUBLIC_OKRENA_HEALTH_PLATFORM_API_URL", "");
    mockUtilities.stubEnv("NEXT_PUBLIC_HEALTHALYST_PLATFORM_API_URL", "/");
    mockUtilities.stubEnv("OKRENA_HEALTH_PLATFORM_API_URL", "");
    mockUtilities.stubEnv("HEALTHALYST_PLATFORM_API_URL", API_ORIGIN);
    mockUtilities.stubEnv(
      "NEXT_PUBLIC_OKRENA_HEALTH_HEALTH_SCHEDULE_API_URL",
      ""
    );
    mockUtilities.stubEnv(
      "NEXT_PUBLIC_HEALTHALYST_HEALTH_SCHEDULE_API_URL",
      "/health-schedule-api"
    );
    mockUtilities.stubEnv("OKRENA_HEALTH_HEALTH_SCHEDULE_API_URL", "");
    mockUtilities.stubEnv(
      "HEALTHALYST_HEALTH_SCHEDULE_API_URL",
      PRODUCT_API_ORIGIN
    );
    mockUtilities.stubEnv("NEXT_PUBLIC_OKRENA_HEALTH_ORGANIZATION_APP_URL", "");
    mockUtilities.stubEnv(
      "NEXT_PUBLIC_HEALTHALYST_ORGANIZATION_APP_URL",
      "https://account.okrenahealth.com"
    );

    expect(createPlatformApiRewritesFromEnvironment()).toEqual([
      { source: "/v1/:path*", destination: `${API_ORIGIN}/v1/:path*` },
    ]);
    expect(createHealthScheduleApiRewritesFromEnvironment()).toEqual([
      {
        source: "/health-schedule-api/v1/:path*",
        destination: `${PRODUCT_API_ORIGIN}/v1/:path*`,
      },
    ]);
    expect(getOrganizationHubAddress()).toBe(
      "https://account.okrenahealth.com"
    );
  });

  it("names the Okrena Health variable when neither name is set", () => {
    mockUtilities.stubEnv("NEXT_PUBLIC_OKRENA_HEALTH_PLATFORM_API_URL", "");
    mockUtilities.stubEnv("NEXT_PUBLIC_HEALTHALYST_PLATFORM_API_URL", "");
    mockUtilities.stubEnv(
      "NEXT_PUBLIC_OKRENA_HEALTH_HEALTH_SCHEDULE_APP_URL",
      ""
    );
    mockUtilities.stubEnv(
      "NEXT_PUBLIC_HEALTHALYST_HEALTH_SCHEDULE_APP_URL",
      "http://insecure.example.test"
    );

    expect(() => getPlatformApiBrowserAddress()).toThrow(
      "NEXT_PUBLIC_OKRENA_HEALTH_PLATFORM_API_URL"
    );
    expect(() => getHealthScheduleApplicationAddress()).toThrow(
      "NEXT_PUBLIC_OKRENA_HEALTH_HEALTH_SCHEDULE_APP_URL"
    );
  });
});
