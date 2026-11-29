/* global require, module, __dirname */
const { getDefaultConfig } = require("expo/metro-config");
const { resolve } = require("node:path");

const config = getDefaultConfig(__dirname);
config.watchFolders = [
  ...config.watchFolders,
  resolve(__dirname, "../../assets/branding"),
];
const defaultBlocks = config.resolver.blockList;
config.resolver.blockList = [
  ...(Array.isArray(defaultBlocks)
    ? defaultBlocks
    : defaultBlocks
      ? [defaultBlocks]
      : []),
  /[/\\]android[/\\](?:\.cxx|build)(?:[/\\]|$)/,
  /[/\\]android[/\\]app[/\\](?:\.cxx|build)(?:[/\\]|$)/,
];
module.exports = config;
