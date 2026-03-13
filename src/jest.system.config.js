export default {
  rootDir: ".",
  testEnvironment: "node",
  testMatch: ["**/*.test.js"],

  moduleDirectories: [
    "node_modules",
    "../node_modules",
    "../backend01/node_modules",
    "../backend02/node_modules",
    "../api/node_modules"
  ],

  testMatch: ["<rootDir>/tests-system/**/*.test.js"],

  moduleNameMapper: {
    "^@backend01/(.*)$": "<rootDir>/backend01/src/$1"
  },

  setupFilesAfterEnv: ["<rootDir>/jest.setup.js"],

  transform: {},

  // Timeout global para todos os testes
  testTimeout: 60000,

  // Detectar handles abertos
  detectOpenHandles: true,

  // Forçar saída após os testes
  forceExit: true
};