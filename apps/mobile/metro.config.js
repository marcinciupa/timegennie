// Two files are read straight from their one source, so Metro also watches their folders: the Blog tab's stop pages
// (apps/web/src/stopPages.ts) and the picture shapes (apps/app/src/lib/eras/formats.ts). Nothing else outside
// apps/mobile is read.
const path = require('path');
const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);
config.watchFolders = [path.resolve(__dirname, '../web/src'), path.resolve(__dirname, '../app/src/lib/eras')];
module.exports = config;
