/** @type {import('ts-jest').JestConfigWithTsJest} **/
module.exports = {
    testEnvironment: 'node',
    transform: {
      '^.+.tsx?$': ['ts-jest', {}],
    },
    testMatch: ['<rootDir>/tests/*.ts'],
    // // Indicates whether the coverage information should be collected while executing the test
    // collectCoverage: true,
  
    // // An array of glob patterns indicating a set of files for which coverage information should be collected
    // collectCoverageFrom: ['src/bzl/*.ts'],
  
    // // The directory where Jest should output its coverage files
    // coverageDirectory: 'testsCoverage',
  
    // // An array of regexp pattern strings used to skip coverage collection
    // coveragePathIgnorePatterns: [
    //   "/node_modules/"
    // ],
  
    // // Indicates which provider should be used to instrument code for coverage
    // coverageProvider: "v8",
  
    // // A list of reporter names that Jest uses when writing coverage reports
    // // coverageReporters: [
    // //   "json",
    // //   "text",
    // //   "lcov",
    // //   "clover"
    // // ],
  
    // // An object that configures minimum threshold enforcement for coverage results
    // coverageThreshold: {
    //   global: {
    //     branches: 100,
    //     functions: 100,
    //     lines: 100,
    //     statements: 100
    //   }
    // }
};