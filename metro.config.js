const { getDefaultConfig } = require("expo/metro-config");

/** @type {import('expo/metro-config').MetroConfig} */
const config = getDefaultConfig(__dirname);

// Add support for .ass subtitle files
config.resolver.assetExts.push("ass");

module.exports = config;
