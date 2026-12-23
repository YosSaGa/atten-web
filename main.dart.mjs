// Compiles a dart2wasm-generated main module from `source` which can then
// be instantiated via the `instantiate` method.
//
// `source` needs to be a `Response` object (or promise thereof) e.g. created
// via the `fetch()` JS API.
export async function compileStreaming(source) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(
      await _compileStreaming(source, builtins), builtins);
}

// Compiles a dart2wasm-generated wasm module from `bytes` which is then
// instantiable via the `instantiate` method.
export async function compile(bytes) {
  const builtins = {builtins: ['js-string'], importedStringConstants: ''};
  return new CompiledApp(await WebAssembly.compile(bytes, builtins), builtins);
}

let _isCompileStreamingSupported;
async function _compileStreaming(source, builtins) {
  _isCompileStreamingSupported ??= WebAssembly.compileStreaming(
    new Response(
      new Uint8Array([0,97,115,109,1,0,0,0,1,4,1,96,0,0,2,23,1,14,119,97,115,109,58,106,115,45,115,116,114,105,110,103,4,99,97,115,116,0,0]),
      {headers: {'Content-Type': 'application/wasm'}},
    ),
    builtins,
  ).then(() => false, (e) => e instanceof WebAssembly.CompileError);
  if (await _isCompileStreamingSupported) {
    return WebAssembly.compileStreaming(source, builtins);
  }
  return WebAssembly.compile(await (await source).arrayBuffer(), builtins);
}

class CompiledApp {
  constructor(module, builtins) {
    this.module = module;
    this.builtins = builtins;
  }

  // The second argument is an options object containing:
  // `loadDeferredModules` is a JS function that takes an array of module names
  //   matching wasm files produced by the dart2wasm compiler. It also takes a
  //   callback that should be invoked for each loaded module with 2 arguments:
  //   (1) the module name, (2) the loaded module in a format supported by
  //   `WebAssembly.compile` or `WebAssembly.compileStreaming`. The callback
  //   returns a Promise that resolves when the module is instantiated.
  //   loadDeferredModules should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  // `loadDeferredId` is a JS function that takes load ID produced by the
  //   compiler when the `use-load-ids` option is passed. Each load ID maps to
  //   one or more wasm files as specified in the emitted JSON file. It also
  //   takes a callback that should be invoked for each loaded module with 2
  //   arguments: (1) the module name, (2) the loaded module in a format
  //   supported by `WebAssembly.compile` or `WebAssembly.compileStreaming`.
  //   The callback returns a Promise that resolves when the module is
  //   instantiated.
  //   loadDeferredId should return a Promise that resolves when all the
  //   modules have been loaded and the callback promises have resolved.
  async instantiate(additionalImports, {loadDeferredModules, loadDeferredId} = {}) {
    let dartInstance;

    // Prints to the console
    function printToConsole(value) {
      if (typeof dartPrint == "function") {
        dartPrint(value);
        return;
      }
      if (typeof console == "object" && typeof console.log != "undefined") {
        console.log(value);
        return;
      }
      if (typeof print == "function") {
        print(value);
        return;
      }

      throw "Unable to print message: " + value;
    }

    // A special symbol attached to functions that wrap Dart functions.
    const jsWrappedDartFunctionSymbol = Symbol("JSWrappedDartFunction");

    function finalizeWrapper(dartFunction, wrapped) {
      wrapped.dartFunction = dartFunction;
      wrapped[jsWrappedDartFunctionSymbol] = true;
      return wrapped;
    }

    // Imports
    const dart2wasm = {
            AB: b => !!b,
      AC: Function.prototype.call.bind(DataView.prototype.setInt16),
      AD: x0 => x0.height,
      AE: x0 => x0.computedStyleMap(),
      AF: x0 => x0.clientX,
      AG: x0 => x0.state,
      AH: x0 => x0.readText(),
      AI: a => a.pop(),
      AJ: (x0,x1) => { x0.opacity = x1 },
      AK: x0 => x0.close(),
      AL: (x0,x1) => { x0.max = x1 },
      AM: x0 => x0.width,
      AN: x0 => x0.geolocation,
      AO: (x0,x1,x2) => x0.translate(x1,x2),
      B: s => printToConsole(s),
      BB: () => globalThis.document,
      BC: Function.prototype.call.bind(DataView.prototype.setUint16),
      BD: x0 => x0.width,
      BE: (x0,x1) => x0.get(x1),
      BF: x0 => x0.changedTouches,
      BG: (x0,x1) => x0.go(x1),
      BH: x0 => x0.clipboard,
      BI: x0 => new WeakRef(x0),
      BJ: (x0,x1) => { x0.overflow = x1 },
      BK: (x0,x1,x2,x3,x4) => ({type: x0,data: x1,premultiplyAlpha: x2,colorSpaceConversion: x3,preferAnimation: x4}),
      BL: (x0,x1) => { x0.disabled = x1 },
      BM: x0 => x0.promise,
      BN: x0 => x0.sessionStorage,
      BO: (x0,x1,x2) => x0.scale(x1,x2),
      C: Function.prototype.call.bind(Number.prototype.toString),
      CB: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      CC: Function.prototype.call.bind(DataView.prototype.setUint8),
      CD: x0 => x0.screen,
      CE: (o, p) => p in o,
      CF: x0 => x0.key,
      CG: (x0,x1) => x0.querySelectorAll(x1),
      CH: (x0,x1) => x0.writeText(x1),
      CI: x0 => x0.deref(),
      CJ: (x0,x1) => { x0.position = x1 },
      CK: x0 => new window.ImageDecoder(x0),
      CL: (x0,x1) => { x0.scrollLeft = x1 },
      CM: (x0,x1) => { x0.viewport = x1 },
      CN: (x0,x1,x2,x3) => x0.decrypt(x1,x2,x3),
      CO: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      D: Function.prototype.call.bind(BigInt.prototype.toString),
      DB: (x0,x1) => x0.focus(x1),
      DC: Function.prototype.call.bind(DataView.prototype.setInt8),
      DD: o => {
        if (o === null || o === undefined) return 0;
        if (typeof(o) === 'string') return 1;
        return 2;
      },
      DE: (x0,x1) => { x0.textContent = x1 },
      DF: x0 => x0.identifier,
      DG: (x0,x1) => x0.requestAnimationFrame(x1),
      DH: x0 => x0.unlock(),
      DI: () => globalThis.WeakRef,
      DJ: (x0,x1) => { x0.display = x1 },
      DK: x0 => x0.name,
      DL: (x0,x1) => { x0.spellcheck = x1 },
      DM: (x0,x1) => { x0.canvasContext = x1 },
      DN: x0 => x0.subtle,
      DO: (x0,x1,x2) => x0.toBlob(x1,x2),
      E: (exn) => {
        let stackString = exn.toString();
        let frames = stackString.split('\n');
        let drop = 4;
        if (frames[0].startsWith('Error')) {
            drop += 1;
        }
        return frames.slice(drop).join('\n');
      },
      EB: () => ({}),
      EC: Function.prototype.call.bind(DataView.prototype.getInt8),
      ED: x0 => x0.tabIndex,
      EE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EF: x0 => x0.touches,
      EG: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      EH: (x0,x1) => x0.lock(x1),
      EI: (o, offsetInBytes, lengthInBytes) => {
        var dst = new ArrayBuffer(lengthInBytes);
        new Uint8Array(dst).set(new Uint8Array(o, offsetInBytes, lengthInBytes));
        return new DataView(dst);
      },
      EJ: (x0,x1) => { x0.height = x1 },
      EK: x0 => x0.repetitionCount,
      EL: (x0,x1) => { x0.disabled = x1 },
      EM: (x0,x1) => { x0.width = x1 },
      EN: x0 => x0.crypto,
      EO: x0 => x0.videoHeight,
      F: () => new Error().stack,
      FB: (o, p, v) => o[p] = v,
      FC: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int8Array) return 1;
        return 2;
      },
      FD: (x0,x1) => x0.contains(x1),
      FE: x0 => x0.matches,
      FF: x0 => x0.pressure,
      FG: x0 => x0.now(),
      FH: x0 => x0.orientation,
      FI: (a, s, e) => a.slice(s, e),
      FJ: (x0,x1) => { x0.width = x1 },
      FK: x0 => x0.frameCount,
      FL: x0 => x0.input,
      FM: x0 => x0.width,
      FN: x0 => x0.isSecureContext,
      FO: x0 => x0.videoWidth,
      G: s => JSON.stringify(s),
      GB: () => [],
      GC: (o, start, length) => new Float64Array(o.buffer, o.byteOffset + start, length),
      GD: x0 => x0.activeElement,
      GE: (x0,x1) => x0.matchMedia(x1),
      GF: x0 => x0.tiltY,
      GG: x0 => x0.performance,
      GH: (x0,x1) => x0.querySelector(x1),
      GI: x0 => x0.abort(),
      GJ: x0 => x0.style,
      GK: x0 => x0.selectedTrack,
      GL: x0 => x0.canvasKitMaximumSurfaces,
      GM: (x0,x1) => { x0.height = x1 },
      GN: (x0,x1,x2,x3,x4,x5,x6,x7) => x0.unwrapKey(x1,x2,x3,x4,x5,x6,x7),
      GO: x0 => ({torch: x0}),
      H: Function.prototype.call.bind(Number.prototype.toString),
      HB: (a, i) => a.push(i),
      HC: (o, start, length) => new Float32Array(o.buffer, o.byteOffset + start, length),
      HD: x0 => x0.parentNode,
      HE: x0 => x0.matches,
      HF: x0 => x0.tiltX,
      HG: (d, digits) => d.toFixed(digits),
      HH: (x0,x1) => { x0.title = x1 },
      HI: () => new AbortController(),
      HJ: () => new FileReader(),
      HK: x0 => x0.completed,
      HL: x0 => x0.nextSibling,
      HM: x0 => x0.height,
      HN: (x0,x1,x2,x3,x4,x5) => x0.importKey(x1,x2,x3,x4,x5),
      HO: (x0,x1) => x0.applyConstraints(x1),
      I: Function.prototype.call.bind(String.prototype.indexOf),
      IB: x0 => new Int8Array(x0),
      IC: (o, start, length) => new Uint32Array(o.buffer, o.byteOffset + start, length),
      ID: x0 => x0.tagName,
      IE: o => typeof o === 'function' && o[jsWrappedDartFunctionSymbol] === true,
      IF: x0 => x0.pointerType,
      IG: x0 => x0.maxHeight,
      IH: (x0,x1) => x0.vibrate(x1),
      II: (x0,x1,x2,x3,x4,x5) => ({method: x0,headers: x1,body: x2,credentials: x3,redirect: x4,signal: x5}),
      IJ: (x0,x1) => x0.readAsArrayBuffer(x1),
      IK: x0 => x0.ready,
      IL: (x0,x1) => x0.debug(x1),
      IM: (x0,x1) => { x0.scale = x1 },
      IN: (x0,x1,x2,x3) => x0.generateKey(x1,x2,x3),
      IO: x0 => x0.torch,
      J: (s, p, i) => s.lastIndexOf(p, i),
      JB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI8ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      JC: (o, start, length) => new Int32Array(o.buffer, o.byteOffset + start, length),
      JD: x0 => x0.target,
      JE: f => f.dartFunction,
      JF: x0 => x0.pointerId,
      JG: x0 => x0.maxWidth,
      JH: x0 => x0.arrayBuffer(),
      JI: (x0,x1) => globalThis.fetch(x0,x1),
      JJ: x0 => x0.result,
      JK: x0 => x0.tracks,
      JL: x0 => x0.hostElement,
      JM: x0 => x0.numPages,
      JN: (x0,x1,x2,x3,x4) => x0.wrapKey(x1,x2,x3,x4),
      JO: x0 => x0.extraAssets,
      K: o => o,
      KB: x0 => new Uint8Array(x0),
      KC: (o, start, length) => new Uint16Array(o.buffer, o.byteOffset + start, length),
      KD: x0 => x0.clientY,
      KE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      KF: x0 => x0.getCoalescedEvents(),
      KG: x0 => x0.minHeight,
      KH: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof ArrayBuffer) return 1;
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
          return 2;
        }
        return 3;
      },
      KI: (x0,x1) => x0.get(x1),
      KJ: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      KK: () => globalThis.window.ImageDecoder,
      KL: x0 => x0.location,
      KM: x0 => x0.promise,
      KN: (x0,x1,x2) => x0.exportKey(x1,x2),
      KO: x0 => x0.fontManifest,
      L: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'number') return 1;
        return 2;
      },
      LB: x0 => new Uint8ClampedArray(x0),
      LC: (o, start, length) => new Int16Array(o.buffer, o.byteOffset + start, length),
      LD: x0 => x0.clientX,
      LE: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      LF: s => s.trimLeft(),
      LG: x0 => x0.minWidth,
      LH: x0 => x0.status,
      LI: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1,x2) { return wasmFunction(f,arguments.length,x0,x1,x2) }),
      LJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      LK: x0 => x0.decode(),
      LL: (x0,x1) => x0.getModifierState(x1),
      LM: (x0,x1) => { x0.cMapPacked = x1 },
      LN: (x0,x1) => x0.getRandomValues(x1),
      LO: x0 => x0.assetManifest,
      M: x0 => x0.index,
      MB: x0 => new Int16Array(x0),
      MC: (o, start, length) => new Uint8ClampedArray(o.buffer, o.byteOffset + start, length),
      MD: (x0,x1,x2) => x0.addEventListener(x1,x2),
      ME: (p, s, f) => p.then(s, (e) => f(e, e === undefined)),
      MF: s => s.toUpperCase(),
      MG: (x0,x1) => x0.removeProperty(x1),
      MH: (x0,x1) => x0.fetch(x1),
      MI: (x0,x1) => x0.forEach(x1),
      MJ: (x0,x1,x2,x3) => x0.removeEventListener(x1,x2,x3),
      MK: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      ML: x0 => x0.metaKey,
      MM: (x0,x1) => { x0.cMapUrl = x1 },
      MN: (x0,x1,x2,x3) => x0.encrypt(x1,x2,x3),
      MO: x0 => x0.buildConfig,
      N: o => String(o),
      NB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI16ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      NC: (o, start, length) => new Uint8Array(o.buffer, o.byteOffset + start, length),
      ND: (x0,x1,x2) => x0.setAttribute(x1,x2),
      NE: (o, i) => o[i],
      NF: x0 => x0.pop(),
      NG: (x0,x1) => x0.add(x1),
      NH: x0 => x0.content,
      NI: x0 => x0.name,
      NJ: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      NL: x0 => x0.altKey,
      NM: (x0,x1) => { x0.data = x1 },
      NN: x0 => x0.getVideoTracks(),
      NO: x0 => x0.length,
      O: o => o === undefined,
      OB: x0 => new Uint16Array(x0),
      OC: (o, start, length) => new Int8Array(o.buffer, o.byteOffset + start, length),
      OD: (x0,x1) => x0.closest(x1),
      OE: o => o.length,
      OF: x0 => x0.flags,
      OG: x0 => x0.data,
      OH: x0 => x0.document,
      OI: x0 => x0.statusText,
      OJ: () => new XMLHttpRequest(),
      OK: (x0,x1,x2) => x0.addEventListener(x1,x2),
      OL: x0 => x0.ctrlKey,
      OM: (x0,x1) => x0.querySelector(x1),
      ON: x0 => x0.enumerateDevices(),
      OO: x0 => x0.getReader(),
      P: (x0,x1) => x0.exec(x1),
      PB: x0 => new Int32Array(x0),
      PC: (x0,x1) => x0.querySelector(x1),
      PD: (ms, c) =>
      setTimeout(() => dartInstance.exports.$invokeCallback(c),ms),
      PE: o => {
        if (o === undefined) return 1;
        var type = typeof o;
        if (type === 'boolean') return 2;
        if (type === 'number') return 3;
        if (type === 'string') return 4;
        if (o instanceof Array) return 5;
        if (ArrayBuffer.isView(o)) {
          if (o instanceof Int8Array) return 6;
          if (o instanceof Uint8Array) return 7;
          if (o instanceof Uint8ClampedArray) return 8;
          if (o instanceof Int16Array) return 9;
          if (o instanceof Uint16Array) return 10;
          if (o instanceof Int32Array) return 11;
          if (o instanceof Uint32Array) return 12;
          if (o instanceof Float32Array) return 13;
          if (o instanceof Float64Array) return 14;
          if (o instanceof DataView) return 15;
        }
        if (o instanceof ArrayBuffer) return 16;
        // Feature check for `SharedArrayBuffer` before doing a type-check.
        if (globalThis.SharedArrayBuffer !== undefined &&
            o instanceof SharedArrayBuffer) {
            return 17;
        }
        if (o instanceof Promise) return 18;
        return 19;
      },
      PF: (a, s) => a.join(s),
      PG: (x0,x1) => x0.removeAttribute(x1),
      PH: (handle) => clearInterval(handle),
      PI: x0 => x0.url,
      PJ: (x0,x1,x2,x3) => x0.open(x1,x2,x3),
      PK: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      PL: x0 => x0.isComposing,
      PM: (x0,x1) => { x0.id = x1 },
      PN: x0 => x0.stop(),
      PO: x0 => x0.value,
      Q: (x0,x1) => { x0.lastIndex = x1 },
      QB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmI32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      QC: (x0,x1) => x0.item(x1),
      QD: (handle) => clearTimeout(handle),
      QE: x0 => x0.language,
      QF: (x0,x1) => x0.error(x1),
      QG: (x0,x1) => { x0.value = x1 },
      QH: () => Date.now(),
      QI: x0 => x0.status,
      QJ: x0 => x0.send(),
      QK: x0 => x0.send(),
      QL: x0 => x0.code,
      QM: x0 => globalThis.URL.revokeObjectURL(x0),
      QN: x0 => x0.message,
      QO: x0 => x0.done,
      R: o => o,
      RB: x0 => new Uint32Array(x0),
      RC: x0 => x0.length,
      RD: x0 => x0.maxTouchPoints,
      RE: (x0,x1,x2,x3) => x0.register(x1,x2,x3),
      RF: () => globalThis.console,
      RG: (x0,x1) => { x0.value = x1 },
      RH: () => typeof dartUseDateNowForTicks !== "undefined",
      RI: x0 => x0.getReader(),
      RJ: x0 => x0.type,
      RK: x0 => x0.status,
      RL: x0 => x0.repeat,
      RM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      RN: x0 => x0.label,
      RO: x0 => x0.read(),
      S: (s, m) => {
        try {
          return new RegExp(s, m);
        } catch (e) {
          return String(e);
        }
      },
      SB: x0 => new Float32Array(x0),
      SC: (x0,x1) => x0.querySelectorAll(x1),
      SD: x0 => x0.platform,
      SE: () => globalThis.window.FinalizationRegistry,
      SF: s => s.trimRight(),
      SG: x0 => x0.value,
      SH: () => 1000 * performance.now(),
      SI: x0 => x0.read(),
      SJ: x0 => x0.response,
      SK: x0 => x0.response,
      SL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      SM: (x0,x1,x2,x3) => x0.toBlob(x1,x2,x3),
      SN: x0 => x0.getSupportedConstraints(),
      SO: x0 => x0.body,
      T: o => o instanceof RegExp,
      TB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF32ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      TC: (x0,x1) => x0.getAttribute(x1),
      TD: s => new Date(s * 1000).getTimezoneOffset() * 60,
      TE: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      TF: x0 => x0.blur(),
      TG: x0 => x0.selectionDirection,
      TH: (ms, c) =>
      setInterval(() => dartInstance.exports.$invokeCallback(c), ms),
      TI: x0 => x0.value,
      TJ: (x0,x1) => { x0.responseType = x1 },
      TK: (x0,x1,x2) => x0.setRequestHeader(x1,x2),
      TL: (x0,x1,x2) => x0.setItem(x1,x2),
      TM: x0 => x0.size,
      TN: x0 => x0.getSettings(),
      TO: x0 => x0.assetBase,
      U: (string, times) => string.repeat(times),
      UB: x0 => new Float64Array(x0),
      UC: x0 => x0.remove(),
      UD: Date.now,
      UE: x0 => new window.FinalizationRegistry(x0),
      UF: x0 => x0.button,
      UG: x0 => x0.selectionStart,
      UH: () => Date.now(),
      UI: x0 => x0.done,
      UJ: x0 => x0.vendor,
      UK: (x0,x1) => { x0.responseType = x1 },
      UL: x0 => x0.localStorage,
      UM: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      UN: x0 => x0.getCapabilities(),
      UO: x0 => x0.loader,
      V: o => o,
      VB: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const getValue = dartInstance.exports.$wasmF64ArrayGet;
        for (let i = 0; i < length; i++) {
          jsArray[jsArrayOffset + i] = getValue(wasmArray, wasmArrayOffset + i);
        }
      },
      VC: (x0,x1) => x0.appendChild(x1),
      VD: (x0,x1) => x0.contains(x1),
      VE: (x0,x1) => x0.unregister(x1),
      VF: (x0,x1) => x0.prepend(x1),
      VG: x0 => x0.selectionEnd,
      VH: x0 => x0.debugSkipFontRetryDelay,
      VI: x0 => x0.cancel(),
      VJ: x0 => x0.navigator,
      VK: () => new XMLHttpRequest(),
      VL: (x0,x1) => x0.getItem(x1),
      VM: (x0,x1,x2,x3,x4,x5) => x0.drawImage(x1,x2,x3,x4,x5),
      VN: (o, t) => typeof o === t,
      VO: () => globalThis._flutter,
      W: o => {
        if (o === undefined || o === null) return 0;
        if (typeof o === 'boolean') return 1;
        return 2;
      },
      WB: x0 => new ArrayBuffer(x0),
      WC: (x0,x1) => x0.append(x1),
      WD: (decoder, codeUnits) => decoder.decode(codeUnits),
      WE: x0 => x0.preventDefault(),
      WF: x0 => x0.parentElement,
      WG: x0 => x0.value,
      WH: x0 => new Uint8Array(x0),
      WI: x0 => x0.body,
      WJ: () => globalThis.window,
      WK: (x0,x1,x2,x3) => x0.putImageData(x1,x2,x3),
      WL: (x0,x1) => x0.key(x1),
      WM: x0 => x0.height,
      WN: (o) => Array.isArray(o) || o instanceof Array,
      X: x0 => x0.dotAll,
      XB: (x0,x1,x2) => new Uint8Array(x0,x1,x2),
      XC: (x0,x1,x2,x3) => x0.setProperty(x1,x2,x3),
      XD: () => new TextDecoder("utf-8", {fatal: true}),
      XE: x0 => x0.parent,
      XF: x0 => x0.innerHeight,
      XG: x0 => x0.selectionDirection,
      XH: (x0,x1,x2) => x0.set(x1,x2),
      XI: x0 => x0.headers,
      XJ: Function.prototype.call.bind(DataView.prototype.getBigUint64),
      XK: x0 => x0.arrayBuffer(),
      XL: x0 => x0.length,
      XM: x0 => x0.width,
      XN: x0 => x0.facingMode,
      Y: x0 => x0.unicode,
      YB: (x0,x1,x2) => new DataView(x0,x1,x2),
      YC: x0 => x0.style,
      YD: () => new TextDecoder("utf-8", {fatal: false}),
      YE: x0 => x0.timeStamp,
      YF: x0 => x0.innerWidth,
      YG: x0 => x0.selectionStart,
      YH: x0 => x0.buffer,
      YI: x0 => x0.signal,
      YJ: x0 => x0.naturalHeight,
      YK: (x0,x1) => x0.transferFromImageBitmap(x1),
      YL: (x0,x1) => x0.removeItem(x1),
      YM: (x0,x1) => { x0.src = x1 },
      YN: x0 => x0.facingMode,
      Z: x0 => x0.ignoreCase,
      ZB: (o, p) => o[p],
      ZC: x0 => x0.debugShowSemanticsNodes,
      ZD: (a, i, v) => a[i] = v,
      ZE: (x0,x1) => x0.hasAttribute(x1),
      ZF: x0 => x0.height,
      ZG: x0 => x0.selectionEnd,
      ZH: x0 => x0.wasmMemory,
      ZI: () => {
        return typeof process != "undefined" &&
               Object.prototype.toString.call(process) == "[object process]" &&
               process.platform == "win32"
      },
      ZJ: x0 => x0.naturalWidth,
      ZK: x0 => x0.rasterEndMilliseconds,
      ZL: x0 => ({type: x0}),
      ZM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      ZN: x0 => x0.deviceId,
      a: x0 => x0.multiline,
      aB: (o) => new DataView(o.buffer, o.byteOffset, o.byteLength),
      aC: (x0,x1) => x0.warn(x1),
      aD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI8ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      aE: x0 => x0.type,
      aF: x0 => x0.width,
      aG: (x0,x1) => { x0.name = x1 },
      aH: () => globalThis.window._flutter_skwasmInstance,
      aI: () => {
        // On browsers return `globalThis.location.href`
        if (globalThis.location != null) {
          return globalThis.location.href;
        }
        return null;
      },
      aJ: (x0,x1) => x0.createElement(x1),
      aK: x0 => x0.rasterStartMilliseconds,
      aL: (x0,x1) => new Blob(x0,x1),
      aM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      aN: x0 => x0.kind,
      b: (exn) => {
        if (exn instanceof Error) {
          return exn.stack;
        } else {
          return null;
        }
      },
      bB: Function.prototype.call.bind(Object.getOwnPropertyDescriptor(DataView.prototype, 'byteLength').get),
      bC: x0 => x0.console,
      bD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI16ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      bE: (x0,x1) => x0.getModifierState(x1),
      bF: x0 => x0.clientHeight,
      bG: (x0,x1) => { x0.placeholder = x1 },
      bH: x0 => x0.fontFallbackBaseUrl,
      bI: (a, b) => a == b ? 0 : (a > b ? 1 : -1),
      bJ: (x0,x1) => { x0.pointerEvents = x1 },
      bK: x0 => x0.imageBitmaps,
      bL: x0 => globalThis.URL.createObjectURL(x0),
      bM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      bN: (x0,x1) => x0.getUserMedia(x1),
      c: (c) =>
      queueMicrotask(() => dartInstance.exports.$invokeCallback(c)),
      cB: o => o.byteOffset,
      cC: () => globalThis.window,
      cD: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmI32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      cE: x0 => x0.buttons,
      cF: x0 => x0.clientWidth,
      cG: (x0,x1) => { x0.autocomplete = x1 },
      cH: (x0,x1,x2) => x0.slice(x1,x2),
      cI: o => o.byteLength,
      cJ: (x0,x1) => { x0.height = x1 },
      cK: (x0,x1) => { x0.height = x1 },
      cL: (x0,x1) => x0.getElementById(x1),
      cM: (x0,x1) => { x0.onerror = x1 },
      cN: (x0,x1) => ({video: x0,audio: x1}),
      d: (x0,x1) => x0.didCreateEngineInitializer(x1),
      dB: o => o.buffer,
      dC: (o, c) => o instanceof c,
      dD: (s) => +s,
      dE: x0 => x0.ctrlKey,
      dF: x0 => x0.isConnected,
      dG: (x0,x1) => { x0.type = x1 },
      dH: (x0,x1) => x0.decode(x1),
      dI: (x0,x1) => x0.getRandomValues(x1),
      dJ: (x0,x1) => { x0.width = x1 },
      dK: (x0,x1) => { x0.width = x1 },
      dL: (x0,x1,x2) => x0.setAttribute(x1,x2),
      dM: (x0,x1) => { x0.oncancel = x1 },
      dN: x0 => x0.mediaDevices,
      e: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eB: Function.prototype.call.bind(DataView.prototype.getUint8),
      eC: (x0,x1) => x0[x1],
      eD: s => {
        if (!/^\s*[+-]?(?:Infinity|NaN|(?:\.\d+|\d+(?:\.\d*)?)(?:[eE][+-]?\d+)?)\s*$/.test(s)) {
          return NaN;
        }
        return parseFloat(s);
      },
      eE: x0 => x0.getBoundingClientRect(),
      eF: x0 => x0.head,
      eG: (x0,x1) => { x0.name = x1 },
      eH: (x0,x1) => x0.adoptText(x1),
      eI: () => globalThis.crypto,
      eJ: x0 => x0.style,
      eK: x0 => x0.convertToBlob(),
      eL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      eM: (x0,x1) => { x0.onchange = x1 },
      eN: x0 => x0.height,
      f: (wasmFunction,f) => finalizeWrapper(f, function() { return wasmFunction(f,arguments.length) }),
      fB: (b, o) => new DataView(b, o),
      fC: x0 => x0.length,
      fD: s => s.trim(),
      fE: x0 => x0.y,
      fF: (x0,x1) => { x0.content = x1 },
      fG: (x0,x1) => { x0.placeholder = x1 },
      fH: x0 => x0.first(),
      fI: l => new DataView(new ArrayBuffer(l)),
      fJ: (x0,x1) => { x0.src = x1 },
      fK: (x0,x1,x2) => new ImageData(x0,x1,x2),
      fL: x0 => x0.remove(),
      fM: x0 => x0.lastModified,
      fN: x0 => x0.width,
      g: (x0,x1) => ({initializeEngine: x0,autoStart: x1}),
      gB: (b, o, l) => new DataView(b, o, l),
      gC: (string, token) => string.split(token),
      gD: x0 => x0.classList,
      gE: x0 => x0.x,
      gF: (x0,x1) => { x0.name = x1 },
      gG: (x0,x1) => { x0.scrollTop = x1 },
      gH: x0 => x0.next(),
      gI: (x0,x1) => { x0.multiple = x1 },
      gJ: () => globalThis.document,
      gK: (x0,x1) => x0.getContext(x1),
      gL: x0 => x0.click(),
      gM: x0 => x0.target,
      gN: x0 => x0.srcObject,
      h: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      hB: Function.prototype.call.bind(DataView.prototype.getFloat64),
      hC: o => o instanceof Array,
      hD: x0 => x0.relatedTarget,
      hE: x0 => x0.top,
      hF: (x0,x1) => x0.removeChild(x1),
      hG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      hH: x0 => x0.current(),
      hI: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      hJ: x0 => x0.src,
      hK: (x0,x1) => new OffscreenCanvas(x0,x1),
      hL: (x0,x1) => { x0.target = x1 },
      hM: (x0,x1) => x0.replaceChildren(x1),
      hN: x0 => x0.play(),
      i: x0 => new Promise(x0),
      iB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float64Array) return 1;
        return 2;
      },
      iC: (a, i) => a[i],
      iD: x0 => x0.hasFocus(),
      iE: x0 => x0.left,
      iF: x0 => x0.firstChild,
      iG: (x0,x1,x2) => x0.setSelectionRange(x1,x2),
      iH: (x0,x1) => new Intl.v8BreakIterator(x0,x1),
      iI: (x0,x1,x2) => x0.addEventListener(x1,x2),
      iJ: x0 => x0.close(),
      iK: x0 => x0.allocationSize(),
      iL: (x0,x1) => { x0.download = x1 },
      iM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      iN: (x0,x1) => { x0.srcObject = x1 },
      j: (x0,x1,x2) => x0.call(x1,x2),
      jB: Function.prototype.call.bind(DataView.prototype.setFloat64),
      jC: a => a.length,
      jD: x0 => x0.shiftKey,
      jE: x0 => x0.scrollTop,
      jF: x0 => x0.viewConstraints,
      jG: s => {
        if (/[[\]{}()*+?.\\^$|]/.test(s)) {
            s = s.replace(/[[\]{}()*+?.\\^$|]/g, '\\$&');
        }
        return s;
      },
      jH: x0 => x0.v8BreakIterator,
      jI: (x0,x1) => x0.append(x1),
      jJ: (o, p, v) => o[p] = v,
      jK: (x0,x1) => x0.copyTo(x1),
      jL: (x0,x1) => { x0.href = x1 },
      jM: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      jN: x0 => x0.message,
      k: (constructor, args) => {
        const factoryFunction = constructor.bind.apply(
            constructor, [null, ...args]);
        return new factoryFunction();
      },
      kB: (t, s) => t.set(s),
      kC: (x0,x1) => x0.test(x1),
      kD: x0 => x0.body,
      kE: x0 => x0.offsetTop,
      kF: x0 => x0.hostElement,
      kG: x0 => x0.keyCode,
      kH: () => globalThis.Intl,
      kI: (x0,x1) => x0.item(x1),
      kJ: x0 => x0.height,
      kK: (x0,x1) => { x0.height = x1 },
      kL: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      kM: (x0,x1,x2) => ({enableHighAccuracy: x0,timeout: x1,maximumAge: x2}),
      kN: x0 => x0.code,
      l: x0 => new Array(x0),
      lB: Function.prototype.call.bind(DataView.prototype.setFloat32),
      lC: x0 => x0.userAgent,
      lD: x0 => x0.visibilityState,
      lE: x0 => x0.scrollLeft,
      lF: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      lG: (x0,x1) => x0.scrollIntoView(x1),
      lH: (x0,x1) => x0.segment(x1),
      lI: x0 => x0.arrayBuffer(),
      lJ: x0 => x0.width,
      lK: (x0,x1) => { x0.width = x1 },
      lL: x0 => x0.body,
      lM: (x0,x1,x2,x3) => x0.getCurrentPosition(x1,x2,x3),
      lN: x0 => x0.error,
      m: o => [o],
      mB: Function.prototype.call.bind(DataView.prototype.getFloat32),
      mC: x0 => x0.navigator,
      mD: (x0,x1,x2) => x0.removeEventListener(x1,x2),
      mE: x0 => x0.offsetLeft,
      mF: x0 => ({runApp: x0}),
      mG: x0 => x0.multiViewEnabled,
      mH: x0 => x0.index,
      mI: x0 => x0.name,
      mJ: (x0,x1,x2,x3,x4,x5) => x0.createImageBitmap(x1,x2,x3,x4,x5),
      mK: (x0,x1) => x0.toDataURL(x1),
      mL: (x0,x1) => { x0.innerHTML = x1 },
      mM: x0 => x0.message,
      mN: (x0,x1,x2) => x0.setProperty(x1,x2),
      n: (o0, o1) => [o0, o1],
      nB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Float32Array) return 1;
        return 2;
      },
      nC: Function.prototype.call.bind(String.prototype.toLowerCase),
      nD: x0 => x0.disconnect(),
      nE: x0 => x0.offsetParent,
      nF: Function.prototype.call.bind(DataView.prototype.getBigInt64),
      nG: (x0,x1) => x0.replaceWith(x1),
      nH: x0 => x0.next(),
      nI: x0 => x0.type,
      nJ: (x0,x1,x2) => x0.createImageBitmap(x1,x2),
      nK: (x0,x1,x2,x3) => x0.drawImage(x1,x2,x3),
      nL: x0 => x0.document,
      nM: x0 => x0.code,
      nN: (x0,x1) => { x0.objectFit = x1 },
      o: (o0, o1, o2) => [o0, o1, o2],
      oB: Function.prototype.call.bind(DataView.prototype.getUint32),
      oC: Object.is,
      oD: x0 => new Intl.Locale(x0),
      oE: x0 => x0.offsetY,
      oF: Function.prototype.call.bind(DataView.prototype.setBigInt64),
      oG: (x0,x1) => { x0.className = x1 },
      oH: x0 => x0.value,
      oI: x0 => x0.length,
      oJ: (x0,x1) => x0.createImageBitmap(x1),
      oK: (x0,x1,x2,x3,x4,x5,x6,x7,x8,x9) => x0.drawImage(x1,x2,x3,x4,x5,x6,x7,x8,x9),
      oL: x0 => x0.userAgent,
      oM: x0 => x0.speed,
      oN: (x0,x1) => { x0.pointerEvents = x1 },
      p: (o0, o1, o2, o3) => [o0, o1, o2, o3],
      pB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint32Array) return 1;
        return 2;
      },
      pC: x0 => x0.vendor,
      pD: x0 => x0.region,
      pE: x0 => x0.offsetX,
      pF: (o, start, length) => new BigInt64Array(o.buffer, o.byteOffset + start, length),
      pG: (x0,x1) => { x0.tabIndex = x1 },
      pH: x0 => x0.done,
      pI: x0 => x0.files,
      pJ: x0 => new Blob(x0),
      pK: (x0,x1) => x0.getContext(x1),
      pL: () => ({}),
      pM: x0 => x0.heading,
      pN: (x0,x1) => { x0.transformOrigin = x1 },
      q: (x0,x1,x2) => { x0[x1] = x2 },
      qB: Function.prototype.call.bind(DataView.prototype.getInt32),
      qC: (x0,x1) => x0.createTextNode(x1),
      qD: x0 => x0.script,
      qE: (o, p, r) => o.replace(p, () => r),
      qF: (x0,x1,x2,x3) => x0.pushState(x1,x2,x3),
      qG: (x0,x1) => { x0.action = x1 },
      qH: (o, m, a) => o[m].apply(o, a),
      qI: (x0,x1) => { x0.value = x1 },
      qJ: x0 => x0.close(),
      qK: x0 => x0.format,
      qL: x0 => globalThis.pdfjsLib.getDocument(x0),
      qM: x0 => x0.accuracy,
      qN: (x0,x1) => { x0.transform = x1 },
      r: (o, p) => o[p],
      rB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Int32Array) return 1;
        return 2;
      },
      rC: (x0,x1) => { x0.id = x1 },
      rD: x0 => x0.language,
      rE: (o, p, r) => o.replaceAll(p, () => r),
      rF: x0 => x0.history,
      rG: (x0,x1) => { x0.method = x1 },
      rH: x0 => x0.iterator,
      rI: (x0,x1) => { x0.fontSize = x1 },
      rJ: x0 => x0.naturalHeight,
      rK: (x0,x1,x2,x3,x4) => x0.getImageData(x1,x2,x3,x4),
      rL: (x0,x1) => x0.getContext(x1),
      rM: x0 => x0.altitudeAccuracy,
      rN: (x0,x1) => { x0.muted = x1 },
      s: () => globalThis,
      sB: o => o instanceof Uint16Array,
      sC: (x0,x1) => { x0.nonce = x1 },
      sD: x0 => x0.languages,
      sE: x0 => x0.deltaMode,
      sF: x0 => x0.search,
      sG: (x0,x1) => { x0.noValidate = x1 },
      sH: () => globalThis.Symbol,
      sI: (x0,x1) => { x0.inset = x1 },
      sJ: x0 => x0.naturalWidth,
      sK: x0 => x0.data,
      sL: (x0,x1) => x0.getPage(x1),
      sM: x0 => x0.altitude,
      sN: (x0,x1) => { x0.autoplay = x1 },
      t: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      tB: Function.prototype.call.bind(DataView.prototype.getUint16),
      tC: x0 => x0.nonce,
      tD: (x0,x1) => x0.observe(x1),
      tE: x0 => x0.deltaY,
      tF: x0 => x0.location,
      tG: x0 => x0.click(),
      tH: (x0,x1) => new Intl.Segmenter(x0,x1),
      tI: (x0,x1) => { x0.accept = x1 },
      tJ: (x0,x1) => { x0.src = x1 },
      tK: (x0,x1,x2) => x0.insertBefore(x1,x2),
      tL: (x0,x1) => x0.getViewport(x1),
      tM: x0 => x0.timestamp,
      tN: x0 => globalThis.MediaRecorder.isTypeSupported(x0),
      u: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      uB: o => o instanceof Int16Array,
      uC: () => globalThis.window.flutterConfiguration,
      uD: (wasmFunction,f) => finalizeWrapper(f, function(x0,x1) { return wasmFunction(f,arguments.length,x0,x1) }),
      uE: x0 => x0.deltaX,
      uF: x0 => x0.pathname,
      uG: (x0,x1) => x0.getElementsByClassName(x1),
      uH: x0 => x0.Segmenter,
      uI: (x0,x1) => { x0.type = x1 },
      uJ: x0 => x0.displayHeight,
      uK: x0 => x0.id,
      uL: (x0,x1) => x0.render(x1),
      uM: x0 => x0.longitude,
      uN: x0 => new Event(x0),
      v: (x0,x1) => ({addView: x0,removeView: x1}),
      vB: Function.prototype.call.bind(DataView.prototype.getInt16),
      vC: (x0,x1) => x0.attachShadow(x1),
      vD: x0 => new ResizeObserver(x0),
      vE: x0 => x0.wheelDeltaY,
      vF: (x0,x1,x2,x3) => x0.replaceState(x1,x2,x3),
      vG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF32ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      vH: () => new TextDecoder(),
      vI: (x0,x1) => x0.createElement(x1),
      vJ: x0 => x0.displayWidth,
      vK: x0 => x0.offsetHeight,
      vL: (wasmFunction,f) => finalizeWrapper(f, function(x0) { return wasmFunction(f,arguments.length,x0) }),
      vM: x0 => x0.latitude,
      vN: x0 => x0.type,
      w: (l, r) => l === r,
      wB: o => o instanceof Uint8ClampedArray,
      wC: (x0,x1) => x0.createElement(x1),
      wD: (x0,x1) => x0.getPropertyValue(x1),
      wE: x0 => x0.wheelDeltaX,
      wF: o => {
        const proto = Object.getPrototypeOf(o);
        return proto === Object.prototype || proto === null;
      },
      wG: (jsArray, jsArrayOffset, wasmArray, wasmArrayOffset, length) => {
        const setValue = dartInstance.exports.$wasmF64ArraySet;
        for (let i = 0; i < length; i++) {
          setValue(wasmArray, wasmArrayOffset + i, jsArray[jsArrayOffset + i]);
        }
      },
      wH: (map, o, v) => map.set(o, v),
      wI: () => globalThis.document,
      wJ: x0 => x0.duration,
      wK: x0 => x0.offsetWidth,
      wL: (x0,x1) => x0.toBlob(x1),
      wM: x0 => x0.coords,
      wN: x0 => x0.orientation,
      x: x0 => x0.random(),
      xB: o => {
        if (o === null || o === undefined) return 0;
        if (o instanceof Uint8Array) return 1;
        return 2;
      },
      xC: x0 => x0.scale,
      xD: x0 => globalThis.parseFloat(x0),
      xE: x0 => x0.bottom,
      xF: o => Object.keys(o),
      xG: (x0,x1) => x0.dispatchEvent(x1),
      xH: (map, o) => map.get(o),
      xI: (x0,x1) => { x0.padding = x1 },
      xJ: (x0,x1) => ({frameIndex: x0,completeFramesOnly: x1}),
      xK: x0 => x0.stopPropagation(),
      xL: x0 => x0.cleanup(),
      xM: (x0,x1) => x0.query(x1),
      xN: x0 => x0.screen,
      y: () => globalThis.Math,
      yB: Function.prototype.call.bind(DataView.prototype.setInt32),
      yC: x0 => x0.visualViewport,
      yD: (x0,x1) => x0.getComputedStyle(x1),
      yE: x0 => x0.right,
      yF: x0 => x0.state,
      yG: (x0,x1) => x0.createEvent(x1),
      yH: () => new WeakMap(),
      yI: (x0,x1) => { x0.margin = x1 },
      yJ: (x0,x1) => x0.decode(x1),
      yK: x0 => x0.disabled,
      yL: x0 => x0.destroy(),
      yM: x0 => x0.state,
      yN: x0 => x0.load(),
      z: (x0,x1,x2,x3) => x0.addEventListener(x1,x2,x3),
      zB: Function.prototype.call.bind(DataView.prototype.setUint32),
      zC: x0 => x0.devicePixelRatio,
      zD: x0 => x0.documentElement,
      zE: x0 => x0.clientY,
      zF: x0 => x0.hash,
      zG: (x0,x1,x2,x3) => x0.initEvent(x1,x2,x3),
      zH: (a, i) => a.splice(i, 1),
      zI: (x0,x1) => { x0.cursor = x1 },
      zJ: x0 => x0.image,
      zK: (x0,x1) => { x0.min = x1 },
      zL: x0 => x0.height,
      zM: x0 => x0.permissions,
      zN: x0 => x0.getTracks(),

    };

    const baseImports = {
      _: dart2wasm,
      Math: Math,
      Date: Date,
      Object: Object,
      Array: Array,
      Reflect: Reflect,
      WebAssembly: {
        JSTag: WebAssembly.JSTag,
      },
      "": new Proxy({}, { get(_, prop) { return prop; } }),

    };

    

    dartInstance = await WebAssembly.instantiate(this.module, {
      ...baseImports,
      ...additionalImports,
      
    });

    return new InstantiatedApp(this, dartInstance);
  }
}

class InstantiatedApp {
  constructor(compiledApp, instantiatedModule) {
    this.compiledApp = compiledApp;
    this.instantiatedModule = instantiatedModule;
  }

  // Call the main function with the given arguments.
  invokeMain(...args) {
    this.instantiatedModule.exports.$invokeMain(args);
  }
}
