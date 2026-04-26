module.exports = {
  preset: "ts-jest",
  testMatch: ["**/*.test.ts"],
  reporters: [
    "default",

    [
      "jest-html-reporter",
      {
        pageTitle: "Test Report",
        includeFailureMsg: true,
        sort: "status:passed,failed,pending",
      },
    ],
  ],
  testPathIgnorePatterns: ['/tests/shared.ts']
};