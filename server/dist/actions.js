// @bun
// ../node_modules/zod/v4/core/core.js
var _a;
function $constructor(name, initializer, params) {
  function init(inst, def) {
    if (!inst._zod) {
      Object.defineProperty(inst, "_zod", {
        value: {
          def,
          constr: _,
          traits: new Set
        },
        enumerable: false
      });
    }
    if (inst._zod.traits.has(name)) {
      return;
    }
    inst._zod.traits.add(name);
    initializer(inst, def);
    const proto = _.prototype;
    const keys = Object.keys(proto);
    for (let i = 0;i < keys.length; i++) {
      const k = keys[i];
      if (!(k in inst)) {
        inst[k] = proto[k].bind(inst);
      }
    }
  }
  const Parent = params?.Parent ?? Object;

  class Definition extends Parent {
  }
  Object.defineProperty(Definition, "name", { value: name });
  function _(def) {
    var _a;
    const inst = params?.Parent ? new Definition : this;
    init(inst, def);
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    for (const fn of inst._zod.deferred) {
      fn();
    }
    return inst;
  }
  Object.defineProperty(_, "init", { value: init });
  Object.defineProperty(_, Symbol.hasInstance, {
    value: (inst) => {
      if (params?.Parent && inst instanceof params.Parent)
        return true;
      return inst?._zod?.traits?.has(name);
    }
  });
  Object.defineProperty(_, "name", { value: name });
  return _;
}
var $brand = Symbol("zod_brand");

class $ZodAsyncError extends Error {
  constructor() {
    super(`Encountered Promise during synchronous parse. Use .parseAsync() instead.`);
  }
}

class $ZodEncodeError extends Error {
  constructor(name) {
    super(`Encountered unidirectional transform during encode: ${name}`);
    this.name = "ZodEncodeError";
  }
}
(_a = globalThis).__zod_globalConfig ?? (_a.__zod_globalConfig = {});
var globalConfig = globalThis.__zod_globalConfig;
function config(newConfig) {
  if (newConfig)
    Object.assign(globalConfig, newConfig);
  return globalConfig;
}
// ../node_modules/zod/v4/core/util.js
function getEnumValues(entries) {
  const numericValues = Object.values(entries).filter((v) => typeof v === "number");
  const values = Object.entries(entries).filter(([k, _]) => numericValues.indexOf(+k) === -1).map(([_, v]) => v);
  return values;
}
function jsonStringifyReplacer(_, value) {
  if (typeof value === "bigint")
    return value.toString();
  return value;
}
function cached(getter) {
  const set = false;
  return {
    get value() {
      if (!set) {
        const value = getter();
        Object.defineProperty(this, "value", { value });
        return value;
      }
      throw new Error("cached value already set");
    }
  };
}
function nullish(input) {
  return input === null || input === undefined;
}
function cleanRegex(source) {
  const start = source.startsWith("^") ? 1 : 0;
  const end = source.endsWith("$") ? source.length - 1 : source.length;
  return source.slice(start, end);
}
function floatSafeRemainder(val, step) {
  const ratio = val / step;
  const roundedRatio = Math.round(ratio);
  const tolerance = Number.EPSILON * Math.max(Math.abs(ratio), 1);
  if (Math.abs(ratio - roundedRatio) < tolerance)
    return 0;
  return ratio - roundedRatio;
}
var EVALUATING = /* @__PURE__ */ Symbol("evaluating");
function defineLazy(object, key, getter) {
  let value = undefined;
  Object.defineProperty(object, key, {
    get() {
      if (value === EVALUATING) {
        return;
      }
      if (value === undefined) {
        value = EVALUATING;
        value = getter();
      }
      return value;
    },
    set(v) {
      Object.defineProperty(object, key, {
        value: v
      });
    },
    configurable: true
  });
}
function assignProp(target, prop, value) {
  Object.defineProperty(target, prop, {
    value,
    writable: true,
    enumerable: true,
    configurable: true
  });
}
function mergeDefs(...defs) {
  const mergedDescriptors = {};
  for (const def of defs) {
    const descriptors = Object.getOwnPropertyDescriptors(def);
    Object.assign(mergedDescriptors, descriptors);
  }
  return Object.defineProperties({}, mergedDescriptors);
}
function esc(str) {
  return JSON.stringify(str);
}
function slugify(input) {
  return input.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var captureStackTrace = "captureStackTrace" in Error ? Error.captureStackTrace : (..._args) => {};
function isObject(data) {
  return typeof data === "object" && data !== null && !Array.isArray(data);
}
var allowsEval = /* @__PURE__ */ cached(() => {
  if (globalConfig.jitless) {
    return false;
  }
  if (typeof navigator !== "undefined" && navigator?.userAgent?.includes("Cloudflare")) {
    return false;
  }
  try {
    const F = Function;
    new F("");
    return true;
  } catch (_) {
    return false;
  }
});
function isPlainObject(o) {
  if (isObject(o) === false)
    return false;
  const ctor = o.constructor;
  if (ctor === undefined)
    return true;
  if (typeof ctor !== "function")
    return true;
  const prot = ctor.prototype;
  if (isObject(prot) === false)
    return false;
  if (Object.prototype.hasOwnProperty.call(prot, "isPrototypeOf") === false) {
    return false;
  }
  return true;
}
function shallowClone(o) {
  if (isPlainObject(o))
    return { ...o };
  if (Array.isArray(o))
    return [...o];
  if (o instanceof Map)
    return new Map(o);
  if (o instanceof Set)
    return new Set(o);
  return o;
}
var propertyKeyTypes = /* @__PURE__ */ new Set(["string", "number", "symbol"]);
function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function clone(inst, def, params) {
  const cl = new inst._zod.constr(def ?? inst._zod.def);
  if (!def || params?.parent)
    cl._zod.parent = inst;
  return cl;
}
function normalizeParams(_params) {
  const params = _params;
  if (!params)
    return {};
  if (typeof params === "string")
    return { error: () => params };
  if (params?.message !== undefined) {
    if (params?.error !== undefined)
      throw new Error("Cannot specify both `message` and `error` params");
    params.error = params.message;
  }
  delete params.message;
  if (typeof params.error === "string")
    return { ...params, error: () => params.error };
  return params;
}
function optionalKeys(shape) {
  return Object.keys(shape).filter((k) => {
    return shape[k]._zod.optin === "optional" && shape[k]._zod.optout === "optional";
  });
}
var NUMBER_FORMAT_RANGES = {
  safeint: [Number.MIN_SAFE_INTEGER, Number.MAX_SAFE_INTEGER],
  int32: [-2147483648, 2147483647],
  uint32: [0, 4294967295],
  float32: [-340282346638528860000000000000000000000, 340282346638528860000000000000000000000],
  float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
};
function pick(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".pick() cannot be used on object schemas containing refinements");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const newShape = {};
      for (const key in mask) {
        if (!(key in currDef.shape)) {
          throw new Error(`Unrecognized key: "${key}"`);
        }
        if (!mask[key])
          continue;
        newShape[key] = currDef.shape[key];
      }
      assignProp(this, "shape", newShape);
      return newShape;
    },
    checks: []
  });
  return clone(schema, def);
}
function omit(schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".omit() cannot be used on object schemas containing refinements");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const newShape = { ...schema._zod.def.shape };
      for (const key in mask) {
        if (!(key in currDef.shape)) {
          throw new Error(`Unrecognized key: "${key}"`);
        }
        if (!mask[key])
          continue;
        delete newShape[key];
      }
      assignProp(this, "shape", newShape);
      return newShape;
    },
    checks: []
  });
  return clone(schema, def);
}
function extend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to extend: expected a plain object");
  }
  const checks = schema._zod.def.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    const existingShape = schema._zod.def.shape;
    for (const key in shape) {
      if (Object.getOwnPropertyDescriptor(existingShape, key) !== undefined) {
        throw new Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
      }
    }
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const _shape = { ...schema._zod.def.shape, ...shape };
      assignProp(this, "shape", _shape);
      return _shape;
    }
  });
  return clone(schema, def);
}
function safeExtend(schema, shape) {
  if (!isPlainObject(shape)) {
    throw new Error("Invalid input to safeExtend: expected a plain object");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const _shape = { ...schema._zod.def.shape, ...shape };
      assignProp(this, "shape", _shape);
      return _shape;
    }
  });
  return clone(schema, def);
}
function merge(a, b) {
  if (a._zod.def.checks?.length) {
    throw new Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
  }
  const def = mergeDefs(a._zod.def, {
    get shape() {
      const _shape = { ...a._zod.def.shape, ...b._zod.def.shape };
      assignProp(this, "shape", _shape);
      return _shape;
    },
    get catchall() {
      return b._zod.def.catchall;
    },
    checks: b._zod.def.checks ?? []
  });
  return clone(a, def);
}
function partial(Class, schema, mask) {
  const currDef = schema._zod.def;
  const checks = currDef.checks;
  const hasChecks = checks && checks.length > 0;
  if (hasChecks) {
    throw new Error(".partial() cannot be used on object schemas containing refinements");
  }
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const oldShape = schema._zod.def.shape;
      const shape = { ...oldShape };
      if (mask) {
        for (const key in mask) {
          if (!(key in oldShape)) {
            throw new Error(`Unrecognized key: "${key}"`);
          }
          if (!mask[key])
            continue;
          shape[key] = Class ? new Class({
            type: "optional",
            innerType: oldShape[key]
          }) : oldShape[key];
        }
      } else {
        for (const key in oldShape) {
          shape[key] = Class ? new Class({
            type: "optional",
            innerType: oldShape[key]
          }) : oldShape[key];
        }
      }
      assignProp(this, "shape", shape);
      return shape;
    },
    checks: []
  });
  return clone(schema, def);
}
function required(Class, schema, mask) {
  const def = mergeDefs(schema._zod.def, {
    get shape() {
      const oldShape = schema._zod.def.shape;
      const shape = { ...oldShape };
      if (mask) {
        for (const key in mask) {
          if (!(key in shape)) {
            throw new Error(`Unrecognized key: "${key}"`);
          }
          if (!mask[key])
            continue;
          shape[key] = new Class({
            type: "nonoptional",
            innerType: oldShape[key]
          });
        }
      } else {
        for (const key in oldShape) {
          shape[key] = new Class({
            type: "nonoptional",
            innerType: oldShape[key]
          });
        }
      }
      assignProp(this, "shape", shape);
      return shape;
    }
  });
  return clone(schema, def);
}
function aborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue !== true) {
      return true;
    }
  }
  return false;
}
function explicitlyAborted(x, startIndex = 0) {
  if (x.aborted === true)
    return true;
  for (let i = startIndex;i < x.issues.length; i++) {
    if (x.issues[i]?.continue === false) {
      return true;
    }
  }
  return false;
}
function prefixIssues(path, issues) {
  return issues.map((iss) => {
    var _a;
    (_a = iss).path ?? (_a.path = []);
    iss.path.unshift(path);
    return iss;
  });
}
function unwrapMessage(message) {
  return typeof message === "string" ? message : message?.message;
}
function finalizeIssue(iss, ctx, config) {
  const message = iss.message ? iss.message : unwrapMessage(iss.inst?._zod.def?.error?.(iss)) ?? unwrapMessage(ctx?.error?.(iss)) ?? unwrapMessage(config.customError?.(iss)) ?? unwrapMessage(config.localeError?.(iss)) ?? "Invalid input";
  const { inst: _inst, continue: _continue, input: _input, ...rest } = iss;
  rest.path ?? (rest.path = []);
  rest.message = message;
  if (ctx?.reportInput) {
    rest.input = _input;
  }
  return rest;
}
function getLengthableOrigin(input) {
  if (Array.isArray(input))
    return "array";
  if (typeof input === "string")
    return "string";
  return "unknown";
}
function issue(...args) {
  const [iss, input, inst] = args;
  if (typeof iss === "string") {
    return {
      message: iss,
      code: "custom",
      input,
      inst
    };
  }
  return { ...iss };
}

// ../node_modules/zod/v4/core/errors.js
var initializer = (inst, def) => {
  inst.name = "$ZodError";
  Object.defineProperty(inst, "_zod", {
    value: inst._zod,
    enumerable: false
  });
  Object.defineProperty(inst, "issues", {
    value: def,
    enumerable: false
  });
  inst.message = JSON.stringify(def, jsonStringifyReplacer, 2);
  Object.defineProperty(inst, "toString", {
    value: () => inst.message,
    enumerable: false
  });
};
var $ZodError = $constructor("$ZodError", initializer);
var $ZodRealError = $constructor("$ZodError", initializer, { Parent: Error });
function flattenError(error, mapper = (issue) => issue.message) {
  const fieldErrors = {};
  const formErrors = [];
  for (const sub of error.issues) {
    if (sub.path.length > 0) {
      fieldErrors[sub.path[0]] = fieldErrors[sub.path[0]] || [];
      fieldErrors[sub.path[0]].push(mapper(sub));
    } else {
      formErrors.push(mapper(sub));
    }
  }
  return { formErrors, fieldErrors };
}
function formatError(error, mapper = (issue) => issue.message) {
  const fieldErrors = { _errors: [] };
  const processError = (error, path = []) => {
    for (const issue of error.issues) {
      if (issue.code === "invalid_union" && issue.errors.length) {
        issue.errors.map((issues) => processError({ issues }, [...path, ...issue.path]));
      } else if (issue.code === "invalid_key") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else if (issue.code === "invalid_element") {
        processError({ issues: issue.issues }, [...path, ...issue.path]);
      } else {
        const fullpath = [...path, ...issue.path];
        if (fullpath.length === 0) {
          fieldErrors._errors.push(mapper(issue));
        } else {
          let curr = fieldErrors;
          let i = 0;
          while (i < fullpath.length) {
            const el = fullpath[i];
            const terminal = i === fullpath.length - 1;
            if (!terminal) {
              curr[el] = curr[el] || { _errors: [] };
            } else {
              curr[el] = curr[el] || { _errors: [] };
              curr[el]._errors.push(mapper(issue));
            }
            curr = curr[el];
            i++;
          }
        }
      }
    }
  };
  processError(error);
  return fieldErrors;
}

// ../node_modules/zod/v4/core/parse.js
var _parse = (_Err) => (schema, value, _ctx, _params) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  if (result.issues.length) {
    const e = new (_params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
    captureStackTrace(e, _params?.callee);
    throw e;
  }
  return result.value;
};
var _parseAsync = (_Err) => async (schema, value, _ctx, params) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  if (result.issues.length) {
    const e = new (params?.Err ?? _Err)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())));
    captureStackTrace(e, params?.callee);
    throw e;
  }
  return result.value;
};
var _safeParse = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: false } : { async: false };
  const result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise) {
    throw new $ZodAsyncError;
  }
  return result.issues.length ? {
    success: false,
    error: new (_Err ?? $ZodError)(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  } : { success: true, data: result.value };
};
var safeParse = /* @__PURE__ */ _safeParse($ZodRealError);
var _safeParseAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, async: true } : { async: true };
  let result = schema._zod.run({ value, issues: [] }, ctx);
  if (result instanceof Promise)
    result = await result;
  return result.issues.length ? {
    success: false,
    error: new _Err(result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  } : { success: true, data: result.value };
};
var safeParseAsync = /* @__PURE__ */ _safeParseAsync($ZodRealError);
var _encode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _parse(_Err)(schema, value, ctx);
};
var _decode = (_Err) => (schema, value, _ctx) => {
  return _parse(_Err)(schema, value, _ctx);
};
var _encodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _parseAsync(_Err)(schema, value, ctx);
};
var _decodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _parseAsync(_Err)(schema, value, _ctx);
};
var _safeEncode = (_Err) => (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParse(_Err)(schema, value, ctx);
};
var _safeDecode = (_Err) => (schema, value, _ctx) => {
  return _safeParse(_Err)(schema, value, _ctx);
};
var _safeEncodeAsync = (_Err) => async (schema, value, _ctx) => {
  const ctx = _ctx ? { ..._ctx, direction: "backward" } : { direction: "backward" };
  return _safeParseAsync(_Err)(schema, value, ctx);
};
var _safeDecodeAsync = (_Err) => async (schema, value, _ctx) => {
  return _safeParseAsync(_Err)(schema, value, _ctx);
};
// ../node_modules/zod/v4/core/regexes.js
var cuid = /^[cC][0-9a-z]{6,}$/;
var cuid2 = /^[0-9a-z]+$/;
var ulid = /^[0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{26}$/;
var xid = /^[0-9a-vA-V]{20}$/;
var ksuid = /^[A-Za-z0-9]{27}$/;
var nanoid = /^[a-zA-Z0-9_-]{21}$/;
var duration = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/;
var guid = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/;
var uuid = (version) => {
  if (!version)
    return /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/;
  return new RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${version}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`);
};
var email = /^(?!\.)(?!.*\.\.)([A-Za-z0-9_'+\-\.]*)[A-Za-z0-9_+-]@([A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/;
var _emoji = `^(\\p{Extended_Pictographic}|\\p{Emoji_Component})+$`;
function emoji() {
  return new RegExp(_emoji, "u");
}
var ipv4 = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/;
var ipv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/;
var cidrv4 = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/;
var cidrv6 = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|::|([0-9a-fA-F]{1,4})?::([0-9a-fA-F]{1,4}:?){0,6})\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/;
var base64 = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/;
var base64url = /^[A-Za-z0-9_-]*$/;
var httpProtocol = /^https?$/;
var e164 = /^\+[1-9]\d{6,14}$/;
var dateSource = `(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))`;
var date = /* @__PURE__ */ new RegExp(`^${dateSource}$`);
function timeSource(args) {
  const hhmm = `(?:[01]\\d|2[0-3]):[0-5]\\d`;
  const regex = typeof args.precision === "number" ? args.precision === -1 ? `${hhmm}` : args.precision === 0 ? `${hhmm}:[0-5]\\d` : `${hhmm}:[0-5]\\d\\.\\d{${args.precision}}` : `${hhmm}(?::[0-5]\\d(?:\\.\\d+)?)?`;
  return regex;
}
function time(args) {
  return new RegExp(`^${timeSource(args)}$`);
}
function datetime(args) {
  const time = timeSource({ precision: args.precision });
  const opts = ["Z"];
  if (args.local)
    opts.push("");
  if (args.offset)
    opts.push(`([+-](?:[01]\\d|2[0-3]):[0-5]\\d)`);
  const timeRegex = `${time}(?:${opts.join("|")})`;
  return new RegExp(`^${dateSource}T(?:${timeRegex})$`);
}
var string = (params) => {
  const regex = params ? `[\\s\\S]{${params?.minimum ?? 0},${params?.maximum ?? ""}}` : `[\\s\\S]*`;
  return new RegExp(`^${regex}$`);
};
var integer = /^-?\d+$/;
var number = /^-?\d+(?:\.\d+)?$/;
var boolean = /^(?:true|false)$/i;
var _null = /^null$/i;
var lowercase = /^[^A-Z]*$/;
var uppercase = /^[^a-z]*$/;

// ../node_modules/zod/v4/core/checks.js
var $ZodCheck = /* @__PURE__ */ $constructor("$ZodCheck", (inst, def) => {
  var _a;
  inst._zod ?? (inst._zod = {});
  inst._zod.def = def;
  (_a = inst._zod).onattach ?? (_a.onattach = []);
});
var numericOriginMap = {
  number: "number",
  bigint: "bigint",
  object: "date"
};
var $ZodCheckLessThan = /* @__PURE__ */ $constructor("$ZodCheckLessThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    const curr = (def.inclusive ? bag.maximum : bag.exclusiveMaximum) ?? Number.POSITIVE_INFINITY;
    if (def.value < curr) {
      if (def.inclusive)
        bag.maximum = def.value;
      else
        bag.exclusiveMaximum = def.value;
    }
  });
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value <= def.value : payload.value < def.value) {
      return;
    }
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckGreaterThan = /* @__PURE__ */ $constructor("$ZodCheckGreaterThan", (inst, def) => {
  $ZodCheck.init(inst, def);
  const origin = numericOriginMap[typeof def.value];
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    const curr = (def.inclusive ? bag.minimum : bag.exclusiveMinimum) ?? Number.NEGATIVE_INFINITY;
    if (def.value > curr) {
      if (def.inclusive)
        bag.minimum = def.value;
      else
        bag.exclusiveMinimum = def.value;
    }
  });
  inst._zod.check = (payload) => {
    if (def.inclusive ? payload.value >= def.value : payload.value > def.value) {
      return;
    }
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: typeof def.value === "object" ? def.value.getTime() : def.value,
      input: payload.value,
      inclusive: def.inclusive,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMultipleOf = /* @__PURE__ */ $constructor("$ZodCheckMultipleOf", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.onattach.push((inst) => {
    var _a;
    (_a = inst._zod.bag).multipleOf ?? (_a.multipleOf = def.value);
  });
  inst._zod.check = (payload) => {
    if (typeof payload.value !== typeof def.value)
      throw new Error("Cannot mix number and bigint in multiple_of check.");
    const isMultiple = typeof payload.value === "bigint" ? payload.value % def.value === BigInt(0) : floatSafeRemainder(payload.value, def.value) === 0;
    if (isMultiple)
      return;
    payload.issues.push({
      origin: typeof payload.value,
      code: "not_multiple_of",
      divisor: def.value,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckNumberFormat = /* @__PURE__ */ $constructor("$ZodCheckNumberFormat", (inst, def) => {
  $ZodCheck.init(inst, def);
  def.format = def.format || "float64";
  const isInt = def.format?.includes("int");
  const origin = isInt ? "int" : "number";
  const [minimum, maximum] = NUMBER_FORMAT_RANGES[def.format];
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.format = def.format;
    bag.minimum = minimum;
    bag.maximum = maximum;
    if (isInt)
      bag.pattern = integer;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    if (isInt) {
      if (!Number.isInteger(input)) {
        payload.issues.push({
          expected: origin,
          format: def.format,
          code: "invalid_type",
          continue: false,
          input,
          inst
        });
        return;
      }
      if (!Number.isSafeInteger(input)) {
        if (input > 0) {
          payload.issues.push({
            input,
            code: "too_big",
            maximum: Number.MAX_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        } else {
          payload.issues.push({
            input,
            code: "too_small",
            minimum: Number.MIN_SAFE_INTEGER,
            note: "Integers must be within the safe integer range.",
            inst,
            origin,
            inclusive: true,
            continue: !def.abort
          });
        }
        return;
      }
    }
    if (input < minimum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_small",
        minimum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
    if (input > maximum) {
      payload.issues.push({
        origin: "number",
        input,
        code: "too_big",
        maximum,
        inclusive: true,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCheckMaxLength = /* @__PURE__ */ $constructor("$ZodCheckMaxLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const curr = inst._zod.bag.maximum ?? Number.POSITIVE_INFINITY;
    if (def.maximum < curr)
      inst._zod.bag.maximum = def.maximum;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length <= def.maximum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_big",
      maximum: def.maximum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckMinLength = /* @__PURE__ */ $constructor("$ZodCheckMinLength", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const curr = inst._zod.bag.minimum ?? Number.NEGATIVE_INFINITY;
    if (def.minimum > curr)
      inst._zod.bag.minimum = def.minimum;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length >= def.minimum)
      return;
    const origin = getLengthableOrigin(input);
    payload.issues.push({
      origin,
      code: "too_small",
      minimum: def.minimum,
      inclusive: true,
      input,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLengthEquals = /* @__PURE__ */ $constructor("$ZodCheckLengthEquals", (inst, def) => {
  var _a;
  $ZodCheck.init(inst, def);
  (_a = inst._zod.def).when ?? (_a.when = (payload) => {
    const val = payload.value;
    return !nullish(val) && val.length !== undefined;
  });
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.minimum = def.length;
    bag.maximum = def.length;
    bag.length = def.length;
  });
  inst._zod.check = (payload) => {
    const input = payload.value;
    const length = input.length;
    if (length === def.length)
      return;
    const origin = getLengthableOrigin(input);
    const tooBig = length > def.length;
    payload.issues.push({
      origin,
      ...tooBig ? { code: "too_big", maximum: def.length } : { code: "too_small", minimum: def.length },
      inclusive: true,
      exact: true,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStringFormat = /* @__PURE__ */ $constructor("$ZodCheckStringFormat", (inst, def) => {
  var _a, _b;
  $ZodCheck.init(inst, def);
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.format = def.format;
    if (def.pattern) {
      bag.patterns ?? (bag.patterns = new Set);
      bag.patterns.add(def.pattern);
    }
  });
  if (def.pattern)
    (_a = inst._zod).check ?? (_a.check = (payload) => {
      def.pattern.lastIndex = 0;
      if (def.pattern.test(payload.value))
        return;
      payload.issues.push({
        origin: "string",
        code: "invalid_format",
        format: def.format,
        input: payload.value,
        ...def.pattern ? { pattern: def.pattern.toString() } : {},
        inst,
        continue: !def.abort
      });
    });
  else
    (_b = inst._zod).check ?? (_b.check = () => {});
});
var $ZodCheckRegex = /* @__PURE__ */ $constructor("$ZodCheckRegex", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    def.pattern.lastIndex = 0;
    if (def.pattern.test(payload.value))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "regex",
      input: payload.value,
      pattern: def.pattern.toString(),
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckLowerCase = /* @__PURE__ */ $constructor("$ZodCheckLowerCase", (inst, def) => {
  def.pattern ?? (def.pattern = lowercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckUpperCase = /* @__PURE__ */ $constructor("$ZodCheckUpperCase", (inst, def) => {
  def.pattern ?? (def.pattern = uppercase);
  $ZodCheckStringFormat.init(inst, def);
});
var $ZodCheckIncludes = /* @__PURE__ */ $constructor("$ZodCheckIncludes", (inst, def) => {
  $ZodCheck.init(inst, def);
  const escapedRegex = escapeRegex(def.includes);
  const pattern = new RegExp(typeof def.position === "number" ? `^.{${def.position}}${escapedRegex}` : escapedRegex);
  def.pattern = pattern;
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.patterns ?? (bag.patterns = new Set);
    bag.patterns.add(pattern);
  });
  inst._zod.check = (payload) => {
    if (payload.value.includes(def.includes, def.position))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "includes",
      includes: def.includes,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckStartsWith = /* @__PURE__ */ $constructor("$ZodCheckStartsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`^${escapeRegex(def.prefix)}.*`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.patterns ?? (bag.patterns = new Set);
    bag.patterns.add(pattern);
  });
  inst._zod.check = (payload) => {
    if (payload.value.startsWith(def.prefix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "starts_with",
      prefix: def.prefix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckEndsWith = /* @__PURE__ */ $constructor("$ZodCheckEndsWith", (inst, def) => {
  $ZodCheck.init(inst, def);
  const pattern = new RegExp(`.*${escapeRegex(def.suffix)}$`);
  def.pattern ?? (def.pattern = pattern);
  inst._zod.onattach.push((inst) => {
    const bag = inst._zod.bag;
    bag.patterns ?? (bag.patterns = new Set);
    bag.patterns.add(pattern);
  });
  inst._zod.check = (payload) => {
    if (payload.value.endsWith(def.suffix))
      return;
    payload.issues.push({
      origin: "string",
      code: "invalid_format",
      format: "ends_with",
      suffix: def.suffix,
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodCheckOverwrite = /* @__PURE__ */ $constructor("$ZodCheckOverwrite", (inst, def) => {
  $ZodCheck.init(inst, def);
  inst._zod.check = (payload) => {
    payload.value = def.tx(payload.value);
  };
});

// ../node_modules/zod/v4/core/doc.js
class Doc {
  constructor(args = []) {
    this.content = [];
    this.indent = 0;
    if (this)
      this.args = args;
  }
  indented(fn) {
    this.indent += 1;
    fn(this);
    this.indent -= 1;
  }
  write(arg) {
    if (typeof arg === "function") {
      arg(this, { execution: "sync" });
      arg(this, { execution: "async" });
      return;
    }
    const content = arg;
    const lines = content.split(`
`).filter((x) => x);
    const minIndent = Math.min(...lines.map((x) => x.length - x.trimStart().length));
    const dedented = lines.map((x) => x.slice(minIndent)).map((x) => " ".repeat(this.indent * 2) + x);
    for (const line of dedented) {
      this.content.push(line);
    }
  }
  compile() {
    const F = Function;
    const args = this?.args;
    const content = this?.content ?? [``];
    const lines = [...content.map((x) => `  ${x}`)];
    return new F(...args, lines.join(`
`));
  }
}

// ../node_modules/zod/v4/core/versions.js
var version = {
  major: 4,
  minor: 4,
  patch: 3
};

// ../node_modules/zod/v4/core/schemas.js
var $ZodType = /* @__PURE__ */ $constructor("$ZodType", (inst, def) => {
  var _a;
  inst ?? (inst = {});
  inst._zod.def = def;
  inst._zod.bag = inst._zod.bag || {};
  inst._zod.version = version;
  const checks = [...inst._zod.def.checks ?? []];
  if (inst._zod.traits.has("$ZodCheck")) {
    checks.unshift(inst);
  }
  for (const ch of checks) {
    for (const fn of ch._zod.onattach) {
      fn(inst);
    }
  }
  if (checks.length === 0) {
    (_a = inst._zod).deferred ?? (_a.deferred = []);
    inst._zod.deferred?.push(() => {
      inst._zod.run = inst._zod.parse;
    });
  } else {
    const runChecks = (payload, checks, ctx) => {
      let isAborted = aborted(payload);
      let asyncResult;
      for (const ch of checks) {
        if (ch._zod.def.when) {
          if (explicitlyAborted(payload))
            continue;
          const shouldRun = ch._zod.def.when(payload);
          if (!shouldRun)
            continue;
        } else if (isAborted) {
          continue;
        }
        const currLen = payload.issues.length;
        const _ = ch._zod.check(payload);
        if (_ instanceof Promise && ctx?.async === false) {
          throw new $ZodAsyncError;
        }
        if (asyncResult || _ instanceof Promise) {
          asyncResult = (asyncResult ?? Promise.resolve()).then(async () => {
            await _;
            const nextLen = payload.issues.length;
            if (nextLen === currLen)
              return;
            if (!isAborted)
              isAborted = aborted(payload, currLen);
          });
        } else {
          const nextLen = payload.issues.length;
          if (nextLen === currLen)
            continue;
          if (!isAborted)
            isAborted = aborted(payload, currLen);
        }
      }
      if (asyncResult) {
        return asyncResult.then(() => {
          return payload;
        });
      }
      return payload;
    };
    const handleCanaryResult = (canary, payload, ctx) => {
      if (aborted(canary)) {
        canary.aborted = true;
        return canary;
      }
      const checkResult = runChecks(payload, checks, ctx);
      if (checkResult instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return checkResult.then((checkResult) => inst._zod.parse(checkResult, ctx));
      }
      return inst._zod.parse(checkResult, ctx);
    };
    inst._zod.run = (payload, ctx) => {
      if (ctx.skipChecks) {
        return inst._zod.parse(payload, ctx);
      }
      if (ctx.direction === "backward") {
        const canary = inst._zod.parse({ value: payload.value, issues: [] }, { ...ctx, skipChecks: true });
        if (canary instanceof Promise) {
          return canary.then((canary) => {
            return handleCanaryResult(canary, payload, ctx);
          });
        }
        return handleCanaryResult(canary, payload, ctx);
      }
      const result = inst._zod.parse(payload, ctx);
      if (result instanceof Promise) {
        if (ctx.async === false)
          throw new $ZodAsyncError;
        return result.then((result) => runChecks(result, checks, ctx));
      }
      return runChecks(result, checks, ctx);
    };
  }
  defineLazy(inst, "~standard", () => ({
    validate: (value) => {
      try {
        const r = safeParse(inst, value);
        return r.success ? { value: r.data } : { issues: r.error?.issues };
      } catch (_) {
        return safeParseAsync(inst, value).then((r) => r.success ? { value: r.data } : { issues: r.error?.issues });
      }
    },
    vendor: "zod",
    version: 1
  }));
});
var $ZodString = /* @__PURE__ */ $constructor("$ZodString", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = [...inst?._zod.bag?.patterns ?? []].pop() ?? string(inst._zod.bag);
  inst._zod.parse = (payload, _) => {
    if (def.coerce)
      try {
        payload.value = String(payload.value);
      } catch (_) {}
    if (typeof payload.value === "string")
      return payload;
    payload.issues.push({
      expected: "string",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
var $ZodStringFormat = /* @__PURE__ */ $constructor("$ZodStringFormat", (inst, def) => {
  $ZodCheckStringFormat.init(inst, def);
  $ZodString.init(inst, def);
});
var $ZodGUID = /* @__PURE__ */ $constructor("$ZodGUID", (inst, def) => {
  def.pattern ?? (def.pattern = guid);
  $ZodStringFormat.init(inst, def);
});
var $ZodUUID = /* @__PURE__ */ $constructor("$ZodUUID", (inst, def) => {
  if (def.version) {
    const versionMap = {
      v1: 1,
      v2: 2,
      v3: 3,
      v4: 4,
      v5: 5,
      v6: 6,
      v7: 7,
      v8: 8
    };
    const v = versionMap[def.version];
    if (v === undefined)
      throw new Error(`Invalid UUID version: "${def.version}"`);
    def.pattern ?? (def.pattern = uuid(v));
  } else
    def.pattern ?? (def.pattern = uuid());
  $ZodStringFormat.init(inst, def);
});
var $ZodEmail = /* @__PURE__ */ $constructor("$ZodEmail", (inst, def) => {
  def.pattern ?? (def.pattern = email);
  $ZodStringFormat.init(inst, def);
});
var $ZodURL = /* @__PURE__ */ $constructor("$ZodURL", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    try {
      const trimmed = payload.value.trim();
      if (!def.normalize && def.protocol?.source === httpProtocol.source) {
        if (!/^https?:\/\//i.test(trimmed)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid URL format",
            input: payload.value,
            inst,
            continue: !def.abort
          });
          return;
        }
      }
      const url = new URL(trimmed);
      if (def.hostname) {
        def.hostname.lastIndex = 0;
        if (!def.hostname.test(url.hostname)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid hostname",
            pattern: def.hostname.source,
            input: payload.value,
            inst,
            continue: !def.abort
          });
        }
      }
      if (def.protocol) {
        def.protocol.lastIndex = 0;
        if (!def.protocol.test(url.protocol.endsWith(":") ? url.protocol.slice(0, -1) : url.protocol)) {
          payload.issues.push({
            code: "invalid_format",
            format: "url",
            note: "Invalid protocol",
            pattern: def.protocol.source,
            input: payload.value,
            inst,
            continue: !def.abort
          });
        }
      }
      if (def.normalize) {
        payload.value = url.href;
      } else {
        payload.value = trimmed;
      }
      return;
    } catch (_) {
      payload.issues.push({
        code: "invalid_format",
        format: "url",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodEmoji = /* @__PURE__ */ $constructor("$ZodEmoji", (inst, def) => {
  def.pattern ?? (def.pattern = emoji());
  $ZodStringFormat.init(inst, def);
});
var $ZodNanoID = /* @__PURE__ */ $constructor("$ZodNanoID", (inst, def) => {
  def.pattern ?? (def.pattern = nanoid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID = /* @__PURE__ */ $constructor("$ZodCUID", (inst, def) => {
  def.pattern ?? (def.pattern = cuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodCUID2 = /* @__PURE__ */ $constructor("$ZodCUID2", (inst, def) => {
  def.pattern ?? (def.pattern = cuid2);
  $ZodStringFormat.init(inst, def);
});
var $ZodULID = /* @__PURE__ */ $constructor("$ZodULID", (inst, def) => {
  def.pattern ?? (def.pattern = ulid);
  $ZodStringFormat.init(inst, def);
});
var $ZodXID = /* @__PURE__ */ $constructor("$ZodXID", (inst, def) => {
  def.pattern ?? (def.pattern = xid);
  $ZodStringFormat.init(inst, def);
});
var $ZodKSUID = /* @__PURE__ */ $constructor("$ZodKSUID", (inst, def) => {
  def.pattern ?? (def.pattern = ksuid);
  $ZodStringFormat.init(inst, def);
});
var $ZodISODateTime = /* @__PURE__ */ $constructor("$ZodISODateTime", (inst, def) => {
  def.pattern ?? (def.pattern = datetime(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODate = /* @__PURE__ */ $constructor("$ZodISODate", (inst, def) => {
  def.pattern ?? (def.pattern = date);
  $ZodStringFormat.init(inst, def);
});
var $ZodISOTime = /* @__PURE__ */ $constructor("$ZodISOTime", (inst, def) => {
  def.pattern ?? (def.pattern = time(def));
  $ZodStringFormat.init(inst, def);
});
var $ZodISODuration = /* @__PURE__ */ $constructor("$ZodISODuration", (inst, def) => {
  def.pattern ?? (def.pattern = duration);
  $ZodStringFormat.init(inst, def);
});
var $ZodIPv4 = /* @__PURE__ */ $constructor("$ZodIPv4", (inst, def) => {
  def.pattern ?? (def.pattern = ipv4);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.format = `ipv4`;
});
var $ZodIPv6 = /* @__PURE__ */ $constructor("$ZodIPv6", (inst, def) => {
  def.pattern ?? (def.pattern = ipv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.format = `ipv6`;
  inst._zod.check = (payload) => {
    try {
      new URL(`http://[${payload.value}]`);
    } catch {
      payload.issues.push({
        code: "invalid_format",
        format: "ipv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
var $ZodCIDRv4 = /* @__PURE__ */ $constructor("$ZodCIDRv4", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv4);
  $ZodStringFormat.init(inst, def);
});
var $ZodCIDRv6 = /* @__PURE__ */ $constructor("$ZodCIDRv6", (inst, def) => {
  def.pattern ?? (def.pattern = cidrv6);
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    const parts = payload.value.split("/");
    try {
      if (parts.length !== 2)
        throw new Error;
      const [address, prefix] = parts;
      if (!prefix)
        throw new Error;
      const prefixNum = Number(prefix);
      if (`${prefixNum}` !== prefix)
        throw new Error;
      if (prefixNum < 0 || prefixNum > 128)
        throw new Error;
      new URL(`http://[${address}]`);
    } catch {
      payload.issues.push({
        code: "invalid_format",
        format: "cidrv6",
        input: payload.value,
        inst,
        continue: !def.abort
      });
    }
  };
});
function isValidBase64(data) {
  if (data === "")
    return true;
  if (/\s/.test(data))
    return false;
  if (data.length % 4 !== 0)
    return false;
  try {
    atob(data);
    return true;
  } catch {
    return false;
  }
}
var $ZodBase64 = /* @__PURE__ */ $constructor("$ZodBase64", (inst, def) => {
  def.pattern ?? (def.pattern = base64);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.contentEncoding = "base64";
  inst._zod.check = (payload) => {
    if (isValidBase64(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
function isValidBase64URL(data) {
  if (!base64url.test(data))
    return false;
  const base64 = data.replace(/[-_]/g, (c) => c === "-" ? "+" : "/");
  const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, "=");
  return isValidBase64(padded);
}
var $ZodBase64URL = /* @__PURE__ */ $constructor("$ZodBase64URL", (inst, def) => {
  def.pattern ?? (def.pattern = base64url);
  $ZodStringFormat.init(inst, def);
  inst._zod.bag.contentEncoding = "base64url";
  inst._zod.check = (payload) => {
    if (isValidBase64URL(payload.value))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "base64url",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodE164 = /* @__PURE__ */ $constructor("$ZodE164", (inst, def) => {
  def.pattern ?? (def.pattern = e164);
  $ZodStringFormat.init(inst, def);
});
function isValidJWT(token, algorithm = null) {
  try {
    const tokensParts = token.split(".");
    if (tokensParts.length !== 3)
      return false;
    const [header] = tokensParts;
    if (!header)
      return false;
    const parsedHeader = JSON.parse(atob(header));
    if ("typ" in parsedHeader && parsedHeader?.typ !== "JWT")
      return false;
    if (!parsedHeader.alg)
      return false;
    if (algorithm && (!("alg" in parsedHeader) || parsedHeader.alg !== algorithm))
      return false;
    return true;
  } catch {
    return false;
  }
}
var $ZodJWT = /* @__PURE__ */ $constructor("$ZodJWT", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  inst._zod.check = (payload) => {
    if (isValidJWT(payload.value, def.alg))
      return;
    payload.issues.push({
      code: "invalid_format",
      format: "jwt",
      input: payload.value,
      inst,
      continue: !def.abort
    });
  };
});
var $ZodNumber = /* @__PURE__ */ $constructor("$ZodNumber", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = inst._zod.bag.pattern ?? number;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Number(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "number" && !Number.isNaN(input) && Number.isFinite(input)) {
      return payload;
    }
    const received = typeof input === "number" ? Number.isNaN(input) ? "NaN" : !Number.isFinite(input) ? "Infinity" : undefined : undefined;
    payload.issues.push({
      expected: "number",
      code: "invalid_type",
      input,
      inst,
      ...received ? { received } : {}
    });
    return payload;
  };
});
var $ZodNumberFormat = /* @__PURE__ */ $constructor("$ZodNumberFormat", (inst, def) => {
  $ZodCheckNumberFormat.init(inst, def);
  $ZodNumber.init(inst, def);
});
var $ZodBoolean = /* @__PURE__ */ $constructor("$ZodBoolean", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = boolean;
  inst._zod.parse = (payload, _ctx) => {
    if (def.coerce)
      try {
        payload.value = Boolean(payload.value);
      } catch (_) {}
    const input = payload.value;
    if (typeof input === "boolean")
      return payload;
    payload.issues.push({
      expected: "boolean",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodNull = /* @__PURE__ */ $constructor("$ZodNull", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.pattern = _null;
  inst._zod.values = new Set([null]);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (input === null)
      return payload;
    payload.issues.push({
      expected: "null",
      code: "invalid_type",
      input,
      inst
    });
    return payload;
  };
});
var $ZodUnknown = /* @__PURE__ */ $constructor("$ZodUnknown", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload) => payload;
});
var $ZodNever = /* @__PURE__ */ $constructor("$ZodNever", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _ctx) => {
    payload.issues.push({
      expected: "never",
      code: "invalid_type",
      input: payload.value,
      inst
    });
    return payload;
  };
});
function handleArrayResult(result, final, index) {
  if (result.issues.length) {
    final.issues.push(...prefixIssues(index, result.issues));
  }
  final.value[index] = result.value;
}
var $ZodArray = /* @__PURE__ */ $constructor("$ZodArray", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!Array.isArray(input)) {
      payload.issues.push({
        expected: "array",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = Array(input.length);
    const proms = [];
    for (let i = 0;i < input.length; i++) {
      const item = input[i];
      const result = def.element._zod.run({
        value: item,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        proms.push(result.then((result) => handleArrayResult(result, payload, i)));
      } else {
        handleArrayResult(result, payload, i);
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
function handlePropertyResult(result, final, key, input, isOptionalIn, isOptionalOut) {
  const isPresent = key in input;
  if (result.issues.length) {
    if (isOptionalIn && isOptionalOut && !isPresent) {
      return;
    }
    final.issues.push(...prefixIssues(key, result.issues));
  }
  if (!isPresent && !isOptionalIn) {
    if (!result.issues.length) {
      final.issues.push({
        code: "invalid_type",
        expected: "nonoptional",
        input: undefined,
        path: [key]
      });
    }
    return;
  }
  if (result.value === undefined) {
    if (isPresent) {
      final.value[key] = undefined;
    }
  } else {
    final.value[key] = result.value;
  }
}
function normalizeDef(def) {
  const keys = Object.keys(def.shape);
  for (const k of keys) {
    if (!def.shape?.[k]?._zod?.traits?.has("$ZodType")) {
      throw new Error(`Invalid element at key "${k}": expected a Zod schema`);
    }
  }
  const okeys = optionalKeys(def.shape);
  return {
    ...def,
    keys,
    keySet: new Set(keys),
    numKeys: keys.length,
    optionalKeys: new Set(okeys)
  };
}
function handleCatchall(proms, input, payload, ctx, def, inst) {
  const unrecognized = [];
  const keySet = def.keySet;
  const _catchall = def.catchall._zod;
  const t = _catchall.def.type;
  const isOptionalIn = _catchall.optin === "optional";
  const isOptionalOut = _catchall.optout === "optional";
  for (const key in input) {
    if (key === "__proto__")
      continue;
    if (keySet.has(key))
      continue;
    if (t === "never") {
      unrecognized.push(key);
      continue;
    }
    const r = _catchall.run({ value: input[key], issues: [] }, ctx);
    if (r instanceof Promise) {
      proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut)));
    } else {
      handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut);
    }
  }
  if (unrecognized.length) {
    payload.issues.push({
      code: "unrecognized_keys",
      keys: unrecognized,
      input,
      inst
    });
  }
  if (!proms.length)
    return payload;
  return Promise.all(proms).then(() => {
    return payload;
  });
}
var $ZodObject = /* @__PURE__ */ $constructor("$ZodObject", (inst, def) => {
  $ZodType.init(inst, def);
  const desc = Object.getOwnPropertyDescriptor(def, "shape");
  if (!desc?.get) {
    const sh = def.shape;
    Object.defineProperty(def, "shape", {
      get: () => {
        const newSh = { ...sh };
        Object.defineProperty(def, "shape", {
          value: newSh
        });
        return newSh;
      }
    });
  }
  const _normalized = cached(() => normalizeDef(def));
  defineLazy(inst._zod, "propValues", () => {
    const shape = def.shape;
    const propValues = {};
    for (const key in shape) {
      const field = shape[key]._zod;
      if (field.values) {
        propValues[key] ?? (propValues[key] = new Set);
        for (const v of field.values)
          propValues[key].add(v);
      }
    }
    return propValues;
  });
  const isObject2 = isObject;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    payload.value = {};
    const proms = [];
    const shape = value.shape;
    for (const key of value.keys) {
      const el = shape[key];
      const isOptionalIn = el._zod.optin === "optional";
      const isOptionalOut = el._zod.optout === "optional";
      const r = el._zod.run({ value: input[key], issues: [] }, ctx);
      if (r instanceof Promise) {
        proms.push(r.then((r) => handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut)));
      } else {
        handlePropertyResult(r, payload, key, input, isOptionalIn, isOptionalOut);
      }
    }
    if (!catchall) {
      return proms.length ? Promise.all(proms).then(() => payload) : payload;
    }
    return handleCatchall(proms, input, payload, ctx, _normalized.value, inst);
  };
});
var $ZodObjectJIT = /* @__PURE__ */ $constructor("$ZodObjectJIT", (inst, def) => {
  $ZodObject.init(inst, def);
  const superParse = inst._zod.parse;
  const _normalized = cached(() => normalizeDef(def));
  const generateFastpass = (shape) => {
    const doc = new Doc(["shape", "payload", "ctx"]);
    const normalized = _normalized.value;
    const parseStr = (key) => {
      const k = esc(key);
      return `shape[${k}]._zod.run({ value: input[${k}], issues: [] }, ctx)`;
    };
    doc.write(`const input = payload.value;`);
    const ids = Object.create(null);
    let counter = 0;
    for (const key of normalized.keys) {
      ids[key] = `key_${counter++}`;
    }
    doc.write(`const newResult = {};`);
    for (const key of normalized.keys) {
      const id = ids[key];
      const k = esc(key);
      const schema = shape[key];
      const isOptionalIn = schema?._zod?.optin === "optional";
      const isOptionalOut = schema?._zod?.optout === "optional";
      doc.write(`const ${id} = ${parseStr(key)};`);
      if (isOptionalIn && isOptionalOut) {
        doc.write(`
        if (${id}.issues.length) {
          if (${k} in input) {
            payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
              ...iss,
              path: iss.path ? [${k}, ...iss.path] : [${k}]
            })));
          }
        }
        
        if (${id}.value === undefined) {
          if (${k} in input) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }
        
      `);
      } else if (!isOptionalIn) {
        doc.write(`
        const ${id}_present = ${k} in input;
        if (${id}.issues.length) {
          payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${k}, ...iss.path] : [${k}]
          })));
        }
        if (!${id}_present && !${id}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${k}]
          });
        }

        if (${id}_present) {
          if (${id}.value === undefined) {
            newResult[${k}] = undefined;
          } else {
            newResult[${k}] = ${id}.value;
          }
        }

      `);
      } else {
        doc.write(`
        if (${id}.issues.length) {
          payload.issues = payload.issues.concat(${id}.issues.map(iss => ({
            ...iss,
            path: iss.path ? [${k}, ...iss.path] : [${k}]
          })));
        }
        
        if (${id}.value === undefined) {
          if (${k} in input) {
            newResult[${k}] = undefined;
          }
        } else {
          newResult[${k}] = ${id}.value;
        }
        
      `);
      }
    }
    doc.write(`payload.value = newResult;`);
    doc.write(`return payload;`);
    const fn = doc.compile();
    return (payload, ctx) => fn(shape, payload, ctx);
  };
  let fastpass;
  const isObject2 = isObject;
  const jit = !globalConfig.jitless;
  const allowsEval2 = allowsEval;
  const fastEnabled = jit && allowsEval2.value;
  const catchall = def.catchall;
  let value;
  inst._zod.parse = (payload, ctx) => {
    value ?? (value = _normalized.value);
    const input = payload.value;
    if (!isObject2(input)) {
      payload.issues.push({
        expected: "object",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    if (jit && fastEnabled && ctx?.async === false && ctx.jitless !== true) {
      if (!fastpass)
        fastpass = generateFastpass(def.shape);
      payload = fastpass(payload, ctx);
      if (!catchall)
        return payload;
      return handleCatchall([], input, payload, ctx, value, inst);
    }
    return superParse(payload, ctx);
  };
});
function handleUnionResults(results, final, inst, ctx) {
  for (const result of results) {
    if (result.issues.length === 0) {
      final.value = result.value;
      return final;
    }
  }
  const nonaborted = results.filter((r) => !aborted(r));
  if (nonaborted.length === 1) {
    final.value = nonaborted[0].value;
    return nonaborted[0];
  }
  final.issues.push({
    code: "invalid_union",
    input: final.value,
    inst,
    errors: results.map((result) => result.issues.map((iss) => finalizeIssue(iss, ctx, config())))
  });
  return final;
}
var $ZodUnion = /* @__PURE__ */ $constructor("$ZodUnion", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "optin", () => def.options.some((o) => o._zod.optin === "optional") ? "optional" : undefined);
  defineLazy(inst._zod, "optout", () => def.options.some((o) => o._zod.optout === "optional") ? "optional" : undefined);
  defineLazy(inst._zod, "values", () => {
    if (def.options.every((o) => o._zod.values)) {
      return new Set(def.options.flatMap((option) => Array.from(option._zod.values)));
    }
    return;
  });
  defineLazy(inst._zod, "pattern", () => {
    if (def.options.every((o) => o._zod.pattern)) {
      const patterns = def.options.map((o) => o._zod.pattern);
      return new RegExp(`^(${patterns.map((p) => cleanRegex(p.source)).join("|")})$`);
    }
    return;
  });
  const first = def.options.length === 1 ? def.options[0]._zod.run : null;
  inst._zod.parse = (payload, ctx) => {
    if (first) {
      return first(payload, ctx);
    }
    let async = false;
    const results = [];
    for (const option of def.options) {
      const result = option._zod.run({
        value: payload.value,
        issues: []
      }, ctx);
      if (result instanceof Promise) {
        results.push(result);
        async = true;
      } else {
        if (result.issues.length === 0)
          return result;
        results.push(result);
      }
    }
    if (!async)
      return handleUnionResults(results, payload, inst, ctx);
    return Promise.all(results).then((results) => {
      return handleUnionResults(results, payload, inst, ctx);
    });
  };
});
var $ZodIntersection = /* @__PURE__ */ $constructor("$ZodIntersection", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    const left = def.left._zod.run({ value: input, issues: [] }, ctx);
    const right = def.right._zod.run({ value: input, issues: [] }, ctx);
    const async = left instanceof Promise || right instanceof Promise;
    if (async) {
      return Promise.all([left, right]).then(([left, right]) => {
        return handleIntersectionResults(payload, left, right);
      });
    }
    return handleIntersectionResults(payload, left, right);
  };
});
function mergeValues(a, b) {
  if (a === b) {
    return { valid: true, data: a };
  }
  if (a instanceof Date && b instanceof Date && +a === +b) {
    return { valid: true, data: a };
  }
  if (isPlainObject(a) && isPlainObject(b)) {
    const bKeys = Object.keys(b);
    const sharedKeys = Object.keys(a).filter((key) => bKeys.indexOf(key) !== -1);
    const newObj = { ...a, ...b };
    for (const key of sharedKeys) {
      const sharedValue = mergeValues(a[key], b[key]);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [key, ...sharedValue.mergeErrorPath]
        };
      }
      newObj[key] = sharedValue.data;
    }
    return { valid: true, data: newObj };
  }
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) {
      return { valid: false, mergeErrorPath: [] };
    }
    const newArray = [];
    for (let index = 0;index < a.length; index++) {
      const itemA = a[index];
      const itemB = b[index];
      const sharedValue = mergeValues(itemA, itemB);
      if (!sharedValue.valid) {
        return {
          valid: false,
          mergeErrorPath: [index, ...sharedValue.mergeErrorPath]
        };
      }
      newArray.push(sharedValue.data);
    }
    return { valid: true, data: newArray };
  }
  return { valid: false, mergeErrorPath: [] };
}
function handleIntersectionResults(result, left, right) {
  const unrecKeys = new Map;
  let unrecIssue;
  for (const iss of left.issues) {
    if (iss.code === "unrecognized_keys") {
      unrecIssue ?? (unrecIssue = iss);
      for (const k of iss.keys) {
        if (!unrecKeys.has(k))
          unrecKeys.set(k, {});
        unrecKeys.get(k).l = true;
      }
    } else {
      result.issues.push(iss);
    }
  }
  for (const iss of right.issues) {
    if (iss.code === "unrecognized_keys") {
      for (const k of iss.keys) {
        if (!unrecKeys.has(k))
          unrecKeys.set(k, {});
        unrecKeys.get(k).r = true;
      }
    } else {
      result.issues.push(iss);
    }
  }
  const bothKeys = [...unrecKeys].filter(([, f]) => f.l && f.r).map(([k]) => k);
  if (bothKeys.length && unrecIssue) {
    result.issues.push({ ...unrecIssue, keys: bothKeys });
  }
  if (aborted(result))
    return result;
  const merged = mergeValues(left.value, right.value);
  if (!merged.valid) {
    throw new Error(`Unmergable intersection. Error path: ` + `${JSON.stringify(merged.mergeErrorPath)}`);
  }
  result.value = merged.data;
  return result;
}
var $ZodRecord = /* @__PURE__ */ $constructor("$ZodRecord", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, ctx) => {
    const input = payload.value;
    if (!isPlainObject(input)) {
      payload.issues.push({
        expected: "record",
        code: "invalid_type",
        input,
        inst
      });
      return payload;
    }
    const proms = [];
    const values = def.keyType._zod.values;
    if (values) {
      payload.value = {};
      const recordKeys = new Set;
      for (const key of values) {
        if (typeof key === "string" || typeof key === "number" || typeof key === "symbol") {
          recordKeys.add(typeof key === "number" ? key.toString() : key);
          const keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
          if (keyResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (keyResult.issues.length) {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
            continue;
          }
          const outKey = keyResult.value;
          const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
          if (result instanceof Promise) {
            proms.push(result.then((result) => {
              if (result.issues.length) {
                payload.issues.push(...prefixIssues(key, result.issues));
              }
              payload.value[outKey] = result.value;
            }));
          } else {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[outKey] = result.value;
          }
        }
      }
      let unrecognized;
      for (const key in input) {
        if (!recordKeys.has(key)) {
          unrecognized = unrecognized ?? [];
          unrecognized.push(key);
        }
      }
      if (unrecognized && unrecognized.length > 0) {
        payload.issues.push({
          code: "unrecognized_keys",
          input,
          inst,
          keys: unrecognized
        });
      }
    } else {
      payload.value = {};
      for (const key of Reflect.ownKeys(input)) {
        if (key === "__proto__")
          continue;
        if (!Object.prototype.propertyIsEnumerable.call(input, key))
          continue;
        let keyResult = def.keyType._zod.run({ value: key, issues: [] }, ctx);
        if (keyResult instanceof Promise) {
          throw new Error("Async schemas not supported in object keys currently");
        }
        const checkNumericKey = typeof key === "string" && number.test(key) && keyResult.issues.length;
        if (checkNumericKey) {
          const retryResult = def.keyType._zod.run({ value: Number(key), issues: [] }, ctx);
          if (retryResult instanceof Promise) {
            throw new Error("Async schemas not supported in object keys currently");
          }
          if (retryResult.issues.length === 0) {
            keyResult = retryResult;
          }
        }
        if (keyResult.issues.length) {
          if (def.mode === "loose") {
            payload.value[key] = input[key];
          } else {
            payload.issues.push({
              code: "invalid_key",
              origin: "record",
              issues: keyResult.issues.map((iss) => finalizeIssue(iss, ctx, config())),
              input: key,
              path: [key],
              inst
            });
          }
          continue;
        }
        const result = def.valueType._zod.run({ value: input[key], issues: [] }, ctx);
        if (result instanceof Promise) {
          proms.push(result.then((result) => {
            if (result.issues.length) {
              payload.issues.push(...prefixIssues(key, result.issues));
            }
            payload.value[keyResult.value] = result.value;
          }));
        } else {
          if (result.issues.length) {
            payload.issues.push(...prefixIssues(key, result.issues));
          }
          payload.value[keyResult.value] = result.value;
        }
      }
    }
    if (proms.length) {
      return Promise.all(proms).then(() => payload);
    }
    return payload;
  };
});
var $ZodEnum = /* @__PURE__ */ $constructor("$ZodEnum", (inst, def) => {
  $ZodType.init(inst, def);
  const values = getEnumValues(def.entries);
  const valuesSet = new Set(values);
  inst._zod.values = valuesSet;
  inst._zod.pattern = new RegExp(`^(${values.filter((k) => propertyKeyTypes.has(typeof k)).map((o) => typeof o === "string" ? escapeRegex(o) : o.toString()).join("|")})$`);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (valuesSet.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodLiteral = /* @__PURE__ */ $constructor("$ZodLiteral", (inst, def) => {
  $ZodType.init(inst, def);
  if (def.values.length === 0) {
    throw new Error("Cannot create literal schema with no valid values");
  }
  const values = new Set(def.values);
  inst._zod.values = values;
  inst._zod.pattern = new RegExp(`^(${def.values.map((o) => typeof o === "string" ? escapeRegex(o) : o ? escapeRegex(o.toString()) : String(o)).join("|")})$`);
  inst._zod.parse = (payload, _ctx) => {
    const input = payload.value;
    if (values.has(input)) {
      return payload;
    }
    payload.issues.push({
      code: "invalid_value",
      values: def.values,
      input,
      inst
    });
    return payload;
  };
});
var $ZodTransform = /* @__PURE__ */ $constructor("$ZodTransform", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    const _out = def.transform(payload.value, payload);
    if (ctx.async) {
      const output = _out instanceof Promise ? _out : Promise.resolve(_out);
      return output.then((output) => {
        payload.value = output;
        payload.fallback = true;
        return payload;
      });
    }
    if (_out instanceof Promise) {
      throw new $ZodAsyncError;
    }
    payload.value = _out;
    payload.fallback = true;
    return payload;
  };
});
function handleOptionalResult(result, input) {
  if (input === undefined && (result.issues.length || result.fallback)) {
    return { issues: [], value: undefined };
  }
  return result;
}
var $ZodOptional = /* @__PURE__ */ $constructor("$ZodOptional", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  inst._zod.optout = "optional";
  defineLazy(inst._zod, "values", () => {
    return def.innerType._zod.values ? new Set([...def.innerType._zod.values, undefined]) : undefined;
  });
  defineLazy(inst._zod, "pattern", () => {
    const pattern = def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)})?$`) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (def.innerType._zod.optin === "optional") {
      const input = payload.value;
      const result = def.innerType._zod.run(payload, ctx);
      if (result instanceof Promise)
        return result.then((r) => handleOptionalResult(r, input));
      return handleOptionalResult(result, input);
    }
    if (payload.value === undefined) {
      return payload;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodExactOptional = /* @__PURE__ */ $constructor("$ZodExactOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  defineLazy(inst._zod, "pattern", () => def.innerType._zod.pattern);
  inst._zod.parse = (payload, ctx) => {
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNullable = /* @__PURE__ */ $constructor("$ZodNullable", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "optin", () => def.innerType._zod.optin);
  defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
  defineLazy(inst._zod, "pattern", () => {
    const pattern = def.innerType._zod.pattern;
    return pattern ? new RegExp(`^(${cleanRegex(pattern.source)}|null)$`) : undefined;
  });
  defineLazy(inst._zod, "values", () => {
    return def.innerType._zod.values ? new Set([...def.innerType._zod.values, null]) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    if (payload.value === null)
      return payload;
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodDefault = /* @__PURE__ */ $constructor("$ZodDefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
      return payload;
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleDefaultResult(result, def));
    }
    return handleDefaultResult(result, def);
  };
});
function handleDefaultResult(payload, def) {
  if (payload.value === undefined) {
    payload.value = def.defaultValue;
  }
  return payload;
}
var $ZodPrefault = /* @__PURE__ */ $constructor("$ZodPrefault", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    if (payload.value === undefined) {
      payload.value = def.defaultValue;
    }
    return def.innerType._zod.run(payload, ctx);
  };
});
var $ZodNonOptional = /* @__PURE__ */ $constructor("$ZodNonOptional", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "values", () => {
    const v = def.innerType._zod.values;
    return v ? new Set([...v].filter((x) => x !== undefined)) : undefined;
  });
  inst._zod.parse = (payload, ctx) => {
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => handleNonOptionalResult(result, inst));
    }
    return handleNonOptionalResult(result, inst);
  };
});
function handleNonOptionalResult(payload, inst) {
  if (!payload.issues.length && payload.value === undefined) {
    payload.issues.push({
      code: "invalid_type",
      expected: "nonoptional",
      input: payload.value,
      inst
    });
  }
  return payload;
}
var $ZodCatch = /* @__PURE__ */ $constructor("$ZodCatch", (inst, def) => {
  $ZodType.init(inst, def);
  inst._zod.optin = "optional";
  defineLazy(inst._zod, "optout", () => def.innerType._zod.optout);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then((result) => {
        payload.value = result.value;
        if (result.issues.length) {
          payload.value = def.catchValue({
            ...payload,
            error: {
              issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
            },
            input: payload.value
          });
          payload.issues = [];
          payload.fallback = true;
        }
        return payload;
      });
    }
    payload.value = result.value;
    if (result.issues.length) {
      payload.value = def.catchValue({
        ...payload,
        error: {
          issues: result.issues.map((iss) => finalizeIssue(iss, ctx, config()))
        },
        input: payload.value
      });
      payload.issues = [];
      payload.fallback = true;
    }
    return payload;
  };
});
var $ZodPipe = /* @__PURE__ */ $constructor("$ZodPipe", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "values", () => def.in._zod.values);
  defineLazy(inst._zod, "optin", () => def.in._zod.optin);
  defineLazy(inst._zod, "optout", () => def.out._zod.optout);
  defineLazy(inst._zod, "propValues", () => def.in._zod.propValues);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      const right = def.out._zod.run(payload, ctx);
      if (right instanceof Promise) {
        return right.then((right) => handlePipeResult(right, def.in, ctx));
      }
      return handlePipeResult(right, def.in, ctx);
    }
    const left = def.in._zod.run(payload, ctx);
    if (left instanceof Promise) {
      return left.then((left) => handlePipeResult(left, def.out, ctx));
    }
    return handlePipeResult(left, def.out, ctx);
  };
});
function handlePipeResult(left, next, ctx) {
  if (left.issues.length) {
    left.aborted = true;
    return left;
  }
  return next._zod.run({ value: left.value, issues: left.issues, fallback: left.fallback }, ctx);
}
var $ZodReadonly = /* @__PURE__ */ $constructor("$ZodReadonly", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "propValues", () => def.innerType._zod.propValues);
  defineLazy(inst._zod, "values", () => def.innerType._zod.values);
  defineLazy(inst._zod, "optin", () => def.innerType?._zod?.optin);
  defineLazy(inst._zod, "optout", () => def.innerType?._zod?.optout);
  inst._zod.parse = (payload, ctx) => {
    if (ctx.direction === "backward") {
      return def.innerType._zod.run(payload, ctx);
    }
    const result = def.innerType._zod.run(payload, ctx);
    if (result instanceof Promise) {
      return result.then(handleReadonlyResult);
    }
    return handleReadonlyResult(result);
  };
});
function handleReadonlyResult(payload) {
  payload.value = Object.freeze(payload.value);
  return payload;
}
var $ZodLazy = /* @__PURE__ */ $constructor("$ZodLazy", (inst, def) => {
  $ZodType.init(inst, def);
  defineLazy(inst._zod, "innerType", () => {
    const d = def;
    if (!d._cachedInner)
      d._cachedInner = def.getter();
    return d._cachedInner;
  });
  defineLazy(inst._zod, "pattern", () => inst._zod.innerType?._zod?.pattern);
  defineLazy(inst._zod, "propValues", () => inst._zod.innerType?._zod?.propValues);
  defineLazy(inst._zod, "optin", () => inst._zod.innerType?._zod?.optin ?? undefined);
  defineLazy(inst._zod, "optout", () => inst._zod.innerType?._zod?.optout ?? undefined);
  inst._zod.parse = (payload, ctx) => {
    const inner = inst._zod.innerType;
    return inner._zod.run(payload, ctx);
  };
});
var $ZodCustom = /* @__PURE__ */ $constructor("$ZodCustom", (inst, def) => {
  $ZodCheck.init(inst, def);
  $ZodType.init(inst, def);
  inst._zod.parse = (payload, _) => {
    return payload;
  };
  inst._zod.check = (payload) => {
    const input = payload.value;
    const r = def.fn(input);
    if (r instanceof Promise) {
      return r.then((r) => handleRefineResult(r, payload, input, inst));
    }
    handleRefineResult(r, payload, input, inst);
    return;
  };
});
function handleRefineResult(result, payload, input, inst) {
  if (!result) {
    const _iss = {
      code: "custom",
      input,
      inst,
      path: [...inst._zod.def.path ?? []],
      continue: !inst._zod.def.abort
    };
    if (inst._zod.def.params)
      _iss.params = inst._zod.def.params;
    payload.issues.push(issue(_iss));
  }
}
// ../node_modules/zod/v4/core/registries.js
var _a2;
var $output = Symbol("ZodOutput");
var $input = Symbol("ZodInput");

class $ZodRegistry {
  constructor() {
    this._map = new WeakMap;
    this._idmap = new Map;
  }
  add(schema, ..._meta) {
    const meta = _meta[0];
    this._map.set(schema, meta);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.set(meta.id, schema);
    }
    return this;
  }
  clear() {
    this._map = new WeakMap;
    this._idmap = new Map;
    return this;
  }
  remove(schema) {
    const meta = this._map.get(schema);
    if (meta && typeof meta === "object" && "id" in meta) {
      this._idmap.delete(meta.id);
    }
    this._map.delete(schema);
    return this;
  }
  get(schema) {
    const p = schema._zod.parent;
    if (p) {
      const pm = { ...this.get(p) ?? {} };
      delete pm.id;
      const f = { ...pm, ...this._map.get(schema) };
      return Object.keys(f).length ? f : undefined;
    }
    return this._map.get(schema);
  }
  has(schema) {
    return this._map.has(schema);
  }
}
function registry() {
  return new $ZodRegistry;
}
(_a2 = globalThis).__zod_globalRegistry ?? (_a2.__zod_globalRegistry = registry());
var globalRegistry = globalThis.__zod_globalRegistry;
// ../node_modules/zod/v4/core/api.js
function _string(Class, params) {
  return new Class({
    type: "string",
    ...normalizeParams(params)
  });
}
function _email(Class, params) {
  return new Class({
    type: "string",
    format: "email",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _guid(Class, params) {
  return new Class({
    type: "string",
    format: "guid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuid(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _uuidv4(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v4",
    ...normalizeParams(params)
  });
}
function _uuidv6(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v6",
    ...normalizeParams(params)
  });
}
function _uuidv7(Class, params) {
  return new Class({
    type: "string",
    format: "uuid",
    check: "string_format",
    abort: false,
    version: "v7",
    ...normalizeParams(params)
  });
}
function _url(Class, params) {
  return new Class({
    type: "string",
    format: "url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _emoji2(Class, params) {
  return new Class({
    type: "string",
    format: "emoji",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _nanoid(Class, params) {
  return new Class({
    type: "string",
    format: "nanoid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid(Class, params) {
  return new Class({
    type: "string",
    format: "cuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cuid2(Class, params) {
  return new Class({
    type: "string",
    format: "cuid2",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ulid(Class, params) {
  return new Class({
    type: "string",
    format: "ulid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _xid(Class, params) {
  return new Class({
    type: "string",
    format: "xid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ksuid(Class, params) {
  return new Class({
    type: "string",
    format: "ksuid",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv4(Class, params) {
  return new Class({
    type: "string",
    format: "ipv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _ipv6(Class, params) {
  return new Class({
    type: "string",
    format: "ipv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv4(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv4",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _cidrv6(Class, params) {
  return new Class({
    type: "string",
    format: "cidrv6",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64(Class, params) {
  return new Class({
    type: "string",
    format: "base64",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _base64url(Class, params) {
  return new Class({
    type: "string",
    format: "base64url",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _e164(Class, params) {
  return new Class({
    type: "string",
    format: "e164",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _jwt(Class, params) {
  return new Class({
    type: "string",
    format: "jwt",
    check: "string_format",
    abort: false,
    ...normalizeParams(params)
  });
}
function _isoDateTime(Class, params) {
  return new Class({
    type: "string",
    format: "datetime",
    check: "string_format",
    offset: false,
    local: false,
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDate(Class, params) {
  return new Class({
    type: "string",
    format: "date",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _isoTime(Class, params) {
  return new Class({
    type: "string",
    format: "time",
    check: "string_format",
    precision: null,
    ...normalizeParams(params)
  });
}
function _isoDuration(Class, params) {
  return new Class({
    type: "string",
    format: "duration",
    check: "string_format",
    ...normalizeParams(params)
  });
}
function _number(Class, params) {
  return new Class({
    type: "number",
    checks: [],
    ...normalizeParams(params)
  });
}
function _int(Class, params) {
  return new Class({
    type: "number",
    check: "number_format",
    abort: false,
    format: "safeint",
    ...normalizeParams(params)
  });
}
function _boolean(Class, params) {
  return new Class({
    type: "boolean",
    ...normalizeParams(params)
  });
}
function _null2(Class, params) {
  return new Class({
    type: "null",
    ...normalizeParams(params)
  });
}
function _unknown(Class) {
  return new Class({
    type: "unknown"
  });
}
function _never(Class, params) {
  return new Class({
    type: "never",
    ...normalizeParams(params)
  });
}
function _lt(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _lte(value, params) {
  return new $ZodCheckLessThan({
    check: "less_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _gt(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: false
  });
}
function _gte(value, params) {
  return new $ZodCheckGreaterThan({
    check: "greater_than",
    ...normalizeParams(params),
    value,
    inclusive: true
  });
}
function _multipleOf(value, params) {
  return new $ZodCheckMultipleOf({
    check: "multiple_of",
    ...normalizeParams(params),
    value
  });
}
function _maxLength(maximum, params) {
  const ch = new $ZodCheckMaxLength({
    check: "max_length",
    ...normalizeParams(params),
    maximum
  });
  return ch;
}
function _minLength(minimum, params) {
  return new $ZodCheckMinLength({
    check: "min_length",
    ...normalizeParams(params),
    minimum
  });
}
function _length(length, params) {
  return new $ZodCheckLengthEquals({
    check: "length_equals",
    ...normalizeParams(params),
    length
  });
}
function _regex(pattern, params) {
  return new $ZodCheckRegex({
    check: "string_format",
    format: "regex",
    ...normalizeParams(params),
    pattern
  });
}
function _lowercase(params) {
  return new $ZodCheckLowerCase({
    check: "string_format",
    format: "lowercase",
    ...normalizeParams(params)
  });
}
function _uppercase(params) {
  return new $ZodCheckUpperCase({
    check: "string_format",
    format: "uppercase",
    ...normalizeParams(params)
  });
}
function _includes(includes, params) {
  return new $ZodCheckIncludes({
    check: "string_format",
    format: "includes",
    ...normalizeParams(params),
    includes
  });
}
function _startsWith(prefix, params) {
  return new $ZodCheckStartsWith({
    check: "string_format",
    format: "starts_with",
    ...normalizeParams(params),
    prefix
  });
}
function _endsWith(suffix, params) {
  return new $ZodCheckEndsWith({
    check: "string_format",
    format: "ends_with",
    ...normalizeParams(params),
    suffix
  });
}
function _overwrite(tx) {
  return new $ZodCheckOverwrite({
    check: "overwrite",
    tx
  });
}
function _normalize(form) {
  return _overwrite((input) => input.normalize(form));
}
function _trim() {
  return _overwrite((input) => input.trim());
}
function _toLowerCase() {
  return _overwrite((input) => input.toLowerCase());
}
function _toUpperCase() {
  return _overwrite((input) => input.toUpperCase());
}
function _slugify() {
  return _overwrite((input) => slugify(input));
}
function _array(Class, element, params) {
  return new Class({
    type: "array",
    element,
    ...normalizeParams(params)
  });
}
function _refine(Class, fn, _params) {
  const schema = new Class({
    type: "custom",
    check: "custom",
    fn,
    ...normalizeParams(_params)
  });
  return schema;
}
function _superRefine(fn, params) {
  const ch = _check((payload) => {
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, ch._zod.def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        _issue.input ?? (_issue.input = payload.value);
        _issue.inst ?? (_issue.inst = ch);
        _issue.continue ?? (_issue.continue = !ch._zod.def.abort);
        payload.issues.push(issue(_issue));
      }
    };
    return fn(payload.value, payload);
  }, params);
  return ch;
}
function _check(fn, params) {
  const ch = new $ZodCheck({
    check: "custom",
    ...normalizeParams(params)
  });
  ch._zod.check = fn;
  return ch;
}
// ../node_modules/zod/v4/core/to-json-schema.js
function initializeContext(params) {
  let target = params?.target ?? "draft-2020-12";
  if (target === "draft-4")
    target = "draft-04";
  if (target === "draft-7")
    target = "draft-07";
  return {
    processors: params.processors ?? {},
    metadataRegistry: params?.metadata ?? globalRegistry,
    target,
    unrepresentable: params?.unrepresentable ?? "throw",
    override: params?.override ?? (() => {}),
    io: params?.io ?? "output",
    counter: 0,
    seen: new Map,
    cycles: params?.cycles ?? "ref",
    reused: params?.reused ?? "inline",
    external: params?.external ?? undefined
  };
}
function process(schema, ctx, _params = { path: [], schemaPath: [] }) {
  var _a;
  const def = schema._zod.def;
  const seen = ctx.seen.get(schema);
  if (seen) {
    seen.count++;
    const isCycle = _params.schemaPath.includes(schema);
    if (isCycle) {
      seen.cycle = _params.path;
    }
    return seen.schema;
  }
  const result = { schema: {}, count: 1, cycle: undefined, path: _params.path };
  ctx.seen.set(schema, result);
  const overrideSchema = schema._zod.toJSONSchema?.();
  if (overrideSchema) {
    result.schema = overrideSchema;
  } else {
    const params = {
      ..._params,
      schemaPath: [..._params.schemaPath, schema],
      path: _params.path
    };
    if (schema._zod.processJSONSchema) {
      schema._zod.processJSONSchema(ctx, result.schema, params);
    } else {
      const _json = result.schema;
      const processor = ctx.processors[def.type];
      if (!processor) {
        throw new Error(`[toJSONSchema]: Non-representable type encountered: ${def.type}`);
      }
      processor(schema, ctx, _json, params);
    }
    const parent = schema._zod.parent;
    if (parent) {
      if (!result.ref)
        result.ref = parent;
      process(parent, ctx, params);
      ctx.seen.get(parent).isParent = true;
    }
  }
  const meta = ctx.metadataRegistry.get(schema);
  if (meta)
    Object.assign(result.schema, meta);
  if (ctx.io === "input" && isTransforming(schema)) {
    delete result.schema.examples;
    delete result.schema.default;
  }
  if (ctx.io === "input" && "_prefault" in result.schema)
    (_a = result.schema).default ?? (_a.default = result.schema._prefault);
  delete result.schema._prefault;
  const _result = ctx.seen.get(schema);
  return _result.schema;
}
function extractDefs(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const idToSchema = new Map;
  for (const entry of ctx.seen.entries()) {
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      const existing = idToSchema.get(id);
      if (existing && existing !== entry[0]) {
        throw new Error(`Duplicate schema id "${id}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
      }
      idToSchema.set(id, entry[0]);
    }
  }
  const makeURI = (entry) => {
    const defsSegment = ctx.target === "draft-2020-12" ? "$defs" : "definitions";
    if (ctx.external) {
      const externalId = ctx.external.registry.get(entry[0])?.id;
      const uriGenerator = ctx.external.uri ?? ((id) => id);
      if (externalId) {
        return { ref: uriGenerator(externalId) };
      }
      const id = entry[1].defId ?? entry[1].schema.id ?? `schema${ctx.counter++}`;
      entry[1].defId = id;
      return { defId: id, ref: `${uriGenerator("__shared")}#/${defsSegment}/${id}` };
    }
    if (entry[1] === root) {
      return { ref: "#" };
    }
    const uriPrefix = `#`;
    const defUriPrefix = `${uriPrefix}/${defsSegment}/`;
    const defId = entry[1].schema.id ?? `__schema${ctx.counter++}`;
    return { defId, ref: defUriPrefix + defId };
  };
  const extractToDef = (entry) => {
    if (entry[1].schema.$ref) {
      return;
    }
    const seen = entry[1];
    const { ref, defId } = makeURI(entry);
    seen.def = { ...seen.schema };
    if (defId)
      seen.defId = defId;
    const schema = seen.schema;
    for (const key in schema) {
      delete schema[key];
    }
    schema.$ref = ref;
  };
  if (ctx.cycles === "throw") {
    for (const entry of ctx.seen.entries()) {
      const seen = entry[1];
      if (seen.cycle) {
        throw new Error("Cycle detected: " + `#/${seen.cycle?.join("/")}/<root>` + '\n\nSet the `cycles` parameter to `"ref"` to resolve cyclical schemas with defs.');
      }
    }
  }
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (schema === entry[0]) {
      extractToDef(entry);
      continue;
    }
    if (ctx.external) {
      const ext = ctx.external.registry.get(entry[0])?.id;
      if (schema !== entry[0] && ext) {
        extractToDef(entry);
        continue;
      }
    }
    const id = ctx.metadataRegistry.get(entry[0])?.id;
    if (id) {
      extractToDef(entry);
      continue;
    }
    if (seen.cycle) {
      extractToDef(entry);
      continue;
    }
    if (seen.count > 1) {
      if (ctx.reused === "ref") {
        extractToDef(entry);
        continue;
      }
    }
  }
}
function finalize(ctx, schema) {
  const root = ctx.seen.get(schema);
  if (!root)
    throw new Error("Unprocessed schema. This is a bug in Zod.");
  const flattenRef = (zodSchema) => {
    const seen = ctx.seen.get(zodSchema);
    if (seen.ref === null)
      return;
    const schema = seen.def ?? seen.schema;
    const _cached = { ...schema };
    const ref = seen.ref;
    seen.ref = null;
    if (ref) {
      flattenRef(ref);
      const refSeen = ctx.seen.get(ref);
      const refSchema = refSeen.schema;
      if (refSchema.$ref && (ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0")) {
        schema.allOf = schema.allOf ?? [];
        schema.allOf.push(refSchema);
      } else {
        Object.assign(schema, refSchema);
      }
      Object.assign(schema, _cached);
      const isParentRef = zodSchema._zod.parent === ref;
      if (isParentRef) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (!(key in _cached)) {
            delete schema[key];
          }
        }
      }
      if (refSchema.$ref && refSeen.def) {
        for (const key in schema) {
          if (key === "$ref" || key === "allOf")
            continue;
          if (key in refSeen.def && JSON.stringify(schema[key]) === JSON.stringify(refSeen.def[key])) {
            delete schema[key];
          }
        }
      }
    }
    const parent = zodSchema._zod.parent;
    if (parent && parent !== ref) {
      flattenRef(parent);
      const parentSeen = ctx.seen.get(parent);
      if (parentSeen?.schema.$ref) {
        schema.$ref = parentSeen.schema.$ref;
        if (parentSeen.def) {
          for (const key in schema) {
            if (key === "$ref" || key === "allOf")
              continue;
            if (key in parentSeen.def && JSON.stringify(schema[key]) === JSON.stringify(parentSeen.def[key])) {
              delete schema[key];
            }
          }
        }
      }
    }
    ctx.override({
      zodSchema,
      jsonSchema: schema,
      path: seen.path ?? []
    });
  };
  for (const entry of [...ctx.seen.entries()].reverse()) {
    flattenRef(entry[0]);
  }
  const result = {};
  if (ctx.target === "draft-2020-12") {
    result.$schema = "https://json-schema.org/draft/2020-12/schema";
  } else if (ctx.target === "draft-07") {
    result.$schema = "http://json-schema.org/draft-07/schema#";
  } else if (ctx.target === "draft-04") {
    result.$schema = "http://json-schema.org/draft-04/schema#";
  } else if (ctx.target === "openapi-3.0") {}
  if (ctx.external?.uri) {
    const id = ctx.external.registry.get(schema)?.id;
    if (!id)
      throw new Error("Schema is missing an `id` property");
    result.$id = ctx.external.uri(id);
  }
  Object.assign(result, root.def ?? root.schema);
  const rootMetaId = ctx.metadataRegistry.get(schema)?.id;
  if (rootMetaId !== undefined && result.id === rootMetaId)
    delete result.id;
  const defs = ctx.external?.defs ?? {};
  for (const entry of ctx.seen.entries()) {
    const seen = entry[1];
    if (seen.def && seen.defId) {
      if (seen.def.id === seen.defId)
        delete seen.def.id;
      defs[seen.defId] = seen.def;
    }
  }
  if (ctx.external) {} else {
    if (Object.keys(defs).length > 0) {
      if (ctx.target === "draft-2020-12") {
        result.$defs = defs;
      } else {
        result.definitions = defs;
      }
    }
  }
  try {
    const finalized = JSON.parse(JSON.stringify(result));
    Object.defineProperty(finalized, "~standard", {
      value: {
        ...schema["~standard"],
        jsonSchema: {
          input: createStandardJSONSchemaMethod(schema, "input", ctx.processors),
          output: createStandardJSONSchemaMethod(schema, "output", ctx.processors)
        }
      },
      enumerable: false,
      writable: false
    });
    return finalized;
  } catch (_err) {
    throw new Error("Error converting schema to JSON.");
  }
}
function isTransforming(_schema, _ctx) {
  const ctx = _ctx ?? { seen: new Set };
  if (ctx.seen.has(_schema))
    return false;
  ctx.seen.add(_schema);
  const def = _schema._zod.def;
  if (def.type === "transform")
    return true;
  if (def.type === "array")
    return isTransforming(def.element, ctx);
  if (def.type === "set")
    return isTransforming(def.valueType, ctx);
  if (def.type === "lazy")
    return isTransforming(def.getter(), ctx);
  if (def.type === "promise" || def.type === "optional" || def.type === "nonoptional" || def.type === "nullable" || def.type === "readonly" || def.type === "default" || def.type === "prefault") {
    return isTransforming(def.innerType, ctx);
  }
  if (def.type === "intersection") {
    return isTransforming(def.left, ctx) || isTransforming(def.right, ctx);
  }
  if (def.type === "record" || def.type === "map") {
    return isTransforming(def.keyType, ctx) || isTransforming(def.valueType, ctx);
  }
  if (def.type === "pipe") {
    if (_schema._zod.traits.has("$ZodCodec"))
      return true;
    return isTransforming(def.in, ctx) || isTransforming(def.out, ctx);
  }
  if (def.type === "object") {
    for (const key in def.shape) {
      if (isTransforming(def.shape[key], ctx))
        return true;
    }
    return false;
  }
  if (def.type === "union") {
    for (const option of def.options) {
      if (isTransforming(option, ctx))
        return true;
    }
    return false;
  }
  if (def.type === "tuple") {
    for (const item of def.items) {
      if (isTransforming(item, ctx))
        return true;
    }
    if (def.rest && isTransforming(def.rest, ctx))
      return true;
    return false;
  }
  return false;
}
var createToJSONSchemaMethod = (schema, processors = {}) => (params) => {
  const ctx = initializeContext({ ...params, processors });
  process(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
var createStandardJSONSchemaMethod = (schema, io, processors = {}) => (params) => {
  const { libraryOptions, target } = params ?? {};
  const ctx = initializeContext({ ...libraryOptions ?? {}, target, io, processors });
  process(schema, ctx);
  extractDefs(ctx, schema);
  return finalize(ctx, schema);
};
// ../node_modules/zod/v4/core/json-schema-processors.js
var formatMap = {
  guid: "uuid",
  url: "uri",
  datetime: "date-time",
  json_string: "json-string",
  regex: ""
};
var stringProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  json.type = "string";
  const { minimum, maximum, format, patterns, contentEncoding } = schema._zod.bag;
  if (typeof minimum === "number")
    json.minLength = minimum;
  if (typeof maximum === "number")
    json.maxLength = maximum;
  if (format) {
    json.format = formatMap[format] ?? format;
    if (json.format === "")
      delete json.format;
    if (format === "time") {
      delete json.format;
    }
  }
  if (contentEncoding)
    json.contentEncoding = contentEncoding;
  if (patterns && patterns.size > 0) {
    const regexes = [...patterns];
    if (regexes.length === 1)
      json.pattern = regexes[0].source;
    else if (regexes.length > 1) {
      json.allOf = [
        ...regexes.map((regex) => ({
          ...ctx.target === "draft-07" || ctx.target === "draft-04" || ctx.target === "openapi-3.0" ? { type: "string" } : {},
          pattern: regex.source
        }))
      ];
    }
  }
};
var numberProcessor = (schema, ctx, _json, _params) => {
  const json = _json;
  const { minimum, maximum, format, multipleOf, exclusiveMaximum, exclusiveMinimum } = schema._zod.bag;
  if (typeof format === "string" && format.includes("int"))
    json.type = "integer";
  else
    json.type = "number";
  const exMin = typeof exclusiveMinimum === "number" && exclusiveMinimum >= (minimum ?? Number.NEGATIVE_INFINITY);
  const exMax = typeof exclusiveMaximum === "number" && exclusiveMaximum <= (maximum ?? Number.POSITIVE_INFINITY);
  const legacy = ctx.target === "draft-04" || ctx.target === "openapi-3.0";
  if (exMin) {
    if (legacy) {
      json.minimum = exclusiveMinimum;
      json.exclusiveMinimum = true;
    } else {
      json.exclusiveMinimum = exclusiveMinimum;
    }
  } else if (typeof minimum === "number") {
    json.minimum = minimum;
  }
  if (exMax) {
    if (legacy) {
      json.maximum = exclusiveMaximum;
      json.exclusiveMaximum = true;
    } else {
      json.exclusiveMaximum = exclusiveMaximum;
    }
  } else if (typeof maximum === "number") {
    json.maximum = maximum;
  }
  if (typeof multipleOf === "number")
    json.multipleOf = multipleOf;
};
var booleanProcessor = (_schema, _ctx, json, _params) => {
  json.type = "boolean";
};
var nullProcessor = (_schema, ctx, json, _params) => {
  if (ctx.target === "openapi-3.0") {
    json.type = "string";
    json.nullable = true;
    json.enum = [null];
  } else {
    json.type = "null";
  }
};
var neverProcessor = (_schema, _ctx, json, _params) => {
  json.not = {};
};
var unknownProcessor = (_schema, _ctx, _json, _params) => {};
var enumProcessor = (schema, _ctx, json, _params) => {
  const def = schema._zod.def;
  const values = getEnumValues(def.entries);
  if (values.every((v) => typeof v === "number"))
    json.type = "number";
  if (values.every((v) => typeof v === "string"))
    json.type = "string";
  json.enum = values;
};
var literalProcessor = (schema, ctx, json, _params) => {
  const def = schema._zod.def;
  const vals = [];
  for (const val of def.values) {
    if (val === undefined) {
      if (ctx.unrepresentable === "throw") {
        throw new Error("Literal `undefined` cannot be represented in JSON Schema");
      }
    } else if (typeof val === "bigint") {
      if (ctx.unrepresentable === "throw") {
        throw new Error("BigInt literals cannot be represented in JSON Schema");
      } else {
        vals.push(Number(val));
      }
    } else {
      vals.push(val);
    }
  }
  if (vals.length === 0) {} else if (vals.length === 1) {
    const val = vals[0];
    json.type = val === null ? "null" : typeof val;
    if (ctx.target === "draft-04" || ctx.target === "openapi-3.0") {
      json.enum = [val];
    } else {
      json.const = val;
    }
  } else {
    if (vals.every((v) => typeof v === "number"))
      json.type = "number";
    if (vals.every((v) => typeof v === "string"))
      json.type = "string";
    if (vals.every((v) => typeof v === "boolean"))
      json.type = "boolean";
    if (vals.every((v) => v === null))
      json.type = "null";
    json.enum = vals;
  }
};
var customProcessor = (_schema, ctx, _json, _params) => {
  if (ctx.unrepresentable === "throw") {
    throw new Error("Custom types cannot be represented in JSON Schema");
  }
};
var transformProcessor = (_schema, ctx, _json, _params) => {
  if (ctx.unrepresentable === "throw") {
    throw new Error("Transforms cannot be represented in JSON Schema");
  }
};
var arrayProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  const { minimum, maximum } = schema._zod.bag;
  if (typeof minimum === "number")
    json.minItems = minimum;
  if (typeof maximum === "number")
    json.maxItems = maximum;
  json.type = "array";
  json.items = process(def.element, ctx, {
    ...params,
    path: [...params.path, "items"]
  });
};
var objectProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  json.properties = {};
  const shape = def.shape;
  for (const key in shape) {
    json.properties[key] = process(shape[key], ctx, {
      ...params,
      path: [...params.path, "properties", key]
    });
  }
  const allKeys = new Set(Object.keys(shape));
  const requiredKeys = new Set([...allKeys].filter((key) => {
    const v = def.shape[key]._zod;
    if (ctx.io === "input") {
      return v.optin === undefined;
    } else {
      return v.optout === undefined;
    }
  }));
  if (requiredKeys.size > 0) {
    json.required = Array.from(requiredKeys);
  }
  if (def.catchall?._zod.def.type === "never") {
    json.additionalProperties = false;
  } else if (!def.catchall) {
    if (ctx.io === "output")
      json.additionalProperties = false;
  } else if (def.catchall) {
    json.additionalProperties = process(def.catchall, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
};
var unionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const isExclusive = def.inclusive === false;
  const options = def.options.map((x, i) => process(x, ctx, {
    ...params,
    path: [...params.path, isExclusive ? "oneOf" : "anyOf", i]
  }));
  if (isExclusive) {
    json.oneOf = options;
  } else {
    json.anyOf = options;
  }
};
var intersectionProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const a = process(def.left, ctx, {
    ...params,
    path: [...params.path, "allOf", 0]
  });
  const b = process(def.right, ctx, {
    ...params,
    path: [...params.path, "allOf", 1]
  });
  const isSimpleIntersection = (val) => ("allOf" in val) && Object.keys(val).length === 1;
  const allOf = [
    ...isSimpleIntersection(a) ? a.allOf : [a],
    ...isSimpleIntersection(b) ? b.allOf : [b]
  ];
  json.allOf = allOf;
};
var recordProcessor = (schema, ctx, _json, params) => {
  const json = _json;
  const def = schema._zod.def;
  json.type = "object";
  const keyType = def.keyType;
  const keyBag = keyType._zod.bag;
  const patterns = keyBag?.patterns;
  if (def.mode === "loose" && patterns && patterns.size > 0) {
    const valueSchema = process(def.valueType, ctx, {
      ...params,
      path: [...params.path, "patternProperties", "*"]
    });
    json.patternProperties = {};
    for (const pattern of patterns) {
      json.patternProperties[pattern.source] = valueSchema;
    }
  } else {
    if (ctx.target === "draft-07" || ctx.target === "draft-2020-12") {
      json.propertyNames = process(def.keyType, ctx, {
        ...params,
        path: [...params.path, "propertyNames"]
      });
    }
    json.additionalProperties = process(def.valueType, ctx, {
      ...params,
      path: [...params.path, "additionalProperties"]
    });
  }
  const keyValues = keyType._zod.values;
  if (keyValues) {
    const validKeyValues = [...keyValues].filter((v) => typeof v === "string" || typeof v === "number");
    if (validKeyValues.length > 0) {
      json.required = validKeyValues;
    }
  }
};
var nullableProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  const inner = process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  if (ctx.target === "openapi-3.0") {
    seen.ref = def.innerType;
    json.nullable = true;
  } else {
    json.anyOf = [inner, { type: "null" }];
  }
};
var nonoptionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var defaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.default = JSON.parse(JSON.stringify(def.defaultValue));
};
var prefaultProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  if (ctx.io === "input")
    json._prefault = JSON.parse(JSON.stringify(def.defaultValue));
};
var catchProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  let catchValue;
  try {
    catchValue = def.catchValue(undefined);
  } catch {
    throw new Error("Dynamic catch values are not supported in JSON Schema");
  }
  json.default = catchValue;
};
var pipeProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  const inIsTransform = def.in._zod.traits.has("$ZodTransform");
  const innerType = ctx.io === "input" ? inIsTransform ? def.out : def.in : def.out;
  process(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
var readonlyProcessor = (schema, ctx, json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
  json.readOnly = true;
};
var optionalProcessor = (schema, ctx, _json, params) => {
  const def = schema._zod.def;
  process(def.innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = def.innerType;
};
var lazyProcessor = (schema, ctx, _json, params) => {
  const innerType = schema._zod.innerType;
  process(innerType, ctx, params);
  const seen = ctx.seen.get(schema);
  seen.ref = innerType;
};
// ../node_modules/zod/v4/classic/iso.js
var ZodISODateTime = /* @__PURE__ */ $constructor("ZodISODateTime", (inst, def) => {
  $ZodISODateTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function datetime2(params) {
  return _isoDateTime(ZodISODateTime, params);
}
var ZodISODate = /* @__PURE__ */ $constructor("ZodISODate", (inst, def) => {
  $ZodISODate.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function date2(params) {
  return _isoDate(ZodISODate, params);
}
var ZodISOTime = /* @__PURE__ */ $constructor("ZodISOTime", (inst, def) => {
  $ZodISOTime.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function time2(params) {
  return _isoTime(ZodISOTime, params);
}
var ZodISODuration = /* @__PURE__ */ $constructor("ZodISODuration", (inst, def) => {
  $ZodISODuration.init(inst, def);
  ZodStringFormat.init(inst, def);
});
function duration2(params) {
  return _isoDuration(ZodISODuration, params);
}

// ../node_modules/zod/v4/classic/errors.js
var initializer2 = (inst, issues) => {
  $ZodError.init(inst, issues);
  inst.name = "ZodError";
  Object.defineProperties(inst, {
    format: {
      value: (mapper) => formatError(inst, mapper)
    },
    flatten: {
      value: (mapper) => flattenError(inst, mapper)
    },
    addIssue: {
      value: (issue) => {
        inst.issues.push(issue);
        inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
      }
    },
    addIssues: {
      value: (issues) => {
        inst.issues.push(...issues);
        inst.message = JSON.stringify(inst.issues, jsonStringifyReplacer, 2);
      }
    },
    isEmpty: {
      get() {
        return inst.issues.length === 0;
      }
    }
  });
};
var ZodRealError = /* @__PURE__ */ $constructor("ZodError", initializer2, {
  Parent: Error
});

// ../node_modules/zod/v4/classic/parse.js
var parse3 = /* @__PURE__ */ _parse(ZodRealError);
var parseAsync2 = /* @__PURE__ */ _parseAsync(ZodRealError);
var safeParse2 = /* @__PURE__ */ _safeParse(ZodRealError);
var safeParseAsync2 = /* @__PURE__ */ _safeParseAsync(ZodRealError);
var encode = /* @__PURE__ */ _encode(ZodRealError);
var decode = /* @__PURE__ */ _decode(ZodRealError);
var encodeAsync = /* @__PURE__ */ _encodeAsync(ZodRealError);
var decodeAsync = /* @__PURE__ */ _decodeAsync(ZodRealError);
var safeEncode = /* @__PURE__ */ _safeEncode(ZodRealError);
var safeDecode = /* @__PURE__ */ _safeDecode(ZodRealError);
var safeEncodeAsync = /* @__PURE__ */ _safeEncodeAsync(ZodRealError);
var safeDecodeAsync = /* @__PURE__ */ _safeDecodeAsync(ZodRealError);

// ../node_modules/zod/v4/classic/schemas.js
var _installedGroups = /* @__PURE__ */ new WeakMap;
function _installLazyMethods(inst, group, methods) {
  const proto = Object.getPrototypeOf(inst);
  let installed = _installedGroups.get(proto);
  if (!installed) {
    installed = new Set;
    _installedGroups.set(proto, installed);
  }
  if (installed.has(group))
    return;
  installed.add(group);
  for (const key in methods) {
    const fn = methods[key];
    Object.defineProperty(proto, key, {
      configurable: true,
      enumerable: false,
      get() {
        const bound = fn.bind(this);
        Object.defineProperty(this, key, {
          configurable: true,
          writable: true,
          enumerable: true,
          value: bound
        });
        return bound;
      },
      set(v) {
        Object.defineProperty(this, key, {
          configurable: true,
          writable: true,
          enumerable: true,
          value: v
        });
      }
    });
  }
}
var ZodType = /* @__PURE__ */ $constructor("ZodType", (inst, def) => {
  $ZodType.init(inst, def);
  Object.assign(inst["~standard"], {
    jsonSchema: {
      input: createStandardJSONSchemaMethod(inst, "input"),
      output: createStandardJSONSchemaMethod(inst, "output")
    }
  });
  inst.toJSONSchema = createToJSONSchemaMethod(inst, {});
  inst.def = def;
  inst.type = def.type;
  Object.defineProperty(inst, "_def", { value: def });
  inst.parse = (data, params) => parse3(inst, data, params, { callee: inst.parse });
  inst.safeParse = (data, params) => safeParse2(inst, data, params);
  inst.parseAsync = async (data, params) => parseAsync2(inst, data, params, { callee: inst.parseAsync });
  inst.safeParseAsync = async (data, params) => safeParseAsync2(inst, data, params);
  inst.spa = inst.safeParseAsync;
  inst.encode = (data, params) => encode(inst, data, params);
  inst.decode = (data, params) => decode(inst, data, params);
  inst.encodeAsync = async (data, params) => encodeAsync(inst, data, params);
  inst.decodeAsync = async (data, params) => decodeAsync(inst, data, params);
  inst.safeEncode = (data, params) => safeEncode(inst, data, params);
  inst.safeDecode = (data, params) => safeDecode(inst, data, params);
  inst.safeEncodeAsync = async (data, params) => safeEncodeAsync(inst, data, params);
  inst.safeDecodeAsync = async (data, params) => safeDecodeAsync(inst, data, params);
  _installLazyMethods(inst, "ZodType", {
    check(...chks) {
      const def = this.def;
      return this.clone(mergeDefs(def, {
        checks: [
          ...def.checks ?? [],
          ...chks.map((ch) => typeof ch === "function" ? { _zod: { check: ch, def: { check: "custom" }, onattach: [] } } : ch)
        ]
      }), { parent: true });
    },
    with(...chks) {
      return this.check(...chks);
    },
    clone(def, params) {
      return clone(this, def, params);
    },
    brand() {
      return this;
    },
    register(reg, meta) {
      reg.add(this, meta);
      return this;
    },
    refine(check, params) {
      return this.check(refine(check, params));
    },
    superRefine(refinement, params) {
      return this.check(superRefine(refinement, params));
    },
    overwrite(fn) {
      return this.check(_overwrite(fn));
    },
    optional() {
      return optional(this);
    },
    exactOptional() {
      return exactOptional(this);
    },
    nullable() {
      return nullable(this);
    },
    nullish() {
      return optional(nullable(this));
    },
    nonoptional(params) {
      return nonoptional(this, params);
    },
    array() {
      return array(this);
    },
    or(arg) {
      return union([this, arg]);
    },
    and(arg) {
      return intersection(this, arg);
    },
    transform(tx) {
      return pipe(this, transform(tx));
    },
    default(d) {
      return _default(this, d);
    },
    prefault(d) {
      return prefault(this, d);
    },
    catch(params) {
      return _catch(this, params);
    },
    pipe(target) {
      return pipe(this, target);
    },
    readonly() {
      return readonly(this);
    },
    describe(description) {
      const cl = this.clone();
      globalRegistry.add(cl, { description });
      return cl;
    },
    meta(...args) {
      if (args.length === 0)
        return globalRegistry.get(this);
      const cl = this.clone();
      globalRegistry.add(cl, args[0]);
      return cl;
    },
    isOptional() {
      return this.safeParse(undefined).success;
    },
    isNullable() {
      return this.safeParse(null).success;
    },
    apply(fn) {
      return fn(this);
    }
  });
  Object.defineProperty(inst, "description", {
    get() {
      return globalRegistry.get(inst)?.description;
    },
    configurable: true
  });
  return inst;
});
var _ZodString = /* @__PURE__ */ $constructor("_ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => stringProcessor(inst, ctx, json, params);
  const bag = inst._zod.bag;
  inst.format = bag.format ?? null;
  inst.minLength = bag.minimum ?? null;
  inst.maxLength = bag.maximum ?? null;
  _installLazyMethods(inst, "_ZodString", {
    regex(...args) {
      return this.check(_regex(...args));
    },
    includes(...args) {
      return this.check(_includes(...args));
    },
    startsWith(...args) {
      return this.check(_startsWith(...args));
    },
    endsWith(...args) {
      return this.check(_endsWith(...args));
    },
    min(...args) {
      return this.check(_minLength(...args));
    },
    max(...args) {
      return this.check(_maxLength(...args));
    },
    length(...args) {
      return this.check(_length(...args));
    },
    nonempty(...args) {
      return this.check(_minLength(1, ...args));
    },
    lowercase(params) {
      return this.check(_lowercase(params));
    },
    uppercase(params) {
      return this.check(_uppercase(params));
    },
    trim() {
      return this.check(_trim());
    },
    normalize(...args) {
      return this.check(_normalize(...args));
    },
    toLowerCase() {
      return this.check(_toLowerCase());
    },
    toUpperCase() {
      return this.check(_toUpperCase());
    },
    slugify() {
      return this.check(_slugify());
    }
  });
});
var ZodString = /* @__PURE__ */ $constructor("ZodString", (inst, def) => {
  $ZodString.init(inst, def);
  _ZodString.init(inst, def);
  inst.email = (params) => inst.check(_email(ZodEmail, params));
  inst.url = (params) => inst.check(_url(ZodURL, params));
  inst.jwt = (params) => inst.check(_jwt(ZodJWT, params));
  inst.emoji = (params) => inst.check(_emoji2(ZodEmoji, params));
  inst.guid = (params) => inst.check(_guid(ZodGUID, params));
  inst.uuid = (params) => inst.check(_uuid(ZodUUID, params));
  inst.uuidv4 = (params) => inst.check(_uuidv4(ZodUUID, params));
  inst.uuidv6 = (params) => inst.check(_uuidv6(ZodUUID, params));
  inst.uuidv7 = (params) => inst.check(_uuidv7(ZodUUID, params));
  inst.nanoid = (params) => inst.check(_nanoid(ZodNanoID, params));
  inst.guid = (params) => inst.check(_guid(ZodGUID, params));
  inst.cuid = (params) => inst.check(_cuid(ZodCUID, params));
  inst.cuid2 = (params) => inst.check(_cuid2(ZodCUID2, params));
  inst.ulid = (params) => inst.check(_ulid(ZodULID, params));
  inst.base64 = (params) => inst.check(_base64(ZodBase64, params));
  inst.base64url = (params) => inst.check(_base64url(ZodBase64URL, params));
  inst.xid = (params) => inst.check(_xid(ZodXID, params));
  inst.ksuid = (params) => inst.check(_ksuid(ZodKSUID, params));
  inst.ipv4 = (params) => inst.check(_ipv4(ZodIPv4, params));
  inst.ipv6 = (params) => inst.check(_ipv6(ZodIPv6, params));
  inst.cidrv4 = (params) => inst.check(_cidrv4(ZodCIDRv4, params));
  inst.cidrv6 = (params) => inst.check(_cidrv6(ZodCIDRv6, params));
  inst.e164 = (params) => inst.check(_e164(ZodE164, params));
  inst.datetime = (params) => inst.check(datetime2(params));
  inst.date = (params) => inst.check(date2(params));
  inst.time = (params) => inst.check(time2(params));
  inst.duration = (params) => inst.check(duration2(params));
});
function string2(params) {
  return _string(ZodString, params);
}
var ZodStringFormat = /* @__PURE__ */ $constructor("ZodStringFormat", (inst, def) => {
  $ZodStringFormat.init(inst, def);
  _ZodString.init(inst, def);
});
var ZodEmail = /* @__PURE__ */ $constructor("ZodEmail", (inst, def) => {
  $ZodEmail.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodGUID = /* @__PURE__ */ $constructor("ZodGUID", (inst, def) => {
  $ZodGUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodUUID = /* @__PURE__ */ $constructor("ZodUUID", (inst, def) => {
  $ZodUUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodURL = /* @__PURE__ */ $constructor("ZodURL", (inst, def) => {
  $ZodURL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodEmoji = /* @__PURE__ */ $constructor("ZodEmoji", (inst, def) => {
  $ZodEmoji.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNanoID = /* @__PURE__ */ $constructor("ZodNanoID", (inst, def) => {
  $ZodNanoID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID = /* @__PURE__ */ $constructor("ZodCUID", (inst, def) => {
  $ZodCUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCUID2 = /* @__PURE__ */ $constructor("ZodCUID2", (inst, def) => {
  $ZodCUID2.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodULID = /* @__PURE__ */ $constructor("ZodULID", (inst, def) => {
  $ZodULID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodXID = /* @__PURE__ */ $constructor("ZodXID", (inst, def) => {
  $ZodXID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodKSUID = /* @__PURE__ */ $constructor("ZodKSUID", (inst, def) => {
  $ZodKSUID.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv4 = /* @__PURE__ */ $constructor("ZodIPv4", (inst, def) => {
  $ZodIPv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodIPv6 = /* @__PURE__ */ $constructor("ZodIPv6", (inst, def) => {
  $ZodIPv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv4 = /* @__PURE__ */ $constructor("ZodCIDRv4", (inst, def) => {
  $ZodCIDRv4.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodCIDRv6 = /* @__PURE__ */ $constructor("ZodCIDRv6", (inst, def) => {
  $ZodCIDRv6.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64 = /* @__PURE__ */ $constructor("ZodBase64", (inst, def) => {
  $ZodBase64.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodBase64URL = /* @__PURE__ */ $constructor("ZodBase64URL", (inst, def) => {
  $ZodBase64URL.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodE164 = /* @__PURE__ */ $constructor("ZodE164", (inst, def) => {
  $ZodE164.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodJWT = /* @__PURE__ */ $constructor("ZodJWT", (inst, def) => {
  $ZodJWT.init(inst, def);
  ZodStringFormat.init(inst, def);
});
var ZodNumber = /* @__PURE__ */ $constructor("ZodNumber", (inst, def) => {
  $ZodNumber.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => numberProcessor(inst, ctx, json, params);
  _installLazyMethods(inst, "ZodNumber", {
    gt(value, params) {
      return this.check(_gt(value, params));
    },
    gte(value, params) {
      return this.check(_gte(value, params));
    },
    min(value, params) {
      return this.check(_gte(value, params));
    },
    lt(value, params) {
      return this.check(_lt(value, params));
    },
    lte(value, params) {
      return this.check(_lte(value, params));
    },
    max(value, params) {
      return this.check(_lte(value, params));
    },
    int(params) {
      return this.check(int(params));
    },
    safe(params) {
      return this.check(int(params));
    },
    positive(params) {
      return this.check(_gt(0, params));
    },
    nonnegative(params) {
      return this.check(_gte(0, params));
    },
    negative(params) {
      return this.check(_lt(0, params));
    },
    nonpositive(params) {
      return this.check(_lte(0, params));
    },
    multipleOf(value, params) {
      return this.check(_multipleOf(value, params));
    },
    step(value, params) {
      return this.check(_multipleOf(value, params));
    },
    finite() {
      return this;
    }
  });
  const bag = inst._zod.bag;
  inst.minValue = Math.max(bag.minimum ?? Number.NEGATIVE_INFINITY, bag.exclusiveMinimum ?? Number.NEGATIVE_INFINITY) ?? null;
  inst.maxValue = Math.min(bag.maximum ?? Number.POSITIVE_INFINITY, bag.exclusiveMaximum ?? Number.POSITIVE_INFINITY) ?? null;
  inst.isInt = (bag.format ?? "").includes("int") || Number.isSafeInteger(bag.multipleOf ?? 0.5);
  inst.isFinite = true;
  inst.format = bag.format ?? null;
});
function number2(params) {
  return _number(ZodNumber, params);
}
var ZodNumberFormat = /* @__PURE__ */ $constructor("ZodNumberFormat", (inst, def) => {
  $ZodNumberFormat.init(inst, def);
  ZodNumber.init(inst, def);
});
function int(params) {
  return _int(ZodNumberFormat, params);
}
var ZodBoolean = /* @__PURE__ */ $constructor("ZodBoolean", (inst, def) => {
  $ZodBoolean.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => booleanProcessor(inst, ctx, json, params);
});
function boolean2(params) {
  return _boolean(ZodBoolean, params);
}
var ZodNull = /* @__PURE__ */ $constructor("ZodNull", (inst, def) => {
  $ZodNull.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullProcessor(inst, ctx, json, params);
});
function _null3(params) {
  return _null2(ZodNull, params);
}
var ZodUnknown = /* @__PURE__ */ $constructor("ZodUnknown", (inst, def) => {
  $ZodUnknown.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unknownProcessor(inst, ctx, json, params);
});
function unknown() {
  return _unknown(ZodUnknown);
}
var ZodNever = /* @__PURE__ */ $constructor("ZodNever", (inst, def) => {
  $ZodNever.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => neverProcessor(inst, ctx, json, params);
});
function never(params) {
  return _never(ZodNever, params);
}
var ZodArray = /* @__PURE__ */ $constructor("ZodArray", (inst, def) => {
  $ZodArray.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => arrayProcessor(inst, ctx, json, params);
  inst.element = def.element;
  _installLazyMethods(inst, "ZodArray", {
    min(n, params) {
      return this.check(_minLength(n, params));
    },
    nonempty(params) {
      return this.check(_minLength(1, params));
    },
    max(n, params) {
      return this.check(_maxLength(n, params));
    },
    length(n, params) {
      return this.check(_length(n, params));
    },
    unwrap() {
      return this.element;
    }
  });
});
function array(element, params) {
  return _array(ZodArray, element, params);
}
var ZodObject = /* @__PURE__ */ $constructor("ZodObject", (inst, def) => {
  $ZodObjectJIT.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => objectProcessor(inst, ctx, json, params);
  defineLazy(inst, "shape", () => {
    return def.shape;
  });
  _installLazyMethods(inst, "ZodObject", {
    keyof() {
      return _enum(Object.keys(this._zod.def.shape));
    },
    catchall(catchall) {
      return this.clone({ ...this._zod.def, catchall });
    },
    passthrough() {
      return this.clone({ ...this._zod.def, catchall: unknown() });
    },
    loose() {
      return this.clone({ ...this._zod.def, catchall: unknown() });
    },
    strict() {
      return this.clone({ ...this._zod.def, catchall: never() });
    },
    strip() {
      return this.clone({ ...this._zod.def, catchall: undefined });
    },
    extend(incoming) {
      return extend(this, incoming);
    },
    safeExtend(incoming) {
      return safeExtend(this, incoming);
    },
    merge(other) {
      return merge(this, other);
    },
    pick(mask) {
      return pick(this, mask);
    },
    omit(mask) {
      return omit(this, mask);
    },
    partial(...args) {
      return partial(ZodOptional, this, args[0]);
    },
    required(...args) {
      return required(ZodNonOptional, this, args[0]);
    }
  });
});
function object(shape, params) {
  const def = {
    type: "object",
    shape: shape ?? {},
    ...normalizeParams(params)
  };
  return new ZodObject(def);
}
var ZodUnion = /* @__PURE__ */ $constructor("ZodUnion", (inst, def) => {
  $ZodUnion.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => unionProcessor(inst, ctx, json, params);
  inst.options = def.options;
});
function union(options, params) {
  return new ZodUnion({
    type: "union",
    options,
    ...normalizeParams(params)
  });
}
var ZodIntersection = /* @__PURE__ */ $constructor("ZodIntersection", (inst, def) => {
  $ZodIntersection.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => intersectionProcessor(inst, ctx, json, params);
});
function intersection(left, right) {
  return new ZodIntersection({
    type: "intersection",
    left,
    right
  });
}
var ZodRecord = /* @__PURE__ */ $constructor("ZodRecord", (inst, def) => {
  $ZodRecord.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => recordProcessor(inst, ctx, json, params);
  inst.keyType = def.keyType;
  inst.valueType = def.valueType;
});
function record(keyType, valueType, params) {
  if (!valueType || !valueType._zod) {
    return new ZodRecord({
      type: "record",
      keyType: string2(),
      valueType: keyType,
      ...normalizeParams(valueType)
    });
  }
  return new ZodRecord({
    type: "record",
    keyType,
    valueType,
    ...normalizeParams(params)
  });
}
var ZodEnum = /* @__PURE__ */ $constructor("ZodEnum", (inst, def) => {
  $ZodEnum.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => enumProcessor(inst, ctx, json, params);
  inst.enum = def.entries;
  inst.options = Object.values(def.entries);
  const keys = new Set(Object.keys(def.entries));
  inst.extract = (values, params) => {
    const newEntries = {};
    for (const value of values) {
      if (keys.has(value)) {
        newEntries[value] = def.entries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
  inst.exclude = (values, params) => {
    const newEntries = { ...def.entries };
    for (const value of values) {
      if (keys.has(value)) {
        delete newEntries[value];
      } else
        throw new Error(`Key ${value} not found in enum`);
    }
    return new ZodEnum({
      ...def,
      checks: [],
      ...normalizeParams(params),
      entries: newEntries
    });
  };
});
function _enum(values, params) {
  const entries = Array.isArray(values) ? Object.fromEntries(values.map((v) => [v, v])) : values;
  return new ZodEnum({
    type: "enum",
    entries,
    ...normalizeParams(params)
  });
}
var ZodLiteral = /* @__PURE__ */ $constructor("ZodLiteral", (inst, def) => {
  $ZodLiteral.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => literalProcessor(inst, ctx, json, params);
  inst.values = new Set(def.values);
  Object.defineProperty(inst, "value", {
    get() {
      if (def.values.length > 1) {
        throw new Error("This schema contains multiple valid literal values. Use `.values` instead.");
      }
      return def.values[0];
    }
  });
});
function literal(value, params) {
  return new ZodLiteral({
    type: "literal",
    values: Array.isArray(value) ? value : [value],
    ...normalizeParams(params)
  });
}
var ZodTransform = /* @__PURE__ */ $constructor("ZodTransform", (inst, def) => {
  $ZodTransform.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => transformProcessor(inst, ctx, json, params);
  inst._zod.parse = (payload, _ctx) => {
    if (_ctx.direction === "backward") {
      throw new $ZodEncodeError(inst.constructor.name);
    }
    payload.addIssue = (issue2) => {
      if (typeof issue2 === "string") {
        payload.issues.push(issue(issue2, payload.value, def));
      } else {
        const _issue = issue2;
        if (_issue.fatal)
          _issue.continue = false;
        _issue.code ?? (_issue.code = "custom");
        _issue.input ?? (_issue.input = payload.value);
        _issue.inst ?? (_issue.inst = inst);
        payload.issues.push(issue(_issue));
      }
    };
    const output = def.transform(payload.value, payload);
    if (output instanceof Promise) {
      return output.then((output) => {
        payload.value = output;
        payload.fallback = true;
        return payload;
      });
    }
    payload.value = output;
    payload.fallback = true;
    return payload;
  };
});
function transform(fn) {
  return new ZodTransform({
    type: "transform",
    transform: fn
  });
}
var ZodOptional = /* @__PURE__ */ $constructor("ZodOptional", (inst, def) => {
  $ZodOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function optional(innerType) {
  return new ZodOptional({
    type: "optional",
    innerType
  });
}
var ZodExactOptional = /* @__PURE__ */ $constructor("ZodExactOptional", (inst, def) => {
  $ZodExactOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => optionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function exactOptional(innerType) {
  return new ZodExactOptional({
    type: "optional",
    innerType
  });
}
var ZodNullable = /* @__PURE__ */ $constructor("ZodNullable", (inst, def) => {
  $ZodNullable.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nullableProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nullable(innerType) {
  return new ZodNullable({
    type: "nullable",
    innerType
  });
}
var ZodDefault = /* @__PURE__ */ $constructor("ZodDefault", (inst, def) => {
  $ZodDefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => defaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeDefault = inst.unwrap;
});
function _default(innerType, defaultValue) {
  return new ZodDefault({
    type: "default",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodPrefault = /* @__PURE__ */ $constructor("ZodPrefault", (inst, def) => {
  $ZodPrefault.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => prefaultProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function prefault(innerType, defaultValue) {
  return new ZodPrefault({
    type: "prefault",
    innerType,
    get defaultValue() {
      return typeof defaultValue === "function" ? defaultValue() : shallowClone(defaultValue);
    }
  });
}
var ZodNonOptional = /* @__PURE__ */ $constructor("ZodNonOptional", (inst, def) => {
  $ZodNonOptional.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => nonoptionalProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function nonoptional(innerType, params) {
  return new ZodNonOptional({
    type: "nonoptional",
    innerType,
    ...normalizeParams(params)
  });
}
var ZodCatch = /* @__PURE__ */ $constructor("ZodCatch", (inst, def) => {
  $ZodCatch.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => catchProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
  inst.removeCatch = inst.unwrap;
});
function _catch(innerType, catchValue) {
  return new ZodCatch({
    type: "catch",
    innerType,
    catchValue: typeof catchValue === "function" ? catchValue : () => catchValue
  });
}
var ZodPipe = /* @__PURE__ */ $constructor("ZodPipe", (inst, def) => {
  $ZodPipe.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => pipeProcessor(inst, ctx, json, params);
  inst.in = def.in;
  inst.out = def.out;
});
function pipe(in_, out) {
  return new ZodPipe({
    type: "pipe",
    in: in_,
    out
  });
}
var ZodReadonly = /* @__PURE__ */ $constructor("ZodReadonly", (inst, def) => {
  $ZodReadonly.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => readonlyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.innerType;
});
function readonly(innerType) {
  return new ZodReadonly({
    type: "readonly",
    innerType
  });
}
var ZodLazy = /* @__PURE__ */ $constructor("ZodLazy", (inst, def) => {
  $ZodLazy.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => lazyProcessor(inst, ctx, json, params);
  inst.unwrap = () => inst._zod.def.getter();
});
function lazy(getter) {
  return new ZodLazy({
    type: "lazy",
    getter
  });
}
var ZodCustom = /* @__PURE__ */ $constructor("ZodCustom", (inst, def) => {
  $ZodCustom.init(inst, def);
  ZodType.init(inst, def);
  inst._zod.processJSONSchema = (ctx, json, params) => customProcessor(inst, ctx, json, params);
});
function refine(fn, _params = {}) {
  return _refine(ZodCustom, fn, _params);
}
function superRefine(fn, params) {
  return _superRefine(fn, params);
}
function json(params) {
  const jsonSchema = lazy(() => {
    return union([string2(params), number2(), boolean2(), _null3(), array(jsonSchema), record(string2(), jsonSchema)]);
  });
  return jsonSchema;
}
// ../node_modules/@hatch/space-sdk/dist/server-contract.js
var ACTION_BRAND = "@hatch/space-sdk/action/v1";
var LEGACY_ACTION_BRAND = Symbol.for("@hatch/space-sdk/action");
function createDefineAction() {
  return function defineAction(spec) {
    return {
      __brand: ACTION_BRAND,
      request: spec.request,
      response: spec.response,
      ...spec.description !== undefined ? { description: spec.description } : {},
      ...spec.privileged !== undefined ? { privileged: spec.privileged } : {},
      handler: spec.handler
    };
  };
}
// ../node_modules/drizzle-orm/entity.js
var entityKind = Symbol.for("drizzle:entityKind");
var hasOwnEntityKind = Symbol.for("drizzle:hasOwnEntityKind");
function is(value, type) {
  if (!value || typeof value !== "object") {
    return false;
  }
  if (value instanceof type) {
    return true;
  }
  if (!Object.prototype.hasOwnProperty.call(type, entityKind)) {
    throw new Error(`Class "${type.name ?? "<unknown>"}" doesn't look like a Drizzle entity. If this is incorrect and the class is provided by Drizzle, please report this as a bug.`);
  }
  let cls = Object.getPrototypeOf(value).constructor;
  if (cls) {
    while (cls) {
      if (entityKind in cls && cls[entityKind] === type[entityKind]) {
        return true;
      }
      cls = Object.getPrototypeOf(cls);
    }
  }
  return false;
}

// ../node_modules/drizzle-orm/column.js
class Column {
  constructor(table, config) {
    this.table = table;
    this.config = config;
    this.name = config.name;
    this.keyAsName = config.keyAsName;
    this.notNull = config.notNull;
    this.default = config.default;
    this.defaultFn = config.defaultFn;
    this.onUpdateFn = config.onUpdateFn;
    this.hasDefault = config.hasDefault;
    this.primary = config.primaryKey;
    this.isUnique = config.isUnique;
    this.uniqueName = config.uniqueName;
    this.uniqueType = config.uniqueType;
    this.dataType = config.dataType;
    this.columnType = config.columnType;
    this.generated = config.generated;
    this.generatedIdentity = config.generatedIdentity;
  }
  static [entityKind] = "Column";
  name;
  keyAsName;
  primary;
  notNull;
  default;
  defaultFn;
  onUpdateFn;
  hasDefault;
  isUnique;
  uniqueName;
  uniqueType;
  dataType;
  columnType;
  enumValues = undefined;
  generated = undefined;
  generatedIdentity = undefined;
  config;
  mapFromDriverValue(value) {
    return value;
  }
  mapToDriverValue(value) {
    return value;
  }
  shouldDisableInsert() {
    return this.config.generated !== undefined && this.config.generated.type !== "byDefault";
  }
}

// ../node_modules/drizzle-orm/column-builder.js
class ColumnBuilder {
  static [entityKind] = "ColumnBuilder";
  config;
  constructor(name, dataType, columnType) {
    this.config = {
      name,
      keyAsName: name === "",
      notNull: false,
      default: undefined,
      hasDefault: false,
      primaryKey: false,
      isUnique: false,
      uniqueName: undefined,
      uniqueType: undefined,
      dataType,
      columnType,
      generated: undefined
    };
  }
  $type() {
    return this;
  }
  notNull() {
    this.config.notNull = true;
    return this;
  }
  default(value) {
    this.config.default = value;
    this.config.hasDefault = true;
    return this;
  }
  $defaultFn(fn) {
    this.config.defaultFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  $default = this.$defaultFn;
  $onUpdateFn(fn) {
    this.config.onUpdateFn = fn;
    this.config.hasDefault = true;
    return this;
  }
  $onUpdate = this.$onUpdateFn;
  primaryKey() {
    this.config.primaryKey = true;
    this.config.notNull = true;
    return this;
  }
  setName(name) {
    if (this.config.name !== "")
      return;
    this.config.name = name;
  }
}

// ../node_modules/drizzle-orm/table.utils.js
var TableName = Symbol.for("drizzle:Name");

// ../node_modules/drizzle-orm/tracing-utils.js
function iife(fn, ...args) {
  return fn(...args);
}

// ../node_modules/drizzle-orm/pg-core/columns/enum.js
var isPgEnumSym = Symbol.for("drizzle:isPgEnum");
function isPgEnum(obj) {
  return !!obj && typeof obj === "function" && isPgEnumSym in obj && obj[isPgEnumSym] === true;
}

// ../node_modules/drizzle-orm/subquery.js
class Subquery {
  static [entityKind] = "Subquery";
  constructor(sql, fields, alias, isWith = false, usedTables = []) {
    this._ = {
      brand: "Subquery",
      sql,
      selectedFields: fields,
      alias,
      isWith,
      usedTables
    };
  }
}

// ../node_modules/drizzle-orm/version.js
var version2 = "0.45.2";

// ../node_modules/drizzle-orm/tracing.js
var otel;
var rawTracer;
var tracer = {
  startActiveSpan(name, fn) {
    if (!otel) {
      return fn();
    }
    if (!rawTracer) {
      rawTracer = otel.trace.getTracer("drizzle-orm", version2);
    }
    return iife((otel2, rawTracer2) => rawTracer2.startActiveSpan(name, (span) => {
      try {
        return fn(span);
      } catch (e) {
        span.setStatus({
          code: otel2.SpanStatusCode.ERROR,
          message: e instanceof Error ? e.message : "Unknown error"
        });
        throw e;
      } finally {
        span.end();
      }
    }), otel, rawTracer);
  }
};

// ../node_modules/drizzle-orm/view-common.js
var ViewBaseConfig = Symbol.for("drizzle:ViewBaseConfig");

// ../node_modules/drizzle-orm/table.js
var Schema = Symbol.for("drizzle:Schema");
var Columns = Symbol.for("drizzle:Columns");
var ExtraConfigColumns = Symbol.for("drizzle:ExtraConfigColumns");
var OriginalName = Symbol.for("drizzle:OriginalName");
var BaseName = Symbol.for("drizzle:BaseName");
var IsAlias = Symbol.for("drizzle:IsAlias");
var ExtraConfigBuilder = Symbol.for("drizzle:ExtraConfigBuilder");
var IsDrizzleTable = Symbol.for("drizzle:IsDrizzleTable");

class Table {
  static [entityKind] = "Table";
  static Symbol = {
    Name: TableName,
    Schema,
    OriginalName,
    Columns,
    ExtraConfigColumns,
    BaseName,
    IsAlias,
    ExtraConfigBuilder
  };
  [TableName];
  [OriginalName];
  [Schema];
  [Columns];
  [ExtraConfigColumns];
  [BaseName];
  [IsAlias] = false;
  [IsDrizzleTable] = true;
  [ExtraConfigBuilder] = undefined;
  constructor(name, schema, baseName) {
    this[TableName] = this[OriginalName] = name;
    this[Schema] = schema;
    this[BaseName] = baseName;
  }
}

// ../node_modules/drizzle-orm/sql/sql.js
function isSQLWrapper(value) {
  return value !== null && value !== undefined && typeof value.getSQL === "function";
}
function mergeQueries(queries) {
  const result = { sql: "", params: [] };
  for (const query of queries) {
    result.sql += query.sql;
    result.params.push(...query.params);
    if (query.typings?.length) {
      if (!result.typings) {
        result.typings = [];
      }
      result.typings.push(...query.typings);
    }
  }
  return result;
}

class StringChunk {
  static [entityKind] = "StringChunk";
  value;
  constructor(value) {
    this.value = Array.isArray(value) ? value : [value];
  }
  getSQL() {
    return new SQL([this]);
  }
}

class SQL {
  constructor(queryChunks) {
    this.queryChunks = queryChunks;
    for (const chunk of queryChunks) {
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        this.usedTables.push(schemaName === undefined ? chunk[Table.Symbol.Name] : schemaName + "." + chunk[Table.Symbol.Name]);
      }
    }
  }
  static [entityKind] = "SQL";
  decoder = noopDecoder;
  shouldInlineParams = false;
  usedTables = [];
  append(query) {
    this.queryChunks.push(...query.queryChunks);
    return this;
  }
  toQuery(config) {
    return tracer.startActiveSpan("drizzle.buildSQL", (span) => {
      const query = this.buildQueryFromSourceParams(this.queryChunks, config);
      span?.setAttributes({
        "drizzle.query.text": query.sql,
        "drizzle.query.params": JSON.stringify(query.params)
      });
      return query;
    });
  }
  buildQueryFromSourceParams(chunks, _config) {
    const config = Object.assign({}, _config, {
      inlineParams: _config.inlineParams || this.shouldInlineParams,
      paramStartIndex: _config.paramStartIndex || { value: 0 }
    });
    const {
      casing,
      escapeName,
      escapeParam,
      prepareTyping,
      inlineParams,
      paramStartIndex
    } = config;
    return mergeQueries(chunks.map((chunk) => {
      if (is(chunk, StringChunk)) {
        return { sql: chunk.value.join(""), params: [] };
      }
      if (is(chunk, Name)) {
        return { sql: escapeName(chunk.value), params: [] };
      }
      if (chunk === undefined) {
        return { sql: "", params: [] };
      }
      if (Array.isArray(chunk)) {
        const result = [new StringChunk("(")];
        for (const [i, p] of chunk.entries()) {
          result.push(p);
          if (i < chunk.length - 1) {
            result.push(new StringChunk(", "));
          }
        }
        result.push(new StringChunk(")"));
        return this.buildQueryFromSourceParams(result, config);
      }
      if (is(chunk, SQL)) {
        return this.buildQueryFromSourceParams(chunk.queryChunks, {
          ...config,
          inlineParams: inlineParams || chunk.shouldInlineParams
        });
      }
      if (is(chunk, Table)) {
        const schemaName = chunk[Table.Symbol.Schema];
        const tableName = chunk[Table.Symbol.Name];
        return {
          sql: schemaName === undefined || chunk[IsAlias] ? escapeName(tableName) : escapeName(schemaName) + "." + escapeName(tableName),
          params: []
        };
      }
      if (is(chunk, Column)) {
        const columnName = casing.getColumnCasing(chunk);
        if (_config.invokeSource === "indexes") {
          return { sql: escapeName(columnName), params: [] };
        }
        const schemaName = chunk.table[Table.Symbol.Schema];
        return {
          sql: chunk.table[IsAlias] || schemaName === undefined ? escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName) : escapeName(schemaName) + "." + escapeName(chunk.table[Table.Symbol.Name]) + "." + escapeName(columnName),
          params: []
        };
      }
      if (is(chunk, View)) {
        const schemaName = chunk[ViewBaseConfig].schema;
        const viewName = chunk[ViewBaseConfig].name;
        return {
          sql: schemaName === undefined || chunk[ViewBaseConfig].isAlias ? escapeName(viewName) : escapeName(schemaName) + "." + escapeName(viewName),
          params: []
        };
      }
      if (is(chunk, Param)) {
        if (is(chunk.value, Placeholder)) {
          return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
        }
        const mappedValue = chunk.value === null ? null : chunk.encoder.mapToDriverValue(chunk.value);
        if (is(mappedValue, SQL)) {
          return this.buildQueryFromSourceParams([mappedValue], config);
        }
        if (inlineParams) {
          return { sql: this.mapInlineParam(mappedValue, config), params: [] };
        }
        let typings = ["none"];
        if (prepareTyping) {
          typings = [prepareTyping(chunk.encoder)];
        }
        return { sql: escapeParam(paramStartIndex.value++, mappedValue), params: [mappedValue], typings };
      }
      if (is(chunk, Placeholder)) {
        return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
      }
      if (is(chunk, SQL.Aliased) && chunk.fieldAlias !== undefined) {
        return { sql: escapeName(chunk.fieldAlias), params: [] };
      }
      if (is(chunk, Subquery)) {
        if (chunk._.isWith) {
          return { sql: escapeName(chunk._.alias), params: [] };
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk._.sql,
          new StringChunk(") "),
          new Name(chunk._.alias)
        ], config);
      }
      if (isPgEnum(chunk)) {
        if (chunk.schema) {
          return { sql: escapeName(chunk.schema) + "." + escapeName(chunk.enumName), params: [] };
        }
        return { sql: escapeName(chunk.enumName), params: [] };
      }
      if (isSQLWrapper(chunk)) {
        if (chunk.shouldOmitSQLParens?.()) {
          return this.buildQueryFromSourceParams([chunk.getSQL()], config);
        }
        return this.buildQueryFromSourceParams([
          new StringChunk("("),
          chunk.getSQL(),
          new StringChunk(")")
        ], config);
      }
      if (inlineParams) {
        return { sql: this.mapInlineParam(chunk, config), params: [] };
      }
      return { sql: escapeParam(paramStartIndex.value++, chunk), params: [chunk], typings: ["none"] };
    }));
  }
  mapInlineParam(chunk, { escapeString }) {
    if (chunk === null) {
      return "null";
    }
    if (typeof chunk === "number" || typeof chunk === "boolean") {
      return chunk.toString();
    }
    if (typeof chunk === "string") {
      return escapeString(chunk);
    }
    if (typeof chunk === "object") {
      const mappedValueAsString = chunk.toString();
      if (mappedValueAsString === "[object Object]") {
        return escapeString(JSON.stringify(chunk));
      }
      return escapeString(mappedValueAsString);
    }
    throw new Error("Unexpected param value: " + chunk);
  }
  getSQL() {
    return this;
  }
  as(alias) {
    if (alias === undefined) {
      return this;
    }
    return new SQL.Aliased(this, alias);
  }
  mapWith(decoder) {
    this.decoder = typeof decoder === "function" ? { mapFromDriverValue: decoder } : decoder;
    return this;
  }
  inlineParams() {
    this.shouldInlineParams = true;
    return this;
  }
  if(condition) {
    return condition ? this : undefined;
  }
}

class Name {
  constructor(value) {
    this.value = value;
  }
  static [entityKind] = "Name";
  brand;
  getSQL() {
    return new SQL([this]);
  }
}
function isDriverValueEncoder(value) {
  return typeof value === "object" && value !== null && "mapToDriverValue" in value && typeof value.mapToDriverValue === "function";
}
var noopDecoder = {
  mapFromDriverValue: (value) => value
};
var noopEncoder = {
  mapToDriverValue: (value) => value
};
var noopMapper = {
  ...noopDecoder,
  ...noopEncoder
};

class Param {
  constructor(value, encoder = noopEncoder) {
    this.value = value;
    this.encoder = encoder;
  }
  static [entityKind] = "Param";
  brand;
  getSQL() {
    return new SQL([this]);
  }
}
function sql(strings, ...params) {
  const queryChunks = [];
  if (params.length > 0 || strings.length > 0 && strings[0] !== "") {
    queryChunks.push(new StringChunk(strings[0]));
  }
  for (const [paramIndex, param2] of params.entries()) {
    queryChunks.push(param2, new StringChunk(strings[paramIndex + 1]));
  }
  return new SQL(queryChunks);
}
((sql2) => {
  function empty() {
    return new SQL([]);
  }
  sql2.empty = empty;
  function fromList(list) {
    return new SQL(list);
  }
  sql2.fromList = fromList;
  function raw(str) {
    return new SQL([new StringChunk(str)]);
  }
  sql2.raw = raw;
  function join(chunks, separator) {
    const result = [];
    for (const [i, chunk] of chunks.entries()) {
      if (i > 0 && separator !== undefined) {
        result.push(separator);
      }
      result.push(chunk);
    }
    return new SQL(result);
  }
  sql2.join = join;
  function identifier(value) {
    return new Name(value);
  }
  sql2.identifier = identifier;
  function placeholder2(name2) {
    return new Placeholder(name2);
  }
  sql2.placeholder = placeholder2;
  function param2(value, encoder) {
    return new Param(value, encoder);
  }
  sql2.param = param2;
})(sql || (sql = {}));
((SQL2) => {

  class Aliased {
    constructor(sql2, fieldAlias) {
      this.sql = sql2;
      this.fieldAlias = fieldAlias;
    }
    static [entityKind] = "SQL.Aliased";
    isSelectionField = false;
    getSQL() {
      return this.sql;
    }
    clone() {
      return new Aliased(this.sql, this.fieldAlias);
    }
  }
  SQL2.Aliased = Aliased;
})(SQL || (SQL = {}));

class Placeholder {
  constructor(name2) {
    this.name = name2;
  }
  static [entityKind] = "Placeholder";
  getSQL() {
    return new SQL([this]);
  }
}
var IsDrizzleView = Symbol.for("drizzle:IsDrizzleView");

class View {
  static [entityKind] = "View";
  [ViewBaseConfig];
  [IsDrizzleView] = true;
  constructor({ name: name2, schema, selectedFields, query }) {
    this[ViewBaseConfig] = {
      name: name2,
      originalName: name2,
      schema,
      selectedFields,
      query,
      isExisting: !query,
      isAlias: false
    };
  }
  getSQL() {
    return new SQL([this]);
  }
}
Column.prototype.getSQL = function() {
  return new SQL([this]);
};
Table.prototype.getSQL = function() {
  return new SQL([this]);
};
Subquery.prototype.getSQL = function() {
  return new SQL([this]);
};

// ../node_modules/drizzle-orm/utils.js
function getColumnNameAndConfig(a, b) {
  return {
    name: typeof a === "string" && a.length > 0 ? a : "",
    config: typeof a === "object" ? a : b
  };
}
var textDecoder = typeof TextDecoder === "undefined" ? null : new TextDecoder;

// ../node_modules/drizzle-orm/sql/expressions/conditions.js
function bindIfParam(value, column) {
  if (isDriverValueEncoder(column) && !isSQLWrapper(value) && !is(value, Param) && !is(value, Placeholder) && !is(value, Column) && !is(value, Table) && !is(value, View)) {
    return new Param(value, column);
  }
  return value;
}
var eq = (left, right) => {
  return sql`${left} = ${bindIfParam(right, left)}`;
};

// ../node_modules/drizzle-orm/sql/expressions/select.js
function asc(column) {
  return sql`${column} asc`;
}
function desc(column) {
  return sql`${column} desc`;
}

// ../node_modules/@hatch/space-sdk/dist/saved_product_lists.js
var SAVED_PRODUCT_LISTS_OWNER_ONLY_CODE = "saved_product_lists_owner_only";
var SAVED_PRODUCT_LISTS_UNAVAILABLE_BRAND = "@hatch/space-sdk/SavedProductListsUnavailableError/v1";

class SavedProductListsUnavailableError extends Error {
  __brand = SAVED_PRODUCT_LISTS_UNAVAILABLE_BRAND;
  code = SAVED_PRODUCT_LISTS_OWNER_ONLY_CODE;
  constructor(message = "Live saved products are available only to the Space owner", options) {
    super(message, options);
    this.name = "SavedProductListsUnavailableError";
  }
  static is(value) {
    if (value instanceof SavedProductListsUnavailableError)
      return true;
    return typeof value === "object" && value !== null && value.__brand === SAVED_PRODUCT_LISTS_UNAVAILABLE_BRAND;
  }
}
var CHECKED_FIELDS = ["name", "price", "sale_price", "currency"];
function sameSave(a, b) {
  return a.product.citation_id !== undefined && a.product.citation_id === b.product.citation_id && a.product.url === b.product.url && a.savedAt !== null && a.savedAt === b.savedAt;
}
function mergeSavedProductListsCache(previous, next) {
  if (!previous)
    return next;
  return {
    lists: next.lists.map((list) => {
      const earlier = previous.lists.find((candidate) => candidate.list === list.list);
      if (!earlier)
        return list;
      return {
        ...list,
        items: list.items.map((item) => {
          if (item.product.type !== "catalog" || item.price !== "saved" && item.price !== "refreshing") {
            return item;
          }
          const checked = earlier.items.find((candidate) => (candidate.price === "current" || candidate.price === "cached") && sameSave(candidate, item));
          if (!checked)
            return item;
          const product = { ...item.product };
          for (const field of CHECKED_FIELDS) {
            if (checked.product[field] === undefined)
              delete product[field];
            else
              product[field] = checked.product[field];
          }
          return { ...item, product, price: "cached" };
        })
      };
    })
  };
}

// ../node_modules/@hatch/space-sdk/dist/saved_products_action.js
var MAX_LISTS = 20;
var MAX_LIST_NAME_BYTES = 256;
var CACHE_TABLE = "hatch_saved_products";
var IMAGE_KEY = /^saved-products\/[0-9a-f]{64}\.img$/;
var IMAGE_CONTENT_TYPES = new Set(["image/png", "image/jpeg", "image/gif", "image/webp"]);
var MAX_COMMIT_ATTEMPTS = 5;
var displayMessage = string2().refine((message) => message.trim().length > 0);
var savedProductsMessagesSchema = object({
  currentPrice: displayMessage,
  lastCheckedPrice: displayMessage,
  savedPrice: displayMessage,
  snapshotNotice: displayMessage,
  unavailableNotice: displayMessage,
  ownerSharedCopyNotice: displayMessage
});
var ENGLISH_MESSAGES = {
  currentPrice: "Current price",
  lastCheckedPrice: "Last checked price",
  savedPrice: "Saved price",
  snapshotNotice: "These are the saved products from the owner's last visit; prices may have changed since.",
  unavailableNotice: "Saved products aren't available in this copy.",
  ownerSharedCopyNotice: "This is your shared copy. Open the original Space in Muse to see live saved products."
};
var SAVED_PRODUCTS_REQUEST_SCHEMA = object({}).strict();
var PRODUCT_SCHEMA = object({
  type: _enum(["catalog", "marketplace", "browser"]),
  url: string2(),
  name: string2(),
  image_url: string2().nullable().optional(),
  citation_id: string2().optional(),
  product_id: string2().optional(),
  provider: string2().optional(),
  retailer_name: string2().optional(),
  brand: string2().optional(),
  price: string2().optional(),
  sale_price: string2().optional(),
  currency: string2().optional()
}).catchall(json());
var SAVED_PRODUCTS_RESPONSE_SCHEMA = object({
  lists: array(object({
    list: string2(),
    missing: boolean2(),
    items: array(object({
      product: PRODUCT_SCHEMA,
      image: string2().nullable(),
      priceLabel: string2().nullable()
    }))
  })),
  snapshotAt: string2().nullable(),
  notice: string2().nullable()
});
function savedProductsActionFor() {
  const defineAction = createDefineAction();
  return function savedProductsAction(options) {
    const configured = options?.messages;
    const messages = configured === "en" ? ENGLISH_MESSAGES : authoredMessages(configured);
    const selection = selectionOf(options);
    return defineAction({
      request: SAVED_PRODUCTS_REQUEST_SCHEMA,
      response: SAVED_PRODUCTS_RESPONSE_SCHEMA,
      description: "Returns the owner's saved product lists for this page: live for the owner, and the owner's last saved copy for anyone else.",
      handler: (ctx) => readSavedProducts(ctx, selection, messages)
    });
  };
}
function authoredMessages(configured) {
  const result = savedProductsMessagesSchema.safeParse(configured);
  if (!result.success) {
    throw new TypeError(`savedProductsAction requires messages: "en" for an English Space or all six display messages in the Space's language`);
  }
  return result.data;
}
function selectionOf(options) {
  if (options.lists === undefined)
    return { key: "declared", lists: [] };
  const lists = [...options.lists];
  if (lists.length === 0 || lists.length > MAX_LISTS) {
    throw new TypeError("savedProductsAction takes 1 to 20 list names");
  }
  const encoder = new TextEncoder;
  for (const name of lists) {
    if (typeof name !== "string" || name.length === 0 || encoder.encode(name).length > MAX_LIST_NAME_BYTES) {
      throw new TypeError("savedProductsAction takes list names of 1 to 256 UTF-8 bytes");
    }
  }
  if (new Set(lists).size !== lists.length) {
    throw new TypeError("savedProductsAction takes unique list names");
  }
  return { key: `lists:${JSON.stringify(lists)}`, lists };
}
async function readSavedProducts(ctx, selection, messages) {
  const startedMs = Date.now();
  let live;
  try {
    live = await ctx.tool.saved_product_lists(selection.lists);
  } catch (error) {
    if (!SavedProductListsUnavailableError.is(error))
      throw error;
    return savedCopy(ctx, selection, messages);
  }
  const lists = await commitLiveRead(ctx, selection, live, startedMs);
  return {
    lists: await publicLists(ctx, lists, { live: true, messages }),
    snapshotAt: null,
    notice: null
  };
}
async function savedCopy(ctx, selection, messages) {
  const ownerCopy = ctx.viewer?.source === "cloudflare" && ctx.viewer.isOwner === true;
  const unavailable = { lists: [], snapshotAt: null, notice: ownerCopy ? messages.ownerSharedCopyNotice : messages.unavailableNotice };
  const declared = ctx.savedProductLists;
  const names = selection.lists.length === 0 ? declared : selection.lists;
  if (declared === undefined || names === undefined || names.some((name) => !declared.includes(name))) {
    return unavailable;
  }
  const db = ctx.db();
  const row = await cacheTableExists(db) ? await readRow(db, selection) : null;
  if (row === null)
    return unavailable;
  const saved = new Map(row.lists.lists.map((list) => [list.list, list]));
  const lists = names.flatMap((name) => saved.get(name) ?? []);
  if (lists.length === 0)
    return unavailable;
  return {
    lists: await publicLists(ctx, { lists }, { live: false, messages }),
    snapshotAt: row.readAt,
    notice: ownerCopy ? messages.ownerSharedCopyNotice : messages.snapshotNotice
  };
}
async function commitLiveRead(ctx, selection, live, startedMs) {
  const db = ctx.db();
  await db.run(sql`CREATE TABLE IF NOT EXISTS hatch_saved_products (
      selection TEXT PRIMARY KEY NOT NULL,
      revision INTEGER NOT NULL,
      started_ms INTEGER NOT NULL,
      read_at TEXT NOT NULL,
      fingerprint TEXT NOT NULL,
      lists TEXT NOT NULL
    )`);
  const readAt = new Date().toISOString();
  const fresh = withoutPhotoUrls(live);
  for (let attempt = 0;attempt < MAX_COMMIT_ATTEMPTS; attempt += 1) {
    const row = await readRow(db, selection);
    if (row !== null && row.startedMs > startedMs)
      return row.lists;
    const merged = mergeSavedProductListsCache(row?.lists, fresh);
    const fingerprint = await fingerprintOf(merged);
    const body = JSON.stringify(merged);
    const committed = row === null ? await db.all(sql`INSERT INTO hatch_saved_products (selection, revision, started_ms, read_at, fingerprint, lists)
              VALUES (${selection.key}, 1, ${startedMs}, ${readAt}, ${fingerprint}, ${body})
              ON CONFLICT(selection) DO NOTHING RETURNING revision`) : await db.all(sql`UPDATE hatch_saved_products
              SET revision = revision + 1, started_ms = ${startedMs}, read_at = ${readAt},
                fingerprint = ${fingerprint}, lists = ${body}
              WHERE selection = ${selection.key} AND revision = ${row.revision} RETURNING revision`);
    if (committed.length === 0)
      continue;
    if (row?.fingerprint !== fingerprint)
      ctx.invalidateQueries();
    return merged;
  }
  throw new Error("the saved products cache kept changing during this read; try again");
}
async function cacheTableExists(db) {
  const rows = await db.all(sql`SELECT name FROM sqlite_master WHERE type = 'table' AND name = ${CACHE_TABLE}`);
  return rows.length > 0;
}
var STORED_ITEM = object({
  product: PRODUCT_SCHEMA,
  image: _null3(),
  imageKey: string2().regex(IMAGE_KEY).nullable(),
  imageVersion: string2().min(1).nullable(),
  savedAt: string2().nullable(),
  price: _enum(["current", "saved", "refreshing", "cached"])
});
var STORED_LISTS = object({
  lists: array(object({ list: string2(), missing: boolean2(), items: array(STORED_ITEM) }))
});
var STORED_ROW = object({
  revision: number2().int(),
  started_ms: number2().int(),
  read_at: string2(),
  fingerprint: string2(),
  lists: string2()
});
async function readRow(db, selection) {
  const rows = await db.all(sql`SELECT revision, started_ms, read_at, fingerprint, lists FROM hatch_saved_products
      WHERE selection = ${selection.key}`);
  if (rows.length === 0)
    return null;
  const row = STORED_ROW.safeParse(rows[0]);
  let lists;
  try {
    lists = row.success ? JSON.parse(row.data.lists) : undefined;
  } catch {
    lists = undefined;
  }
  const parsed = STORED_LISTS.safeParse(lists);
  if (!row.success || !parsed.success) {
    throw new Error("the saved products cache in this Space's database is unreadable");
  }
  return {
    revision: row.data.revision,
    startedMs: row.data.started_ms,
    readAt: row.data.read_at,
    fingerprint: row.data.fingerprint,
    lists: parsed.data
  };
}
function withoutPhotoUrls(lists) {
  return {
    lists: lists.lists.map((list) => ({
      ...list,
      items: list.items.map((item) => ({ ...item, image: null }))
    }))
  };
}
async function fingerprintOf(lists) {
  const shown = lists.lists.map((list) => ({
    list: list.list,
    missing: list.missing,
    items: list.items.map((item) => {
      const { image_url: _expiring, ...product } = item.product;
      return {
        product,
        imageKey: item.imageKey,
        imageVersion: item.imageVersion,
        savedAt: item.savedAt,
        price: item.price === "current" || item.price === "cached" ? "checked" : "saved"
      };
    })
  }));
  const bytes = new TextEncoder().encode(canonicalJson(shown));
  const digest = await crypto.subtle.digest("SHA-256", bytes);
  return [...new Uint8Array(digest)].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}
function canonicalJson(value) {
  if (Array.isArray(value))
    return `[${value.map(canonicalJson).join(",")}]`;
  if (value !== null && typeof value === "object") {
    const entries = Object.entries(value).filter(([, field]) => field !== undefined).sort(([a], [b]) => a < b ? -1 : a > b ? 1 : 0);
    return `{${entries.map(([key, field]) => `${JSON.stringify(key)}:${canonicalJson(field)}`).join(",")}}`;
  }
  return JSON.stringify(value);
}
async function publicLists(ctx, lists, { live, messages }) {
  const photos = new Map;
  const photo = (item) => {
    const { imageKey: key, imageVersion: version } = item;
    if (key === null || version === null)
      return Promise.resolve(null);
    const cacheKey = `${key}
${version}`;
    let url = photos.get(cacheKey);
    if (url === undefined) {
      url = live ? versionedUrl(ctx, key, version) : storedPhotoUrl(ctx, key);
      photos.set(cacheKey, url);
    }
    return url;
  };
  return Promise.all(lists.lists.map(async (list) => ({
    list: list.list,
    missing: list.missing,
    items: await Promise.all(list.items.map(async (item) => ({
      product: item.product,
      image: await photo(item),
      priceLabel: priceLabel(item, live, messages)
    })))
  })));
}
async function storedPhotoUrl(ctx, key) {
  const stored = await ctx.blobs.head(key);
  if (stored === null || stored.key !== key || !IMAGE_CONTENT_TYPES.has(stored.contentType) || stored.size <= 0 || stored.etag.length === 0) {
    return null;
  }
  return versionedUrl(ctx, key, stored.etag);
}
async function versionedUrl(ctx, key, version) {
  const url = await ctx.blobs.getUrl(key);
  const hash = url.indexOf("#");
  const [base, fragment] = hash === -1 ? [url, ""] : [url.slice(0, hash), url.slice(hash)];
  return `${base}${base.includes("?") ? "&" : "?"}v=${encodeURIComponent(version)}${fragment}`;
}
function priceLabel(item, live, messages) {
  const { price, sale_price: sale } = item.product;
  if (!price && !sale)
    return null;
  switch (item.price) {
    case "current":
      return live ? messages.currentPrice : messages.lastCheckedPrice;
    case "cached":
      return messages.lastCheckedPrice;
    case "saved":
    case "refreshing":
      return messages.savedPrice;
  }
}

// ../node_modules/@hatch/space-sdk/dist/index.js
var defineAction = createDefineAction();
var savedProductsAction = savedProductsActionFor();

// ../node_modules/drizzle-orm/sqlite-core/foreign-keys.js
class ForeignKeyBuilder {
  static [entityKind] = "SQLiteForeignKeyBuilder";
  reference;
  _onUpdate;
  _onDelete;
  constructor(config, actions) {
    this.reference = () => {
      const { name, columns, foreignColumns } = config();
      return { name, columns, foreignTable: foreignColumns[0].table, foreignColumns };
    };
    if (actions) {
      this._onUpdate = actions.onUpdate;
      this._onDelete = actions.onDelete;
    }
  }
  onUpdate(action) {
    this._onUpdate = action;
    return this;
  }
  onDelete(action) {
    this._onDelete = action;
    return this;
  }
  build(table) {
    return new ForeignKey(table, this);
  }
}

class ForeignKey {
  constructor(table, builder) {
    this.table = table;
    this.reference = builder.reference;
    this.onUpdate = builder._onUpdate;
    this.onDelete = builder._onDelete;
  }
  static [entityKind] = "SQLiteForeignKey";
  reference;
  onUpdate;
  onDelete;
  getName() {
    const { name, columns, foreignColumns } = this.reference();
    const columnNames = columns.map((column) => column.name);
    const foreignColumnNames = foreignColumns.map((column) => column.name);
    const chunks = [
      this.table[TableName],
      ...columnNames,
      foreignColumns[0].table[TableName],
      ...foreignColumnNames
    ];
    return name ?? `${chunks.join("_")}_fk`;
  }
}

// ../node_modules/drizzle-orm/sqlite-core/unique-constraint.js
function uniqueKeyName(table, columns) {
  return `${table[TableName]}_${columns.join("_")}_unique`;
}

// ../node_modules/drizzle-orm/sqlite-core/columns/common.js
class SQLiteColumnBuilder extends ColumnBuilder {
  static [entityKind] = "SQLiteColumnBuilder";
  foreignKeyConfigs = [];
  references(ref, actions = {}) {
    this.foreignKeyConfigs.push({ ref, actions });
    return this;
  }
  unique(name) {
    this.config.isUnique = true;
    this.config.uniqueName = name;
    return this;
  }
  generatedAlwaysAs(as, config) {
    this.config.generated = {
      as,
      type: "always",
      mode: config?.mode ?? "virtual"
    };
    return this;
  }
  buildForeignKeys(column, table) {
    return this.foreignKeyConfigs.map(({ ref, actions }) => {
      return ((ref2, actions2) => {
        const builder = new ForeignKeyBuilder(() => {
          const foreignColumn = ref2();
          return { columns: [column], foreignColumns: [foreignColumn] };
        });
        if (actions2.onUpdate) {
          builder.onUpdate(actions2.onUpdate);
        }
        if (actions2.onDelete) {
          builder.onDelete(actions2.onDelete);
        }
        return builder.build(table);
      })(ref, actions);
    });
  }
}

class SQLiteColumn extends Column {
  constructor(table, config) {
    if (!config.uniqueName) {
      config.uniqueName = uniqueKeyName(table, [config.name]);
    }
    super(table, config);
    this.table = table;
  }
  static [entityKind] = "SQLiteColumn";
}

// ../node_modules/drizzle-orm/sqlite-core/columns/blob.js
class SQLiteBigIntBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBigIntBuilder";
  constructor(name) {
    super(name, "bigint", "SQLiteBigInt");
  }
  build(table) {
    return new SQLiteBigInt(table, this.config);
  }
}

class SQLiteBigInt extends SQLiteColumn {
  static [entityKind] = "SQLiteBigInt";
  getSQLType() {
    return "blob";
  }
  mapFromDriverValue(value) {
    if (typeof Buffer !== "undefined" && Buffer.from) {
      const buf = Buffer.isBuffer(value) ? value : value instanceof ArrayBuffer ? Buffer.from(value) : value.buffer ? Buffer.from(value.buffer, value.byteOffset, value.byteLength) : Buffer.from(value);
      return BigInt(buf.toString("utf8"));
    }
    return BigInt(textDecoder.decode(value));
  }
  mapToDriverValue(value) {
    return Buffer.from(value.toString());
  }
}

class SQLiteBlobJsonBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBlobJsonBuilder";
  constructor(name) {
    super(name, "json", "SQLiteBlobJson");
  }
  build(table) {
    return new SQLiteBlobJson(table, this.config);
  }
}

class SQLiteBlobJson extends SQLiteColumn {
  static [entityKind] = "SQLiteBlobJson";
  getSQLType() {
    return "blob";
  }
  mapFromDriverValue(value) {
    if (typeof Buffer !== "undefined" && Buffer.from) {
      const buf = Buffer.isBuffer(value) ? value : value instanceof ArrayBuffer ? Buffer.from(value) : value.buffer ? Buffer.from(value.buffer, value.byteOffset, value.byteLength) : Buffer.from(value);
      return JSON.parse(buf.toString("utf8"));
    }
    return JSON.parse(textDecoder.decode(value));
  }
  mapToDriverValue(value) {
    return Buffer.from(JSON.stringify(value));
  }
}

class SQLiteBlobBufferBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBlobBufferBuilder";
  constructor(name) {
    super(name, "buffer", "SQLiteBlobBuffer");
  }
  build(table) {
    return new SQLiteBlobBuffer(table, this.config);
  }
}

class SQLiteBlobBuffer extends SQLiteColumn {
  static [entityKind] = "SQLiteBlobBuffer";
  mapFromDriverValue(value) {
    if (Buffer.isBuffer(value)) {
      return value;
    }
    return Buffer.from(value);
  }
  getSQLType() {
    return "blob";
  }
}
function blob(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config?.mode === "json") {
    return new SQLiteBlobJsonBuilder(name);
  }
  if (config?.mode === "bigint") {
    return new SQLiteBigIntBuilder(name);
  }
  return new SQLiteBlobBufferBuilder(name);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/custom.js
class SQLiteCustomColumnBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteCustomColumnBuilder";
  constructor(name, fieldConfig, customTypeParams) {
    super(name, "custom", "SQLiteCustomColumn");
    this.config.fieldConfig = fieldConfig;
    this.config.customTypeParams = customTypeParams;
  }
  build(table) {
    return new SQLiteCustomColumn(table, this.config);
  }
}

class SQLiteCustomColumn extends SQLiteColumn {
  static [entityKind] = "SQLiteCustomColumn";
  sqlName;
  mapTo;
  mapFrom;
  constructor(table, config) {
    super(table, config);
    this.sqlName = config.customTypeParams.dataType(config.fieldConfig);
    this.mapTo = config.customTypeParams.toDriver;
    this.mapFrom = config.customTypeParams.fromDriver;
  }
  getSQLType() {
    return this.sqlName;
  }
  mapFromDriverValue(value) {
    return typeof this.mapFrom === "function" ? this.mapFrom(value) : value;
  }
  mapToDriverValue(value) {
    return typeof this.mapTo === "function" ? this.mapTo(value) : value;
  }
}
function customType(customTypeParams) {
  return (a, b) => {
    const { name, config } = getColumnNameAndConfig(a, b);
    return new SQLiteCustomColumnBuilder(name, config, customTypeParams);
  };
}

// ../node_modules/drizzle-orm/sqlite-core/columns/integer.js
class SQLiteBaseIntegerBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteBaseIntegerBuilder";
  constructor(name, dataType, columnType) {
    super(name, dataType, columnType);
    this.config.autoIncrement = false;
  }
  primaryKey(config) {
    if (config?.autoIncrement) {
      this.config.autoIncrement = true;
    }
    this.config.hasDefault = true;
    return super.primaryKey();
  }
}

class SQLiteBaseInteger extends SQLiteColumn {
  static [entityKind] = "SQLiteBaseInteger";
  autoIncrement = this.config.autoIncrement;
  getSQLType() {
    return "integer";
  }
}

class SQLiteIntegerBuilder extends SQLiteBaseIntegerBuilder {
  static [entityKind] = "SQLiteIntegerBuilder";
  constructor(name) {
    super(name, "number", "SQLiteInteger");
  }
  build(table) {
    return new SQLiteInteger(table, this.config);
  }
}

class SQLiteInteger extends SQLiteBaseInteger {
  static [entityKind] = "SQLiteInteger";
}

class SQLiteTimestampBuilder extends SQLiteBaseIntegerBuilder {
  static [entityKind] = "SQLiteTimestampBuilder";
  constructor(name, mode) {
    super(name, "date", "SQLiteTimestamp");
    this.config.mode = mode;
  }
  defaultNow() {
    return this.default(sql`(cast((julianday('now') - 2440587.5)*86400000 as integer))`);
  }
  build(table) {
    return new SQLiteTimestamp(table, this.config);
  }
}

class SQLiteTimestamp extends SQLiteBaseInteger {
  static [entityKind] = "SQLiteTimestamp";
  mode = this.config.mode;
  mapFromDriverValue(value) {
    if (this.config.mode === "timestamp") {
      return new Date(value * 1000);
    }
    return new Date(value);
  }
  mapToDriverValue(value) {
    const unix = value.getTime();
    if (this.config.mode === "timestamp") {
      return Math.floor(unix / 1000);
    }
    return unix;
  }
}

class SQLiteBooleanBuilder extends SQLiteBaseIntegerBuilder {
  static [entityKind] = "SQLiteBooleanBuilder";
  constructor(name, mode) {
    super(name, "boolean", "SQLiteBoolean");
    this.config.mode = mode;
  }
  build(table) {
    return new SQLiteBoolean(table, this.config);
  }
}

class SQLiteBoolean extends SQLiteBaseInteger {
  static [entityKind] = "SQLiteBoolean";
  mode = this.config.mode;
  mapFromDriverValue(value) {
    return Number(value) === 1;
  }
  mapToDriverValue(value) {
    return value ? 1 : 0;
  }
}
function integer2(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config?.mode === "timestamp" || config?.mode === "timestamp_ms") {
    return new SQLiteTimestampBuilder(name, config.mode);
  }
  if (config?.mode === "boolean") {
    return new SQLiteBooleanBuilder(name, config.mode);
  }
  return new SQLiteIntegerBuilder(name);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/numeric.js
class SQLiteNumericBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteNumericBuilder";
  constructor(name) {
    super(name, "string", "SQLiteNumeric");
  }
  build(table) {
    return new SQLiteNumeric(table, this.config);
  }
}

class SQLiteNumeric extends SQLiteColumn {
  static [entityKind] = "SQLiteNumeric";
  mapFromDriverValue(value) {
    if (typeof value === "string")
      return value;
    return String(value);
  }
  getSQLType() {
    return "numeric";
  }
}

class SQLiteNumericNumberBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteNumericNumberBuilder";
  constructor(name) {
    super(name, "number", "SQLiteNumericNumber");
  }
  build(table) {
    return new SQLiteNumericNumber(table, this.config);
  }
}

class SQLiteNumericNumber extends SQLiteColumn {
  static [entityKind] = "SQLiteNumericNumber";
  mapFromDriverValue(value) {
    if (typeof value === "number")
      return value;
    return Number(value);
  }
  mapToDriverValue = String;
  getSQLType() {
    return "numeric";
  }
}

class SQLiteNumericBigIntBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteNumericBigIntBuilder";
  constructor(name) {
    super(name, "bigint", "SQLiteNumericBigInt");
  }
  build(table) {
    return new SQLiteNumericBigInt(table, this.config);
  }
}

class SQLiteNumericBigInt extends SQLiteColumn {
  static [entityKind] = "SQLiteNumericBigInt";
  mapFromDriverValue = BigInt;
  mapToDriverValue = String;
  getSQLType() {
    return "numeric";
  }
}
function numeric(a, b) {
  const { name, config } = getColumnNameAndConfig(a, b);
  const mode = config?.mode;
  return mode === "number" ? new SQLiteNumericNumberBuilder(name) : mode === "bigint" ? new SQLiteNumericBigIntBuilder(name) : new SQLiteNumericBuilder(name);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/real.js
class SQLiteRealBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteRealBuilder";
  constructor(name) {
    super(name, "number", "SQLiteReal");
  }
  build(table) {
    return new SQLiteReal(table, this.config);
  }
}

class SQLiteReal extends SQLiteColumn {
  static [entityKind] = "SQLiteReal";
  getSQLType() {
    return "real";
  }
}
function real(name) {
  return new SQLiteRealBuilder(name ?? "");
}

// ../node_modules/drizzle-orm/sqlite-core/columns/text.js
class SQLiteTextBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteTextBuilder";
  constructor(name, config) {
    super(name, "string", "SQLiteText");
    this.config.enumValues = config.enum;
    this.config.length = config.length;
  }
  build(table) {
    return new SQLiteText(table, this.config);
  }
}

class SQLiteText extends SQLiteColumn {
  static [entityKind] = "SQLiteText";
  enumValues = this.config.enumValues;
  length = this.config.length;
  constructor(table, config) {
    super(table, config);
  }
  getSQLType() {
    return `text${this.config.length ? `(${this.config.length})` : ""}`;
  }
}

class SQLiteTextJsonBuilder extends SQLiteColumnBuilder {
  static [entityKind] = "SQLiteTextJsonBuilder";
  constructor(name) {
    super(name, "json", "SQLiteTextJson");
  }
  build(table) {
    return new SQLiteTextJson(table, this.config);
  }
}

class SQLiteTextJson extends SQLiteColumn {
  static [entityKind] = "SQLiteTextJson";
  getSQLType() {
    return "text";
  }
  mapFromDriverValue(value) {
    return JSON.parse(value);
  }
  mapToDriverValue(value) {
    return JSON.stringify(value);
  }
}
function text(a, b = {}) {
  const { name, config } = getColumnNameAndConfig(a, b);
  if (config.mode === "json") {
    return new SQLiteTextJsonBuilder(name);
  }
  return new SQLiteTextBuilder(name, config);
}

// ../node_modules/drizzle-orm/sqlite-core/columns/all.js
function getSQLiteColumnBuilders() {
  return {
    blob,
    customType,
    integer: integer2,
    numeric,
    real,
    text
  };
}

// ../node_modules/drizzle-orm/sqlite-core/table.js
var InlineForeignKeys = Symbol.for("drizzle:SQLiteInlineForeignKeys");

class SQLiteTable extends Table {
  static [entityKind] = "SQLiteTable";
  static Symbol = Object.assign({}, Table.Symbol, {
    InlineForeignKeys
  });
  [Table.Symbol.Columns];
  [InlineForeignKeys] = [];
  [Table.Symbol.ExtraConfigBuilder] = undefined;
}
function sqliteTableBase(name, columns, extraConfig, schema, baseName = name) {
  const rawTable = new SQLiteTable(name, schema, baseName);
  const parsedColumns = typeof columns === "function" ? columns(getSQLiteColumnBuilders()) : columns;
  const builtColumns = Object.fromEntries(Object.entries(parsedColumns).map(([name2, colBuilderBase]) => {
    const colBuilder = colBuilderBase;
    colBuilder.setName(name2);
    const column = colBuilder.build(rawTable);
    rawTable[InlineForeignKeys].push(...colBuilder.buildForeignKeys(column, rawTable));
    return [name2, column];
  }));
  const table = Object.assign(rawTable, builtColumns);
  table[Table.Symbol.Columns] = builtColumns;
  table[Table.Symbol.ExtraConfigColumns] = builtColumns;
  if (extraConfig) {
    table[SQLiteTable.Symbol.ExtraConfigBuilder] = extraConfig;
  }
  return table;
}
var sqliteTable = (name, columns, extraConfig) => {
  return sqliteTableBase(name, columns, extraConfig);
};

// src/schema.ts
var libraryPrompts = sqliteTable("library_prompts", {
  id: text("id").primaryKey(),
  title: text("title").notNull(),
  category: text("category").notNull(),
  categoryEn: text("category_en").notNull().default(""),
  language: text("language").notNull().default(""),
  aspect: text("aspect"),
  seconds: real("seconds"),
  needsReference: integer2("needs_reference").notNull().default(0),
  author: text("author").notNull(),
  authorUrl: text("author_url").notNull().default(""),
  videoUrl: text("video_url"),
  posterUrl: text("poster_url"),
  date: text("date").notNull().default(""),
  url: text("url").notNull(),
  alsoPostedBy: text("also_posted_by").notNull().default("[]"),
  textStatus: text("text_status").notNull().default("excerpt"),
  promptText: text("prompt_text").notNull().default(""),
  fullLengthChars: integer2("full_length_chars"),
  structure: text("structure"),
  usageNote: text("usage_note"),
  page: text("page").notNull().default(""),
  syncedAt: integer2("synced_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var syncLogs = sqliteTable("sync_logs", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  syncedAt: integer2("synced_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date),
  total: integer2("total").notNull().default(0),
  added: integer2("added").notNull().default(0),
  succeeded: integer2("succeeded").notNull().default(0),
  skipped: integer2("skipped").notNull().default(0),
  note: text("note").notNull().default("")
});
var projects = sqliteTable("projects", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  idea: text("idea").notNull(),
  scriptText: text("script_text").notNull().default(""),
  artDirection: text("art_direction").notNull().default(""),
  aspect: text("aspect").notNull().default("9:16"),
  researchProduct: text("research_product").notNull().default(""),
  researchAudience: text("research_audience").notNull().default(""),
  researchPain: text("research_pain").notNull().default(""),
  researchAlternative: text("research_alternative").notNull().default(""),
  scriptApproved: integer2("script_approved").notNull().default(0),
  masterPrompt: text("master_prompt").notNull().default(""),
  masterStatus: text("master_status").notNull().default("\u672A\u5F00\u59CB"),
  isExample: integer2("is_example").notNull().default(0),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date),
  updatedAt: integer2("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var shots = sqliteTable("shots", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  projectId: integer2("project_id").notNull(),
  sortOrder: integer2("sort_order").notNull().default(0),
  title: text("title").notNull().default(""),
  visual: text("visual").notNull().default(""),
  cameraMove: text("camera_move").notNull().default(""),
  durationSec: real("duration_sec").notNull().default(3),
  voiceover: text("voiceover").notNull().default(""),
  subtitle: text("subtitle").notNull().default(""),
  prompt: text("prompt").notNull().default(""),
  refNote: text("ref_note").notNull().default(""),
  firstFramePrompt: text("first_frame_prompt").notNull().default(""),
  firstFrameStatus: text("first_frame_status").notNull().default("\u672A\u505A"),
  reviewVerdict: text("review_verdict").notNull().default(""),
  reviewNote: text("review_note").notNull().default(""),
  status: text("status", { enum: ["\u5F85\u751F\u6210", "\u5DF2\u6392\u961F", "\u751F\u6210\u4E2D", "\u5DF2\u5B8C\u6210", "\u5F85\u6838\u5B9E"] }).notNull().default("\u5F85\u751F\u6210"),
  modelTarget: text("model_target").notNull().default("Muse Video"),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date),
  updatedAt: integer2("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var projectAssets = sqliteTable("project_assets", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  projectId: integer2("project_id").notNull(),
  shotId: integer2("shot_id"),
  kind: text("kind").notNull(),
  blobKey: text("blob_key").notNull(),
  selected: integer2("selected").notNull().default(0),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var reviewRules = sqliteTable("review_rules", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  projectId: integer2("project_id").notNull(),
  step: text("step").notNull(),
  ruleText: text("rule_text").notNull(),
  sourceLabel: text("source_label").notNull().default(""),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var reviewProgress = sqliteTable("review_progress", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  projectId: integer2("project_id").notNull(),
  step: text("step").notNull(),
  cleanStreak: integer2("clean_streak").notNull().default(0),
  delegated: integer2("delegated").notNull().default(0),
  updatedAt: integer2("updated_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});
var modelRewrites = sqliteTable("model_rewrites", {
  id: integer2("id").primaryKey({ autoIncrement: true }),
  shotId: integer2("shot_id").notNull(),
  modelName: text("model_name").notNull(),
  rewrittenPrompt: text("rewritten_prompt").notNull(),
  paramsNote: text("params_note").notNull().default("\u5F85\u6838\u5B9E"),
  createdAt: integer2("created_at", { mode: "timestamp_ms" }).notNull().$defaultFn(() => new Date)
});

// src/actions.ts
var doneRes = object({ ok: literal(true) });
var SOURCE_URL = "https://raw.githubusercontent.com/apimodels/muse-video-prompts/main/data/prompts.json";
var REPO_URL = "https://github.com/apimodels/muse-video-prompts";
function normalizeAlso(list) {
  if (!Array.isArray(list))
    return [];
  return list.map((e) => typeof e === "string" ? e : e?.author ?? "").filter(Boolean);
}
function resolveTitle(p) {
  for (const v of [p.title_zh, p.title_en, p.title]) {
    if (typeof v === "string" && v.trim())
      return v.trim();
  }
  return "";
}
async function doSync(ctx) {
  const db = ctx.db();
  const before = await db.select({ c: sql`count(*)` }).from(libraryPrompts);
  const beforeCount = before[0]?.c ?? 0;
  const res = await fetch(SOURCE_URL);
  if (!res.ok)
    throw new Error(`\u540C\u6B65\u5931\u8D25\uFF1A\u6E90\u8FD4\u56DE ${res.status}`);
  const data = await res.json();
  if (!Array.isArray(data) || data.length === 0)
    throw new Error("\u540C\u6B65\u5931\u8D25\uFF1A\u6E90\u6570\u636E\u4E3A\u7A7A");
  const now = new Date;
  let skipped = 0;
  const skippedIds = [];
  const stmts = [];
  for (const p of data) {
    const title = resolveTitle(p);
    if (!p.id || !title) {
      skipped++;
      if (p.id)
        skippedIds.push(p.id);
      continue;
    }
    const category = p.category_zh && p.category_zh.trim() ? p.category_zh : p.category;
    const author = (p.author ?? "").replace(/^@+/, "");
    const text = p.text ?? "";
    const textStatus = p.text_status ?? "full";
    const fullLengthChars = typeof p.chars === "number" ? p.chars : p.full_length_chars ?? (text ? text.length : null);
    const values = {
      id: p.id,
      title,
      category,
      categoryEn: p.category_en ?? "",
      language: p.language ?? "",
      aspect: p.aspect ?? null,
      seconds: typeof p.seconds === "number" ? p.seconds : null,
      needsReference: p.needs_reference ? 1 : 0,
      author,
      authorUrl: p.author_url ?? "",
      videoUrl: p.video_url ?? null,
      posterUrl: p.poster_url ?? null,
      date: p.date ?? "",
      url: p.url,
      alsoPostedBy: JSON.stringify(normalizeAlso(p.also_posted_by)),
      textStatus,
      promptText: text,
      fullLengthChars,
      structure: p.structure ?? null,
      usageNote: p.usage_note ?? null,
      page: p.page ?? "",
      syncedAt: now
    };
    stmts.push(db.insert(libraryPrompts).values(values).onConflictDoUpdate({
      target: libraryPrompts.id,
      set: {
        title: values.title,
        category: values.category,
        categoryEn: values.categoryEn,
        language: values.language,
        aspect: values.aspect,
        seconds: values.seconds,
        needsReference: values.needsReference,
        author: values.author,
        authorUrl: values.authorUrl,
        videoUrl: values.videoUrl,
        posterUrl: values.posterUrl,
        date: values.date,
        url: values.url,
        alsoPostedBy: values.alsoPostedBy,
        textStatus: values.textStatus,
        promptText: values.promptText,
        fullLengthChars: values.fullLengthChars,
        structure: values.structure,
        usageNote: values.usageNote,
        page: values.page,
        syncedAt: now
      }
    }));
  }
  const [first, ...rest] = stmts;
  if (first)
    await db.batch([first, ...rest]);
  const succeeded = stmts.length;
  const after = await db.select({ c: sql`count(*)` }).from(libraryPrompts);
  const total = after[0]?.c ?? 0;
  const added = Math.max(0, total - beforeCount);
  const note = skipped > 0 ? `\u8DF3\u8FC7 ${skipped} \u6761\uFF08\u7F3A\u6807\u9898\u6216\u7F16\u53F7\uFF09\uFF1A${skippedIds.join("\u3001")}` : "";
  await db.insert(syncLogs).values({ syncedAt: now, total, added, succeeded, skipped, note });
  return { total, added, succeeded, skipped, syncedAt: now.toISOString() };
}
async function ensureSeed(ctx) {
  const db = ctx.db();
  const existing = await db.select({ c: sql`count(*)` }).from(projects);
  if ((existing[0]?.c ?? 0) > 0)
    return;
  const now = new Date;
  const idea = "\u6E05\u6668\u7684\u6D77\u8FB9\u5C0F\u9547\uFF0C\u5973\u5B69\u63A8\u5F00\u9762\u5305\u623F\u7684\u6728\u95E8\uFF0C\u84B8\u6C7D\u4E0E\u7B2C\u4E00\u7F15\u9633\u5149\u4E00\u8D77\u6D8C\u51FA\u6765\uFF0C\u5979\u63D0\u7740\u7EB8\u888B\u8D70\u5411\u7801\u5934\uFF0C\u628A\u70ED\u9762\u5305\u5206\u7ED9\u7B49\u8239\u7684\u8001\u4EBA\u548C\u5B69\u5B50";
  const proj = await db.insert(projects).values({
    title: "\u793A\u4F8B \xB7 \u6D77\u8FB9\u5C0F\u9547\u7684\u6E05\u6668\u9762\u5305\u623F",
    idea,
    scriptText: `\u5929\u8FD8\u6CA1\u5168\u4EAE\uFF0C\u5C0F\u9547\u5728\u8584\u96FE\u91CC\u9192\u6765\u3002
\u9762\u5305\u623F\u6728\u95E8\u88AB\u63A8\u5F00\uFF0C\u6696\u5149\u4E0E\u84B8\u6C7D\u6D8C\u51FA\uFF0C\u5973\u5B69\u63D0\u7740\u7EB8\u888B\u8D70\u8FC7\u77F3\u677F\u8DEF\u3002
\u7801\u5934\u4E0A\uFF0C\u5979\u628A\u70ED\u9762\u5305\u5206\u7ED9\u7B49\u8239\u7684\u8001\u4EBA\u548C\u5B69\u5B50\uFF0C\u7B11\u58F0\u60CA\u8D77\u6D77\u9E25\u3002
\u7B2C\u4E00\u73ED\u8239\u79BB\u5CB8\uFF0C\u5973\u5B69\u7AD9\u5728\u7801\u5934\u5C3D\u5934\u6325\u624B\uFF0C\u9633\u5149\u843D\u5728\u6D77\u9762\u4E0A\u3002`,
    artDirection: "\u6696\u91D1\u8272\u6E05\u6668\u5149\uFF0C\u4F4E\u9971\u548C\u80F6\u7247\u8D28\u611F\uFF1B\u4E3B\u8272\uFF1A\u9EA6\u9EC4\u3001\u96FE\u84DD\u3001\u6D77\u76D0\u767D\uFF1B\u955C\u5934\u8BED\u8A00\u514B\u5236\uFF0C\u591A\u7528\u624B\u6301\u8F7B\u6643\u4E0E\u81EA\u7136\u5149\uFF0C\u62D2\u7EDD\u5F71\u68DA\u611F\uFF1B\u4EBA\u7269\u670D\u88C5\uFF1A\u7C73\u8272\u9488\u7EC7\u5F00\u886B + \u5E06\u5E03\u56F4\u88D9\uFF0C\u5168\u7247\u4E00\u81F4\u3002",
    aspect: "16:9",
    isExample: 1,
    createdAt: now,
    updatedAt: now
  }).returning({ id: projects.id });
  const pid = proj[0]?.id;
  if (!pid)
    return;
  const demoShots = [
    { title: "\u96FE\u4E2D\u5C0F\u9547\u82CF\u9192", visual: "\u822A\u62CD\u7F13\u63A8\uFF1A\u8584\u96FE\u7B3C\u7F69\u7684\u6D77\u8FB9\u5C0F\u9547\uFF0C\u5C4B\u9876\u4E0E\u706F\u5854\u5728\u6668\u96FE\u4E2D\u82E5\u9690\u82E5\u73B0\uFF0C\u6D77\u9762\u6CDB\u7740\u7070\u84DD\u5FAE\u5149", cameraMove: "\u65E0\u4EBA\u673A\u7F13\u6162\u524D\u63A8 + \u8F7B\u5FAE\u4E0B\u964D", durationSec: 4, voiceover: "", subtitle: "\u6E05\u6668\u4E94\u70B9\uFF0C\u5C0F\u9547\u8FD8\u6CA1\u9192", prompt: "Cinematic aerial slow push-in over a misty seaside town at dawn, rooftops and a lighthouse emerging from fog, grey-blue sea shimmer, soft golden horizon light, film grain, 16:9", refNote: "\u65E0\u53C2\u8003\u56FE\uFF0C\u7EAF\u6587\u672C\u751F\u6210", modelTarget: "Muse Video" },
    { title: "\u63A8\u5F00\u9762\u5305\u623F\u6728\u95E8", visual: "\u5973\u5B69\u4ECE\u5E97\u5185\u63A8\u5F00\u6728\u95E8\uFF0C\u84B8\u6C7D\u4E0E\u6696\u9EC4\u706F\u5149\u4E00\u8D77\u6D8C\u51FA\uFF0C\u95E8\u4E0A\u94DC\u94C3\u8F7B\u54CD\uFF0C\u5979\u772F\u773C\u8FCE\u5411\u7B2C\u4E00\u7F15\u9633\u5149", cameraMove: "\u56FA\u5B9A\u673A\u4F4D\u8F7B\u5FAE\u624B\u6301\uFF0C\u95E8\u5F00\u77AC\u95F4\u5C0F\u5E45\u540E\u62C9", durationSec: 3, voiceover: "", subtitle: "\u7B2C\u4E00\u7089\u9762\u5305\uFF0C\u51FA\u7089\u4E86", prompt: "A girl pushes open the wooden door of a small bakery from inside, steam and warm yellow light spilling out, brass bell ringing, she squints into the first sunlight, handheld subtle shake, photorealistic, warm film tone", refNote: "\u5EFA\u8BAE\u5907\u4E00\u5F20\u4EBA\u7269\u53C2\u8003\u56FE\u9501\u5B9A\u957F\u76F8\u4E0E\u56F4\u88D9\u9020\u578B", modelTarget: "Muse Video" },
    { title: "\u63D0\u7740\u7EB8\u888B\u8FC7\u77F3\u677F\u8DEF", visual: "\u8DDF\u62CD\u5973\u5B69\u63D0\u7740\u725B\u76AE\u7EB8\u888B\u8D70\u8FC7\u6E7F\u6DA6\u7684\u77F3\u677F\u8DEF\uFF0C\u7EB8\u888B\u53E3\u5192\u7740\u70ED\u6C14\uFF0C\u8DEF\u8FB9\u6E14\u644A\u6B63\u5728\u652F\u68DA", cameraMove: "\u4FA7\u9762\u8DDF\u79FB\u8DDF\u62CD\uFF0C\u4E0E\u4EBA\u7269\u540C\u901F", durationSec: 4, voiceover: "", subtitle: "", prompt: "Tracking side shot following a girl carrying a paper bag of warm bread along wet cobblestone street at dawn, steam rising from the bag, fishermen setting up stalls, natural light, shallow depth of field", refNote: "\u4E0E\u4E0A\u4E00\u955C\u5171\u7528\u4EBA\u7269\u53C2\u8003\u56FE", modelTarget: "Kling" },
    { title: "\u7801\u5934\u5206\u9762\u5305", visual: "\u7801\u5934\u957F\u6905\u65C1\uFF0C\u5973\u5B69\u628A\u70ED\u9762\u5305\u5206\u7ED9\u7B49\u8239\u7684\u8001\u4EBA\u548C\u62B1\u5B69\u5B50\u7684\u6BCD\u4EB2\uFF0C\u5B69\u5B50\u54AC\u4E0B\u4E00\u53E3\u7B11\u8D77\u6765\uFF0C\u6D77\u9E25\u88AB\u7B11\u58F0\u60CA\u8D77", cameraMove: "\u4E2D\u666F\u7F13\u6162\u73AF\u7ED5 30 \u5EA6", durationSec: 5, voiceover: "", subtitle: "\u8D81\u70ED\u5403\uFF0C\u8239\u8FD8\u8981\u4E00\u4F1A\u513F", prompt: "On a harbour pier, a girl shares warm bread with an elderly man and a mother holding a child waiting for the ferry, the child laughs after a bite, seagulls startle into flight, slow 30-degree arc camera move, golden morning light", refNote: "\u7FA4\u50CF\u955C\u5934\uFF0C\u6CE8\u610F\u624B\u90E8\u4E0E\u98DF\u7269\u4E00\u81F4\u6027", modelTarget: "Veo" },
    { title: "\u6325\u624B\u9001\u8239\u79BB\u5CB8", visual: "\u7B2C\u4E00\u73ED\u8239\u7F13\u7F13\u79BB\u5CB8\uFF0C\u5973\u5B69\u7AD9\u5728\u7801\u5934\u5C3D\u5934\u6325\u624B\uFF0C\u6668\u5149\u94FA\u6EE1\u6D77\u9762\uFF0C\u955C\u5934\u62C9\u8FDC\u6210\u5C0F\u9547\u5168\u666F\u6536\u5C3E", cameraMove: "\u7F13\u6162\u540E\u62C9 + \u5347\u8D77\u81F3\u5168\u666F", durationSec: 4, voiceover: "", subtitle: "\u660E\u5929\u89C1", prompt: "The first ferry departs the pier, a girl waves from the end of the dock, morning sun glittering across the sea, camera slowly pulls back and rises into a wide establishing shot of the seaside town, emotional closing frame", refNote: "\u65E0\u53C2\u8003\u56FE\uFF0C\u7EAF\u6587\u672C\u751F\u6210", modelTarget: "Muse Video" }
  ];
  const stmts = demoShots.map((s, i) => db.insert(shots).values({
    projectId: pid,
    sortOrder: i,
    title: s.title,
    visual: s.visual,
    cameraMove: s.cameraMove,
    durationSec: s.durationSec,
    voiceover: s.voiceover,
    subtitle: s.subtitle,
    prompt: s.prompt,
    refNote: s.refNote,
    status: "\u5F85\u751F\u6210",
    modelTarget: s.modelTarget,
    createdAt: now,
    updatedAt: now
  }));
  const [f, ...r] = stmts;
  if (f)
    await db.batch([f, ...r]);
}
var promptRow = object({
  id: string2(),
  title: string2(),
  category: string2(),
  categoryEn: string2(),
  language: string2(),
  aspect: string2().nullable(),
  seconds: number2().nullable(),
  needsReference: boolean2(),
  author: string2(),
  authorUrl: string2(),
  videoUrl: string2().nullable(),
  posterUrl: string2().nullable(),
  date: string2(),
  url: string2(),
  alsoPostedBy: array(string2()),
  textStatus: string2(),
  promptText: string2(),
  fullLengthChars: number2().nullable(),
  structure: string2().nullable(),
  usageNote: string2().nullable(),
  page: string2()
});
var syncLogRow = object({
  syncedAt: string2(),
  total: number2(),
  added: number2(),
  succeeded: number2(),
  skipped: number2(),
  note: string2()
});
var shotRow = object({
  id: number2(),
  projectId: number2(),
  sortOrder: number2(),
  title: string2(),
  visual: string2(),
  cameraMove: string2(),
  durationSec: number2(),
  voiceover: string2(),
  subtitle: string2(),
  prompt: string2(),
  refNote: string2(),
  status: string2(),
  modelTarget: string2(),
  firstFramePrompt: string2(),
  firstFrameStatus: string2(),
  reviewVerdict: string2(),
  reviewNote: string2()
});
var projectRow = object({
  id: number2(),
  title: string2(),
  idea: string2(),
  scriptText: string2(),
  artDirection: string2(),
  aspect: string2(),
  isExample: boolean2(),
  researchProduct: string2(),
  researchAudience: string2(),
  researchPain: string2(),
  researchAlternative: string2(),
  scriptApproved: boolean2(),
  masterPrompt: string2(),
  masterStatus: string2(),
  createdAt: string2(),
  updatedAt: string2(),
  shotCount: number2(),
  totalDuration: number2()
});
function toShot(s) {
  return { id: s.id, projectId: s.projectId, sortOrder: s.sortOrder, title: s.title, visual: s.visual, cameraMove: s.cameraMove, durationSec: s.durationSec, voiceover: s.voiceover, subtitle: s.subtitle, prompt: s.prompt, refNote: s.refNote, status: s.status, modelTarget: s.modelTarget, firstFramePrompt: s.firstFramePrompt, firstFrameStatus: s.firstFrameStatus, reviewVerdict: s.reviewVerdict, reviewNote: s.reviewNote };
}
var UGC_SOURCE_URL = "https://github.com/Frio99/muse-ugc-skills";
var UGC_TEMPLATES = [
  {
    key: "master",
    name: "\u5B9A\u5986\u6BCD\u56FE\uFF08\u6A21\u677F\uFF09",
    desc: "\u5728\u53CD\u63A8\u63D0\u793A\u8BCD\u7684\u57FA\u7840\u4E0A\u6539\u5B9A\u5986\u6BCD\u56FE\uFF1A\u76F4\u63A5\u66FF\u6362\u539F\u63D0\u793A\u8BCD\u91CC\u5BF9\u5E94\u7684\u53E5\u5B50\uFF0C\u4E0D\u662F\u5728\u672B\u5C3E\u8FFD\u52A0\u300C\u8BF7\u4FEE\u6539\u300D\u3002\u6BCD\u56FE\u662F\u5168\u7247\u4EBA\u8138\u7684\u552F\u4E00\u51FA\u53D1\u70B9\u3002",
    body: `\u3010\u52A8\u4F5C\u548C\u9053\u5177\u3011\u628A\u63CF\u8FF0\u624B\u91CC\u62FF\u7740\u4E1C\u897F\u3001\u6B63\u5728\u505A\u67D0\u4E8B\u7684\u53E5\u5B50\uFF0C\u6362\u6210\uFF1A
"<her/his> arms and hands stay relaxed below the lower edge of the frame so nothing covers the face, looking directly into the lens with a relaxed, mid-sentence conversational expression, lips slightly parted as if casually talking to a friend."

\u3010\u7A7F\u642D\u3011\u5728\u63CF\u8FF0\u4EBA\u7269\u7684\u6BB5\u843D\u91CC\u52A0\u4E00\u53E5\uFF1A
"<She/He> wears <\u4E00\u4EF6\u548C\u4EBA\u8BBE\u76F8\u7B26\u7684\u65E5\u5E38\u8863\u670D\uFF0C\u5199\u6E05\u989C\u8272\u3001\u6750\u8D28\u3001\u7248\u578B>."
\u4F8B\uFF1AShe wears a simple pale cream ribbed cotton tank top sitting naturally across her collarbone.

\u3010\u573A\u666F\u3011\u628A\u80CC\u666F\u63CF\u8FF0\u6362\u6210\u89C6\u9891\u573A\u666F\uFF0C\u4FDD\u7559\u539F\u56FE\u7684\u5149\u7EBF\u65B9\u5411\u548C\u4E00\u4E24\u6837\u7279\u8272\u7269\u4EF6\uFF1A
"Behind <her/him>, <\u4FDD\u7559\u7684\u7269\u4EF6\uFF0C\u6BD4\u5982 bright window light through white horizontal blinds>; <\u65B0\u573A\u666F\u7684\u63CF\u8FF0\uFF0C\u6BD4\u5982 the soft-focus edge of a lived-in home kitchen corner with plain white cabinets and a small potted plant>."

\u3010\u6362\u8138\u3011\u628A\u4E94\u5B98\u63CF\u8FF0\u6539\u6210\u53E6\u4E00\u7EC4\u7279\u5F81\uFF08\u6362\u8138\u578B\u3001\u7709\u5F62\u3001\u773C\u775B\u989C\u8272\u3001\u53D1\u8272\u6DF1\u6D45\uFF09\uFF0C\u540C\u65F6\u5220\u6389\u4EFB\u4F55\u4F1A\u8BA9\u4EBA\u8054\u60F3\u5230\u539F\u56FE\u672C\u4EBA\u7684\u7EC6\u8282\u3002\u751F\u6210\u65F6\u53EA\u7528\u6587\u5B57\uFF0C\u4E0D\u4F20\u53C2\u8003\u56FE\u3002

\u6700\u540E\u786E\u8BA4\u63D0\u793A\u8BCD\u7ED3\u5C3E\u662F\uFF1AFinal image in vertical 9:16 format.`
  },
  {
    key: "firstframe",
    name: "\u9996\u5E27\uFF08\u6A21\u677F\uFF09",
    desc: "\u6BCF\u955C\u4E00\u5F20\u9996\u5E27\uFF0C\u5168\u90E8\u4ECE\u5B9A\u5986\u6BCD\u56FE\u51FA\u53D1\u6539\u56FE\uFF0C\u4E0D\u62FF\u4E0A\u4E00\u6BB5\u89C6\u9891\u7684\u622A\u5E27\u7EED\u505A\u3002\u542B A-roll \u9996\u5E27\u3001\u52A8\u4F5C\u540E\u4E00\u5F20\u3001B-roll \u9996\u5E27\u4E09\u79CD\u3002",
    body: `\u3010A-roll \u9996\u5E27\u3011\u53C2\u8003\u56FE\uFF1A\u7B2C\u4E00\u5F20\u5B9A\u5986\u6BCD\u56FE\uFF0C\u7B2C\u4E8C\u5F20\u4EA7\u54C1\u56FE\u3002
Edit the first reference image. Keep the same <woman/man>: identical face, eye color, eyebrows, skin texture, hair, and outfit. Change only: <\u8FD9\u4E00\u6BB5\u7684\u52A8\u4F5C\u548C\u624B\u91CC\u7684\u4E1C\u897F>, <\u666F\u522B\uFF0C\u6BD4\u5982 medium close-up from chest up>, <\u573A\u666F\u7EC6\u8282>. <\u5982\u679C\u6709\u4EA7\u54C1\uFF1AShe holds the product from the second reference image, exactly the same shape, colors, and un-mirrored packaging text, at a natural real-world size.> Candid iPhone front-camera photo, natural light, realistic skin texture, eyes open and looking at the lens, relaxed neutral expression. Only one hand visible; the other arm is out of frame holding the phone. No text, no captions, no watermark. Vertical 9:16.
\u4F8B\uFF1AChange only: she lifts an open, unbranded glass jar of sea moss gel at chest height, about 20 cm from her face, in the same sunlit kitchen with white blinds.

\u3010\u52A8\u4F5C\u7684\u540E\u4E00\u5F20\u3011\u53C2\u8003\u56FE\uFF1A\u524D\u4E00\u5F20\u9996\u5E27\u3002
Edit the first reference image. Keep EVERYTHING identical: the same person, face, outfit, hand position, camera angle, lighting, and the exact same product size and proportions in the same hand. The only change: <\u52A8\u4F5C\u5B8C\u6210\u540E\u7684\u72B6\u6001>.
\u4F8B\uFF1AThe only change: the top seal strip of the stick packet is now fully cut off, showing a clean open edge with the silver inner foil visible.

\u3010B-roll \u9996\u5E27\u3011\u53C2\u8003\u56FE\u6309\u9700\uFF1A\u6BCD\u56FE / \u4EA7\u54C1\u56FE / \u5DF2\u5B9A\u7A3F\u7684\u573A\u666F\u9996\u5E27\u3002
Candid handheld smartphone photo, real UGC look. <\u753B\u9762\u5185\u5BB9\u548C\u6784\u56FE>. <\u5982\u679C\u6709\u4EBA\u7269\u8EAB\u4F53\uFF1ASame outfit and body as the first reference image; head out of frame.> <\u5982\u679C\u6709\u4EA7\u54C1\uFF1AThe product from the reference image, exactly the same shape, colors, and un-mirrored text.> Same lighting and surfaces as <\u5DF2\u5B9A\u7A3F\u7684\u573A\u666F>. Natural light, slight imperfections. No text, no watermark. Vertical 9:16.`
  },
  {
    key: "aroll",
    name: "\u53E3\u64AD A-roll\uFF08\u6A21\u677F\uFF09",
    desc: "\u4EBA\u7269\u5BF9\u7740\u955C\u5934\u8BF4\u8BDD\u7684\u89C6\u9891\u63D0\u793A\u8BCD\uFF1A\u4ECE\u9996\u5E27\u8FD9\u4E00\u5E27\u5F00\u59CB\u3001\u52A8\u4F5C\u4E0E\u53F0\u8BCD\u5BF9\u4F4D\u3001\u4EA7\u54C1\u9501\u5B9A\u3001Yapper \u5FEB\u8BED\u901F\u3001\u53E3\u97F3\u5199\u660E\u3001\u53EA\u8BF4\u5F15\u53F7\u91CC\u7684\u8BDD\u3002",
    body: `Vertical 9:16 candid iPhone front-camera selfie video starting exactly from the reference image <in the same \u573A\u666F>. <\u52A8\u4F5C\uFF1A\u5728\u8BF4\u5230\u54EA\u53E5\u8BDD\u65F6\u505A\u4EC0\u4E48\uFF0C\u5199\u5177\u4F53>. <\u5982\u679C\u6709\u4EA7\u54C1\uFF1APRODUCT LOCK: The <\u4EA7\u54C1\u5916\u89C2\uFF0C\u5F62\u72B6\u3001\u989C\u8272\u3001\u5305\u88C5\u6587\u5B57> keeps the exact same size, colors, and crisp un-mirrored text the whole time, no morphing.> <She/He> talks fast, energetic rapid-fire Yapper delivery, zero pauses between sentences, lively natural expressions and conversational emphasis. <She/He> keeps <her/his> eyes on the lens, lips perfectly synced. <She/He> speaks with a natural <\u53E3\u97F3\uFF0C\u6BD4\u5982 upbeat young California American> accent; <American, absolutely not British>. The video is about <N> seconds long. Say only the words in quotes. No music, no captions, no on-screen text, natural room ambience. <She/He> says, clearly and completely: "<\u8FD9\u6BB5\u53F0\u8BCD\u539F\u6587>"

\u4F8B\uFF08\u526A\u5F00\u51B2\u996E\u6761\u90A3\u6BB5\uFF09\uFF1AWhile speaking the first sentence, she cleanly closes the kitchen scissors to snip the top seal strip off the slim stick packet; the strip drops away naturally, then she lowers the scissors out of frame and holds up the open packet while gesturing with her free hand as she keeps talking.

\u8BED\u6C14\u53EF\u4EE5\u6362\uFF1A\u4E0D\u60F3\u8981\u5FEB\u8BED\u901F\u7684\uFF0C\u628A Yapper \u90A3\u53E5\u6362\u6210 calm, warm, natural conversational pace\u3002`
  },
  {
    key: "broll",
    name: "\u8865\u5145 B-roll\uFF08\u6A21\u677F\uFF09",
    desc: "\u6CA1\u6709\u53F0\u8BCD\u7684\u8865\u5145\u753B\u9762\uFF1A\u52A8\u4F5C\u8D8A\u7B80\u5355\u8D8A\u597D\u3001\u53EA\u505A\u4E00\u6B21\uFF1B\u6709\u4EA7\u54C1\u5C31\u52A0\u4EA7\u54C1\u9501\u5B9A\uFF1B\u7559\u81EA\u7136\u73AF\u5883\u58F0\uFF0C\u4E0D\u8981\u914D\u97F3\u548C\u5B57\u5E55\u3002",
    body: `Vertical 9:16 candid handheld smartphone B-roll footage starting exactly from the reference image. <\u56FA\u5B9A\u673A\u4F4D\u8FD8\u662F\u8F7B\u5FAE\u624B\u6301\uFF1ALocked-off phone camera with very slight natural sway, no zoom.> <\u52A8\u4F5C\uFF0C\u8D8A\u7B80\u5355\u8D8A\u597D\uFF0C\u53EA\u505A\u4E00\u6B21>. <\u5982\u679C\u6709\u4EA7\u54C1\uFF1APRODUCT LOCK: The <\u4EA7\u54C1\u5916\u89C2\uFF0C\u5F62\u72B6\u3001\u989C\u8272\u3001\u5305\u88C5\u6587\u5B57> keeps the exact same size, colors, and crisp un-mirrored text the whole time, no morphing.> Natural human anatomy, no morphing. The video is about <N> seconds long. No speech, no music, no captions, no on-screen text, <\u81EA\u7136\u7684\u73AF\u5883\u58F0\uFF0C\u6BD4\u5982 subtle ice clink ambient sound>.

\u4F8B\uFF1AHer hand gently swirls the glass of iced golden drink so the ice cubes clink and shift in the sunlight, then lets go.`
  }
];
var Actions = {
  syncLibrary: defineAction({
    description: "\u4ECE GitHub \u4ED3\u5E93\u540C\u6B65\u6700\u65B0\u63D0\u793A\u8BCD\u5E93\uFF0C\u65B0\u589E\u6216\u66F4\u65B0\u6761\u76EE\uFF0C\u7F3A\u6807\u9898\u7684\u5355\u6761\u8DF3\u8FC7\u4E0D\u4E2D\u65AD\uFF0C\u5E76\u8FD4\u56DE\u603B\u6570\u3001\u65B0\u589E\u6570\u3001\u6210\u529F\u6570\u4E0E\u8DF3\u8FC7\u6570\u3002",
    request: object({}),
    response: object({ total: number2(), added: number2(), succeeded: number2(), skipped: number2(), syncedAt: string2(), repoUrl: string2() }),
    async handler(ctx) {
      const r = await doSync(ctx);
      await ensureSeed(ctx);
      ctx.invalidateQueries();
      return { ...r, repoUrl: REPO_URL };
    }
  }),
  getSyncStatus: defineAction({
    description: "\u8BFB\u53D6\u6700\u8FD1\u4E00\u6B21\u63D0\u793A\u8BCD\u5E93\u540C\u6B65\u7684\u7ED3\u679C\uFF08\u6210\u529F\u6761\u6570\u3001\u8DF3\u8FC7\u6761\u6570\u3001\u603B\u6570\u4E0E\u540C\u6B65\u65F6\u95F4\uFF09\u3002",
    request: object({}),
    response: object({ lastSync: syncLogRow.nullable() }),
    async handler(ctx) {
      const db = ctx.db();
      const rows = await db.select().from(syncLogs).orderBy(desc(syncLogs.id)).limit(1);
      const r = rows[0];
      return { lastSync: r ? { syncedAt: r.syncedAt.toISOString(), total: r.total, added: r.added, succeeded: r.succeeded, skipped: r.skipped, note: r.note } : null };
    }
  }),
  listPrompts: defineAction({
    description: "\u6309\u5206\u7C7B\u4E0E\u5173\u952E\u8BCD\u5217\u51FA\u7075\u611F\u63D0\u793A\u8BCD\u5E93\u6761\u76EE\uFF0C\u542B\u4F5C\u8005\u3001\u539F\u5E16\u94FE\u63A5\u3001\u65F6\u957F\u4E0E\u753B\u5E45\u3002",
    request: object({
      category: string2().default("\u5168\u90E8"),
      query: string2().default(""),
      limit: number2().int().min(1).max(300).default(300)
    }),
    response: object({
      prompts: array(promptRow),
      categories: array(object({ name: string2(), count: number2() })),
      total: number2(),
      authorCount: number2(),
      lastSyncedAt: string2().nullable()
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      let rows = await db.select().from(libraryPrompts).orderBy(asc(libraryPrompts.id));
      if (rows.length === 0) {
        try {
          await doSync(ctx);
          rows = await db.select().from(libraryPrompts).orderBy(asc(libraryPrompts.id));
        } catch {}
      }
      const catMap = new Map;
      const authors = new Set;
      let lastSynced = null;
      for (const r of rows) {
        catMap.set(r.category, (catMap.get(r.category) ?? 0) + 1);
        authors.add(r.author);
        if (!lastSynced || r.syncedAt > lastSynced)
          lastSynced = r.syncedAt;
      }
      const categories = [...catMap.entries()].map(([name, count]) => ({ name, count })).sort((a, b) => b.count - a.count);
      let filtered = rows;
      if (args.category !== "\u5168\u90E8")
        filtered = filtered.filter((r) => r.category === args.category);
      const q = args.query.trim().toLowerCase();
      if (q)
        filtered = filtered.filter((r) => r.title.toLowerCase().includes(q) || r.promptText.toLowerCase().includes(q) || r.author.toLowerCase().includes(q) || r.id.toLowerCase().includes(q));
      const total = filtered.length;
      const prompts = filtered.slice(0, args.limit).map((r) => {
        let also = [];
        try {
          also = JSON.parse(r.alsoPostedBy);
        } catch {
          also = [];
        }
        return { id: r.id, title: r.title, category: r.category, categoryEn: r.categoryEn, language: r.language, aspect: r.aspect, seconds: r.seconds, needsReference: r.needsReference === 1, author: r.author, authorUrl: r.authorUrl, videoUrl: r.videoUrl, posterUrl: r.posterUrl, date: r.date, url: r.url, alsoPostedBy: also, textStatus: r.textStatus, promptText: r.promptText, fullLengthChars: r.fullLengthChars, structure: r.structure, usageNote: r.usageNote, page: r.page };
      });
      return { prompts, categories, total, authorCount: authors.size, lastSyncedAt: lastSynced ? lastSynced.toISOString() : null };
    }
  }),
  listProjects: defineAction({
    description: "\u5217\u51FA\u5168\u90E8\u7B56\u5212\u9879\u76EE\uFF0C\u542B\u955C\u5934\u6570\u4E0E\u603B\u65F6\u957F\u3002",
    request: object({}),
    response: object({ projects: array(projectRow) }),
    async handler(ctx) {
      await ensureSeed(ctx);
      const db = ctx.db();
      const projs = await db.select().from(projects).orderBy(desc(projects.updatedAt));
      const allShots = await db.select().from(shots);
      return { projects: projs.map((p) => {
        const ss = allShots.filter((s) => s.projectId === p.id);
        return { id: p.id, title: p.title, idea: p.idea, scriptText: p.scriptText, artDirection: p.artDirection, aspect: p.aspect, isExample: p.isExample === 1, researchProduct: p.researchProduct, researchAudience: p.researchAudience, researchPain: p.researchPain, researchAlternative: p.researchAlternative, scriptApproved: p.scriptApproved === 1, masterPrompt: p.masterPrompt, masterStatus: p.masterStatus, createdAt: p.createdAt.toISOString(), updatedAt: p.updatedAt.toISOString(), shotCount: ss.length, totalDuration: ss.reduce((a, s) => a + s.durationSec, 0) };
      }) };
    }
  }),
  createProject: defineAction({
    description: "\u65B0\u5EFA\u4E00\u4E2A\u7B56\u5212\u9879\u76EE\uFF0C\u53EA\u9700\u6807\u9898\u4E0E\u4E00\u53E5\u521B\u610F\u3002",
    request: object({ title: string2().min(1), idea: string2().min(1), aspect: string2().default("9:16") }),
    response: object({ id: number2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const now = new Date;
      const r = await db.insert(projects).values({ title: args.title, idea: args.idea, aspect: args.aspect, createdAt: now, updatedAt: now }).returning({ id: projects.id });
      const row = r[0];
      if (!row)
        throw new Error("\u65B0\u5EFA\u5931\u8D25");
      ctx.invalidateQueries();
      return { id: row.id };
    }
  }),
  updateProject: defineAction({
    description: "\u66F4\u65B0\u9879\u76EE\u7684\u6807\u9898\u3001\u521B\u610F\u3001\u811A\u672C\u6216\u7F8E\u672F\u65B9\u5411\u3002",
    request: object({ id: number2(), title: string2().optional(), idea: string2().optional(), scriptText: string2().optional(), artDirection: string2().optional(), aspect: string2().optional() }),
    response: object({ ok: literal(true) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const set = { updatedAt: new Date };
      if (args.title !== undefined)
        set.title = args.title;
      if (args.idea !== undefined)
        set.idea = args.idea;
      if (args.scriptText !== undefined)
        set.scriptText = args.scriptText;
      if (args.artDirection !== undefined)
        set.artDirection = args.artDirection;
      if (args.aspect !== undefined)
        set.aspect = args.aspect;
      await db.update(projects).set(set).where(eq(projects.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  deleteProject: defineAction({
    description: "\u5220\u9664\u4E00\u4E2A\u9879\u76EE\u53CA\u5176\u5168\u90E8\u5206\u955C\u3002",
    request: object({ id: number2() }),
    response: object({ ok: literal(true) }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.delete(projectAssets).where(eq(projectAssets.projectId, args.id));
      await db.delete(reviewRules).where(eq(reviewRules.projectId, args.id));
      await db.delete(reviewProgress).where(eq(reviewProgress.projectId, args.id));
      await db.delete(shots).where(eq(shots.projectId, args.id));
      await db.delete(projects).where(eq(projects.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  generateStoryboard: defineAction({
    description: "\u628A\u4E00\u53E5\u521B\u610F\u7528\u6A21\u578B\u63A8\u8FDB\u4E3A\u811A\u672C\u3001\u7F8E\u672F\u65B9\u5411\u4E0E\u5206\u955C\uFF0C\u5199\u5165\u6307\u5B9A\u9879\u76EE\u3002",
    request: object({ projectId: number2() }),
    response: object({ ok: literal(true), shotCount: number2(), usedModel: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const projs = await db.select().from(projects).where(eq(projects.id, args.projectId));
      const proj = projs[0];
      if (!proj)
        throw new Error("\u9879\u76EE\u4E0D\u5B58\u5728");
      const genSchema = object({
        scriptText: string2(),
        artDirection: string2(),
        shots: array(object({
          title: string2(),
          visual: string2(),
          cameraMove: string2(),
          durationSec: number2(),
          voiceover: string2(),
          subtitle: string2(),
          prompt: string2(),
          refNote: string2(),
          modelTarget: string2()
        })).min(3).max(8)
      });
      let usedModel = true;
      let gen;
      try {
        gen = await ctx.inference.complete(`\u4F60\u662F\u4E00\u4F4D\u77ED\u7247\u5BFC\u6F14\u517C\u5206\u955C\u5E08\u3002\u628A\u4E0B\u9762\u8FD9\u53E5\u521B\u610F\u53D1\u5C55\u6210\u53EF\u76F4\u63A5\u7528\u4E8E AI \u89C6\u9891\u751F\u6210\u7684\u5236\u4F5C\u65B9\u6848\u3002\u753B\u5E45\u4E3A ${proj.aspect}\u3002

\u521B\u610F\uFF1A${proj.idea}

\u8981\u6C42\uFF1AscriptText \u5199\u56DB\u6BB5\uFF08\u5F00\u573A/\u53D1\u5C55/\u9AD8\u6F6E/\u6536\u5C3E\uFF09\u7684\u7B80\u77ED\u811A\u672C\uFF1BartDirection \u5199\u5149\u7EBF\u3001\u8272\u5F69\u3001\u8D28\u611F\u3001\u4EBA\u7269\u9020\u578B\u4E00\u81F4\u6027\u8981\u6C42\uFF1Bshots \u7ED9 4-6 \u4E2A\u955C\u5934\uFF0C\u6BCF\u955C\u542B\uFF1Atitle \u955C\u5934\u540D\u3001visual \u753B\u9762\u5185\u5BB9\uFF08\u5177\u4F53\u3001\u53EF\u62CD\uFF09\u3001cameraMove \u955C\u5934\u8FD0\u52A8\u3001durationSec \u65F6\u957F\u79D2\u6570\uFF08\u5355\u955C 2-6 \u79D2\uFF09\u3001voiceover \u914D\u97F3\u53F0\u8BCD\uFF08\u6CA1\u6709\u5C31\u7A7A\u5B57\u7B26\u4E32\uFF09\u3001subtitle \u5B57\u5E55\uFF08\u6CA1\u6709\u5C31\u7A7A\u5B57\u7B26\u4E32\uFF09\u3001prompt \u53EF\u76F4\u63A5\u7C98\u8D34\u5230\u89C6\u9891\u6A21\u578B\u7684\u82F1\u6587\u63D0\u793A\u8BCD\uFF08\u5E26\u753B\u5E45\u4E0E\u8D28\u611F\u8BCD\uFF09\u3001refNote \u53C2\u8003\u56FE\u8BF4\u660E\u3001modelTarget \u4ECE Muse Video / Veo / Kling / Sora / Wan / \u6DF7\u5143 \u4E2D\u9009\u6700\u5408\u9002\u7684\u4E00\u4E2A\u3002\u5168\u90E8\u4E2D\u6587\u586B\u5199\u8BF4\u660E\u5B57\u6BB5\uFF0C\u53EA\u6709 prompt \u7528\u82F1\u6587\u3002`, { schema: genSchema });
      } catch {
        usedModel = false;
        gen = {
          scriptText: `\u56F4\u7ED5\u300C${proj.idea}\u300D\u5EFA\u7ACB\u573A\u666F\u4E0E\u4E3B\u89D2\u3002
\u4E3B\u89D2\u884C\u52A8\u63A8\u8FDB\uFF0C\u73AF\u5883\u7EC6\u8282\u5C55\u5F00\u3002
\u60C5\u7EEA\u6216\u52A8\u4F5C\u8FBE\u5230\u9876\u70B9\u3002
\u753B\u9762\u6536\u675F\uFF0C\u7559\u4E0B\u4F59\u5473\u3002`,
          artDirection: "\u5F85\u5BFC\u6F14\u7EC6\u5316\uFF1A\u8BF7\u8865\u5145\u5149\u7EBF\u3001\u8272\u5F69\u4E0E\u8D28\u611F\u65B9\u5411\uFF08\u6A21\u578B\u751F\u6210\u6682\u4E0D\u53EF\u7528\u65F6\u7ED9\u51FA\u7684\u7ED3\u6784\u6A21\u677F\uFF0C\u53EF\u76F4\u63A5\u7F16\u8F91\uFF09\u3002",
          shots: [
            { title: "\u5EFA\u7ACB\u955C\u5934", visual: `\u5448\u73B0\u521B\u610F\u7684\u6838\u5FC3\u573A\u666F\uFF1A${proj.idea}`, cameraMove: "\u7F13\u6162\u524D\u63A8", durationSec: 4, voiceover: "", subtitle: "", prompt: `Establishing shot for: ${proj.idea}, cinematic, ${proj.aspect}`, refNote: "\u65E0\u53C2\u8003\u56FE", modelTarget: "Muse Video" },
            { title: "\u4E3B\u89D2\u884C\u52A8", visual: "\u4E3B\u89D2\u8FDB\u5165\u753B\u9762\u5E76\u5F00\u59CB\u6838\u5FC3\u52A8\u4F5C", cameraMove: "\u8DDF\u62CD", durationSec: 4, voiceover: "", subtitle: "", prompt: "Main character in action, tracking shot, cinematic natural light", refNote: "\u5EFA\u8BAE\u5907\u4EBA\u7269\u53C2\u8003\u56FE", modelTarget: "Muse Video" },
            { title: "\u9AD8\u6F6E\u7279\u5199", visual: "\u5173\u952E\u77AC\u95F4\u7279\u5199\uFF0C\u60C5\u7EEA\u62C9\u6EE1", cameraMove: "\u7F13\u6162\u63A8\u8FD1\u81F3\u7279\u5199", durationSec: 3, voiceover: "", subtitle: "", prompt: "Emotional close-up climax moment, shallow depth of field, film grain", refNote: "\u4E0E\u4E0A\u4E00\u955C\u5171\u7528\u53C2\u8003\u56FE", modelTarget: "Kling" },
            { title: "\u6536\u5C3E\u5168\u666F", visual: "\u62C9\u8FDC\u81F3\u5168\u666F\uFF0C\u6545\u4E8B\u6536\u675F", cameraMove: "\u540E\u62C9\u5347\u8D77", durationSec: 4, voiceover: "", subtitle: "", prompt: "Wide closing shot, camera pulls back and rises, golden light", refNote: "\u65E0\u53C2\u8003\u56FE", modelTarget: "Muse Video" }
          ]
        };
      }
      const now = new Date;
      await db.update(projects).set({ scriptText: gen.scriptText, artDirection: gen.artDirection, updatedAt: now }).where(eq(projects.id, args.projectId));
      await db.delete(shots).where(eq(shots.projectId, args.projectId));
      const validModels = ["Muse Video", "Veo", "Kling", "Sora", "Wan", "\u6DF7\u5143"];
      const stmts = gen.shots.map((s, i) => db.insert(shots).values({
        projectId: args.projectId,
        sortOrder: i,
        title: s.title,
        visual: s.visual,
        cameraMove: s.cameraMove,
        durationSec: Math.min(15, Math.max(1, s.durationSec)),
        voiceover: s.voiceover,
        subtitle: s.subtitle,
        prompt: s.prompt,
        refNote: s.refNote,
        status: "\u5F85\u751F\u6210",
        modelTarget: validModels.includes(s.modelTarget) ? s.modelTarget : "Muse Video",
        createdAt: now,
        updatedAt: now
      }));
      const [f, ...r] = stmts;
      if (f)
        await db.batch([f, ...r]);
      ctx.invalidateQueries();
      return { ok: true, shotCount: gen.shots.length, usedModel };
    }
  }),
  listShots: defineAction({
    description: "\u6309\u987A\u5E8F\u5217\u51FA\u67D0\u9879\u76EE\u7684\u5168\u90E8\u5206\u955C\u3002",
    request: object({ projectId: number2() }),
    response: object({ shots: array(shotRow) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const rows = await db.select().from(shots).where(eq(shots.projectId, args.projectId)).orderBy(asc(shots.sortOrder), asc(shots.id));
      return { shots: rows.map(toShot) };
    }
  }),
  createShot: defineAction({
    description: "\u5728\u9879\u76EE\u672B\u5C3E\u65B0\u589E\u4E00\u955C\u7A7A\u767D\u5206\u955C\u3002",
    request: object({ projectId: number2() }),
    response: object({ id: number2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const existing = await db.select().from(shots).where(eq(shots.projectId, args.projectId));
      const now = new Date;
      const r = await db.insert(shots).values({ projectId: args.projectId, sortOrder: existing.length, title: `\u955C\u5934 ${existing.length + 1}`, createdAt: now, updatedAt: now }).returning({ id: shots.id });
      const row = r[0];
      if (!row)
        throw new Error("\u65B0\u589E\u5931\u8D25");
      ctx.invalidateQueries();
      return { id: row.id };
    }
  }),
  updateShot: defineAction({
    description: "\u7F16\u8F91\u4E00\u955C\u7684\u753B\u9762\u3001\u955C\u5934\u8FD0\u52A8\u3001\u65F6\u957F\u3001\u914D\u97F3\u3001\u5B57\u5E55\u3001\u63D0\u793A\u8BCD\u3001\u72B6\u6001\u6216\u76EE\u6807\u6A21\u578B\u3002",
    request: object({
      id: number2(),
      title: string2().optional(),
      visual: string2().optional(),
      cameraMove: string2().optional(),
      durationSec: number2().optional(),
      voiceover: string2().optional(),
      subtitle: string2().optional(),
      prompt: string2().optional(),
      refNote: string2().optional(),
      status: string2().optional(),
      modelTarget: string2().optional(),
      firstFramePrompt: string2().optional(),
      firstFrameStatus: string2().optional(),
      reviewVerdict: string2().optional(),
      reviewNote: string2().optional()
    }),
    response: object({ ok: literal(true) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const set = { updatedAt: new Date };
      const fields = ["title", "visual", "cameraMove", "durationSec", "voiceover", "subtitle", "prompt", "refNote", "status", "modelTarget", "firstFramePrompt", "firstFrameStatus", "reviewVerdict", "reviewNote"];
      for (const f of fields)
        if (args[f] !== undefined)
          set[f] = args[f];
      await db.update(shots).set(set).where(eq(shots.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  deleteShot: defineAction({
    description: "\u5220\u9664\u4E00\u955C\u5206\u955C\u3002",
    request: object({ id: number2() }),
    response: object({ ok: literal(true) }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.delete(modelRewrites).where(eq(modelRewrites.shotId, args.id));
      await db.delete(shots).where(eq(shots.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  reorderShots: defineAction({
    description: "\u6309\u7ED9\u5B9A\u7684\u955C\u5934 id \u987A\u5E8F\u91CD\u6392\u5206\u955C\u3002",
    request: object({ orderedIds: array(number2()) }),
    response: object({ ok: literal(true) }),
    async handler(ctx, args) {
      const db = ctx.db();
      if (args.orderedIds.length === 0)
        return { ok: true };
      const stmts = args.orderedIds.map((id, i) => db.update(shots).set({ sortOrder: i, updatedAt: new Date }).where(eq(shots.id, id)));
      const [f, ...r] = stmts;
      if (f)
        await db.batch([f, ...r]);
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  rewriteForModel: defineAction({
    description: "\u628A\u4E00\u955C\u7684\u521B\u610F\u4E0E\u539F\u63D0\u793A\u8BCD\u6539\u5199\u6210\u6307\u5B9A\u89C6\u9891\u6A21\u578B\u7684\u63D0\u793A\u8BCD\u5E76\u4FDD\u5B58\u3002",
    request: object({ shotId: number2(), modelName: string2() }),
    response: object({ id: number2(), rewrittenPrompt: string2(), paramsNote: string2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const rows = await db.select().from(shots).where(eq(shots.id, args.shotId));
      const shot = rows[0];
      if (!shot)
        throw new Error("\u955C\u5934\u4E0D\u5B58\u5728");
      const outSchema = object({ rewrittenPrompt: string2(), styleNotes: string2() });
      let rewritten = "";
      let note = "\u53C2\u6570\u5F85\u6838\u5B9E\uFF1A\u672C\u6B21\u672A\u53D6\u5F97\u8BE5\u6A21\u578B\u7684\u5B98\u65B9\u53C2\u6570\u6587\u6863\uFF0C\u65F6\u957F\u3001\u753B\u5E45\u4E0E\u53C2\u8003\u56FE\u7528\u6CD5\u8BF7\u5728\u6267\u884C\u524D\u5230\u6A21\u578B\u5B98\u65B9\u9875\u9762\u6838\u5BF9\u3002";
      try {
        const out = await ctx.inference.complete(`\u628A\u4E0B\u9762\u8FD9\u955C\u89C6\u9891\u7684\u753B\u9762\u4E0E\u539F\u63D0\u793A\u8BCD\uFF0C\u6539\u5199\u6210\u9002\u5408\u300C${args.modelName}\u300D\u76F4\u63A5\u7C98\u8D34\u4F7F\u7528\u7684\u63D0\u793A\u8BCD\u3002\u4FDD\u7559\u753B\u9762\u6838\u5FC3\u4FE1\u606F\uFF0C\u8865\u9F50\u955C\u5934\u8FD0\u52A8\u3001\u5149\u7EBF\u3001\u8D28\u611F\u4E0E\u8D1F\u9762\u7EA6\u675F\u7684\u8868\u8FBE\uFF1B\u53EA\u8F93\u51FA\u6539\u5199\u7ED3\u679C\uFF0C\u4E0D\u8981\u89E3\u91CA\u5404\u5BB6\u53C2\u6570\u89C4\u683C\uFF08\u65E0\u53EF\u9760\u6765\u6E90\u7684\u53C2\u6570\u4E0D\u8981\u7F16\u9020\uFF09\u3002

\u753B\u9762\uFF1A${shot.visual}
\u955C\u5934\u8FD0\u52A8\uFF1A${shot.cameraMove}
\u65F6\u957F\uFF1A${shot.durationSec} \u79D2
\u539F\u63D0\u793A\u8BCD\uFF1A${shot.prompt}`, { schema: outSchema });
        rewritten = out.rewrittenPrompt;
        if (out.styleNotes)
          note = `\u6539\u5199\u8BF4\u660E\uFF1A${out.styleNotes}\uFF5C\u53C2\u6570\u5F85\u6838\u5B9E\uFF1A\u65F6\u957F\u4E0A\u9650\u3001\u753B\u5E45\u4E0E\u53C2\u8003\u56FE\u7528\u6CD5\u8BF7\u5728\u6267\u884C\u524D\u5230 ${args.modelName} \u5B98\u65B9\u9875\u9762\u6838\u5BF9\u3002`;
      } catch {
        rewritten = `${shot.prompt} | camera: ${shot.cameraMove}, duration ${shot.durationSec}s, cinematic quality, consistent character, no watermark, no distortion`;
        note = "\u53C2\u6570\u5F85\u6838\u5B9E\uFF1A\u6A21\u578B\u6539\u5199\u6682\u4E0D\u53EF\u7528\uFF0C\u5DF2\u7528\u539F\u63D0\u793A\u8BCD + \u955C\u5934\u53C2\u6570\u62FC\u63A5\uFF0C\u8BF7\u4EBA\u5DE5\u68C0\u67E5\u540E\u518D\u6267\u884C\uFF1B\u65F6\u957F\u4E0A\u9650\u4E0E\u753B\u5E45\u8BF7\u5230\u5B98\u65B9\u9875\u9762\u6838\u5BF9\u3002";
      }
      const r = await db.insert(modelRewrites).values({ shotId: args.shotId, modelName: args.modelName, rewrittenPrompt: rewritten, paramsNote: note }).returning({ id: modelRewrites.id });
      const row = r[0];
      if (!row)
        throw new Error("\u4FDD\u5B58\u5931\u8D25");
      await db.update(shots).set({ modelTarget: args.modelName, updatedAt: new Date }).where(eq(shots.id, args.shotId));
      ctx.invalidateQueries();
      return { id: row.id, rewrittenPrompt: rewritten, paramsNote: note };
    }
  }),
  listRewrites: defineAction({
    description: "\u5217\u51FA\u5168\u90E8\u5206\u955C\u7684\u5404\u6A21\u578B\u6539\u5199\u7ED3\u679C\u3002",
    request: object({ projectId: number2() }),
    response: object({ rewrites: array(object({ id: number2(), shotId: number2(), shotTitle: string2(), modelName: string2(), rewrittenPrompt: string2(), paramsNote: string2(), createdAt: string2() })) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const shotsInProj = await db.select().from(shots).where(eq(shots.projectId, args.projectId));
      const titleMap = new Map(shotsInProj.map((s) => [s.id, s.title]));
      const all = await db.select().from(modelRewrites).orderBy(desc(modelRewrites.id));
      return { rewrites: all.filter((r) => titleMap.has(r.shotId)).map((r) => ({ id: r.id, shotId: r.shotId, shotTitle: titleMap.get(r.shotId) ?? "", modelName: r.modelName, rewrittenPrompt: r.rewrittenPrompt, paramsNote: r.paramsNote, createdAt: r.createdAt.toISOString() })) };
    }
  }),
  updateUgcBrief: defineAction({
    description: "\u4FDD\u5B58\u9879\u76EE\u7684 UGC \u8C03\u7814\uFF08\u5356\u4EC0\u4E48\u3001\u5356\u7ED9\u8C01\u3001\u75DB\u70B9\u3001\u66FF\u4EE3\u54C1\u4E0D\u6EE1\uFF09\u3001\u811A\u672C\u786E\u8BA4\u72B6\u6001\u4E0E\u5B9A\u5986\u6BCD\u56FE\u63D0\u793A\u8BCD/\u72B6\u6001\u3002",
    request: object({
      projectId: number2(),
      researchProduct: string2().optional(),
      researchAudience: string2().optional(),
      researchPain: string2().optional(),
      researchAlternative: string2().optional(),
      scriptApproved: boolean2().optional(),
      masterPrompt: string2().optional(),
      masterStatus: string2().optional()
    }),
    response: object({ ok: literal(true) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const set = { updatedAt: new Date };
      if (args.researchProduct !== undefined)
        set.researchProduct = args.researchProduct;
      if (args.researchAudience !== undefined)
        set.researchAudience = args.researchAudience;
      if (args.researchPain !== undefined)
        set.researchPain = args.researchPain;
      if (args.researchAlternative !== undefined)
        set.researchAlternative = args.researchAlternative;
      if (args.scriptApproved !== undefined)
        set.scriptApproved = args.scriptApproved ? 1 : 0;
      if (args.masterPrompt !== undefined)
        set.masterPrompt = args.masterPrompt;
      if (args.masterStatus !== undefined)
        set.masterStatus = args.masterStatus;
      await db.update(projects).set(set).where(eq(projects.id, args.projectId));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  reverseMasterPrompt: defineAction({
    description: "\u628A\u7528\u6237\u4E0A\u4F20\u7684\u771F\u4EBA\u53C2\u8003\u56FE\u53CD\u63A8\u6210 350\u2013450 \u8BCD\u7684\u82F1\u6587\u5B9A\u5986\u6BCD\u56FE\u63D0\u793A\u8BCD\uFF08\u7167\u7247/\u4EBA\u7269/\u52A8\u4F5C/\u62CD\u6444/\u73AF\u5883\uFF0C\u7981\u7528\u4E3B\u89C2\u5F62\u5BB9\u8BCD\uFF09\uFF0C\u5B58\u5165\u9879\u76EE\u5E76\u7F6E\u4E3A\u5F85\u786E\u8BA4\u3002",
    request: object({ projectId: number2(), dataBase64: string2().min(1), mimeType: string2() }),
    response: object({ prompt: string2(), wordCount: number2() }),
    async handler(ctx, args) {
      if (args.mimeType !== "image/jpeg" && args.mimeType !== "image/png")
        throw new Error("\u53C2\u8003\u56FE\u53EA\u652F\u6301 JPG \u6216 PNG");
      const outSchema = object({ prompt: string2() });
      const out = await ctx.inference.complete(`Reverse-engineer the uploaded reference photo into a single English image-generation prompt that could recreate this exact photo: the same person, the same look, the same phone-photo feel, the same room. This is a restoration task \u2014 accuracy over creativity.

Rules:
- Write 350 to 450 English words, in natural paragraphs, no title, no list, no notes \u2014 only the prompt itself.
- Order: (1) the photo as a whole and its framing, (2) the person \u2014 face shape and feature proportions, eyes and eyebrows, nose, lips, expression, freckles/moles/natural asymmetry; hair colour and roots, parting, texture, how strands fall; build and clothing (cut, neckline, fabric, fit), accessories and their exact positions; skin texture and makeup, (3) pose and action \u2014 head angle, gaze direction, hand positions, contact with props/furniture, (4) camera and environment \u2014 camera height, distance and angle, front-camera selfie / mirror selfie / handheld feel, composition and crop, background layout and main objects, light direction, contrast, shadow softness, colour temperature, and the small imperfections that make it look real (flyaway hair, slight blur, fabric wrinkles, clutter).
- Describe only what is visible, in concrete positive terms. Do NOT guess camera model, exact age, identity, ethnicity, unreadable text, covered clothing, or anything outside the frame. Keep asymmetry and real proportions; do not beautify.
- Forbidden subjective words: beautiful, perfect, stunning, gorgeous, flawless, attractive, pretty, lovely, amazing, ideal. Do not use any of them.
- Compose for vertical 9:16, keeping the subject's size and distance from the camera as in the original.
- End with the exact sentence: Final image in vertical 9:16 format.`, { schema: outSchema, images: [{ dataBase64: args.dataBase64, mimeType: args.mimeType, caption: "\u771F\u4EBA\u53C2\u8003\u56FE\uFF08\u5B9A\u5986\u6BCD\u56FE\u53CD\u63A8\u7528\uFF09" }] });
      const prompt = out.prompt.trim();
      const wordCount = prompt.split(/\s+/).filter(Boolean).length;
      const db = ctx.db();
      await db.update(projects).set({ masterPrompt: prompt, masterStatus: "\u5F85\u786E\u8BA4", updatedAt: new Date }).where(eq(projects.id, args.projectId));
      ctx.invalidateQueries();
      return { prompt, wordCount };
    }
  }),
  uploadAsset: defineAction({
    description: "\u4E0A\u4F20\u4E00\u5F20\u9879\u76EE\u56FE\u7247\uFF08\u771F\u4EBA\u53C2\u8003\u56FE\u3001\u5B9A\u5986\u6BCD\u56FE\u5019\u9009\u3001\u9996\u5E27\u3001\u4EA7\u54C1\u56FE\u3001\u5BA1\u7247\u62BD\u5E27\u6216\u4E09\u56FE\u5BF9\u6BD4\u56FE\uFF09\uFF0C\u5B58\u4E3A\u81EA\u6709\u6587\u4EF6\u5E76\u8FD4\u56DE\u8BB0\u5F55\u3002",
    request: object({
      projectId: number2(),
      shotId: number2().nullable().default(null),
      kind: _enum(["ref", "master", "firstframe", "product", "frame", "compare"]),
      dataBase64: string2().min(1),
      mimeType: string2()
    }),
    response: object({ id: number2(), url: string2() }),
    async handler(ctx, args) {
      if (!args.mimeType.startsWith("image/"))
        throw new Error("\u53EA\u80FD\u4E0A\u4F20\u56FE\u7247\u6587\u4EF6");
      const bytes = Buffer.from(args.dataBase64, "base64");
      const ext = args.mimeType === "image/png" ? "png" : args.mimeType === "image/webp" ? "webp" : "jpg";
      const key = `ugc/${args.projectId}/${args.kind}${args.shotId ? `-${args.shotId}` : ""}-${Date.now()}.${ext}`;
      await ctx.blobs.put(key, bytes, { contentType: args.mimeType });
      const db = ctx.db();
      const r = await db.insert(projectAssets).values({ projectId: args.projectId, shotId: args.shotId, kind: args.kind, blobKey: key }).returning({ id: projectAssets.id });
      const row = r[0];
      if (!row)
        throw new Error("\u4E0A\u4F20\u5931\u8D25");
      const url = await ctx.blobs.getUrl(key);
      ctx.invalidateQueries();
      return { id: row.id, url };
    }
  }),
  listAssets: defineAction({
    description: "\u5217\u51FA\u67D0\u9879\u76EE\u7684\u5168\u90E8\u56FE\u7247\u7D20\u6750\uFF08\u53C2\u8003\u56FE\u3001\u6BCD\u56FE\u5019\u9009\u3001\u9996\u5E27\u3001\u4EA7\u54C1\u56FE\u3001\u62BD\u5E27\u3001\u4E09\u56FE\u5BF9\u6BD4\u56FE\uFF09\uFF0C\u542B\u53EF\u663E\u793A\u7684\u5730\u5740\u4E0E\u9009\u4E2D\u72B6\u6001\u3002",
    request: object({ projectId: number2() }),
    response: object({ assets: array(object({ id: number2(), shotId: number2().nullable(), kind: string2(), url: string2(), selected: boolean2(), createdAt: string2() })) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const rows = await db.select().from(projectAssets).where(eq(projectAssets.projectId, args.projectId)).orderBy(asc(projectAssets.id));
      const assets = await Promise.all(rows.map(async (a) => ({ id: a.id, shotId: a.shotId, kind: a.kind, url: await ctx.blobs.getUrl(a.blobKey), selected: a.selected === 1, createdAt: a.createdAt.toISOString() })));
      return { assets };
    }
  }),
  selectAsset: defineAction({
    description: "\u5728\u540C\u7EC4\u56FE\u7247\u91CC\u9009\u5B9A\u4E00\u5F20\uFF08\u5982\u9009\u5B9A\u6700\u771F\u7684\u4E00\u5F20\u5B9A\u5986\u6BCD\u56FE\u3001\u6216\u67D0\u955C\u91C7\u7528\u7684\u9996\u5E27\uFF09\u3002",
    request: object({ id: number2() }),
    response: object({ ok: literal(true) }),
    async handler(ctx, args) {
      const db = ctx.db();
      const rows = await db.select().from(projectAssets).where(eq(projectAssets.id, args.id));
      const a = rows[0];
      if (!a)
        throw new Error("\u56FE\u7247\u4E0D\u5B58\u5728");
      const all = await db.select().from(projectAssets).where(eq(projectAssets.projectId, a.projectId));
      const group = all.filter((x) => x.kind === a.kind && (x.shotId ?? 0) === (a.shotId ?? 0));
      const stmts = group.map((x) => db.update(projectAssets).set({ selected: x.id === a.id ? 1 : 0 }).where(eq(projectAssets.id, x.id)));
      const [f, ...r] = stmts;
      if (f)
        await db.batch([f, ...r]);
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  deleteAsset: defineAction({
    description: "\u5220\u9664\u4E00\u5F20\u9879\u76EE\u56FE\u7247\u7D20\u6750\u8BB0\u5F55\u3002",
    request: object({ id: number2() }),
    response: object({ ok: literal(true) }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.delete(projectAssets).where(eq(projectAssets.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  generateFirstFramePrompt: defineAction({
    description: "\u6309 UGC \u9996\u5E27\u6A21\u677F\uFF0C\u4E3A\u4E00\u955C\u4ECE\u9879\u76EE\u5B9A\u5986\u6BCD\u56FE\u51FA\u53D1\u5199\u82F1\u6587\u9996\u5E27\u63D0\u793A\u8BCD\u5E76\u5B58\u5165\u8BE5\u955C\uFF0C\u72B6\u6001\u7F6E\u4E3A\u5F85\u786E\u8BA4\u3002",
    request: object({ shotId: number2() }),
    response: object({ prompt: string2(), usedModel: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const srows = await db.select().from(shots).where(eq(shots.id, args.shotId));
      const shot = srows[0];
      if (!shot)
        throw new Error("\u955C\u5934\u4E0D\u5B58\u5728");
      const prows = await db.select().from(projects).where(eq(projects.id, shot.projectId));
      const proj = prows[0];
      const master = proj?.masterPrompt ?? "";
      const outSchema = object({ prompt: string2() });
      let usedModel = true;
      let prompt = "";
      try {
        const out = await ctx.inference.complete(`Write ONE English first-frame image prompt for a UGC video shot, following this template exactly in spirit:

"Edit the first reference image. Keep the same person: identical face, eye color, eyebrows, skin texture, hair, and outfit. Change only: <this shot's action and what is in the hands>, <shot size>, <scene details>. Candid iPhone front-camera photo, natural light, realistic skin texture, eyes open and looking at the lens, relaxed neutral expression. No text, no captions, no watermark. Vertical 9:16."

If the shot has no on-camera person (pure product/scene B-roll), use instead: "Candid handheld smartphone photo, real UGC look. <content and composition>. Same lighting and surfaces as the master scene. Natural light, slight imperfections. No text, no watermark. Vertical 9:16."

Character master prompt (the first reference image is generated from this; keep the person consistent with it):
${master || "(no master prompt yet \u2014 describe a consistent everyday person based on the shot)"}

This shot:
- Title: ${shot.title}
- Visual: ${shot.visual}
- Camera: ${shot.cameraMove}
- Voiceover line (context only): ${shot.voiceover || "none"}
- Aspect: ${proj?.aspect ?? "9:16"} (if the project aspect is not 9:16, end with that aspect instead)

Output only the prompt itself. Do not use subjective words like beautiful or perfect.`, { schema: outSchema });
        prompt = out.prompt.trim();
      } catch {
        usedModel = false;
        prompt = master ? `Edit the first reference image. Keep the same person: identical face, eye color, eyebrows, skin texture, hair, and outfit. Change only: ${shot.visual}; camera: ${shot.cameraMove}. Candid iPhone front-camera photo, natural light, realistic skin texture, eyes open and looking at the lens, relaxed neutral expression. No text, no captions, no watermark. Vertical 9:16.` : `Candid handheld smartphone photo, real UGC look. ${shot.visual}. Camera: ${shot.cameraMove}. Natural light, slight imperfections. No text, no watermark. Vertical 9:16.`;
      }
      await db.update(shots).set({ firstFramePrompt: prompt, firstFrameStatus: "\u5F85\u786E\u8BA4", updatedAt: new Date }).where(eq(shots.id, args.shotId));
      ctx.invalidateQueries();
      return { prompt, usedModel };
    }
  }),
  addReviewRule: defineAction({
    description: "\u628A\u7528\u6237\u7684\u4E00\u6761\u5BA1\u7247\u610F\u89C1\u8BB0\u6210\u4E00\u6761\u53EF\u68C0\u67E5\u7684\u89C4\u5219\uFF08\u8BB0\u89C4\u5219\u7684\u540C\u65F6\uFF0C\u8BE5\u6B65\u7684\u8FDE\u7EED\u65E0\u95EE\u9898\u8BA1\u6570\u6E05\u96F6\u3001\u56DE\u5230\u4EBA\u5DE5\u786E\u8BA4\uFF09\u3002",
    request: object({ projectId: number2(), step: string2().min(1), ruleText: string2().min(1), sourceLabel: string2().default("") }),
    response: object({ id: number2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const r = await db.insert(reviewRules).values({ projectId: args.projectId, step: args.step, ruleText: args.ruleText, sourceLabel: args.sourceLabel }).returning({ id: reviewRules.id });
      const row = r[0];
      if (!row)
        throw new Error("\u8BB0\u5F55\u5931\u8D25");
      const prog = await db.select().from(reviewProgress).where(eq(reviewProgress.projectId, args.projectId));
      const mine = prog.find((p) => p.step === args.step);
      if (mine)
        await db.update(reviewProgress).set({ cleanStreak: 0, delegated: 0, updatedAt: new Date }).where(eq(reviewProgress.id, mine.id));
      else
        await db.insert(reviewProgress).values({ projectId: args.projectId, step: args.step, cleanStreak: 0, delegated: 0 });
      ctx.invalidateQueries();
      return { id: row.id };
    }
  }),
  deleteReviewRule: defineAction({
    description: "\u5220\u9664\u4E00\u6761\u5BA1\u7247\u89C4\u5219\u3002",
    request: object({ id: number2() }),
    response: object({ ok: literal(true) }),
    async handler(ctx, args) {
      const db = ctx.db();
      await db.delete(reviewRules).where(eq(reviewRules.id, args.id));
      ctx.invalidateQueries();
      return { ok: true };
    }
  }),
  recordCleanReview: defineAction({
    description: "\u8BB0\u5F55\u67D0\u4E00\u6B65\u672C\u6761\u7247\u5B50\u5BA1\u7247\u6CA1\u6709\u6311\u51FA\u65B0\u95EE\u9898\uFF1A\u8FDE\u7EED\u8BA1\u6570 +1\uFF1B\u8FDE\u7EED 2 \u6761\u65E0\u65B0\u95EE\u9898\u540E\u8BE5\u6B65\u8F6C\u4E3A\u81EA\u52A8\u5BA1\u7247\u3002",
    request: object({ projectId: number2(), step: string2().min(1) }),
    response: object({ cleanStreak: number2(), delegated: boolean2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const prog = await db.select().from(reviewProgress).where(eq(reviewProgress.projectId, args.projectId));
      const mine = prog.find((p) => p.step === args.step);
      let streak = 1;
      if (mine) {
        streak = mine.cleanStreak + 1;
        await db.update(reviewProgress).set({ cleanStreak: streak, delegated: streak >= 2 ? 1 : mine.delegated, updatedAt: new Date }).where(eq(reviewProgress.id, mine.id));
      } else {
        await db.insert(reviewProgress).values({ projectId: args.projectId, step: args.step, cleanStreak: 1, delegated: 0 });
      }
      ctx.invalidateQueries();
      return { cleanStreak: streak, delegated: streak >= 2 };
    }
  }),
  getReviewState: defineAction({
    description: "\u8BFB\u53D6\u67D0\u9879\u76EE\u7684\u5BA1\u7247\u89C4\u5219\u4E0E\u5404\u6B65\u6821\u51C6\u8FDB\u5EA6\uFF08\u8FDE\u7EED\u65E0\u95EE\u9898\u6761\u6570\u3001\u662F\u5426\u5DF2\u4EA4\u7ED9\u81EA\u52A8\u5BA1\u7247\uFF09\u3002",
    request: object({ projectId: number2() }),
    response: object({
      rules: array(object({ id: number2(), step: string2(), ruleText: string2(), sourceLabel: string2(), createdAt: string2() })),
      progress: array(object({ step: string2(), cleanStreak: number2(), delegated: boolean2() }))
    }),
    async handler(ctx, args) {
      const db = ctx.db();
      const rules = await db.select().from(reviewRules).where(eq(reviewRules.projectId, args.projectId)).orderBy(asc(reviewRules.id));
      const prog = await db.select().from(reviewProgress).where(eq(reviewProgress.projectId, args.projectId));
      return {
        rules: rules.map((r) => ({ id: r.id, step: r.step, ruleText: r.ruleText, sourceLabel: r.sourceLabel, createdAt: r.createdAt.toISOString() })),
        progress: prog.map((p) => ({ step: p.step, cleanStreak: p.cleanStreak, delegated: p.delegated === 1 }))
      };
    }
  }),
  listUgcTemplates: defineAction({
    description: "\u5217\u51FA UGC \u6A21\u677F\u5206\u7C7B\u7684 4 \u7C7B\u82F1\u6587\u6A21\u677F\uFF08\u5B9A\u5986\u6BCD\u56FE\u3001\u9996\u5E27\u3001\u53E3\u64AD A-roll\u3001\u8865\u5145 B-roll\uFF09\u4E0E\u53E3\u64AD\u5199\u6CD5\u8BF4\u660E\uFF0C\u6765\u6E90 Frio99/muse-ugc-skills\uFF08MIT\uFF09\u3002",
    request: object({}),
    response: object({
      sourceUrl: string2(),
      license: string2(),
      templates: array(object({ key: string2(), name: string2(), desc: string2(), body: string2() })),
      voiceNote: string2()
    }),
    async handler() {
      return {
        sourceUrl: UGC_SOURCE_URL,
        license: "MIT",
        templates: UGC_TEMPLATES,
        voiceNote: "\u53E3\u64AD\u5199\u6CD5\uFF08Yapper \u98CE\u683C\uFF09\uFF1A\u6309\u7F8E\u5F0F\u53E3\u8BED\u5199\uFF0C\u5FEB\u8BED\u901F\u3001\u8FDE\u73E0\u70AE\u3001\u53E5\u4E0E\u53E5\u4E4B\u95F4\u4E0D\u505C\u987F\uFF0C\u8868\u60C5\u548C\u8BED\u6C14\u81EA\u7136\u968F\u610F\uFF0C\u4E0D\u8981\u751F\u786C\u7684\u56FA\u5B9A\u52A8\u4F5C\uFF1B\u773C\u775B\u770B\u955C\u5934\u3001\u5634\u578B\u5BF9\u4E0A\u53F0\u8BCD\u3002\u8BED\u901F\u6309\u6BCF\u79D2\u7EA6 20 \u4E2A\u5B57\u7B26\uFF08\u542B\u7A7A\u683C\uFF09\u4F30\u7B97\uFF1AMuse \u5355\u6BB5\u89C6\u9891\u6700\u957F\u7EA6 10 \u79D2\uFF0C\u6240\u4EE5\u6BCF\u6BB5\u53F0\u8BCD\u63A7\u5236\u5728\u7EA6 200 \u4E2A\u5B57\u7B26\u4EE5\u5185\uFF0C\u8FD8\u8981\u7ED9\u5F00\u5934\u52A8\u4F5C\u7559\u4E00\u70B9\u65F6\u95F4\uFF0C\u8D85\u4E86\u5C31\u5220\u8BCD\u6216\u62C6\u6210\u4E24\u6BB5\u3002\u7B2C\u4E00\u53E5\u5C31\u8FDB\u6B63\u9898\uFF0C\u524D\u4E24\u79D2\u8981\u6709\u94A9\u5B50\uFF0C\u4E0D\u8981\u300CHi guys\u300D\u8FD9\u7C7B\u5F00\u573A\u3002\u4E0D\u60F3\u8981\u5FEB\u8BED\u901F\u65F6\uFF0C\u628A\u6A21\u677F\u91CC\u7684 Yapper \u90A3\u53E5\u6362\u6210 calm, warm, natural conversational pace\u3002"
      };
    }
  }),
  exportMarkdown: defineAction({
    description: "\u5BFC\u51FA\u6307\u5B9A\u9879\u76EE\u7684\u7B56\u5212\u7A3F Markdown\uFF08\u811A\u672C\u3001\u7F8E\u672F\u65B9\u5411\u4E0E\u5168\u90E8\u5206\u955C\uFF09\u3002",
    request: object({ projectId: number2(), kind: _enum(["storyboard", "cliplist", "tasksheet", "comfy"]) }),
    response: object({ markdown: string2(), filename: string2() }),
    async handler(ctx, args) {
      const db = ctx.db();
      const projs = await db.select().from(projects).where(eq(projects.id, args.projectId));
      const proj = projs[0];
      if (!proj)
        throw new Error("\u9879\u76EE\u4E0D\u5B58\u5728");
      const rows = await db.select().from(shots).where(eq(shots.projectId, args.projectId)).orderBy(asc(shots.sortOrder), asc(shots.id));
      const rewrites = await db.select().from(modelRewrites);
      const rules = await db.select().from(reviewRules).where(eq(reviewRules.projectId, args.projectId)).orderBy(asc(reviewRules.id));
      const total = rows.reduce((a, s) => a + s.durationSec, 0);
      const entryOf = (s) => s.modelTarget === "Muse Video" ? "Muse \u5E94\u7528 / apimodels.app \u7684 Muse Video API" : `${s.modelTarget} \u5B98\u65B9\u751F\u6210\u5165\u53E3`;
      let md = "";
      let filename = "";
      if (args.kind === "storyboard") {
        filename = `${proj.title}-\u5206\u955C\u7B56\u5212.md`;
        md = `# ${proj.title}

- \u521B\u610F\uFF1A${proj.idea}
- \u753B\u5E45\uFF1A${proj.aspect}
- \u955C\u5934\u6570\uFF1A${rows.length}\uFF5C\u603B\u65F6\u957F\uFF1A${total} \u79D2

## \u811A\u672C

${proj.scriptText || "\uFF08\u5F85\u8865\u5145\uFF09"}

## \u7F8E\u672F\u65B9\u5411

${proj.artDirection || "\uFF08\u5F85\u8865\u5145\uFF09"}

## \u5206\u955C

` + rows.map((s, i) => `### \u955C\u5934 ${i + 1} \xB7 ${s.title}\uFF08${s.durationSec} \u79D2\uFF09

- \u753B\u9762\uFF1A${s.visual}
- \u955C\u5934\u8FD0\u52A8\uFF1A${s.cameraMove}
- \u914D\u97F3\uFF1A${s.voiceover || "\u65E0"}
- \u5B57\u5E55\uFF1A${s.subtitle || "\u65E0"}
- \u53C2\u8003\u56FE\uFF1A${s.refNote || "\u65E0"}
- \u6267\u884C\u5165\u53E3\uFF1A${entryOf(s)}
- \u72B6\u6001\uFF1A${s.status}

\u63D0\u793A\u8BCD\uFF1A

\`\`\`
${s.prompt}
\`\`\`
`).join(`
`);
      } else if (args.kind === "cliplist") {
        filename = `${proj.title}-\u7247\u6BB5\u6E05\u5355.md`;
        md = `# \u7247\u6BB5\u6E05\u5355 \xB7 ${proj.title}

\u753B\u5E45 ${proj.aspect}\uFF5C\u5171 ${rows.length} \u6BB5\uFF5C\u603B\u65F6\u957F ${total} \u79D2

| \u987A\u5E8F | \u7247\u6BB5 | \u65F6\u957F | \u955C\u5934\u8FD0\u52A8 | \u76EE\u6807\u6A21\u578B | \u72B6\u6001 |
| --- | --- | --- | --- | --- | --- |
` + rows.map((s, i) => `| ${i + 1} | ${s.title} | ${s.durationSec}s | ${s.cameraMove} | ${s.modelTarget} | ${s.status} |`).join(`
`) + `

` + rows.map((s, i) => `## \u7247\u6BB5 ${i + 1} \xB7 ${s.title}

- \u53C2\u8003\u56FE\uFF1A${s.refNote || "\u65E0"}
- \u63D0\u793A\u8BCD\uFF1A${s.prompt}
`).join(`
`);
      } else if (args.kind === "tasksheet") {
        filename = `${proj.title}-\u5236\u4F5C\u4EFB\u52A1\u5355.md`;
        md = `# \u5236\u4F5C\u4EFB\u52A1\u5355 \xB7 ${proj.title}

- \u521B\u610F\uFF1A${proj.idea}
- \u753B\u5E45\uFF1A${proj.aspect}\uFF5C\u955C\u5934\uFF1A${rows.length}\uFF5C\u603B\u65F6\u957F\uFF1A${total} \u79D2
- \u8BF4\u660E\uFF1A\u89C6\u9891\u7247\u6BB5\u4E0D\u5728\u672C\u7A7A\u95F4\u5185\u751F\u6210\uFF0C\u6BCF\u955C\u5230\u5BF9\u5E94\u6267\u884C\u5165\u53E3\u6267\u884C\u540E\u56DE\u586B\u72B6\u6001\u3002

## UGC \u524D\u7F6E\uFF08\u8C03\u7814 \u2192 \u6BCD\u56FE \u2192 \u9996\u5E27\uFF09

- \u5356\u4EC0\u4E48\uFF1A${proj.researchProduct || "\uFF08\u672A\u586B\uFF09"}
- \u5356\u7ED9\u8C01\uFF1A${proj.researchAudience || "\uFF08\u672A\u586B\uFF09"}
- \u53D7\u4F17\u75DB\u70B9\uFF1A${proj.researchPain || "\uFF08\u672A\u586B\uFF09"}
- \u66FF\u4EE3\u54C1\u4E0E\u4E0D\u6EE1\uFF1A${proj.researchAlternative || "\uFF08\u672A\u586B\uFF09"}
- \u53F0\u8BCD\u811A\u672C\u5DF2\u786E\u8BA4\uFF1A${proj.scriptApproved === 1 ? "\u662F" : "\u5426"}
- \u5B9A\u5986\u6BCD\u56FE\u72B6\u6001\uFF1A${proj.masterStatus}\uFF08\u5168\u7247\u4EBA\u8138\u53EA\u4ECE\u9009\u5B9A\u7684\u6BCD\u56FE\u51FA\u53D1\uFF1B\u6BCD\u56FE\u4E0E\u6BCF\u955C\u9996\u5E27\u90FD\u7ECF\u786E\u8BA4\u540E\u624D\u751F\u6210\u89C6\u9891\uFF09

\u5B9A\u5986\u6BCD\u56FE\u63D0\u793A\u8BCD\uFF1A

\`\`\`
${proj.masterPrompt || "\uFF08\u5C1A\u672A\u53CD\u63A8\uFF09"}
\`\`\`

## \u5BA1\u7247\u89C4\u5219\uFF08\u8DDF\u6BCD\u56FE\u6BD4\uFF0C\u4E0D\u53EA\u8DDF\u4E0A\u4E00\u5E27\u6BD4\uFF09

${rules.length ? rules.map((r) => `- [${r.step}] ${r.ruleText}${r.sourceLabel ? `\uFF08\u6765\u81EA\uFF1A${r.sourceLabel}\uFF09` : ""}`).join(`
`) : "\uFF08\u6682\u65E0\u89C4\u5219\uFF1B\u5728\u6210\u7247\u533A\u5BA1\u7247\u65F6\u9010\u6761\u8BB0\u5F55\uFF09"}

## \u5B57\u5E55\u6C47\u603B

${rows.filter((s) => s.subtitle).map((s, i) => `- \u955C\u5934\u300C${s.title}\u300D\uFF1A${s.subtitle}`).join(`
`) || "\uFF08\u6682\u65E0\u5B57\u5E55\uFF09"}

## \u9010\u955C\u4EFB\u52A1

` + rows.map((s, i) => {
          const rw = rewrites.filter((r) => r.shotId === s.id);
          return `### \u4EFB\u52A1 ${i + 1} \xB7 ${s.title}

- \u753B\u9762\uFF1A${s.visual}
- \u955C\u5934\u8FD0\u52A8\uFF1A${s.cameraMove}\uFF5C\u65F6\u957F\uFF1A${s.durationSec} \u79D2
- \u914D\u97F3\uFF1A${s.voiceover || "\u65E0"}\uFF5C\u5B57\u5E55\uFF1A${s.subtitle || "\u65E0"}
- \u5173\u952E\u5E27/\u53C2\u8003\u56FE\uFF1A${s.refNote || "\u5F85\u51C6\u5907"}
- \u9996\u5E27\u72B6\u6001\uFF1A${s.firstFrameStatus}${s.firstFramePrompt ? `
- \u9996\u5E27\u63D0\u793A\u8BCD\uFF1A${s.firstFramePrompt}` : ""}
- \u6267\u884C\u5165\u53E3\uFF1A${entryOf(s)}
- \u5F53\u524D\u72B6\u6001\uFF1A${s.status}
- \u57FA\u7840\u63D0\u793A\u8BCD\uFF1A${s.prompt}
${rw.length ? rw.map((r) => `- ${r.modelName} \u7248\u63D0\u793A\u8BCD\uFF1A${r.rewrittenPrompt}\uFF08${r.paramsNote}\uFF09`).join(`
`) : "- \u6A21\u578B\u6539\u5199\uFF1A\u5C1A\u672A\u5728\u5BFC\u6F14\u53F0\u751F\u6210"}
`;
        }).join(`
`);
      } else {
        filename = `${proj.title}-ComfyUI\u4EFB\u52A1\u6E05\u5355.md`;
        md = `# ComfyUI \u51C6\u5907\u4EFB\u52A1\u6E05\u5355 \xB7 ${proj.title}

> \u7528\u9014\uFF1A\u5728 ComfyUI \u4E2D\u9010\u955C\u51C6\u5907\u5173\u952E\u5E27\u4E0E\u56FE\u751F\u89C6\u9891\u4EFB\u52A1\u65F6\u5BF9\u7167\u6267\u884C\uFF1B\u53C2\u6570\u4EE5\u672C\u5730\u5DE5\u4F5C\u6D41\u4E3A\u51C6\uFF0C\u672C\u6E05\u5355\u4E0D\u9884\u8BBE\u672A\u7ECF\u6838\u5B9E\u7684\u8282\u70B9\u53C2\u6570\u3002

## \u901A\u7528\u51C6\u5907

- [] \u753B\u5E45\u7EDF\u4E00\u4E3A ${proj.aspect}\uFF0C\u9010\u955C\u6838\u5BF9\u8F93\u51FA\u5C3A\u5BF8\uFF08\u5F85\u6838\u5B9E\uFF1A\u6309\u672C\u5730\u5DE5\u4F5C\u6D41\u8BBE\u7F6E\uFF09
- [] \u4EBA\u7269\u53C2\u8003\u56FE/\u5173\u952E\u5E27\u6309\u955C\u5934 refNote \u5907\u9F50\u5E76\u7F16\u53F7
- [] \u5B57\u5E55\u6587\u672C\u5355\u72EC\u6210\u8868\uFF0C\u5408\u6210\u9636\u6BB5\u7EDF\u4E00\u70E7\u5F55

## \u9010\u955C\u6E05\u5355

` + rows.map((s, i) => `### ${i + 1}. ${s.title}

- [] \u5173\u952E\u5E27\uFF1A${s.refNote || "\u7531\u63D0\u793A\u8BCD\u6587\u751F\u56FE\u5F97\u5230\u9996\u5E27"}
- [] \u63D0\u793A\u8BCD\uFF1A${s.prompt}
- [] \u955C\u5934\u8FD0\u52A8\u76EE\u6807\uFF1A${s.cameraMove}\uFF5C\u76EE\u6807\u65F6\u957F\uFF1A${s.durationSec} \u79D2\uFF08\u5E27\u6570\u6309\u5DE5\u4F5C\u6D41\u5E27\u7387\u6362\u7B97\uFF0C\u5F85\u6838\u5B9E\uFF09
- [] \u8F93\u51FA\u547D\u540D\uFF1Ashot_${String(i + 1).padStart(2, "0")}_${s.title}
`).join(`
`);
      }
      return { markdown: md, filename };
    }
  })
};
export {
  Actions
};
