'use strict';

class Earth3DTilesMetadataError extends Error {
  constructor(code, message, details) {
    super(message);
    this.name = 'Earth3DTilesMetadataError';
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}
function normalizeOgcFeatureIdentity(contentId, featureIdSetId, featureId) {
  if (typeof contentId !== 'string' || contentId.length === 0 ||
      typeof featureIdSetId !== 'string' || featureIdSetId.length === 0) {
    throw new Earth3DTilesMetadataError('EARTH_3DTILES_INVALID_FEATURE_IDENTITY',
      'Feature identity requires non-empty content and feature-ID-set identifiers.');
  }
  if (!((typeof featureId === 'string' && featureId.length > 0) ||
        (typeof featureId === 'number' && Number.isSafeInteger(featureId) && featureId >= 0))) {
    throw new Earth3DTilesMetadataError('EARTH_3DTILES_INVALID_FEATURE_IDENTITY',
      'Feature ID must be a non-empty string or non-negative safe integer.');
  }
  return Object.freeze({ contentId, featureIdSetId, featureId });
}
function normalizeOgcFeatureReference(contentId, featureIdSetId, featureId, metadata) {
  const identity = normalizeOgcFeatureIdentity(contentId, featureIdSetId, featureId);
  if (metadata !== undefined && (!metadata || typeof metadata.class !== 'string' ||
      !metadata.properties || typeof metadata.properties !== 'object' || Array.isArray(metadata.properties))) {
    throw new Earth3DTilesMetadataError('EARTH_3DTILES_INVALID_FEATURE_METADATA',
      'Feature metadata requires a class identifier and properties object.');
  }
  const normalizedMetadata = metadata === undefined ? undefined : {
    classId: metadata.class,
    properties: JSON.parse(JSON.stringify(metadata.properties)),
    ...(metadata.extensions !== undefined ? { extensions: JSON.parse(JSON.stringify(metadata.extensions)) } : {}),
    ...(metadata.extras !== undefined ? { extras: JSON.parse(JSON.stringify(metadata.extras)) } : {})
  };
  return Object.freeze({ identity, ...(normalizedMetadata ? { metadata: normalizedMetadata } : {}) });
}
module.exports = {
  Earth3DTilesMetadataError,
  normalizeOgcFeatureIdentity,
  normalizeOgcFeatureReference
};
