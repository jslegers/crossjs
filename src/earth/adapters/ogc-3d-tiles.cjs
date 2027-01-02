'use strict';

/**
 * Minimal, renderer-neutral OGC 3D Tiles node normalizer.
 * Spatial conversion is deliberately injected so CRS/axis/unit conversion
 * remains explicit and owned by the geodesy boundary.
 */

class Earth3DTilesAdapterError extends Error {
  constructor(code, message, details) {
    super(message);
    this.name = 'Earth3DTilesAdapterError';
    this.code = code;
    if (details !== undefined) this.details = details;
  }
}

function fail(code, message, details) {
  throw new Earth3DTilesAdapterError(code, message, details);
}

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function createOgc3DTilesAdapter(options = {}) {
  if (typeof options.mapBoundingVolume !== 'function') {
    fail('EARTH_3DTILES_MISSING_VOLUME_MAPPER',
      'A CRS-aware mapBoundingVolume function is required.');
  }

  const mapVolume = (volume, context) => {
    if (!isRecord(volume)) fail('EARTH_3DTILES_INVALID_VOLUME', 'A tile bounding volume must be an object.', context);
    const kinds = ['region', 'box', 'sphere'].filter(key => Object.prototype.hasOwnProperty.call(volume, key));
    if (kinds.length !== 1) {
      fail('EARTH_3DTILES_INVALID_VOLUME', 'A bounding volume must contain exactly one supported region, box or sphere member.', context);
    }
    const mapped = options.mapBoundingVolume(volume, context);
    if (!isRecord(mapped) || !['bounds', 'sphere', 'oriented-box'].includes(mapped.kind)) {
      fail('EARTH_3DTILES_INVALID_VOLUME_MAPPING', 'The volume mapper must return an EarthSpatialVolume variant.', context);
    }
    return mapped;
  };

  function normalizeTile(tile, tileId, inheritedRefinement) {
    if (!isRecord(tile)) fail('EARTH_3DTILES_INVALID_TILE', 'A tile must be an object.');
    if (tile.transform !== undefined) {
      fail('EARTH_3DTILES_UNSUPPORTED_TRANSFORM', 'Tile transforms are not represented by the current Earth scene-tile contract.', { tileId });
    }
    if (tile.viewerRequestVolume !== undefined) {
      fail('EARTH_3DTILES_UNSUPPORTED_VIEWER_REQUEST_VOLUME', 'Viewer request volumes are not represented by the current Earth scene-tile contract.', { tileId });
    }
    if (typeof tile.geometricError !== 'number' || !Number.isFinite(tile.geometricError) || tile.geometricError < 0) {
      fail('EARTH_3DTILES_INVALID_GEOMETRIC_ERROR', 'geometricError must be a finite non-negative number in metres.', { tileId });
    }
    let refinement = inheritedRefinement;
    if (tile.refine !== undefined) {
      if (tile.refine !== 'ADD' && tile.refine !== 'REPLACE') {
        fail('EARTH_3DTILES_INVALID_REFINEMENT', 'refine must be ADD or REPLACE.', { tileId, value: tile.refine });
      }
      refinement = tile.refine === 'ADD' ? 'add' : 'replace';
    }
    if (refinement !== 'add' && refinement !== 'replace') {
      fail('EARTH_3DTILES_REFINEMENT_CONTEXT_REQUIRED', 'A child without an explicit refine value requires its parent refinement.');
    }

    if (tile.contents !== undefined && tile.content !== undefined) {
      fail('EARTH_3DTILES_CONTENT_FIELDS_CONFLICT', 'content and contents are mutually exclusive.', { tileId });
    }
    const contents = tile.contents !== undefined
      ? tile.contents
      : (tile.content === undefined ? [] : [tile.content]);
    if (!Array.isArray(contents) || (tile.contents !== undefined && contents.length === 0)) fail('EARTH_3DTILES_INVALID_CONTENTS', 'Tile contents must be a non-empty array when contents is declared, or a single content object.', { tileId });
    const normalizedContents = contents.map((content, index) => {
      if (!isRecord(content)) fail('EARTH_3DTILES_INVALID_CONTENT', 'Each content entry must be an object.', { tileId, index });
      const uri = content.uri || content.url;
      if (typeof uri !== 'string' || uri.length === 0) {
        fail('EARTH_3DTILES_INVALID_CONTENT_URI', 'Each content entry must declare a non-empty uri or url.', { tileId, index });
      }
      const descriptor = {
        id: tileId + '#content-' + index,
        uri
      };
      if (typeof content.mimeType === 'string') descriptor.mediaType = content.mimeType;
      else if (typeof content.mediaType === 'string') descriptor.mediaType = content.mediaType;
      if (content.boundingVolume !== undefined) {
        descriptor.bounds = mapVolume(content.boundingVolume, { tileId, contentIndex: index, scope: 'content' });
      }
      return descriptor;
    });

    const children = tile.children === undefined ? [] : tile.children;
    if (!Array.isArray(children)) fail('EARTH_3DTILES_INVALID_CHILDREN', 'Tile children must be an array.', { tileId });
    const childIds = children.map((child, index) => {
      if (!isRecord(child)) fail('EARTH_3DTILES_INVALID_CHILD', 'Each child tile must be an object.', { tileId, index });
      return tileId + '/' + index;
    });

    return {
      id: tileId,
      bounds: mapVolume(tile.boundingVolume, { tileId, scope: 'tile' }),
      geometricError: tile.geometricError,
      geometricErrorUnit: 'metre',
      ...(refinement ? { refinement } : {}),
      ...(childIds.length ? { children: childIds } : {}),
      contents: normalizedContents
    };
  }

  return Object.freeze({
    normalizeRoot(tileset) {
      if (!isRecord(tileset) || !isRecord(tileset.root)) {
        fail('EARTH_3DTILES_INVALID_TILESET', 'A tileset must contain a root tile.');
      }
      if (tileset.root.refine !== 'ADD' && tileset.root.refine !== 'REPLACE') {
        fail('EARTH_3DTILES_ROOT_REFINEMENT_REQUIRED', 'The root tile must declare ADD or REPLACE refinement.');
      }
      if (tileset.root.implicitTiling !== undefined) {
        fail('EARTH_3DTILES_UNSUPPORTED_IMPLICIT_TILING', 'Implicit tiling and subtree availability are not represented by the current Earth scene-tile contract.');
      }
      return normalizeTile(tileset.root, 'root', undefined);
    },
    normalizeChild(tile, parentId, childIndex, inheritedRefinement) {
      if (!Number.isInteger(childIndex) || childIndex < 0) {
        fail('EARTH_3DTILES_INVALID_CHILD_INDEX', 'childIndex must be a non-negative integer.');
      }
      return normalizeTile(tile, parentId + '/' + childIndex, inheritedRefinement);
    }
  });
}

module.exports = { Earth3DTilesAdapterError, createOgc3DTilesAdapter };
