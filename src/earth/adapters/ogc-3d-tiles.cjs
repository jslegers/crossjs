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
function normalizeMetadataEntity(value, context) {
  if (value === undefined) return undefined;
  if (!isRecord(value) || typeof value.class !== 'string' || value.class.length === 0 ||
      !isRecord(value.properties)) {
    fail('EARTH_3DTILES_INVALID_METADATA_ENTITY', 'Metadata entity requires a class identifier and properties object.', context);
  }
  return { classId: value.class, properties: JSON.parse(JSON.stringify(value.properties)), ...(value.extensions !== undefined ? { extensions: JSON.parse(JSON.stringify(value.extensions)) } : {}), ...(value.extras !== undefined ? { extras: JSON.parse(JSON.stringify(value.extras)) } : {}) };
}



function composeOgc3DTilesTransforms(parentWorld, local) {
  const valid = matrix => Array.isArray(matrix) && matrix.length === 16 && matrix.every(Number.isFinite);
  if (!valid(parentWorld) || !valid(local)) {
    fail('EARTH_3DTILES_INVALID_TRANSFORM', 'Transform composition requires two sixteen-value finite column-major matrices.');
  }
  const world = new Array(16);
  for (let column = 0; column < 4; column++) {
    for (let row = 0; row < 4; row++) {
      let value = 0;
      for (let k = 0; k < 4; k++) {
        value += parentWorld[k * 4 + row] * local[column * 4 + k];
      }
      world[column * 4 + row] = value;
    }
  }
  return world;
}

function isOgcViewerRequestAllowed(viewerRequestVolume, cameraPosition, containsPoint) {
  if (viewerRequestVolume === undefined) return true;
  if (cameraPosition === undefined || typeof containsPoint !== 'function') {
    fail('EARTH_3DTILES_VIEWER_REQUEST_CONTEXT_REQUIRED',
      'A camera position and CRS-aware point-in-volume predicate are required to evaluate a viewer request volume.');
  }
  const result = containsPoint(cameraPosition, viewerRequestVolume);
  if (typeof result !== 'boolean') {
    fail('EARTH_3DTILES_INVALID_VIEWER_REQUEST_RESULT', 'Point-in-volume predicate must return a boolean.');
  }
  return result;
}

function createOgc3DTilesVolumeMapper(options = {}) {
  const crs = options.regionCRS;
  if (!isRecord(crs) || crs.kind !== 'geographic' || !Array.isArray(crs.axes) || crs.axes.length !== 3) {
    fail('EARTH_3DTILES_INVALID_REGION_CRS', 'regionCRS must be a three-axis geographic CRS.');
  }
  const axisIndex = {};
  for (let i = 0; i < crs.axes.length; i++) {
    const axis = crs.axes[i];
    if (!axis || !['east', 'north', 'up'].includes(axis.direction) || axisIndex[axis.direction] !== undefined) {
      fail('EARTH_3DTILES_UNSUPPORTED_REGION_AXIS', 'regionCRS axes must uniquely identify east, north and up directions.');
    }
    axisIndex[axis.direction] = i;
  }
  for (const direction of ['east', 'north']) {
    if (!['radian', 'degree'].includes(crs.axes[axisIndex[direction]].unit)) {
      fail('EARTH_3DTILES_UNSUPPORTED_ANGULAR_UNIT', 'Both geographic horizontal axes must use radians or degrees.');
    }
  }
  if (!['metre', 'kilometre', 'foot'].includes(crs.axes[axisIndex.up].unit)) {
    fail('EARTH_3DTILES_UNSUPPORTED_LINEAR_UNIT', 'Vertical axis must use metre, kilometre or foot.');
  }
  const angular = (value, axis) => crs.axes[axis].unit === 'radian' ? value : value * 180 / Math.PI;
  const linear = (value, unit) => {
    if (unit === 'metre') return value;
    if (unit === 'kilometre') return value / 1000;
    if (unit === 'foot') return value * 3.280839895013123;
    fail('EARTH_3DTILES_UNSUPPORTED_LINEAR_UNIT', 'Vertical axis must use metre, kilometre or foot.');
  };

  return (volume, context = {}) => {
    if (!isRecord(volume)) fail('EARTH_3DTILES_INVALID_VOLUME', 'A spatial volume must be an object.', context);
    if (Object.prototype.hasOwnProperty.call(volume, 'region')) {
      const region = volume.region;
      if (!Array.isArray(region) || region.length !== 6 || !region.every(Number.isFinite)) {
        fail('EARTH_3DTILES_INVALID_REGION', 'A region must contain six finite values.', context);
      }
      const [west, south, east, north, minHeight, maxHeight] = region;
      if (west < -Math.PI || west > Math.PI || east < -Math.PI || east > Math.PI ||
          south < -Math.PI / 2 || north > Math.PI / 2 || south > north || minHeight > maxHeight) {
        fail('EARTH_3DTILES_INVALID_REGION', 'Region latitude and height bounds are invalid.', context);
      }
      const minimum = new Array(3);
      const maximum = new Array(3);
      const eastAxis = axisIndex.east, northAxis = axisIndex.north, upAxis = axisIndex.up;
      minimum[eastAxis] = angular(west, eastAxis);
      maximum[eastAxis] = angular(east, eastAxis);
      minimum[northAxis] = angular(south, northAxis);
      maximum[northAxis] = angular(north, northAxis);
      minimum[upAxis] = linear(minHeight, crs.axes[upAxis].unit);
      maximum[upAxis] = linear(maxHeight, crs.axes[upAxis].unit);
      return {
        kind: 'bounds',
        bounds: {
          minimum, maximum, crs,
          ...(west > east ? { wrapsAxes: [eastAxis] } : {})
        }
      };
    }
    if (Object.prototype.hasOwnProperty.call(volume, 'sphere')) {
      const sphere = volume.sphere;
      if (!Array.isArray(sphere) || sphere.length !== 4 || !sphere.every(Number.isFinite) || sphere[3] < 0) {
        fail('EARTH_3DTILES_INVALID_SPHERE', 'A sphere must contain a finite centre and non-negative radius.', context);
      }
    } else if (Object.prototype.hasOwnProperty.call(volume, 'box')) {
      if (!Array.isArray(volume.box) || volume.box.length !== 12 || !volume.box.every(Number.isFinite)) {
        fail('EARTH_3DTILES_INVALID_BOX', 'A box must contain twelve finite centre and half-axis values.', context);
      }
    }
    if (typeof options.mapCartesianVolume !== 'function') {
      fail('EARTH_3DTILES_CARTESIAN_VOLUME_MAPPER_REQUIRED',
        'Sphere and box conversion require an explicit Cartesian volume mapper.', context);
    }
    const mapped = options.mapCartesianVolume(volume, context);
    if (!isRecord(mapped) || !['sphere', 'oriented-box'].includes(mapped.kind)) {
      fail('EARTH_3DTILES_INVALID_VOLUME_MAPPING', 'Cartesian volume mapper must return sphere or oriented-box.', context);
    }
    return mapped;
  };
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

  let currentMetadataContext;
  const tileContentIndex = new Map();
  const tileWorldTransformIndex = new Map();
  const identityTransform = () => [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
  const contentKey = (tileId, contentId) => JSON.stringify([tileId, contentId]);

  function normalizeTile(tile, tileId, inheritedRefinement, transformRelativeTo, parentId) {
    if (!isRecord(tile)) fail('EARTH_3DTILES_INVALID_TILE', 'A tile must be an object.');
    let transform;
    let implicitTiling;
    let viewerRequestVolume;
    if (tile.transform !== undefined) {
      if (!Array.isArray(tile.transform) || tile.transform.length !== 16 || !tile.transform.every(Number.isFinite)) {
        fail('EARTH_3DTILES_INVALID_TRANSFORM', 'A tile transform must contain sixteen finite column-major values.', { tileId });
      }
      transform = { matrix: tile.transform.slice(), layout: 'column-major', relativeTo: transformRelativeTo };
    }
    if (tile.viewerRequestVolume !== undefined) {
      viewerRequestVolume = mapVolume(tile.viewerRequestVolume, { tileId, scope: 'viewer-request' });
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
      if (content.group !== undefined) {
        if (!Number.isSafeInteger(content.group) || content.group < 0) {
          fail('EARTH_3DTILES_INVALID_CONTENT_GROUP', 'Content group must be a non-negative integer.', { tileId, index });
        }
        descriptor.group = content.group;
      }
      const contentMetadata = normalizeMetadataEntity(content.metadata, { tileId, contentIndex: index });
      if (contentMetadata) descriptor.metadata = contentMetadata;
      if (currentMetadataContext && descriptor.group !== undefined && descriptor.group >= currentMetadataContext.groups.length) {
        fail('EARTH_3DTILES_CONTENT_GROUP_OUT_OF_RANGE', 'Content group index does not reference a declared tileset group.', { tileId, index, group: descriptor.group });
      }
      if (typeof content.mimeType === 'string') descriptor.mediaType = content.mimeType;
      else if (typeof content.mediaType === 'string') descriptor.mediaType = content.mediaType;
      if (content.boundingVolume !== undefined) {
        descriptor.bounds = mapVolume(content.boundingVolume, { tileId, contentIndex: index, scope: 'content' });
      }
      return descriptor;
    });

    if (tile.implicitTiling !== undefined) {
      const implicit = tile.implicitTiling;
      if (!isRecord(implicit) ||
          !['QUADTREE', 'OCTREE'].includes(implicit.subdivisionScheme) ||
          !Number.isSafeInteger(implicit.subtreeLevels) || implicit.subtreeLevels < 1 || implicit.subtreeLevels > 52 ||
          !Number.isSafeInteger(implicit.availableLevels) || implicit.availableLevels < 1 ||
          !isRecord(implicit.subtrees) ||
          typeof implicit.subtrees.uri !== 'string' || implicit.subtrees.uri.length === 0) {
        fail('EARTH_3DTILES_INVALID_IMPLICIT_TILING', 'Implicit tiling requires a valid subdivision scheme, availableLevels > 0 and subtreeLevels > 0 and a subtree URI template.', { tileId });
      }
      if (Object.prototype.hasOwnProperty.call(tile, 'children') ||
          Object.prototype.hasOwnProperty.call(tile, 'metadata') ||
          contents.some(content => Object.prototype.hasOwnProperty.call(content, 'boundingVolume')) ||
          Object.prototype.hasOwnProperty.call(tile.boundingVolume || {}, 'sphere')) {
        fail('EARTH_3DTILES_INVALID_IMPLICIT_ROOT', 'An implicit root omits children, metadata, content bounding volumes and sphere tile bounds.', { tileId });
      }
      implicitTiling = {
        subdivisionScheme: implicit.subdivisionScheme === 'QUADTREE' ? 'quadtree' : 'octree',
        subtreeLevels: implicit.subtreeLevels,
        availableLevels: implicit.availableLevels,
        subtreeUriTemplate: implicit.subtrees.uri,
        contentUriTemplates: normalizedContents.map(content => content.uri)
      };
    }

    const children = tile.children === undefined ? [] : tile.children;
    if (!Array.isArray(children)) fail('EARTH_3DTILES_INVALID_CHILDREN', 'Tile children must be an array.', { tileId });
    const childIds = children.map((child, index) => {
      if (!isRecord(child)) fail('EARTH_3DTILES_INVALID_CHILD', 'Each child tile must be an object.', { tileId, index });
      return tileId + '/' + index;
    });

    const localMatrix = transform ? transform.matrix : identityTransform();
    const parentWorld = transformRelativeTo === 'tileset'
      ? identityTransform()
      : tileWorldTransformIndex.get(parentId);
    if (!parentWorld) {
      fail('EARTH_3DTILES_PARENT_TRANSFORM_CONTEXT_REQUIRED', 'Child normalization requires its already-normalized parent world transform.', { tileId, parentId });
    }
    const worldTransform = composeOgc3DTilesTransforms(parentWorld, localMatrix);
    const descriptor = {
      id: tileId,
      bounds: mapVolume(tile.boundingVolume, { tileId, scope: 'tile' }),
      geometricError: tile.geometricError,
      geometricErrorUnit: 'metre',
      worldTransform: worldTransform.slice(),
      ...(transform ? { transform } : {}),
      ...(viewerRequestVolume ? { viewerRequestVolume } : {}),
      ...(tile.metadata !== undefined ? { metadata: normalizeMetadataEntity(tile.metadata, { tileId, scope: 'tile' }) } : {}),
      ...(implicitTiling ? { implicitTiling } : {}),
      ...(refinement ? { refinement } : {}),
      ...(childIds.length ? { children: childIds } : {}),
      contents: normalizedContents
    };
    for (const content of normalizedContents) {
      tileContentIndex.set(contentKey(tileId, content.id), content);
    }
    tileWorldTransformIndex.set(tileId, worldTransform.slice());
    return descriptor;
  }

  async function getContent(tileId, contentId, requestOptions = {}) {
    const descriptor = tileContentIndex.get(contentKey(tileId, contentId));
    if (!descriptor) return undefined;
    if (/[{](?:level|x|y|z)[}]/.test(descriptor.uri)) {
      fail('EARTH_3DTILES_IMPLICIT_CONTENT_ADDRESS_REQUIRED', 'Implicit content URI templates require an explicit implicit-tile address.', { tileId, contentId });
    }
    if (typeof options.fetch !== 'function') {
      fail('EARTH_3DTILES_FETCH_UNAVAILABLE', 'Content retrieval requires an injected fetch implementation.');
    }
    if (requestOptions.signal && requestOptions.signal.aborted) {
      fail('EARTH_CANCELLED', 'Content retrieval was cancelled.', { tileId, contentId });
    }
    let url;
    try {
      if (typeof options.resolveUri === 'function') {
        url = options.resolveUri(descriptor.uri, { tileId, contentId, baseUrl: options.baseUrl });
      } else if (options.baseUrl) {
        url = new URL(descriptor.uri, options.baseUrl).href;
      } else {
        url = descriptor.uri;
      }
    } catch (error) {
      fail('EARTH_3DTILES_INVALID_CONTENT_URI', 'Content URI resolution failed.', { tileId, contentId, cause: error.message });
    }
    if (typeof url !== 'string' || url.length === 0) {
      fail('EARTH_3DTILES_INVALID_RESOLVED_URI', 'Resolved content URI must be a non-empty string.', { tileId, contentId });
    }
    let response;
    try {
      response = await options.fetch(url, { signal: requestOptions.signal });
    } catch (error) {
      if (requestOptions.signal && requestOptions.signal.aborted) {
        fail('EARTH_CANCELLED', 'Content retrieval was cancelled.', { tileId, contentId });
      }
      fail('EARTH_3DTILES_CONTENT_FETCH_FAILED', 'Fetching tile content failed.', { tileId, contentId, cause: error && error.message });
    }
    if (!response || response.ok !== true || typeof response.arrayBuffer !== 'function') {
      fail('EARTH_3DTILES_CONTENT_HTTP_ERROR', 'Content response was not successful or did not expose arrayBuffer().', {
        tileId, contentId, status: response && response.status
      });
    }
    let data;
    try {
      data = await response.arrayBuffer();
    } catch (error) {
      if (requestOptions.signal && requestOptions.signal.aborted) {
        fail('EARTH_CANCELLED', 'Content retrieval was cancelled.', { tileId, contentId });
      }
      fail('EARTH_3DTILES_CONTENT_READ_FAILED', 'Reading tile content failed.', { tileId, contentId, cause: error && error.message });
    }
    if (requestOptions.signal && requestOptions.signal.aborted) {
      fail('EARTH_CANCELLED', 'Content retrieval was cancelled.', { tileId, contentId });
    }
    const headerType = response.headers && typeof response.headers.get === 'function'
      ? response.headers.get('content-type') : undefined;
    const mediaType = (headerType || descriptor.mediaType || '').split(';')[0].trim().toLowerCase();
    if (!mediaType) {
      fail('EARTH_3DTILES_CONTENT_MEDIA_TYPE_MISSING', 'Content media type was absent from both descriptor and response.', { tileId, contentId });
    }
    const etag = response.headers && typeof response.headers.get === 'function'
      ? response.headers.get('etag') || undefined : undefined;
    return {
      tileId, contentId, mediaType, data,
      ...(descriptor.bounds ? { bounds: descriptor.bounds } : {}),
      ...(etag ? { etag } : {})
    };
  }

  return Object.freeze({
    normalizeRoot(tileset) {
      if (!isRecord(tileset) || !isRecord(tileset.root)) {
        fail('EARTH_3DTILES_INVALID_TILESET', 'A tileset must contain a root tile.');
      }
      if (tileset.root.refine === undefined) {
        fail('EARTH_3DTILES_ROOT_REFINEMENT_REQUIRED', 'The root tile must declare ADD or REPLACE refinement.');
      }
      if (tileset.root.refine !== 'ADD' && tileset.root.refine !== 'REPLACE') {
        fail('EARTH_3DTILES_INVALID_REFINEMENT', 'refine must be ADD or REPLACE.', { tileId: 'root', value: tileset.root.refine });
      }
      if (tileset.schema !== undefined && tileset.schemaUri !== undefined) {
        fail('EARTH_3DTILES_METADATA_SCHEMA_CONFLICT', 'Tileset may declare schema or schemaUri, not both.');
      }
      if (tileset.schema !== undefined && !isRecord(tileset.schema)) fail('EARTH_3DTILES_INVALID_METADATA_SCHEMA', 'Embedded metadata schema must be an object.');
      if (tileset.schemaUri !== undefined && (typeof tileset.schemaUri !== 'string' || tileset.schemaUri.length === 0)) fail('EARTH_3DTILES_INVALID_METADATA_SCHEMA_URI', 'schemaUri must be a non-empty string.');
      const groups = tileset.groups === undefined ? [] : tileset.groups;
      if (!Array.isArray(groups)) fail('EARTH_3DTILES_INVALID_GROUPS', 'Tileset groups must be an array.');
      const metadataContext = {
        ...(tileset.schema !== undefined ? { schema: JSON.parse(JSON.stringify(tileset.schema)) } : {}),
        ...(tileset.schemaUri !== undefined ? { schemaUri: tileset.schemaUri } : {}),
        groups: groups.map((group, index) => normalizeMetadataEntity(group, { scope: 'group', index })),
        ...(tileset.metadata !== undefined ? { metadata: normalizeMetadataEntity(tileset.metadata, { scope: 'tileset' }) } : {})
      };
      currentMetadataContext = metadataContext;
      const root = normalizeTile(tileset.root, 'root', undefined, 'tileset');
      return root;
    },
    getMetadataContext() {
      return currentMetadataContext === undefined ? undefined : JSON.parse(JSON.stringify(currentMetadataContext));
    },
    normalizeChild(tile, parentId, childIndex, inheritedRefinement) {
      if (!Number.isInteger(childIndex) || childIndex < 0) {
        fail('EARTH_3DTILES_INVALID_CHILD_INDEX', 'childIndex must be a non-negative integer.');
      }
      return normalizeTile(tile, parentId + '/' + childIndex, inheritedRefinement, 'parent', parentId);
    },
    getContent
  });
}

module.exports = { Earth3DTilesAdapterError, createOgc3DTilesAdapter, createOgc3DTilesVolumeMapper, composeOgc3DTilesTransforms, isOgcViewerRequestAllowed };
