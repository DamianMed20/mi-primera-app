const { getDefaultConfig } = require('expo/metro-config');

const config = getDefaultConfig(__dirname);

// ✅ Agregar soporte para archivos .glb y .gltf
config.resolver.assetExts = [
  ...config.resolver.assetExts,
  'glb',
  'gltf',
];

module.exports = config;