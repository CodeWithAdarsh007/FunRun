/* global require, module, __dirname */
const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);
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
