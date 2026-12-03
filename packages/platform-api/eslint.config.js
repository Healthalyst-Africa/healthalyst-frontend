import baseConfiguration from "@okrenahealth/eslint-config/base";

const BROWSER_IMPORT_RESTRICTIONS = [
  {
    group: [
      "**/server",
      "**/server/**",
      "node:*",
      "@okrenahealth/platform-api/next-config",
    ],
    message:
      "Browser modules cannot import server configuration or Node.js dependencies.",
  },
  {
    group: [
      "**/components/**",
      "**/hooks/**",
      "**/apps/**",
      "@okrenahealth/organization",
      "@okrenahealth/health-schedule",
      "@okrenahealth/super-admin",
    ],
    message:
      "Platform transport must remain independent of application rendering and workflow hooks.",
  },
];

export default [
  ...baseConfiguration,
  {
    files: ["src/{authentication,browser,config}/**/*.{ts,tsx}"],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: BROWSER_IMPORT_RESTRICTIONS,
        },
      ],
    },
  },
  {
    files: [
      "src/{authentication,browser}/**/{config,schemas,types}/**/*.ts",
      "src/config/**/*.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            ...BROWSER_IMPORT_RESTRICTIONS,
            {
              group: ["**/services/**"],
              message:
                "Configuration, schemas and types cannot depend on request services.",
            },
          ],
        },
      ],
    },
  },
];
