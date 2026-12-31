'use strict'

// CrossJS patch: a prebuilt binary takes precedence over a local build.
const fs = require('fs')
const path = require('path')
const nativeRoot = path.resolve(__dirname, '../../../../node/canvas')
const prebuilt = path.join(nativeRoot, 'prebuilds', `${process.platform}-${process.arch}`, 'canvas.node')
const localBuild = path.join(nativeRoot, 'build/Release/canvas.node')
const bindings = require(fs.existsSync(prebuilt) ? prebuilt : localBuild)

module.exports = bindings

Object.defineProperty(bindings.Canvas.prototype, Symbol.toStringTag, {
  value: 'HTMLCanvasElement',
  configurable: true
})

Object.defineProperty(bindings.Image.prototype, Symbol.toStringTag, {
  value: 'HTMLImageElement',
  configurable: true
})

bindings.ImageData.prototype.toString = function () {
	return '[object ImageData]'
}

Object.defineProperty(bindings.ImageData.prototype, Symbol.toStringTag, {
  value: 'ImageData',
  configurable: true
})

bindings.CanvasGradient.prototype.toString = function () {
	return '[object CanvasGradient]'
}

Object.defineProperty(bindings.CanvasGradient.prototype, Symbol.toStringTag, {
  value: 'CanvasGradient',
  configurable: true
})

Object.defineProperty(bindings.CanvasPattern.prototype, Symbol.toStringTag, {
  value: 'CanvasPattern',
  configurable: true
})

Object.defineProperty(bindings.CanvasRenderingContext2d.prototype, Symbol.toStringTag, {
  value: 'CanvasRenderingContext2d',
  configurable: true
})
