// node_modules/zod/v4/core/util.js
function e(e) {
	let t = Object.values(e).filter((e) => typeof e == "number");
	return Object.entries(e).filter(([e, n]) => t.indexOf(+e) === -1).map(([e, t]) => t);
}
function t(e, t = "|") {
	return e.map((e) => ie(e)).join(t);
}
function n(e, t) {
	return typeof t == "bigint" ? t.toString() : t;
}
var r = class {
	constructor(e) {
		this._getter = e, this._value = void 0;
	}
	get value() {
		let e = this._getter;
		return e !== void 0 && (this._value = e(), this._getter = void 0), this._value;
	}
};
function i(e) {
	return new r(e);
}
function a(e) {
	return e == null;
}
function o(e) {
	let t = +!!e.startsWith("^"), n = e.endsWith("$") ? e.length - 1 : e.length;
	return e.slice(t, n);
}
function s(e, t) {
	let n = e / t, r = Math.round(n), i = 4 * 2 ** -52 * Math.max(Math.abs(n), 1);
	return Math.abs(n - r) < i ? 0 : n - r;
}
function c(e, t, n) {
	Object.defineProperty(e, t, {
		value: n,
		writable: !0,
		enumerable: !0,
		configurable: !0
	});
}
function l(e) {
	let t = Object.getOwnPropertyDescriptor(e, "shape");
	return t?.get ? t.get.raw : t?.value;
}
function u(e) {
	return l(e._zod.def) ?? e._zod.def.shape;
}
function d(e, t, n) {
	Object.defineProperty(e, t, {
		get() {
			let e = n();
			return c(this, t, e), e;
		},
		enumerable: !0,
		configurable: !0
	});
}
function f(e, t, n) {
	t in e ? c(e, t, n) : e[t] = n;
}
function p(e, t, n, r) {
	let i = u(t);
	for (let a of n) {
		let n = Object.getOwnPropertyDescriptor(i, a);
		n.enumerable && (n.get ? d(e, a, () => {
			let e = t._zod.def.shape[a];
			return r ? r(e, a) : e;
		}) : f(e, a, r ? r(n.value, a) : n.value));
	}
}
function m(e, t) {
	for (let n of Reflect.ownKeys(t)) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.enumerable && (r.get ? d(e, n, () => t[n]) : f(e, n, r.value));
	}
}
function h(...e) {
	let t = {};
	for (let n of e) {
		let e = Object.getOwnPropertyDescriptors(n);
		Object.assign(t, e);
	}
	return Object.defineProperties({}, t);
}
function g(e) {
	return JSON.stringify(e);
}
function _(e) {
	return e.toLowerCase().trim().replace(/[^\w\s-]/g, "").replace(/[\s_-]+/g, "-").replace(/^-+|-+$/g, "");
}
var ee = "captureStackTrace" in Error ? Error.captureStackTrace : (...e) => {};
function v(e) {
	return typeof e == "object" && !!e && !Array.isArray(e);
}
var te = /* @__PURE__*/ i(() => {
	if (qe.jitless || typeof navigator < "u" && navigator?.userAgent?.includes("Cloudflare")) return !1;
	try {
		return Function(""), !0;
	} catch {
		return !1;
	}
});
function y(e) {
	if (v(e) === !1) return !1;
	let t = e.constructor;
	if (t === void 0 || typeof t != "function") return !0;
	let n = t.prototype;
	return v(n) !== !1 && Object.prototype.hasOwnProperty.call(n, "isPrototypeOf") !== !1;
}
function b(e) {
	return y(e) ? { ...e } : Array.isArray(e) ? [...e] : e instanceof Map ? new Map(e) : e instanceof Set ? new Set(e) : e;
}
var ne = /* @__PURE__*/ new Set([
	"string",
	"number",
	"symbol"
]);
function re(e) {
	return e.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}
function x(e, t, n) {
	let r = new e._zod.constr(t ?? e._zod.def);
	return (!t || n?.parent) && (r._zod.parent = e), r;
}
function S(e) {
	let t = e;
	if (!t) return {};
	if (typeof t == "string") return { error: () => t };
	if (t?.message !== void 0) {
		if (t?.error !== void 0) throw Error("Cannot specify both `message` and `error` params");
		t.error = t.message;
	}
	return delete t.message, typeof t.error == "string" ? {
		...t,
		error: () => t.error
	} : t;
}
function ie(e) {
	return typeof e == "bigint" ? e.toString() + "n" : typeof e == "string" ? `"${e}"` : `${e}`;
}
function ae(e) {
	return Object.keys(e).filter((t) => e[t]._zod.optin !== void 0 && e[t]._zod.optout === "optional");
}
var oe = {
	safeint: [-(2 ** 53 - 1), 2 ** 53 - 1],
	int32: [-0x80000000, 0x7fffffff],
	uint32: [0, 0xffffffff],
	float32: [-34028234663852886e22, 34028234663852886e22],
	float64: [-Number.MAX_VALUE, Number.MAX_VALUE]
}, se = {
	int64: [/* @__PURE__*/ BigInt("-9223372036854775808"), /* @__PURE__*/ BigInt("9223372036854775807")],
	uint64: [/* @__PURE__*/ BigInt(0), /* @__PURE__*/ BigInt("18446744073709551615")]
};
function ce(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".pick() cannot be used on object schemas containing refinements");
	let i = {};
	return p(i, e, le(e, t)), x(e, h(n, {
		shape: i,
		checks: []
	}));
}
function le(e, t) {
	let n = u(e), r = [];
	for (let e of Reflect.ownKeys(t)) {
		if (!Object.getOwnPropertyDescriptor(n, e)?.enumerable) throw Error(`Unrecognized key: "${String(e)}"`);
		t[e] && r.push(e);
	}
	return r;
}
function ue(e, t) {
	let n = e._zod.def, r = n.checks;
	if (r && r.length > 0) throw Error(".omit() cannot be used on object schemas containing refinements");
	let i = new Set(le(e, t)), a = {};
	return p(a, e, Reflect.ownKeys(u(e)).filter((e) => !i.has(e))), x(e, h(n, {
		shape: a,
		checks: []
	}));
}
function de(e, t) {
	if (!y(t)) throw Error("Invalid input to extend: expected a plain object");
	let n = e._zod.def.checks;
	if (n && n.length > 0) {
		let n = u(e);
		for (let e of Reflect.ownKeys(t)) if (Object.getOwnPropertyDescriptor(n, e) !== void 0) throw Error("Cannot overwrite keys on object schemas containing refinements. Use `.safeExtend()` instead.");
	}
	return x(e, h(e._zod.def, { shape: fe(e, t) }));
}
function fe(e, t) {
	let n = {};
	return p(n, e, Reflect.ownKeys(u(e))), m(n, t), n;
}
function pe(e, t) {
	if (!y(t)) throw Error("Invalid input to safeExtend: expected a plain object");
	return x(e, h(e._zod.def, { shape: fe(e, t) }));
}
function me(e, t) {
	if (!t?._zod?.def) throw Error("Invalid input to merge: expected an object schema. To merge a plain shape, use `.extend()`.");
	if (e._zod.def.checks?.length) throw Error(".merge() cannot be used on object schemas containing refinements. Use .safeExtend() instead.");
	let n = {};
	return p(n, e, Reflect.ownKeys(u(e))), p(n, t, Reflect.ownKeys(u(t))), x(e, h(e._zod.def, {
		shape: n,
		get catchall() {
			return t._zod.def.catchall;
		},
		checks: t._zod.def.checks ?? []
	}));
}
function he(e, t, n, r = "partial") {
	let i = t._zod.def.checks;
	if (i && i.length > 0) throw Error(`.${r}() cannot be used on object schemas containing refinements`);
	let a = n ? new Set(le(t, n)) : void 0, o = {};
	return p(o, t, Reflect.ownKeys(u(t)), e && ((t, n) => a && !a.has(n) ? t : new e({
		type: "optional",
		innerType: t
	}))), x(t, h(t._zod.def, {
		shape: o,
		checks: []
	}));
}
function ge(e, t, n) {
	let r = n ? new Set(le(t, n)) : void 0, i = {};
	return p(i, t, Reflect.ownKeys(u(t)), (t, n) => r && !r.has(n) ? t : new e({
		type: "nonoptional",
		innerType: t
	})), x(t, h(t._zod.def, { shape: i }));
}
function _e(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue !== !0) return !0;
	return !1;
}
function ve(e, t = 0) {
	if (e.aborted === !0) return !0;
	for (let n = t; n < e.issues.length; n++) if (e.issues[n]?.continue === !1) return !0;
	return !1;
}
function ye(e, t) {
	return t.map((t) => {
		var n;
		return (n = t).path ?? (n.path = []), t.path.unshift(e), t;
	});
}
function be(e) {
	return typeof e == "string" ? e : e?.message;
}
function xe(e) {
	let t = [];
	for (let n of e ?? []) {
		let e = n._zod.def;
		if (!/_(length|size)$|_equals$/.test(e.check)) break;
		let r = e.maximum ?? e.length ?? e.size;
		r >= 0 && t.push([r, n]);
	}
	return t;
}
function Se(e, t, n) {
	var r;
	for (let i = t; i < e.length; i++) (r = e[i]).schema ?? (r.schema = n);
}
function Ce(e, t, n) {
	var r;
	let i = e.inst?._zod?.traits;
	i?.has("$ZodType") && (i.has("$ZodCheck") ? (r = e).schema ?? (r.schema = e.inst) : e.schema = e.inst);
	let a = e.schema === e.inst ? void 0 : e.schema?._zod.def?.error, o = e.message ? e.message : be(e.inst?._zod.def?.error?.(e)) ?? be(a?.(e)) ?? be(t?.error?.(e)) ?? be(n.customError?.(e)) ?? be(n.localeError?.(e)) ?? "Invalid input", s = {};
	for (let t of Object.keys(e)) t !== "inst" && t !== "schema" && t !== "continue" && t !== "input" && t !== "__proto__" && (s[t] = e[t]);
	return s.path ??= [], s.message = o, t?.reportInput && (s.input = e.input), s;
}
var we = /[\uD800-\uDBFF]/;
function Te(e) {
	let t = e.length;
	if (!we.test(e)) return t;
	let n = t;
	for (let r = 0; r < t - 1; r++) (e.charCodeAt(r) & 64512) == 55296 && (e.charCodeAt(r + 1) & 64512) == 56320 && (n--, r++);
	return n;
}
function Ee(e) {
	return Array.isArray(e) ? "array" : typeof e == "string" ? "string" : "unknown";
}
function De(e) {
	let t = typeof e;
	switch (t) {
		case "number": return Number.isNaN(e) ? "nan" : "number";
		case "object": {
			if (e === null) return "null";
			if (Array.isArray(e)) return "array";
			let t = e;
			if (t && Object.getPrototypeOf(t) !== Object.prototype && "constructor" in t && t.constructor) return t.constructor.name;
		}
	}
	return t;
}
function Oe(...e) {
	let [t, n, r] = e;
	return typeof t == "string" ? {
		message: t,
		code: "custom",
		input: n,
		inst: r
	} : { ...t };
}
function ke(e, t) {
	for (let n in t) {
		let r = Object.getOwnPropertyDescriptor(t, n);
		r.get ? Object.defineProperty(e, n, {
			...r,
			enumerable: !1
		}) : Ne(e, n, r.value);
	}
}
function Ae(e, t, n, r = !0) {
	return Object.defineProperty(e, t, {
		configurable: !0,
		writable: !0,
		enumerable: r,
		value: n
	}), n;
}
function je(e, t, n) {
	return Ae(e, t, n, !1);
}
/* @__NO_SIDE_EFFECTS__ */
function Me(e, t) {
	for (let n in e) {
		let r = e[n];
		Object.defineProperty(t, n, {
			configurable: !0,
			enumerable: !0,
			get() {
				return Ae(this, n, r(this));
			},
			set(e) {
				Ae(this, n, e);
			}
		});
	}
	return t;
}
function Ne(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		get() {
			return this == null ? n : Ae(this, t, n.bind(this));
		},
		set(e) {
			Ae(this, t, e);
		}
	});
}
function Pe(e, t) {
	let n = Object.getPrototypeOf(e);
	return t in n ? void 0 : n;
}
var Fe, Ie = !1, Le = {
	configurable: !0,
	get() {
		Ie = !0;
	}
};
function C(e, t, n) {
	let r = Object.getPrototypeOf(e._zod);
	t in r && Fe !== e._zod ? Fe = void 0 : (Fe = e._zod, Object.defineProperty(r, t, {
		configurable: !0,
		get() {
			Object.defineProperty(this, t, Le);
			let e = Ie;
			Ie = !1;
			try {
				let r = n(this);
				return Ie ? delete this[t] : Object.defineProperty(this, t, {
					configurable: !0,
					writable: !0,
					value: r
				}), Ie ||= e, r;
			} catch (n) {
				throw delete this[t], Ie ||= e, n;
			}
		},
		set(e) {
			Object.defineProperty(this, t, {
				configurable: !0,
				writable: !0,
				value: e
			});
		}
	}));
}
function Re(e, t, n, r) {
	let i = Pe(e, t);
	i && Object.defineProperty(i, t, {
		configurable: !0,
		get() {
			let e = {
				configurable: !0,
				writable: !0,
				enumerable: r,
				value: void 0
			};
			return Object.defineProperty(this, t, e), e.value = n(this), Object.defineProperty(this, t, e), e.value;
		},
		set(e) {
			Object.defineProperty(this, t, {
				configurable: !0,
				writable: !0,
				enumerable: r,
				value: e
			});
		}
	});
}
var ze = "~constantCatch";
function Be(e) {
	let t = () => e;
	return t[ze] = !0, t;
}
// node_modules/zod/v4/core/core.js
var Ve, He = {
	value: void 0,
	enumerable: !1
}, Ue = "captureStackTrace" in Error ? Error : null;
function We(e) {
	let t = Ue;
	if (t) {
		let n = t.stackTraceLimit;
		if (typeof n == "number") {
			try {
				t.stackTraceLimit = 0;
			} catch {
				return Ue = null, new e();
			}
			try {
				return new e();
			} finally {
				t.stackTraceLimit = n;
			}
		}
	}
	return new e();
}
/* @__NO_SIDE_EFFECTS__ */
function w(e, t, n, r) {
	let i = {};
	function a(e) {
		this.def = e, this.constr = d, this.traits = /* @__PURE__ */ new Set();
	}
	a.prototype = i;
	let o = n, s = o && /* @__PURE__ */ new WeakSet();
	function c(n, r) {
		if (!n._zod) {
			He.value = new a(r);
			try {
				Object.defineProperty(n, "_zod", He);
			} finally {
				He.value = void 0;
			}
		} else if (n._zod.traits.has(e)) return;
		if (n._zod.traits.add(e), t(n, r), s) {
			let e = Object.getPrototypeOf(n), t = n._zod.constr.prototype, r = e;
			for (; r && r !== t;) r = Object.getPrototypeOf(r);
			let i = r ?? e;
			s.has(i) || (s.add(i), ke(i, o));
		}
		let i = d.prototype;
		for (let e in i) Object.prototype.hasOwnProperty.call(i, e) && (e in n || (n[e] = i[e].bind(n)));
	}
	let l = r?.Parent ?? Object;
	class u extends l {}
	Object.defineProperty(u, "name", { value: e });
	function d(e) {
		let t = r?.Parent ? We(u) : this;
		c(t, e);
		let n = t._zod.deferred;
		if (n) {
			for (let e of n) e();
			t._zod.deferred = void 0;
		}
		let i = globalThis.__zod_globalConfig?.postProcessor;
		return i && i(t), t;
	}
	return Object.defineProperty(d, "init", { value: c }), Object.defineProperty(d, Symbol.hasInstance, { value: (t) => r?.Parent && t instanceof r.Parent ? !0 : t?._zod?.traits?.has(e) }), Object.defineProperty(d, "name", { value: e }), d;
}
var Ge = class extends Error {
	constructor() {
		super("Encountered Promise during synchronous parse. Use .parseAsync() instead.");
	}
}, Ke = class extends Error {
	constructor(e) {
		super(`Encountered unidirectional transform during encode: ${e}`), this.name = "ZodEncodeError";
	}
};
(Ve = globalThis).__zod_globalConfig ?? (Ve.__zod_globalConfig = {});
var qe = globalThis.__zod_globalConfig;
function Je(e) {
	return e && Object.assign(qe, e), qe;
}
// node_modules/zod/v4/core/errors.js
function Ye() {
	let e = this._zod;
	return e.message ??= JSON.stringify(e.def, n, 2), e.message;
}
function Xe(e) {
	this._zod.message = e;
}
var Ze = {
	get: Ye,
	set: Xe,
	enumerable: !0,
	configurable: !0
}, Qe = {
	value: void 0,
	enumerable: !1
}, $e = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]), et = /* @__PURE__ */ w("$ZodError", (e, t) => {
	e.name = "$ZodError", Qe.value = t, Object.defineProperty(e, "issues", Qe), Qe.value = void 0, Object.defineProperty(e, "message", Ze);
	let n = Object.getPrototypeOf(e);
	$e.has(n) || ($e.add(n), Object.defineProperty(n, "toString", {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = () => this.message;
			return Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, "toString", {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	}));
});
function tt(e, t, n) {
	return Object.prototype.hasOwnProperty.call(e, t) || (t === "__proto__" ? Object.defineProperty(e, t, {
		value: n(),
		writable: !0,
		enumerable: !0,
		configurable: !0
	}) : e[t] = n()), e[t];
}
function nt(e, t = (e) => e.message) {
	let n = {}, r = [];
	for (let i of e.issues) i.path.length > 0 ? tt(n, i.path[0], () => []).push(t(i)) : r.push(t(i));
	return {
		formErrors: r,
		fieldErrors: n
	};
}
function rt(e, t = (e) => e.message) {
	let n = { _errors: [] }, r = (e, i = []) => {
		for (let a of e.issues) if (a.code === "invalid_union" && a.errors.length) a.errors.map((e) => r({ issues: e }, [...i, ...a.path]));
		else if (a.code === "invalid_key") r({ issues: a.issues }, [...i, ...a.path]);
		else if (a.code === "invalid_element") r({ issues: a.issues }, [...i, ...a.path]);
		else {
			let e = [...i, ...a.path];
			if (e.length === 0) n._errors.push(t(a));
			else {
				let r = n, i = 0;
				for (; i < e.length;) {
					let n = e[i], o = i === e.length - 1;
					if (n === "_errors") {
						o && r._errors.push(t(a)), i++;
						continue;
					}
					Object.prototype.hasOwnProperty.call(r, n) || Object.defineProperty(r, n, {
						value: { _errors: [] },
						enumerable: !0,
						writable: !0,
						configurable: !0
					});
					let s = r[n];
					o && s._errors.push(t(a)), r = s, i++;
				}
			}
		}
	};
	return r(e), n;
}
// node_modules/zod/v4/core/parse.js
function it(e, t) {
	return {
		callee: t?.callee ?? e,
		Err: t?.Err
	};
}
var at = (e) => {
	let t = (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !1
		} : { async: !1 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise) throw new Ge();
		if (s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Ce(e, o, Je())));
			throw ee(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, ot = (e) => {
	let t = async (n, r, i, a) => {
		let o = i ? {
			...i,
			async: !0
		} : { async: !0 }, s = n._zod.run({
			value: r,
			issues: []
		}, o);
		if (s instanceof Promise && (s = await s), s.issues.length) {
			let n = new ((a?.Err) ?? e)(s.issues.map((e) => Ce(e, o, Je())));
			throw ee(n, a?.callee ?? t), n;
		}
		return s.value;
	};
	return t;
}, st = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		async: !1
	} : { async: !1 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	if (a instanceof Promise) throw new Ge();
	return a.issues.length ? ct(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
};
function ct(e, t, n) {
	let r;
	return {
		success: !1,
		get error() {
			return r || (r = new e(t.map((e) => Ce(e, n, Je()))), t = void 0, n = void 0), r;
		},
		set error(e) {
			r = e, t = void 0, n = void 0;
		}
	};
}
var lt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		async: !0
	} : { async: !0 }, a = t._zod.run({
		value: n,
		issues: []
	}, i);
	return a instanceof Promise && (a = await a), a.issues.length ? ct(e, a.issues, i) : {
		success: !0,
		data: a.value
	};
}, ut = /* @__PURE__ */ Symbol.for("zod.compile.invalid"), dt = /* @__PURE__ */ Symbol.for("zod.compile.fallback"), ft = ((e, t, n) => {
	let r = e._zod.bag.validator;
	if (r !== void 0) {
		if (r(t) !== ut) return !0;
		if (r.definite === !0 && n === void 0) return !1;
	}
	return pt(e, t, n);
});
function pt(e, t, n) {
	let r = n ? {
		...n,
		async: !1,
		abortEarly: !0
	} : {
		async: !1,
		abortEarly: !0
	}, i = e._zod.bag.fallbackRun, a;
	if (i ? (r[dt] = !0, a = i({
		value: t,
		issues: []
	}, r)) : a = e._zod.run({
		value: t,
		issues: []
	}, r), a instanceof Promise) throw new Ge();
	return a.issues.length === 0;
}
var mt = async (e, t, n) => {
	let r = n ? {
		...n,
		async: !0,
		abortEarly: !0
	} : {
		async: !0,
		abortEarly: !0
	}, i = e._zod.run({
		value: t,
		issues: []
	}, r);
	return i instanceof Promise && (i = await i), i.issues.length === 0;
}, ht = (e) => {
	let t = at(e), n = (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return t(e, r, o, it(n, a));
	};
	return n;
}, gt = (e) => {
	let t = at(e), n = (e, r, i, a) => t(e, r, i, it(n, a));
	return n;
}, _t = (e) => {
	let t = ot(e), n = async (e, r, i, a) => {
		let o = i ? {
			...i,
			direction: "backward"
		} : { direction: "backward" };
		return await t(e, r, o, it(n, a));
	};
	return n;
}, vt = (e) => {
	let t = ot(e), n = async (e, r, i, a) => await t(e, r, i, it(n, a));
	return n;
}, yt = (e) => (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return st(e)(t, n, i);
}, bt = (e) => (t, n, r) => st(e)(t, n, r), xt = (e) => async (t, n, r) => {
	let i = r ? {
		...r,
		direction: "backward"
	} : { direction: "backward" };
	return lt(e)(t, n, i);
}, St = (e) => async (t, n, r) => lt(e)(t, n, r), Ct = /^[cC][0-9a-z]{6,}$/, wt = /^[0-9a-z]+$/, Tt = /^[0-7][0-9A-HJKMNP-TV-Za-hjkmnp-tv-z]{25}$/, Et = /^[0-9a-vA-V]{20}$/, Dt = /^[A-Za-z0-9]{27}$/, Ot = /^[a-zA-Z0-9_-]{21}$/;
function kt(e) {
	return RegExp(`^[a-zA-Z0-9_-]{${e}}$`);
}
var At = /^P(?:(\d+W)|(?!.*W)(?=\d|T\d)(\d+Y)?(\d+M)?(\d+D)?(T(?=\d)(\d+H)?(\d+M)?(\d+([.,]\d+)?S)?)?)$/, jt = /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12})$/, Mt = (e) => e ? RegExp(`^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-${e}[0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12})$`) : /^([0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[1-8][0-9a-fA-F]{3}-[89abAB][0-9a-fA-F]{3}-[0-9a-fA-F]{12}|00000000-0000-0000-0000-000000000000|ffffffff-ffff-ffff-ffff-ffffffffffff)$/, Nt = /^(?:[A-Za-z0-9_'+\-]+\.)*[A-Za-z0-9_'+\-]*[A-Za-z0-9_+-]@(?:[A-Za-z0-9][A-Za-z0-9\-]*\.)+[A-Za-z]{2,}$/, Pt = "^(?=[\\s\\S]*[\\p{Extended_Pictographic}\\p{Regional_Indicator}\\u20E3])[\\p{Extended_Pictographic}\\p{Emoji_Component}]+$";
function Ft() {
	return new RegExp(Pt, "u");
}
var It = /^(?:(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(?:25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])$/, Lt = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))$/, Rt = /^((25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\.){3}(25[0-5]|2[0-4][0-9]|1[0-9][0-9]|[1-9][0-9]|[0-9])\/([0-9]|[1-2][0-9]|3[0-2])$/, zt = /^(([0-9a-fA-F]{1,4}:){7}[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,7}:|([0-9a-fA-F]{1,4}:){1,6}:[0-9a-fA-F]{1,4}|([0-9a-fA-F]{1,4}:){1,5}(:[0-9a-fA-F]{1,4}){1,2}|([0-9a-fA-F]{1,4}:){1,4}(:[0-9a-fA-F]{1,4}){1,3}|([0-9a-fA-F]{1,4}:){1,3}(:[0-9a-fA-F]{1,4}){1,4}|([0-9a-fA-F]{1,4}:){1,2}(:[0-9a-fA-F]{1,4}){1,5}|[0-9a-fA-F]{1,4}:((:[0-9a-fA-F]{1,4}){1,6})|:((:[0-9a-fA-F]{1,4}){1,7}|:))\/(12[0-8]|1[01][0-9]|[1-9]?[0-9])$/, Bt = /^$|^(?:[0-9a-zA-Z+/]{4})*(?:(?:[0-9a-zA-Z+/]{2}==)|(?:[0-9a-zA-Z+/]{3}=))?$/, Vt = /^(?:[A-Za-z0-9_-]{4})*(?:[A-Za-z0-9_-]{2,3})?$/, Ht = /^https?$/, Ut = /^\+[1-9]\d{6,14}$/, Wt = "(?:(?:\\d\\d[2468][048]|\\d\\d[13579][26]|\\d\\d0[48]|[02468][048]00|[13579][26]00)-02-29|\\d{4}-(?:(?:0[13578]|1[02])-(?:0[1-9]|[12]\\d|3[01])|(?:0[469]|11)-(?:0[1-9]|[12]\\d|30)|(?:02)-(?:0[1-9]|1\\d|2[0-8])))";
function Gt(e) {
	return RegExp(`^${e}$`);
}
var Kt = /*@__PURE__*/ Gt(Wt);
function qt(e) {
	let t = "(?:[01]\\d|2[0-3]):[0-5]\\d";
	return typeof e.precision == "number" ? e.precision === -1 ? `${t}` : e.precision === 0 ? `${t}:[0-5]\\d` : `${t}:[0-5]\\d\\.\\d{${e.precision}}` : e.seconds ? `${t}:[0-5]\\d(?:\\.\\d+)?` : `${t}(?::[0-5]\\d(?:\\.\\d+)?)?`;
}
function Jt(e) {
	return RegExp(`^${qt(e)}$`);
}
function Yt(e) {
	let t = ["Z"];
	e.offset && t.push("([+-](?:[01]\\d|2[0-3]):[0-5]\\d)");
	let n = `${qt({
		precision: e.precision,
		seconds: !0
	})}(?:${t.join("|")})`, r = e.local ? `${n}|${qt({ precision: e.precision })}` : n;
	return RegExp(`^${Wt}T(?:${r})$`);
}
var Xt = /^[\s\S]{0,}$/, Zt = /^-?\d+$/, Qt = /^-?\d+(?:\.\d+)?$/, $t = /^(?:true|false)$/i, en = /^[^A-Z]*$/, tn = /^[^a-z]*$/, nn = /*@__PURE__*/ w("$ZodCheck", (e, t) => {
	var n;
	e._zod ??= {}, e._zod.def = t, (n = e._zod).onattach ?? (n.onattach = []);
}), rn = (e) => {
	let t = e.value;
	return !a(t) && t.length !== void 0;
}, an = {
	number: "number",
	bigint: "bigint",
	object: "date"
}, on = /*@__PURE__*/ w("$ZodCheckLessThan", (e, t) => {
	nn.init(e, t);
	let n = an[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value <= t.value : r.value < t.value) || r.issues.push({
			origin: an[typeof r.value] ?? n,
			code: "too_big",
			maximum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), sn = /*@__PURE__*/ w("$ZodCheckGreaterThan", (e, t) => {
	nn.init(e, t);
	let n = an[typeof t.value];
	e._zod.check = (r) => {
		(t.inclusive ? r.value >= t.value : r.value > t.value) || r.issues.push({
			origin: an[typeof r.value] ?? n,
			code: "too_small",
			minimum: typeof t.value == "object" ? t.value.getTime() : t.value,
			input: r.value,
			inclusive: t.inclusive,
			inst: e,
			continue: !t.abort
		});
	};
}), cn = /*@__PURE__*/ w("$ZodCheckMultipleOf", (e, t) => {
	nn.init(e, t), e._zod.check = (n) => {
		if (typeof n.value != typeof t.value) throw Error("Cannot mix number and bigint in multiple_of check.");
		(typeof n.value == "bigint" ? t.value !== BigInt(0) && n.value % t.value === BigInt(0) : s(n.value, t.value) === 0) || n.issues.push({
			origin: typeof n.value,
			code: "not_multiple_of",
			divisor: t.value,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ln = /*@__PURE__*/ w("$ZodCheckNumberFormat", (e, t) => {
	nn.init(e, t), t.format = t.format || "float64";
	let n = t.format?.includes("int"), r = n ? "int" : "number", [i, a] = oe[t.format];
	e._zod.check = (o) => {
		let s = o.value;
		if (n) {
			if (!Number.isInteger(s)) {
				o.issues.push({
					expected: r,
					format: t.format,
					code: "invalid_type",
					continue: !1,
					input: s,
					inst: e
				});
				return;
			}
			if (!Number.isSafeInteger(s)) {
				s > 0 ? o.issues.push({
					input: s,
					code: "too_big",
					maximum: 2 ** 53 - 1,
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				}) : o.issues.push({
					input: s,
					code: "too_small",
					minimum: -(2 ** 53 - 1),
					note: "Integers must be within the safe integer range.",
					inst: e,
					origin: r,
					inclusive: !0,
					continue: !t.abort
				});
				return;
			}
		}
		s < i && o.issues.push({
			origin: "number",
			input: s,
			code: "too_small",
			minimum: i,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		}), s > a && o.issues.push({
			origin: "number",
			input: s,
			code: "too_big",
			maximum: a,
			inclusive: !0,
			inst: e,
			continue: !t.abort
		});
	};
}), un = /*@__PURE__*/ w("$ZodCheckMaxLength", (e, t) => {
	var n;
	nn.init(e, t), (n = e._zod.def).when ?? (n.when = rn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i > t.maximum ? Te(r) : i) <= t.maximum) return;
		let a = Ee(r);
		n.issues.push({
			origin: a,
			code: "too_big",
			maximum: t.maximum,
			inclusive: !0,
			input: r,
			inst: e,
			continue: !t.abort
		});
	};
}), dn = /*@__PURE__*/ w("$ZodCheckMinLength", (e, t) => {
	var n;
	nn.init(e, t), (n = e._zod.def).when ?? (n.when = rn), e._zod.check = (n) => {
		let r = n.value, i = r.length;
		if ((typeof r == "string" && i >= t.minimum && i < t.minimum * 2 ? Te(r) : i) >= t.minimum) return;
		let a = Ee(r);
		n.issues.push({
			origin: a,
			code: "too_small",
			minimum: t.minimum,
			inclusive: !0,
			input: r,
			inst: e,
			continue: !t.abort
		});
	};
}), fn = /*@__PURE__*/ w("$ZodCheckLengthEquals", (e, t) => {
	var n;
	nn.init(e, t), (n = e._zod.def).when ?? (n.when = rn), e._zod.check = (n) => {
		let r = n.value, i = r.length, a = typeof r == "string" && i >= t.length && i <= t.length * 2 ? Te(r) : i;
		if (a === t.length) return;
		let o = Ee(r), s = a > t.length;
		n.issues.push({
			origin: o,
			...s ? {
				code: "too_big",
				maximum: t.length
			} : {
				code: "too_small",
				minimum: t.length
			},
			inclusive: !0,
			exact: !0,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), pn = /*@__PURE__*/ w("$ZodCheckStringFormat", (e, t) => {
	var n, r;
	nn.init(e, t), t.pattern ? (n = e._zod).check ?? (n.check = (n) => {
		t.pattern.lastIndex = 0, t.pattern.test(n.value) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: t.format,
			input: n.value,
			...t.pattern ? { pattern: t.pattern.toString() } : {},
			inst: e,
			continue: !t.abort
		});
	}) : (r = e._zod).check ?? (r.check = () => {});
}), mn = /*@__PURE__*/ w("$ZodCheckRegex", (e, t) => {
	pn.init(e, t), e._zod.check = (n) => {
		t.pattern.lastIndex = 0, t.pattern.test(n.value) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "regex",
			input: n.value,
			pattern: t.pattern.toString(),
			inst: e,
			continue: !t.abort
		});
	};
}), hn = /*@__PURE__*/ w("$ZodCheckLowerCase", (e, t) => {
	t.pattern ??= en, pn.init(e, t);
}), gn = /*@__PURE__*/ w("$ZodCheckUpperCase", (e, t) => {
	t.pattern ??= tn, pn.init(e, t);
}), _n = /*@__PURE__*/ w("$ZodCheckIncludes", (e, t) => {
	nn.init(e, t);
	let n = re(t.includes);
	t.pattern = new RegExp(typeof t.position == "number" ? `^.{${t.position},}${n}` : n), e._zod.check = (n) => {
		n.value.includes(t.includes, t.position) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "includes",
			includes: t.includes,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), vn = /*@__PURE__*/ w("$ZodCheckStartsWith", (e, t) => {
	nn.init(e, t);
	let n = RegExp(`^${re(t.prefix)}.*`);
	t.pattern ??= n, e._zod.check = (n) => {
		n.value.startsWith(t.prefix) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "starts_with",
			prefix: t.prefix,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), yn = /*@__PURE__*/ w("$ZodCheckEndsWith", (e, t) => {
	nn.init(e, t);
	let n = RegExp(`.*${re(t.suffix)}$`);
	t.pattern ??= n, e._zod.check = (n) => {
		n.value.endsWith(t.suffix) || n.issues.push({
			origin: "string",
			code: "invalid_format",
			format: "ends_with",
			suffix: t.suffix,
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), bn = /*@__PURE__*/ w("$ZodCheckOverwrite", (e, t) => {
	nn.init(e, t), e._zod.check = (e) => {
		e.value = t.tx(e.value);
	};
}), xn = class {
	constructor(e = [], t = {}) {
		this.content = [], this.indent = 0, this.args = e, this.closed = t;
	}
	indented(e) {
		this.indent += 1;
		try {
			e(this);
		} finally {
			--this.indent;
		}
	}
	write(e) {
		if (typeof e == "function") {
			e(this, { execution: "sync" }), e(this, { execution: "async" });
			return;
		}
		let t = e.split("\n").filter((e) => e), n = Math.min(...t.map((e) => e.length - e.trimStart().length)), r = t.map((e) => e.slice(n)).map((e) => " ".repeat(this.indent * 2) + e);
		for (let e of r) this.content.push(e);
	}
	compile() {
		let e = Function, t = this?.content ?? [""];
		return new e(...Object.keys(this.closed), `return function (${this.args.join(", ")}) {\n${t.join("\n")}\n};`)(...Object.values(this.closed));
	}
}, Sn = {
	major: 4,
	minor: 6,
	patch: 7
}, T = /*@__PURE__*/ w("$ZodType", (e, t) => {
	var n;
	e ??= {}, e._zod.def = t, e._zod.bag = e._zod.bag || {}, e._zod.version = Sn;
	let r = e._zod.def.checks, i = e._zod.traits.has("$ZodCheck") ? [e, ...r ?? []] : r?.length ? [...r] : [];
	for (let t of i) for (let n of t._zod.onattach) n(e);
	if (i.length === 0) (n = e._zod).deferred ?? (n.deferred = []), e._zod.deferred?.push(() => {
		e._zod.run = e._zod.parse;
	});
	else {
		let t = (t, n, r) => {
			if (t.memo) return t;
			let i = _e(t), a;
			for (let o of n) {
				if (o._zod.def.when) {
					if (ve(t) || !o._zod.def.when(t)) continue;
				} else if (i) continue;
				let n = t.issues.length, s = o._zod.check(t);
				if (s instanceof Promise && r?.async === !1) throw new Ge();
				if (a || s instanceof Promise) a = (a ?? Promise.resolve()).then(async () => {
					await s, t.issues.length !== n && (Se(t.issues, n, e), i ||= _e(t, n));
				});
				else {
					if (t.issues.length === n) continue;
					Se(t.issues, n, e), i ||= _e(t, n);
				}
			}
			return a ? a.then(() => t) : t;
		}, n = (n, r, a) => {
			if (_e(n)) return n.aborted = !0, n;
			let o = t(r, i, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new Ge();
				return o.then((t) => e._zod.parse(t, a));
			}
			return e._zod.parse(o, a);
		};
		e._zod.run = (r, a) => {
			if (a.skipChecks) return e._zod.parse(r, a);
			if (a.direction === "backward") {
				let t = e._zod.parse({
					value: r.value,
					issues: []
				}, {
					...a,
					skipChecks: !0
				});
				return t instanceof Promise ? t.then((e) => n(e, r, a)) : n(t, r, a);
			}
			let o = e._zod.parse(r, a);
			if (o instanceof Promise) {
				if (a.async === !1) throw new Ge();
				return o.then((e) => t(e, i, a));
			}
			return t(o, i, a);
		};
	}
}, {
	get "~standard"() {
		return je(this, "~standard", Tn(this));
	},
	set "~standard"(e) {
		Ae(this, "~standard", e);
	}
}), Cn = (e, t) => e.issues.length ? { issues: e.issues.map((e) => Ce(e, t, Je())) } : { value: e.value };
async function wn(e, t) {
	let n = { async: !0 };
	return Cn(await e._zod.run({
		value: t,
		issues: []
	}, n), n);
}
function Tn(e) {
	return {
		validate: (t) => {
			let n = { async: !1 };
			try {
				let r = e._zod.run({
					value: t,
					issues: []
				}, n);
				if (!(r instanceof Promise)) return Cn(r, n);
			} catch {}
			return wn(e, t);
		},
		vendor: "zod",
		version: 1
	};
}
var En = /*@__PURE__*/ w("$ZodString", (e, t) => {
	T.init(e, t), e._zod.pattern = t.pattern ?? Xt, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = String(n.value);
		} catch {}
		return typeof n.value == "string" || n.issues.push({
			expected: "string",
			code: "invalid_type",
			input: n.value,
			inst: e
		}), n;
	};
}), E = /*@__PURE__*/ w("$ZodStringFormat", (e, t) => {
	pn.init(e, t), En.init(e, t);
}), Dn = /*@__PURE__*/ w("$ZodGUID", (e, t) => {
	t.pattern ??= jt, E.init(e, t);
}), On = /*@__PURE__*/ w("$ZodUUID", (e, t) => {
	if (t.version) {
		let e = {
			v1: 1,
			v2: 2,
			v3: 3,
			v4: 4,
			v5: 5,
			v6: 6,
			v7: 7,
			v8: 8
		}[t.version];
		if (e === void 0) throw Error(`Invalid UUID version: "${t.version}"`);
		t.pattern ??= Mt(e);
	} else t.pattern ??= Mt();
	E.init(e, t);
}), kn = /*@__PURE__*/ w("$ZodEmail", (e, t) => {
	t.pattern ??= Nt, E.init(e, t);
});
function An(e) {
	try {
		return typeof URL < "u" && typeof URL.canParse == "function" ? URL.canParse(e) : (new URL(e), !0);
	} catch {
		return !1;
	}
}
function jn(e, t) {
	return !("normalize" in t) && !("hostname" in t) && !("protocol" in t) ? An(e) || 2 : Mn(e, t);
}
function Mn(e, t) {
	if (!t.normalize && t.protocol?.source === Ht.source && !/^https?:\/\//i.test(e)) return 1;
	try {
		if (typeof URL < "u") {
			let t = URL;
			if (typeof t.parse == "function") return t.parse(e) ?? 2;
		}
		return new URL(e);
	} catch {
		return 2;
	}
}
var Nn = /[\t\n\r]/g;
function Pn(e) {
	return e.replace(Nn, "");
}
function Fn(e, t) {
	return t.lastIndex = 0, t.test(e.hostname);
}
function In(e, t) {
	return t.lastIndex = 0, t.test(e.protocol.endsWith(":") ? e.protocol.slice(0, -1) : e.protocol);
}
var Ln = /*@__PURE__*/ w("$ZodURL", (e, t) => {
	E.init(e, t), e._zod.check = (n) => {
		try {
			let r = n.value.trim(), i = jn(r, t);
			if (i === 1) {
				n.issues.push({
					code: "invalid_format",
					format: "url",
					note: "Invalid URL format",
					input: n.value,
					inst: e,
					continue: !t.abort
				});
				return;
			}
			if (i === 2) {
				n.issues.push({
					code: "invalid_format",
					format: "url",
					input: n.value,
					inst: e,
					continue: !t.abort
				});
				return;
			}
			if (i === !0) {
				n.value = Pn(r);
				return;
			}
			t.hostname && !Fn(i, t.hostname) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid hostname",
				pattern: t.hostname.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), t.protocol && !In(i, t.protocol) && n.issues.push({
				code: "invalid_format",
				format: "url",
				note: "Invalid protocol",
				pattern: t.protocol.source,
				input: n.value,
				inst: e,
				continue: !t.abort
			}), n.value = t.normalize ? i.href : Pn(r);
			return;
		} catch {
			n.issues.push({
				code: "invalid_format",
				format: "url",
				input: n.value,
				inst: e,
				continue: !t.abort
			});
		}
	};
}), Rn = /*@__PURE__*/ w("$ZodEmoji", (e, t) => {
	t.pattern ??= Ft(), E.init(e, t);
}), zn = /*@__PURE__*/ w("$ZodNanoID", (e, t) => {
	if (t.length !== void 0 && (!Number.isInteger(t.length) || t.length < 1)) throw Error(`Invalid nanoid length: ${t.length}`);
	t.pattern ??= t.length === void 0 ? Ot : kt(t.length), E.init(e, t);
}), Bn = /*@__PURE__*/ w("$ZodCUID", (e, t) => {
	t.pattern ??= Ct, E.init(e, t);
}), Vn = /*@__PURE__*/ w("$ZodCUID2", (e, t) => {
	t.pattern ??= wt, E.init(e, t);
}), Hn = /*@__PURE__*/ w("$ZodULID", (e, t) => {
	t.pattern ??= Tt, E.init(e, t);
}), Un = /*@__PURE__*/ w("$ZodXID", (e, t) => {
	t.pattern ??= Et, E.init(e, t);
}), Wn = /*@__PURE__*/ w("$ZodKSUID", (e, t) => {
	t.pattern ??= Dt, E.init(e, t);
}), Gn = /*@__PURE__*/ w("$ZodISODateTime", (e, t) => {
	t.pattern ??= Yt(t), E.init(e, t);
}), Kn = /*@__PURE__*/ w("$ZodISODate", (e, t) => {
	t.pattern ??= Kt, E.init(e, t);
}), qn = /*@__PURE__*/ w("$ZodISOTime", (e, t) => {
	t.pattern ??= Jt(t), E.init(e, t);
}), Jn = /*@__PURE__*/ w("$ZodISODuration", (e, t) => {
	t.pattern ??= At, E.init(e, t);
}), Yn = /*@__PURE__*/ w("$ZodIPv4", (e, t) => {
	t.pattern ??= It, E.init(e, t);
}), Xn = /^[0-9a-fA-F:.]+$/;
function Zn(e) {
	return Xn.test(e) ? An(`http://[${e}]`) : !1;
}
var Qn = /*@__PURE__*/ w("$ZodIPv6", (e, t) => {
	t.pattern ??= Lt, E.init(e, t), e._zod.check = (n) => {
		Zn(n.value) || n.issues.push({
			code: "invalid_format",
			format: "ipv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), $n = /*@__PURE__*/ w("$ZodCIDRv4", (e, t) => {
	t.pattern ??= Rt, E.init(e, t);
});
function er(e) {
	let t = e.split("/");
	if (t.length !== 2) return !1;
	let [n, r] = t;
	if (!r) return !1;
	let i = Number(r);
	return `${i}` !== r || i < 0 || i > 128 ? !1 : Zn(n);
}
var tr = /*@__PURE__*/ w("$ZodCIDRv6", (e, t) => {
	t.pattern ??= zt, E.init(e, t), e._zod.check = (n) => {
		er(n.value) || n.issues.push({
			code: "invalid_format",
			format: "cidrv6",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
});
function nr(e) {
	if (e === "") return !0;
	if (/\s/.test(e) || e.length % 4 != 0) return !1;
	try {
		return atob(e), !0;
	} catch {
		return !1;
	}
}
var rr = /^[0-9a-zA-Z+/]*={0,2}$/, ir = /*@__PURE__*/ w("$ZodBase64", (e, t) => {
	t.pattern ??= rr, E.init(e, t), e._zod.check = (n) => {
		nr(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), ar = /^[A-Za-z0-9_-]*$/;
function or(e) {
	if (!ar.test(e)) return !1;
	let t = e.replace(/[-_]/g, (e) => e === "-" ? "+" : "/");
	return nr(t.padEnd(Math.ceil(t.length / 4) * 4, "="));
}
var sr = /*@__PURE__*/ w("$ZodBase64URL", (e, t) => {
	t.pattern ??= ar, E.init(e, t), e._zod.check = (n) => {
		or(n.value) || n.issues.push({
			code: "invalid_format",
			format: "base64url",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), cr = /*@__PURE__*/ w("$ZodE164", (e, t) => {
	t.pattern ??= Ut, E.init(e, t);
});
function lr(e, t = null) {
	try {
		let n = e.split(".");
		if (n.length !== 3) return !1;
		let [r] = n;
		if (!r) return !1;
		let i = JSON.parse(atob(r));
		return !("typ" in i && i?.typ !== "JWT" || !i.alg || t && (!("alg" in i) || i.alg !== t));
	} catch {
		return !1;
	}
}
var ur = /*@__PURE__*/ w("$ZodJWT", (e, t) => {
	E.init(e, t), e._zod.check = (n) => {
		lr(n.value, t.alg) || n.issues.push({
			code: "invalid_format",
			format: "jwt",
			input: n.value,
			inst: e,
			continue: !t.abort
		});
	};
}), dr = /*@__PURE__*/ w("$ZodNumber", (e, t) => {
	T.init(e, t), e._zod.pattern = Qt, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = Number(n.value);
		} catch {}
		let i = n.value;
		if (typeof i == "number" && !Number.isNaN(i) && Number.isFinite(i)) return n;
		let a = typeof i == "number" ? Number.isNaN(i) ? "NaN" : Number.isFinite(i) ? void 0 : String(i) : void 0;
		return n.issues.push({
			expected: "number",
			code: "invalid_type",
			input: i,
			inst: e,
			...a ? { received: a } : {}
		}), n;
	};
}), fr = /*@__PURE__*/ w("$ZodNumberFormat", (e, t) => {
	ln.init(e, t), dr.init(e, t);
}), pr = /*@__PURE__*/ w("$ZodBoolean", (e, t) => {
	T.init(e, t), e._zod.pattern = $t, e._zod.parse = (n, r) => {
		if (t.coerce) try {
			n.value = !!n.value;
		} catch {}
		let i = n.value;
		return typeof i == "boolean" || n.issues.push({
			expected: "boolean",
			code: "invalid_type",
			input: i,
			inst: e
		}), n;
	};
}), mr = /*@__PURE__*/ w("$ZodAny", (e, t) => {
	T.init(e, t), e._zod.parse = (e) => e;
}), hr = /*@__PURE__*/ w("$ZodUnknown", (e, t) => {
	T.init(e, t), e._zod.parse = (e) => e;
}), gr = /*@__PURE__*/ w("$ZodNever", (e, t) => {
	T.init(e, t), e._zod.parse = (t, n) => (t.issues.push({
		expected: "never",
		code: "invalid_type",
		input: t.value,
		inst: e
	}), t);
});
function _r(e, t) {
	let n = xe(e._zod.def.checks);
	if (!n.length) return;
	let r = Math.min(...n.map((e) => e[0])), i = e._zod.parse;
	e._zod.parse = (n, a) => {
		let o = t(n.value);
		if (o > r && !a?.skipChecks && a?.direction !== "backward") {
			for (let [t, r] of xe(e._zod.def.checks)) if (o > t && r._zod.def.when(n)) {
				let t = n.issues.length;
				return r._zod.check(n), n.issues[t].continue = !1, Se(n.issues, t, e), n;
			}
		}
		return i(n, a);
	};
}
var vr = (e) => Array.isArray(e) ? e.length : -1;
function yr(e, t, n) {
	e.issues.length && t.issues.push(...ye(n, e.issues)), t.value[n] = e.value;
}
var br = /*@__PURE__*/ w("$ZodArray", (e, t) => {
	T.init(e, t);
	let n = qe.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!Array.isArray(a)) return r.issues.push({
			expected: "array",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		r.value = n ? n.alloc(e, r, Array(a.length), i) : Array(a.length);
		let o = [], s = i?.abortEarly;
		for (let e = 0; e < a.length; e++) {
			let n = a[e], c = t.element._zod.run({
				value: n,
				issues: []
			}, i);
			if (c instanceof Promise) o.push(c.then((t) => yr(t, r, e)));
			else if (yr(c, r, e), s && c.issues.length !== 0 && _e(c)) break;
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	}, _r(e, vr);
});
function xr(e, t, n, r, i, a) {
	let o = n in r, s = a === "optional";
	if (o || !s || i !== "optional") {
		if (e.issues.length) {
			if (i !== void 0 && s && !o) return;
			t.issues.push(...ye(n, e.issues));
		}
		!o && i === void 0 ? e.issues.length || t.issues.push({
			code: "invalid_type",
			expected: "nonoptional",
			input: void 0,
			path: [n]
		}) : e.value === void 0 ? (o || i === "defaulted" && !s) && (t.value[n] = void 0) : t.value[n] = e.value;
	}
}
var Sr = [];
function Cr(e) {
	let t = Object.keys(e.shape), n = Object.getOwnPropertySymbols(e.shape), r = n.length ? n : Sr, i = r.length ? [...t, ...r] : t;
	for (let t of i) if (!e.shape?.[t]?._zod?.traits?.has("$ZodType")) throw Error(`Invalid element at key "${String(t)}": expected a Zod schema`);
	let a = ae(e.shape);
	return {
		...e,
		allKeys: i,
		symbolKeys: r,
		keySet: new Set(t),
		numKeys: t.length,
		optionalKeys: new Set(a)
	};
}
function wr(e, t, n, r, i, a, o) {
	let s = [], c = i.keySet, l = i.catchall._zod, u = l.def.type, d = l.optin, f = l.optout, p = 0;
	for (let i in t) {
		if (o && n.issues.length !== p) {
			if (_e(n, p)) break;
			p = n.issues.length;
		}
		if (c.has(i)) continue;
		if (i === "__proto__") {
			u === "never" && s.push(i);
			continue;
		}
		if (u === "never") {
			s.push(i);
			continue;
		}
		let a = l.run({
			value: t[i],
			issues: []
		}, r);
		a instanceof Promise ? e.push(a.then((e) => xr(e, n, i, t, d, f))) : xr(a, n, i, t, d, f);
	}
	return s.length && n.issues.push({
		code: "unrecognized_keys",
		keys: s,
		input: t,
		inst: a,
		continue: !0
	}), e.length ? Promise.all(e).then(() => n) : n;
}
var Tr = /*@__PURE__*/ w("$ZodObject", (e, t) => {
	T.init(e, t);
	let n = Object.getOwnPropertyDescriptor(t, "shape"), r = n?.get ? n.get.raw : t.shape ?? {};
	if (r) {
		let e = () => {
			let n = { ...r };
			return Object.defineProperty(t, "shape", { value: n }), e.raw = n, n;
		};
		e.raw = r, Object.defineProperty(t, "shape", { get: e });
	}
	let a = i(() => Cr(t));
	C(e, "propValues", (e) => {
		let t = e.def.shape, n = {};
		for (let e in t) {
			let r = t[e]._zod;
			if (r.values) {
				Object.prototype.hasOwnProperty.call(n, e) || c(n, e, /* @__PURE__ */ new Set());
				for (let t of r.values) n[e].add(t);
				r.optin !== void 0 && n[e].add(void 0);
			}
		}
		return n;
	});
	let o = v, s = t.catchall, l, u = qe.memoizer;
	u?.attach(e), e._zod.parse = (t, n) => {
		l ??= a.value;
		let r = t.value;
		if (!o(r)) return t.issues.push({
			expected: "object",
			code: "invalid_type",
			input: r,
			inst: e
		}), t;
		t.value = u ? u.alloc(e, t, {}, n) : {};
		let i = [], c = l.shape, d = n?.abortEarly, f = t.issues.length;
		for (let e of l.allKeys) {
			if (d && t.issues.length !== f) {
				if (_e(t, f)) break;
				f = t.issues.length;
			}
			if (e === "__proto__") continue;
			let a = c[e], o = a._zod.optin, s = a._zod.optout, l = a._zod.run({
				value: r[e],
				issues: []
			}, n);
			l instanceof Promise ? i.push(l.then((n) => xr(n, t, e, r, o, s))) : xr(l, t, e, r, o, s);
		}
		return s ? wr(i, r, t, n, a.value, e, d === !0) : i.length ? Promise.all(i).then(() => t) : t;
	};
}), Er = /*@__PURE__*/ w("$ZodObjectJIT", (e, t) => {
	Tr.init(e, t);
	let n = e._zod.parse, r = i(() => Cr(t)), a = qe.memoizer, o = (t) => {
		let n = r.value, i = n.symbolKeys, o = new xn(["payload", "ctx"], {
			shape: t,
			inst: e,
			memo: a,
			syms: i
		}), s = (e) => `shape[${e}]._zod.run({ value: input[${e}], issues: [] }, ctx)`, c = (e, t) => `
          let ${e}_ab = false;
          for (let i = 0; i < ${e}.issues.length; i++) {
            const iss = ${e}.issues[i];
            iss.path = iss.path ? [${t}, ...iss.path] : [${t}];
            payload.issues.push(iss);
            if (iss.continue !== true) ${e}_ab = true;
          }
          if (${e}_ab && ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }`;
		o.write("const input = payload.value;");
		let l = Object.create(null), u = 0;
		for (let e of n.allKeys) l[e] = `key_${u++}`;
		o.write(a ? "const newResult = memo.alloc(inst, payload, {}, ctx);" : "const newResult = {};");
		for (let e of n.allKeys) {
			if (e === "__proto__") continue;
			let n = l[e], r = typeof e == "symbol" ? `syms[${i.indexOf(e)}]` : g(e), a = `${r} in input`, u = t[e], d = u?._zod?.optin, f = d !== void 0, p = u?._zod?.optout === "optional";
			if (o.write(`const ${n} = ${s(r)};`), f && p) {
				let e = d === "optional" ? `${n}_present` : `${n}.value !== undefined || ${n}_present`;
				o.write(`
        const ${n}_present = ${a};
        if (!${n}.issues.length || ${n}_present) {
          if (${n}.issues.length) {${c(n, r)}
          }

          if (${e}) {
            newResult[${r}] = ${n}.value;
          }
        }

      `);
			} else f ? (o.write(`
        if (${n}.issues.length) {${c(n, r)}
        }
      `), d === "defaulted" ? o.write(`newResult[${r}] = ${n}.value;`) : o.write(`
        if (${n}.value !== undefined || ${a}) {
          newResult[${r}] = ${n}.value;
        }
      `)) : o.write(`
        const ${n}_present = ${a};
        if (${n}.issues.length) {${c(n, r)}
        }
        if (!${n}_present && !${n}.issues.length) {
          payload.issues.push({
            code: "invalid_type",
            expected: "nonoptional",
            input: undefined,
            path: [${r}]
          });
          if (ctx && ctx.abortEarly) {
            payload.value = newResult;
            return payload;
          }
        }

        if (${n}_present) {
          newResult[${r}] = ${n}.value;
        }

      `);
		}
		return o.write("payload.value = newResult;"), o.write("return payload;"), o.compile();
	}, s, c = v, l = !qe.jitless, u = l && te.value, d = t.catchall, f;
	e._zod.parse = (i, a) => {
		f ??= r.value;
		let p = i.value;
		return c(p) ? l && u && a?.async === !1 && a.jitless !== !0 ? (s ||= o(t.shape), i = s(i, a), d ? wr([], p, i, a, f, e, a?.abortEarly === !0) : i) : n(i, a) : (i.issues.push({
			expected: "object",
			code: "invalid_type",
			input: p,
			inst: e
		}), i);
	};
});
function Dr(e, t, n, r) {
	for (let n of e) if (n.issues.length === 0) return t.value = n.value, t;
	let i = e.filter((e) => !_e(e));
	return i.length === 1 ? (t.value = i[0].value, i[0]) : (t.issues.push({
		code: "invalid_union",
		input: t.value,
		inst: n,
		errors: e.map((e) => e.issues.map((e) => Ce(e, r, Je())))
	}), t);
}
var Or = /*@__PURE__*/ w("$ZodUnion", (e, t) => {
	T.init(e, t), C(e, "optin", (e) => e.def.options.some((e) => e._zod.optin === "defaulted") ? "defaulted" : e.def.options.some((e) => e._zod.optin !== void 0) ? "optional" : void 0), C(e, "optout", (e) => e.def.options.some((e) => e._zod.optout === "optional") ? "optional" : void 0), C(e, "values", (e) => {
		if (e.def.options.every((e) => e._zod.values)) return new Set(e.def.options.flatMap((e) => Array.from(e._zod.values)));
	}), C(e, "pattern", (e) => {
		if (e.def.options.every((e) => e._zod.pattern)) {
			let t = e.def.options.map((e) => e._zod.pattern);
			return RegExp(`^(${t.map((e) => o(e.source)).join("|")})$`);
		}
	});
	let n = t.options.length === 1 ? t.options[0]._zod.run : null;
	e._zod.parse = (r, i) => {
		if (n) return n(r, i);
		let a = !1, o = [];
		for (let e of t.options) {
			let t = e._zod.run({
				value: r.value,
				issues: []
			}, i);
			if (t instanceof Promise) o.push(t), a = !0;
			else {
				if (t.issues.length === 0) return t;
				o.push(t);
			}
		}
		return a ? Promise.all(o).then((t) => Dr(t, r, e, i)) : Dr(o, r, e, i);
	};
}), kr = /*@__PURE__*/ w("$ZodIntersection", (e, t) => {
	T.init(e, t), e._zod.parse = (e, n) => {
		let r = e.value, i = t.left._zod.run({
			value: r,
			issues: []
		}, n), a = t.right._zod.run({
			value: r,
			issues: []
		}, n);
		return i instanceof Promise || a instanceof Promise ? Promise.all([i, a]).then(([t, n]) => jr(e, t, n)) : jr(e, i, a);
	};
});
function Ar(e, t) {
	if (e === t || e instanceof Date && t instanceof Date && +e == +t) return {
		valid: !0,
		data: e
	};
	if (y(e) && y(t)) {
		let n = Object.keys(t), r = Object.keys(e).filter((e) => n.indexOf(e) !== -1), i = {
			...e,
			...t
		};
		Object.prototype.hasOwnProperty.call(i, "__proto__") && delete i.__proto__;
		for (let n of r) {
			if (n === "__proto__") continue;
			let r = Ar(e[n], t[n]);
			if (!r.valid) return {
				valid: !1,
				mergeErrorPath: [n, ...r.mergeErrorPath]
			};
			i[n] = r.data;
		}
		return {
			valid: !0,
			data: i
		};
	}
	if (Array.isArray(e) && Array.isArray(t)) {
		if (e.length !== t.length) return {
			valid: !1,
			mergeErrorPath: []
		};
		let n = [];
		for (let r = 0; r < e.length; r++) {
			let i = Ar(e[r], t[r]);
			if (!i.valid) return {
				valid: !1,
				mergeErrorPath: [r, ...i.mergeErrorPath]
			};
			n.push(i.data);
		}
		return {
			valid: !0,
			data: n
		};
	}
	return {
		valid: !1,
		mergeErrorPath: []
	};
}
function jr(e, t, n) {
	let r = /* @__PURE__ */ new Map(), i, a = /* @__PURE__ */ new Map(), o = (e, t) => {
		let n;
		if (e.code === "unrecognized_keys" && !e.path?.length) i ??= e, n = e.keys;
		else if (e.code === "invalid_key" && e.origin === "record" && e.path?.length === 1) {
			let t = String(e.path[0]);
			a.has(t) || a.set(t, e), n = [t];
		} else return !1;
		for (let e of n) r.has(e) || r.set(e, {}), r.get(e)[t] = !0;
		return !0;
	};
	for (let n of t.issues) o(n, "l") || e.issues.push(n);
	for (let t of n.issues) o(t, "r") || e.issues.push(t);
	let s = [...r].filter(([, e]) => e.l && e.r).map(([e]) => e);
	if (s.length) {
		let t = i ? s.filter((e) => i.keys.includes(e)) : [];
		t.length && e.issues.push({
			...i,
			keys: t
		});
		for (let n of s) !t.includes(n) && a.has(n) && e.issues.push(a.get(n));
	}
	let c = Ar(t.value, n.value);
	if (!c.valid) {
		if (_e(e)) return e;
		throw Error(`Unmergable intersection. Error path: ${JSON.stringify(c.mergeErrorPath)}`);
	}
	return e.value = c.data, e;
}
var Mr = /*@__PURE__*/ w("$ZodRecord", (e, t) => {
	T.init(e, t);
	let n = qe.memoizer;
	n?.attach(e), e._zod.parse = (r, i) => {
		let a = r.value;
		if (!y(a)) return r.issues.push({
			expected: "record",
			code: "invalid_type",
			input: a,
			inst: e
		}), r;
		let o = [], s = t.keyType._zod.values;
		if (s && !t.partial) {
			r.value = n ? n.alloc(e, r, {}, i) : {};
			let c = /* @__PURE__ */ new Set();
			for (let n of s) if (typeof n == "string" || typeof n == "number" || typeof n == "symbol") {
				if (c.add(typeof n == "number" ? n.toString() : n), n === "__proto__") continue;
				let s = t.keyType._zod.run({
					value: n,
					issues: []
				}, i);
				if (s instanceof Promise) throw Error("Async schemas not supported in object keys currently");
				if (s.issues.length) {
					r.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: s.issues.map((e) => Ce(e, i, Je())),
						input: n,
						path: [n],
						inst: e
					});
					continue;
				}
				let l = s.value;
				if (l === "__proto__") continue;
				let u = t.valueType._zod.run({
					value: a[n],
					issues: []
				}, i);
				u instanceof Promise ? o.push(u.then((e) => {
					e.issues.length && r.issues.push(...ye(n, e.issues)), r.value[l] = e.value;
				})) : (u.issues.length && r.issues.push(...ye(n, u.issues)), r.value[l] = u.value);
			}
			let l;
			for (let e in a) if (!c.has(e)) {
				if (t.mode === "loose") {
					if (e === "__proto__") continue;
					r.value[e] = a[e];
				} else l ??= [], l.push(e);
			}
			l && l.length > 0 && r.issues.push({
				code: "unrecognized_keys",
				input: a,
				inst: e,
				keys: l,
				continue: !0
			});
		} else {
			r.value = n ? n.alloc(e, r, {}, i) : {};
			let c;
			for (let n of Reflect.ownKeys(a)) {
				if (n === "__proto__" || !Object.prototype.propertyIsEnumerable.call(a, n)) continue;
				let l = t.keyType._zod.run({
					value: n,
					issues: []
				}, i);
				if (l instanceof Promise) throw Error("Async schemas not supported in object keys currently");
				if (typeof n == "string" && Qt.test(n) && l.issues.length) {
					let e = t.keyType._zod.run({
						value: Number(n),
						issues: []
					}, i);
					if (e instanceof Promise) throw Error("Async schemas not supported in object keys currently");
					e.issues.length === 0 && (l = e);
				}
				if (l.issues.length) {
					t.mode === "loose" ? r.value[n] = a[n] : s ? (c ??= [], c.push(n)) : r.issues.push({
						code: "invalid_key",
						origin: "record",
						issues: l.issues.map((e) => Ce(e, i, Je())),
						input: n,
						path: [n],
						inst: e
					});
					continue;
				}
				let u = l.value;
				if (u === "__proto__") continue;
				let d = t.valueType._zod.run({
					value: a[n],
					issues: []
				}, i);
				d instanceof Promise ? o.push(d.then((e) => {
					e.issues.length && r.issues.push(...ye(n, e.issues)), r.value[u] = e.value;
				})) : (d.issues.length && r.issues.push(...ye(n, d.issues)), r.value[u] = d.value);
			}
			c && c.length > 0 && r.issues.push({
				code: "unrecognized_keys",
				input: a,
				inst: e,
				keys: c,
				continue: !0
			});
		}
		return o.length ? Promise.all(o).then(() => r) : r;
	};
}), Nr = /*@__PURE__*/ w("$ZodEnum", (t, n) => {
	T.init(t, n);
	let r = e(n.entries), i = new Set(r);
	t._zod.values = i, C(t, "pattern", (t) => {
		let n = e(t.def.entries).filter((e) => ne.has(typeof e));
		return RegExp(n.length ? `^(${n.map((e) => re(e.toString())).join("|")})$` : "^[^\\s\\S]$");
	}), t._zod.parse = (e, n) => {
		let a = e.value;
		return i.has(a) || e.issues.push({
			code: "invalid_value",
			values: r,
			input: a,
			inst: t
		}), e;
	};
}), Pr = /*@__PURE__*/ w("$ZodLiteral", (e, t) => {
	T.init(e, t);
	let n = new Set(t.values);
	e._zod.values = n, C(e, "pattern", (e) => {
		let t = e.def.values;
		return RegExp(t.length ? `^(${t.map((e) => typeof e == "string" ? re(e) : e ? re(e.toString()) : String(e)).join("|")})$` : "^[^\\s\\S]$");
	}), e._zod.parse = (r, i) => {
		let a = r.value;
		return n.has(a) || r.issues.push({
			code: "invalid_value",
			values: t.values,
			input: a,
			inst: e
		}), r;
	};
}), Fr = /*@__PURE__*/ w("$ZodTransform", (e, t) => {
	T.init(e, t), e._zod.optin = "optional", qe.memoizer?.guard(e), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new Ke(e.constructor.name);
		let i = t.transform(n.value, n);
		if (r.async) return (i instanceof Promise ? i : Promise.resolve(i)).then((e) => (n.value = e, n));
		if (i instanceof Promise) throw new Ge();
		return n.value = i, n;
	};
});
function Ir(e, t) {
	return e.value = t.issues.length ? void 0 : t.value, e;
}
var Lr = /*@__PURE__*/ w("$ZodOptional", (e, t) => {
	T.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), e._zod.optout = "optional", C(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? /* @__PURE__ */ new Set([...t, void 0]) : void 0;
	}), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${o(t.source)})?$`) : void 0;
	}), e._zod.parse = (e, n) => {
		if (e.value === void 0) {
			if (t.innerType._zod.optin !== "defaulted") return e;
			let r = t.innerType._zod.run({
				value: e.value,
				issues: []
			}, n);
			return r instanceof Promise ? r.then((t) => Ir(e, t)) : Ir(e, r);
		}
		return t.innerType._zod.run(e, n);
	};
}), Rr = /*@__PURE__*/ w("$ZodExactOptional", (e, t) => {
	Lr.init(e, t), C(e, "values", (e) => e.def.innerType._zod.values), C(e, "pattern", (e) => e.def.innerType._zod.pattern), e._zod.parse = (e, n) => t.innerType._zod.run(e, n);
}), zr = /*@__PURE__*/ w("$ZodNullable", (e, t) => {
	T.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "pattern", (e) => {
		let t = e.def.innerType._zod.pattern;
		return t ? RegExp(`^(${o(t.source)}|null)$`) : void 0;
	}), C(e, "values", (e) => e.def.innerType._zod.values ? /* @__PURE__ */ new Set([...e.def.innerType._zod.values, null]) : void 0), e._zod.parse = (e, n) => e.value === null ? e : t.innerType._zod.run(e, n);
}), Br = /*@__PURE__*/ w("$ZodDefault", (e, t) => {
	T.init(e, t), e._zod.optin = "defaulted", C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		if (e.value === void 0) return e.value = t.defaultValue, e;
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => Vr(e, t)) : Vr(r, t);
	};
});
function Vr(e, t) {
	return e.value === void 0 && (e.value = t.defaultValue), e;
}
var Hr = /*@__PURE__*/ w("$ZodPrefault", (e, t) => {
	T.init(e, t), e._zod.optin = "defaulted", C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => (n.direction === "backward" || e.value === void 0 && (e.value = t.defaultValue), t.innerType._zod.run(e, n));
}), Ur = /*@__PURE__*/ w("$ZodNonOptional", (e, t) => {
	T.init(e, t), C(e, "values", (e) => {
		let t = e.def.innerType._zod.values;
		return t ? new Set([...t].filter((e) => e !== void 0)) : void 0;
	}), e._zod.parse = (n, r) => {
		let i = t.innerType._zod.run(n, r);
		return i instanceof Promise ? i.then((t) => Wr(t, e)) : Wr(i, e);
	};
});
function Wr(e, t) {
	return !e.issues.length && e.value === void 0 && e.issues.push({
		code: "invalid_type",
		expected: "nonoptional",
		input: e.value,
		inst: t
	}), e;
}
function Gr(e, t, n, r) {
	return t.issues.length ? (e.value = n.catchValue({
		...t,
		value: e.value,
		error: { issues: t.issues.map((e) => Ce(e, r, Je())) },
		input: e.value
	}), e) : (e.value = t.value, t.memo && (e.memo = !0), e);
}
var Kr = /*@__PURE__*/ w("$ZodCatch", (e, t) => {
	T.init(e, t), C(e, "optin", (e) => e.def.innerType._zod.optin === "defaulted" ? "defaulted" : "optional"), C(e, "optout", (e) => e.def.innerType._zod.optout), C(e, "values", (e) => e.def.innerType._zod.values), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run({
			value: e.value,
			issues: []
		}, n);
		return r instanceof Promise ? r.then((r) => Gr(e, r, t, n)) : Gr(e, r, t, n);
	};
}), qr = /*@__PURE__*/ w("$ZodPipe", (e, t) => {
	T.init(e, t), C(e, "values", (e) => e.def.in._zod.values), C(e, "optin", (e) => e.def.in._zod.optin), C(e, "optout", (e) => e.def.out._zod.optout), C(e, "propValues", (e) => e.def.in._zod.propValues), e._zod.parse = (e, n) => {
		if (n.direction === "backward") {
			let r = t.out._zod.run(e, n);
			return r instanceof Promise ? r.then((e) => Jr(e, t.in, n)) : Jr(r, t.in, n);
		}
		let r = t.in._zod.run(e, n);
		return r instanceof Promise ? r.then((e) => Jr(e, t.out, n)) : Jr(r, t.out, n);
	};
});
function Jr(e, t, n) {
	return e.issues.some((e) => e.code !== "unrecognized_keys") ? (e.aborted = !0, e) : t._zod.run({
		value: e.value,
		issues: e.issues
	}, n);
}
var Yr = /*@__PURE__*/ w("$ZodReadonly", (e, t) => {
	T.init(e, t), C(e, "propValues", (e) => e.def.innerType._zod.propValues), C(e, "values", (e) => e.def.innerType._zod.values), C(e, "optin", (e) => e.def.innerType?._zod?.optin), C(e, "optout", (e) => e.def.innerType?._zod?.optout), e._zod.parse = (e, n) => {
		if (n.direction === "backward") return t.innerType._zod.run(e, n);
		let r = t.innerType._zod.run(e, n);
		return r instanceof Promise ? r.then(Xr) : Xr(r);
	};
});
function Xr(e) {
	return e.memo || (e.value = Object.freeze(e.value)), e;
}
var Zr = /*@__PURE__*/ w("$ZodCustom", (e, t) => {
	nn.init(e, t), T.init(e, t), e._zod.parse = (e, t) => e, e._zod.check = (n) => {
		let r = n.value, i = t.fn(r);
		if (i instanceof Promise) return i.then((t) => Qr(t, n, r, e));
		Qr(i, n, r, e);
	};
});
function Qr(e, t, n, r) {
	if (!e) {
		let e = {
			code: "custom",
			input: n,
			inst: r,
			path: [...r._zod.def.path ?? []],
			continue: !r._zod.def.abort
		};
		r._zod.def.params && (e.params = r._zod.def.params), t.issues.push(Oe(e));
	}
}
// node_modules/zod/v4/core/memoizer.js
var $r = class extends Error {
	constructor() {
		super("Cannot parse a reference cycle that closes through a transform"), this.name = "ZodCyclicError";
	}
}, ei = "~memo", ti = [];
function ni(e) {
	return typeof e == "object" && !!e;
}
function ri(e) {
	return e.map((e) => e.path ? {
		...e,
		path: e.path.slice()
	} : { ...e });
}
var ii = /*@__PURE__*/ new WeakMap(), ai = 0, oi = 1, si = 2;
function ci(e, t, n) {
	let r = ii.get(e);
	if (r !== void 0) return r ? si : ai;
	if (t.has(e)) return si;
	t.add(e);
	let i = ai, a = (e) => {
		if (i !== si && e?._zod) {
			let r = ci(e, t, n);
			r > i && (i = r);
		}
	}, o = (e, r) => {
		let i = ai;
		for (let a of Reflect.ownKeys(e)) {
			let o = Object.getOwnPropertyDescriptor(e, a);
			if (r && !o.enumerable) continue;
			let s = o.get ? oi : o.value?._zod ? ci(o.value, t, n) : ai;
			s > i && (i = s);
		}
		return i;
	}, s = (e) => {
		e > i && (i = e);
	}, c = e._zod.def;
	switch (c.type) {
		case "object": {
			let e = l(c);
			s(e ? o(e, !0) : oi), a(c.catchall);
			break;
		}
		case "array":
			a(c.element);
			break;
		case "tuple":
			for (let e of c.items) a(e);
			a(c.rest);
			break;
		case "record":
		case "map":
			a(c.keyType), a(c.valueType);
			break;
		case "set":
			a(c.valueType);
			break;
		case "union":
			for (let e of c.options) a(e);
			break;
		case "intersection":
			a(c.left), a(c.right);
			break;
		case "optional":
		case "nullable":
		case "default":
		case "prefault":
		case "catch":
		case "readonly":
		case "nonoptional":
		case "promise":
		case "success":
			a(c.innerType);
			break;
		case "pipe":
			a(c.in), a(c.out);
			break;
		case "function":
			a(c.input), a(c.output);
			break;
		case "lazy": {
			let r = c._cachedInner ?? (n ? e._zod.innerType : void 0);
			s(r ? ci(r, t, !1) : oi);
			break;
		}
		case "template_literal":
		case "string":
		case "number":
		case "int":
		case "boolean":
		case "bigint":
		case "symbol":
		case "undefined":
		case "null":
		case "void":
		case "never":
		case "any":
		case "unknown":
		case "date":
		case "nan":
		case "enum":
		case "literal":
		case "file":
		case "transform":
		case "custom": break;
		default: for (let e in c) {
			let t = Object.getOwnPropertyDescriptor(c, e);
			if (!t || t.get) continue;
			let n = t.value;
			if (n && typeof n == "object") {
				if (n._zod) a(n);
				else if (Array.isArray(n)) for (let e of n) a(e);
			}
		}
	}
	return t.delete(e), li(e, i);
}
function li(e, t) {
	return t !== oi && ii.set(e, t === si), t;
}
function ui(e, t) {
	let n = e.buckets.get(t);
	return n || (n = /* @__PURE__ */ new WeakMap(), e.buckets.set(t, n)), n;
}
var di, fi = [], pi = {
	alloc(e, t, n) {
		let r = di;
		if (!r) return n;
		di = void 0;
		let i = {
			value: n,
			issues: null
		};
		return r.set(t.value, i), fi.push(i), n;
	},
	guard(e) {
		var t;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, n = (e, n) => {
				if (n.direction !== "backward" && hi(n, e.value)) throw new $r();
				return t(e, n);
			};
			e._zod.parse = n, e._zod.run === t && (e._zod.run = n);
		});
	},
	attach(e) {
		var t;
		let n, r = !1, i, a;
		(t = e._zod).deferred ?? (t.deferred = []), e._zod.deferred.push(() => {
			let t = e._zod.parse, o = (s, c) => {
				if (n === void 0) {
					let i = ci(e, /* @__PURE__ */ new Set(), !1);
					if (i === ai) return e._zod.parse = t, e._zod.run === o && (e._zod.run = t), t(s, c);
					i === si || r ? n = !0 : r = !0;
				}
				let l = s.value;
				if (!ni(l)) return t(s, c);
				let u = c[ei];
				u || (u = {
					buckets: /* @__PURE__ */ new WeakMap(),
					backEdges: void 0
				}, c[ei] = u);
				let d;
				i === c ? d = a : (d = ui(u, e), i = c, a = d);
				let f = d.get(l);
				if (f) return s.value = f.value, f.issues ? f.issues.length && s.issues.push(...ri(f.issues)) : (s.memo = !0, u.backEdges ?? (u.backEdges = /* @__PURE__ */ new WeakSet()), u.backEdges.add(f.value)), s;
				di = d;
				let p = fi.length, m = t(s, c);
				di = void 0;
				let h = fi.length > p ? fi.pop() : void 0;
				return m instanceof Promise ? m.then((e) => (h && (h.issues = e.issues.length ? ri(e.issues) : ti), e)) : (h && (h.issues = m.issues.length ? ri(m.issues) : ti), m);
			};
			e._zod.parse = o, e._zod.run === t && (e._zod.run = o);
		});
	}
};
function mi() {
	return pi;
}
function hi(e, t) {
	let n = e[ei]?.backEdges;
	return n !== void 0 && ni(t) && n.has(t);
}
// node_modules/zod/v4/locales/en.js
var gi = () => {
	let e = {
		string: {
			unit: "characters",
			verb: "to have"
		},
		file: {
			unit: "bytes",
			verb: "to have"
		},
		array: {
			unit: "items",
			verb: "to have"
		},
		set: {
			unit: "items",
			verb: "to have"
		},
		map: {
			unit: "entries",
			verb: "to have"
		}
	};
	function n(t) {
		return e[t] ?? null;
	}
	let r = {
		regex: "input",
		email: "email address",
		url: "URL",
		emoji: "emoji",
		uuid: "UUID",
		uuidv4: "UUIDv4",
		uuidv6: "UUIDv6",
		nanoid: "nanoid",
		guid: "GUID",
		cuid: "cuid",
		cuid2: "cuid2",
		ulid: "ULID",
		xid: "XID",
		ksuid: "KSUID",
		datetime: "ISO datetime",
		date: "ISO date",
		time: "ISO time",
		duration: "ISO duration",
		ipv4: "IPv4 address",
		ipv6: "IPv6 address",
		mac: "MAC address",
		cidrv4: "IPv4 range",
		cidrv6: "IPv6 range",
		base64: "base64-encoded string",
		base64url: "base64url-encoded string",
		json_string: "JSON string",
		e164: "E.164 number",
		currency_code: "currency code",
		credit_card: "credit card number",
		iban: "IBAN",
		jwt: "JWT",
		template_literal: "input"
	}, i = { nan: "NaN" };
	function a(e, t) {
		return e === "number" && typeof t == "number" && !Number.isFinite(t) ? String(t) : i[e] ?? e;
	}
	return (e) => {
		switch (e.code) {
			case "invalid_type": return `Invalid input: expected ${a(e.expected)}, received ${a(De(e.input), e.input)}`;
			case "invalid_value": return e.values.length === 1 ? `Invalid input: expected ${ie(e.values[0])}` : `Invalid option: expected one of ${t(e.values, "|")}`;
			case "too_big": {
				let t = e.exact ? "exactly " : e.inclusive ? "<=" : "<", r = n(e.origin);
				return r ? `Too big: expected ${e.origin ?? "value"} to have ${t}${e.maximum.toString()} ${r.unit ?? "elements"}` : `Too big: expected ${e.origin ?? "value"} to be ${t}${e.maximum.toString()}`;
			}
			case "too_small": {
				let t = e.exact ? "exactly " : e.inclusive ? ">=" : ">", r = n(e.origin);
				return r ? `Too small: expected ${e.origin} to have ${t}${e.minimum.toString()} ${r.unit}` : `Too small: expected ${e.origin} to be ${t}${e.minimum.toString()}`;
			}
			case "invalid_format": {
				let t = e;
				return t.format === "starts_with" ? `Invalid string: must start with "${t.prefix}"` : t.format === "ends_with" ? `Invalid string: must end with "${t.suffix}"` : t.format === "includes" ? `Invalid string: must include "${t.includes}"` : t.format === "regex" ? `Invalid string: must match pattern ${t.pattern}` : `Invalid ${r[t.format] ?? e.format}`;
			}
			case "not_multiple_of": return `Invalid number: must be a multiple of ${e.divisor}`;
			case "unrecognized_keys": return `Unrecognized key${e.keys.length > 1 ? "s" : ""}: ${t(e.keys, ", ")}`;
			case "invalid_key": return `Invalid key in ${e.origin}`;
			case "invalid_union": return e.options && Array.isArray(e.options) && e.options.length > 0 ? `Invalid discriminator value. Expected ${e.options.map((e) => `'${e}'`).join(" | ")}` : e.inclusive === !1 ? "Invalid input: more than one option matched" : "Invalid input";
			case "invalid_element": return `Invalid value in ${e.origin}`;
			default: return "Invalid input";
		}
	};
};
function _i() {
	return { localeError: gi() };
}
// node_modules/zod/v4/core/registries.js
var vi, yi = class {
	constructor() {
		this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map();
	}
	add(e, ...t) {
		let n = t[0];
		return this._map.set(e, n), n && typeof n == "object" && "id" in n && this._idmap.set(n.id, e), this;
	}
	clear() {
		return this._map = /* @__PURE__ */ new WeakMap(), this._idmap = /* @__PURE__ */ new Map(), this;
	}
	remove(e) {
		let t = this._map.get(e);
		return t && typeof t == "object" && "id" in t && this._idmap.delete(t.id), this._map.delete(e), this;
	}
	get(e) {
		let t = e._zod.parent;
		if (t) {
			let n = { ...this.get(t) ?? {} };
			delete n.id;
			let r = {
				...n,
				...this._map.get(e)
			};
			return Object.keys(r).length ? r : void 0;
		}
		return this._map.get(e);
	}
	has(e) {
		return this._map.has(e);
	}
};
function bi() {
	return new yi();
}
(vi = globalThis).__zod_globalRegistry ?? (vi.__zod_globalRegistry = bi());
var xi = globalThis.__zod_globalRegistry;
// node_modules/zod/v4/core/api.js
function Si(e) {
	return e.checks &&= [...e.checks], e;
}
// @__NO_SIDE_EFFECTS__
function Ci(e, t) {
	return new e(Si({
		type: "string",
		...S(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function wi(e, t) {
	return new e({
		type: "string",
		format: "email",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ti(e, t) {
	return new e({
		type: "string",
		format: "guid",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ei(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Di(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v4",
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Oi(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v6",
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ki(e, t) {
	return new e({
		type: "string",
		format: "uuid",
		check: "string_format",
		abort: !1,
		version: "v7",
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ai(e, t) {
	return new e({
		type: "string",
		format: "url",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function ji(e, t) {
	return new e({
		type: "string",
		format: "emoji",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Mi(e, t) {
	return new e({
		type: "string",
		format: "nanoid",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ni(e, t) {
	return new e({
		type: "string",
		format: "cuid",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Pi(e, t) {
	return new e({
		type: "string",
		format: "cuid2",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Fi(e, t) {
	return new e({
		type: "string",
		format: "ulid",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ii(e, t) {
	return new e({
		type: "string",
		format: "xid",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Li(e, t) {
	return new e({
		type: "string",
		format: "ksuid",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ri(e, t) {
	return new e({
		type: "string",
		format: "ipv4",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function zi(e, t) {
	return new e({
		type: "string",
		format: "ipv6",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Bi(e, t) {
	return new e({
		type: "string",
		format: "cidrv4",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Vi(e, t) {
	return new e({
		type: "string",
		format: "cidrv6",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Hi(e, t) {
	return new e({
		type: "string",
		format: "base64",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ui(e, t) {
	return new e({
		type: "string",
		format: "base64url",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Wi(e, t) {
	return new e({
		type: "string",
		format: "e164",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Gi(e, t) {
	return new e({
		type: "string",
		format: "jwt",
		check: "string_format",
		abort: !1,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ki(e, t) {
	return new e({
		type: "string",
		format: "datetime",
		check: "string_format",
		offset: !1,
		local: !1,
		precision: null,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function qi(e, t) {
	return new e({
		type: "string",
		format: "date",
		check: "string_format",
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Ji(e, t) {
	return new e({
		type: "string",
		format: "time",
		check: "string_format",
		precision: null,
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Yi(e, t) {
	return new e({
		type: "string",
		format: "duration",
		check: "string_format",
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Xi(e, t) {
	return new e(Si({
		type: "number",
		checks: [],
		...S(t)
	}));
}
// @__NO_SIDE_EFFECTS__
function Zi(e, t) {
	return new e({
		type: "number",
		check: "number_format",
		abort: !1,
		format: "safeint",
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function Qi(e, t) {
	return new e({
		type: "boolean",
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function $i(e) {
	return new e({ type: "any" });
}
// @__NO_SIDE_EFFECTS__
function ea(e) {
	return new e({ type: "unknown" });
}
// @__NO_SIDE_EFFECTS__
function ta(e, t) {
	return new e({
		type: "never",
		...S(t)
	});
}
// @__NO_SIDE_EFFECTS__
function na(e, t) {
	return new on({
		check: "less_than",
		...S(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function ra(e, t) {
	return new on({
		check: "less_than",
		...S(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function ia(e, t) {
	return new sn({
		check: "greater_than",
		...S(t),
		value: e,
		inclusive: !1
	});
}
// @__NO_SIDE_EFFECTS__
function aa(e, t) {
	return new sn({
		check: "greater_than",
		...S(t),
		value: e,
		inclusive: !0
	});
}
// @__NO_SIDE_EFFECTS__
function oa(e, t) {
	return new cn({
		check: "multiple_of",
		...S(t),
		value: e
	});
}
// @__NO_SIDE_EFFECTS__
function sa(e, t) {
	return new un({
		check: "max_length",
		...S(t),
		maximum: e
	});
}
// @__NO_SIDE_EFFECTS__
function ca(e, t) {
	return new dn({
		check: "min_length",
		...S(t),
		minimum: e
	});
}
// @__NO_SIDE_EFFECTS__
function la(e, t) {
	return new fn({
		check: "length_equals",
		...S(t),
		length: e
	});
}
// @__NO_SIDE_EFFECTS__
function ua(e, t) {
	return new mn({
		check: "string_format",
		format: "regex",
		...S(t),
		pattern: e
	});
}
// @__NO_SIDE_EFFECTS__
function da(e) {
	return new hn({
		check: "string_format",
		format: "lowercase",
		...S(e)
	});
}
// @__NO_SIDE_EFFECTS__
function fa(e) {
	return new gn({
		check: "string_format",
		format: "uppercase",
		...S(e)
	});
}
// @__NO_SIDE_EFFECTS__
function pa(e, t) {
	return new _n({
		check: "string_format",
		format: "includes",
		...S(t),
		includes: e
	});
}
// @__NO_SIDE_EFFECTS__
function ma(e, t) {
	return new vn({
		check: "string_format",
		format: "starts_with",
		...S(t),
		prefix: e
	});
}
// @__NO_SIDE_EFFECTS__
function ha(e, t) {
	return new yn({
		check: "string_format",
		format: "ends_with",
		...S(t),
		suffix: e
	});
}
// @__NO_SIDE_EFFECTS__
function ga(e) {
	return new bn({
		check: "overwrite",
		tx: e
	});
}
// @__NO_SIDE_EFFECTS__
function _a(e) {
	return /* @__PURE__ */ ga((t) => t.normalize(e));
}
// @__NO_SIDE_EFFECTS__
function va() {
	return /* @__PURE__ */ ga((e) => e.trim());
}
// @__NO_SIDE_EFFECTS__
function ya() {
	return /* @__PURE__ */ ga((e) => e.toLowerCase());
}
// @__NO_SIDE_EFFECTS__
function ba() {
	return /* @__PURE__ */ ga((e) => e.toUpperCase());
}
// @__NO_SIDE_EFFECTS__
function xa() {
	return /* @__PURE__ */ ga((e) => _(e));
}
// @__NO_SIDE_EFFECTS__
function Sa(e, t, n) {
	return new e({
		type: "array",
		element: t,
		...S(n)
	});
}
// @__NO_SIDE_EFFECTS__
function Ca(e, t, n) {
	return new e({
		type: "custom",
		check: "custom",
		fn: t,
		...S(n)
	});
}
// @__NO_SIDE_EFFECTS__
function wa(e, t) {
	let n = /* @__PURE__ */ Ta((t) => (t.addIssue = (e) => {
		if (typeof e == "string") t.issues.push(Oe(e, t.value, n._zod.def));
		else {
			let r = e;
			r.fatal && (r.continue = !1), r.code ??= "custom", "input" in r || (r.input = t.value), r.inst ??= n, r.continue ??= !n._zod.def.abort, t.issues.push(Oe(r));
		}
	}, e(t.value, t)), t);
	return n;
}
// @__NO_SIDE_EFFECTS__
function Ta(e, t) {
	let n = new nn({
		check: "custom",
		...S(t)
	});
	return n._zod.check = e, n;
}
// node_modules/zod/v4/core/to-json-schema.js
function Ea(e, ...t) {
	for (let n of t) for (let t of Reflect.ownKeys(n)) Object.prototype.propertyIsEnumerable.call(n, t) && c(e, t, n[t]);
	return e;
}
function Da(e) {
	let t = e?.target ?? "draft-2020-12";
	return t === "draft-4" && (t = "draft-04"), t === "draft-7" && (t = "draft-07"), {
		processors: e.processors ?? {},
		metadataRegistry: e?.metadata ?? xi,
		target: t,
		unrepresentable: e?.unrepresentable ?? "throw",
		override: e?.override ?? (() => {}),
		io: e?.io ?? "output",
		counter: 0,
		seen: /* @__PURE__ */ new Map(),
		sharedDefsExtractedFor: void 0,
		sharedEmitDoneFor: void 0,
		cycles: e?.cycles ?? "ref",
		reused: e?.reused ?? "inline",
		intersections: [],
		deferred: [],
		external: e?.external ?? void 0
	};
}
function D(e, t, n, r, i) {
	let a = typeof t.unrepresentable == "function" ? t.unrepresentable({
		zodSchema: e,
		path: r.path,
		message: i
	}) : t.unrepresentable;
	if (a === "any") return !1;
	if (a === void 0 || a === "throw") throw Error(i);
	return Object.assign(n, a), !0;
}
function O(e, t, n = {
	path: [],
	schemaPath: []
}) {
	var r;
	let i = e._zod.def, a = t.seen.get(e);
	if (a) return a.count++, n.schemaPath.includes(e) && (a.cycle = n.path), a.schema;
	let o = {
		schema: {},
		count: 1,
		cycle: void 0,
		path: n.path
	};
	t.seen.set(e, o), t.sharedDefsExtractedFor = void 0, t.sharedEmitDoneFor = void 0;
	let s = e._zod.toJSONSchema?.();
	if (s) o.schema = s;
	else {
		let r = {
			...n,
			schemaPath: [...n.schemaPath, e],
			path: n.path
		};
		if (e._zod.processJSONSchema) e._zod.processJSONSchema(t, o.schema, r);
		else {
			let n = o.schema, a = t.processors[i.type];
			if (!a) throw Error(`[toJSONSchema]: Non-representable type encountered: ${i.type}`);
			a(e, t, n, r);
		}
		let a = e._zod.parent;
		a && (o.ref ||= a, O(a, t, r), t.seen.get(a).isParent = !0);
	}
	let c = t.metadataRegistry.get(e);
	return c && Ea(o.schema, c), t.io === "input" && k(e) && (delete o.schema.examples, delete o.schema.default), t.io === "input" && "_prefault" in o.schema && ((r = o.schema).default ?? (r.default = o.schema._prefault)), delete o.schema._prefault, t.seen.get(e).schema;
}
function Oa(e) {
	return e.replace(/~/g, "~0").replace(/\//g, "~1");
}
function ka(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	if (e.external && e.sharedDefsExtractedFor === e.external) return;
	let r = /* @__PURE__ */ new Map();
	for (let t of e.seen.entries()) {
		let n = e.metadataRegistry.get(t[0])?.id;
		if (n) {
			let e = r.get(n);
			if (e && e !== t[0]) throw Error(`Duplicate schema id "${n}" detected during JSON Schema conversion. Two different schemas cannot share the same id when converted together.`);
			r.set(n, t[0]);
		}
	}
	let i = (t) => {
		let r = e.target === "draft-2020-12" ? "$defs" : "definitions";
		if (e.external) {
			let n = e.external.registry.get(t[0])?.id, i = e.external.uri ?? ((e) => e);
			if (n) return { ref: i(n) };
			let a = t[1].defId ?? t[1].schema.id ?? `schema${e.counter++}`;
			return t[1].defId = a, {
				defId: a,
				ref: `${i("__shared")}#/${r}/${Oa(a)}`
			};
		}
		let i = `#/${r}/`;
		if (t[1] === n && !t[1].schema.id) return { ref: "#" };
		let a = t[1].schema.id ?? `__schema${e.counter++}`;
		return {
			defId: a,
			ref: i + Oa(a)
		};
	}, a = (e) => {
		if (e[1].schema.$ref) return;
		let t = e[1], { ref: n, defId: r } = i(e);
		t.def = { ...t.schema }, r && (t.defId = r);
		let a = t.schema;
		for (let e in a) delete a[e];
		a.$ref = n;
	};
	if (e.cycles === "throw") for (let t of e.seen.entries()) {
		let e = t[1];
		if (e.cycle) throw Error(`Cycle detected: #/${e.cycle?.join("/")}/<root>

Set the \`cycles\` parameter to \`"ref"\` to resolve cyclical schemas with defs.`);
	}
	for (let n of e.seen.entries()) {
		let r = n[1];
		if (t === n[0]) a(n);
		else {
			if (e.external) {
				let r = e.external.registry.get(n[0])?.id;
				if (t !== n[0] && r) {
					a(n);
					continue;
				}
			}
			(e.metadataRegistry.get(n[0])?.id || r.cycle || r.count > 1 && e.reused === "ref") && a(n);
		}
	}
	e.external && (e.sharedDefsExtractedFor = e.external);
}
function Aa(e) {
	let t = e.anyOf;
	if (!Array.isArray(t) || t.length === 0 || e.type !== void 0) return;
	let n = [];
	for (let e of t) {
		if (!e || typeof e != "object") return;
		Aa(e);
		let t = Object.keys(e);
		if (t.length !== 1 || t[0] !== "type") return;
		let r = e.type;
		for (let e of Array.isArray(r) ? r : [r]) {
			if (typeof e != "string") return;
			n.includes(e) || n.push(e);
		}
	}
	delete e.anyOf, e.type = n.length === 1 ? n[0] : n;
}
var ja = /* @__PURE__ */ new Set([
	"type",
	"properties",
	"required",
	"additionalProperties"
]), Ma = ["oneOf", "anyOf"];
function Na(e) {
	let t = e.additionalProperties;
	return t === void 0 || t === !1 || typeof t != "object" || !t ? null : Object.keys(t).length ? t : null;
}
function Pa(e) {
	let t = [];
	for (let n of e) {
		if (typeof n != "object" || n.type !== "object") return null;
		for (let e in n) if (!ja.has(e)) return null;
		t.push(n);
	}
	let n = {}, r = /* @__PURE__ */ new Set();
	for (let e of t) {
		for (let r in e.properties) {
			if (Object.prototype.hasOwnProperty.call(n, r)) continue;
			let e = [];
			for (let n of t) {
				let t = n.properties?.[r] ?? Na(n);
				t != null && (e.some((e) => JSON.stringify(e) === JSON.stringify(t)) || e.push(t));
			}
			c(n, r, e.length === 1 ? e[0] : Pa(e) ?? { allOf: e });
		}
		for (let t of e.required ?? []) r.add(t);
	}
	let i = {
		type: "object",
		properties: n
	};
	if (r.size && (i.required = [...r]), t.every((e) => e.additionalProperties === !1)) i.additionalProperties = !1;
	else {
		let e = [];
		for (let n of t) {
			let t = Na(n);
			t && !e.some((e) => JSON.stringify(e) === JSON.stringify(t)) && e.push(t);
		}
		e.length === 1 ? i.additionalProperties = e[0] : e.length > 1 && (i.additionalProperties = { allOf: e });
	}
	return i;
}
function Fa(e) {
	let t = e.allOf;
	if (!Array.isArray(t) || t.length < 2) return;
	for (let t of ja) if (t in e) return;
	let n = t.filter((e) => Ma.some((t) => Array.isArray(e[t]))), r = null;
	if (!n.length) r = Pa(t);
	else {
		let e = n[0], i = Ma.find((t) => Array.isArray(e[t]));
		if (Object.keys(e).length !== 1) return;
		let a = t.filter((t) => t !== e), o = e[i].map((e) => Pa([...a, e]));
		if (o.some((e) => !e)) return;
		r = { [i]: o };
	}
	r && (delete e.allOf, Ea(e, r));
}
function Ia(e, t) {
	let n = e.seen.get(t);
	if (!n) throw Error("Unprocessed schema. This is a bug in Zod.");
	let r = (t) => {
		let n = e.seen.get(t);
		if (n.ref === null) return;
		let i = n.def ?? n.schema, a = { ...i }, o = n.ref;
		if (n.ref = null, o) {
			r(o);
			let n = e.seen.get(o), s = n.schema;
			if (s.$ref && (e.target === "draft-07" || e.target === "draft-04" || e.target === "openapi-3.0") ? (i.allOf = i.allOf ?? [], i.allOf.push(s)) : Ea(i, s), Ea(i, a), t._zod.parent === o) for (let e in i) e !== "$ref" && e !== "allOf" && (e in a || delete i[e]);
			if (s.$ref && n.def) for (let e in i) e !== "$ref" && e !== "allOf" && e in n.def && JSON.stringify(i[e]) === JSON.stringify(n.def[e]) && delete i[e];
		}
		let s = t._zod.parent;
		if (s && s !== o) {
			r(s);
			let t = e.seen.get(s);
			if (t?.schema.$ref && (i.$ref = t.schema.$ref, t.def)) for (let e in i) e !== "$ref" && e !== "allOf" && e in t.def && JSON.stringify(i[e]) === JSON.stringify(t.def[e]) && delete i[e];
		}
		e.override({
			zodSchema: t,
			jsonSchema: i,
			path: n.path ?? []
		});
	};
	if (!e.external || e.sharedEmitDoneFor !== e.external) {
		for (let t of [...e.seen.entries()].reverse()) r(t[0]);
		if (e.target !== "openapi-3.0") for (let t of e.seen.entries()) Aa(t[1].def ?? t[1].schema);
		for (let t of e.deferred) t();
		if (e.intersections.length) {
			let t = /* @__PURE__ */ new Map();
			for (let n of e.seen.values()) for (let e of [n.schema, n.def]) {
				let n = e?.allOf;
				if (!Array.isArray(n)) continue;
				let r = t.get(n);
				r ? r.push(e) : t.set(n, [e]);
			}
			for (let n of e.intersections) for (let e of t.get(n) ?? []) Fa(e);
		}
	}
	let i = {};
	if (e.target === "draft-2020-12" ? i.$schema = "https://json-schema.org/draft/2020-12/schema" : e.target === "draft-07" ? i.$schema = "http://json-schema.org/draft-07/schema#" : e.target === "draft-04" ? i.$schema = "http://json-schema.org/draft-04/schema#" : e.target, e.external?.uri) {
		let n = e.external.registry.get(t)?.id;
		if (!n) throw Error("Schema is missing an `id` property");
		i.$id = e.external.uri(n);
	}
	Ea(i, n.defId ? n.schema : n.def ?? n.schema);
	let a = e.metadataRegistry.get(t)?.id;
	a !== void 0 && i.id === a && delete i.id;
	let o = e.external?.defs ?? {};
	if (!e.external || e.sharedEmitDoneFor !== e.external) for (let t of e.seen.entries()) {
		let e = t[1];
		e.def && e.defId && (e.def.id === e.defId && delete e.def.id, c(o, e.defId, e.def));
	}
	e.external && (e.sharedEmitDoneFor = e.external), e.external || Object.keys(o).length > 0 && (e.target === "draft-2020-12" ? i.$defs = o : i.definitions = o);
	try {
		let n = JSON.parse(JSON.stringify(i));
		return Object.defineProperty(n, "~standard", {
			value: {
				...t["~standard"],
				jsonSchema: {
					input: Ra(t, "input", e.processors),
					output: Ra(t, "output", e.processors)
				}
			},
			enumerable: !1,
			writable: !1
		}), n;
	} catch {
		throw Error("Error converting schema to JSON.");
	}
}
function k(e, t) {
	let n = t ?? { seen: /* @__PURE__ */ new Set() };
	if (n.seen.has(e)) return !1;
	n.seen.add(e);
	let r = e._zod.def;
	if (r.type === "transform") return !0;
	if (r.type === "array") return k(r.element, n);
	if (r.type === "set") return k(r.valueType, n);
	if (r.type === "lazy") return k(r.getter(), n);
	if (r.type === "promise" || r.type === "optional" || r.type === "nonoptional" || r.type === "nullable" || r.type === "readonly" || r.type === "default" || r.type === "prefault" || r.type === "catch") return k(r.innerType, n);
	if (r.type === "intersection") return k(r.left, n) || k(r.right, n);
	if (r.type === "record" || r.type === "map") return k(r.keyType, n) || k(r.valueType, n);
	if (r.type === "pipe") return e._zod.traits.has("$ZodCodec") ? !0 : k(r.in, n) || k(r.out, n);
	if (r.type === "object") {
		for (let e in r.shape) if (k(r.shape[e], n)) return !0;
		return !1;
	}
	if (r.type === "union") {
		for (let e of r.options) if (k(e, n)) return !0;
		return !1;
	}
	if (r.type === "tuple") {
		for (let e of r.items) if (k(e, n)) return !0;
		return !!(r.rest && k(r.rest, n));
	}
	return !1;
}
var La = (e, t = {}) => (n) => {
	let r = Da({
		...n,
		processors: t
	});
	return O(e, r), ka(r, e), Ia(r, e);
}, Ra = (e, t, n = {}) => (r) => {
	let { libraryOptions: i, target: a } = r ?? {}, o = Da({
		...i ?? {},
		target: a,
		io: t,
		processors: n
	});
	return O(e, o), ka(o, e), Ia(o, e);
}, za = (e, t, n) => {
	(e[t] === void 0 || n > e[t]) && (e[t] = n);
}, Ba = (e, t, n) => {
	(e[t] === void 0 || n < e[t]) && (e[t] = n);
}, Va = (e, t) => {
	za(e, "minimum", t), Ba(e, "maximum", t);
}, Ha = (e, t) => {
	e.multipleOf ??= [], e.multipleOf.includes(t) || e.multipleOf.push(t);
}, Ua = (e, t) => {
	e.patterns ??= /* @__PURE__ */ new Set(), e.patterns.add(t);
}, Wa = (e, t) => {
	e.mime = e.mime ? e.mime.filter((e) => t.includes(e)) : [...t];
}, Ga = (e, t) => {
	e.format = t, t.includes("int") && (e.isInt = !0);
}, Ka = (e, t) => za(e, "minimum", t.minimum), qa = (e, t) => Ba(e, "maximum", t.maximum), Ja = (e) => (t, n) => {
	Ga(t, n.format);
	let [r, i] = e[n.format];
	za(t, "minimum", r), Ba(t, "maximum", i);
}, Ya = {
	greater_than: (e, t) => za(e, t.inclusive ? "minimum" : "exclusiveMinimum", t.value),
	less_than: (e, t) => Ba(e, t.inclusive ? "maximum" : "exclusiveMaximum", t.value),
	multiple_of: (e, t) => Ha(e, t.value),
	number_format: Ja(oe),
	bigint_format: Ja(se),
	min_length: Ka,
	max_length: qa,
	length_equals: (e, t) => Va(e, t.length),
	min_size: Ka,
	max_size: qa,
	size_equals: (e, t) => Va(e, t.size),
	string_format: (e, t) => {
		Ga(e, t.format), t.pattern && Ua(e, t.pattern), (t.format === "base64" || t.format === "base64url") && (e.contentEncoding = t.format), (t.local || t.precision === -1) && (e.laxFormat = !0);
	},
	mime_type: (e, t) => Wa(e, t.mime)
};
function Xa(e) {
	let t = {}, n = e._zod.def, r = e._zod.traits.has("$ZodCheck") ? [e, ...n.checks ?? []] : n.checks ?? [];
	for (let e of r) Ya[e._zod.def.check]?.(t, e._zod.def);
	let i = e._zod.bag;
	i.minimum !== void 0 && za(t, "minimum", i.minimum), i.exclusiveMinimum !== void 0 && za(t, "exclusiveMinimum", i.exclusiveMinimum), i.maximum !== void 0 && Ba(t, "maximum", i.maximum), i.exclusiveMaximum !== void 0 && Ba(t, "exclusiveMaximum", i.exclusiveMaximum), i.multipleOf !== void 0 && Ha(t, i.multipleOf), i.format !== void 0 && (t.format ??= i.format, i.format.includes("int") && (t.isInt = !0)), i.mime && Wa(t, i.mime);
	for (let e of i.patterns ?? []) Ua(t, e);
	return t;
}
var Za = {
	guid: "uuid",
	url: "uri",
	datetime: "date-time",
	json_string: "json-string",
	regex: ""
}, Qa = /* @__PURE__ */ new Map([[rr, Bt], [ar, Vt]]), $a = (e) => Qa.get(e) ?? e, eo = (e, t, n, r) => {
	let i = n;
	i.type = "string";
	let { minimum: a, maximum: o, format: s, patterns: c, contentEncoding: l, laxFormat: u } = Xa(e);
	if (typeof a == "number" && (i.minLength = a), typeof o == "number" && (i.maxLength = o), s && (i.format = Za[s] ?? s, i.format === "" && delete i.format, (s === "time" || u) && delete i.format), l && (i.contentEncoding = l), c && c.size > 0) {
		let e = [...c].map($a);
		e.length === 1 ? i.pattern = e[0].source : e.length > 1 && (i.allOf = [...e.map((e) => ({
			...t.target === "draft-07" || t.target === "draft-04" || t.target === "openapi-3.0" ? { type: "string" } : {},
			pattern: e.source
		}))]);
	}
}, to = (e, t, n, r) => {
	let i = n, { minimum: a, maximum: o, multipleOf: s, exclusiveMaximum: c, exclusiveMinimum: l, isInt: u } = Xa(e);
	i.type = u ? "integer" : "number";
	let d = typeof l == "number" && l >= (a ?? -1e400), f = typeof c == "number" && c <= (o ?? 1e400), p = t.target === "draft-04" || t.target === "openapi-3.0";
	if (d ? p ? (i.minimum = l, i.exclusiveMinimum = !0) : i.exclusiveMinimum = l : typeof a == "number" && (i.minimum = a), f ? p ? (i.maximum = c, i.exclusiveMaximum = !0) : i.exclusiveMaximum = c : typeof o == "number" && (i.maximum = o), s) {
		let n = /* @__PURE__ */ new Set();
		for (let a of s) Number.isFinite(a) && a !== 0 ? n.add(Math.abs(a)) : D(e, t, i, r, `A multipleOf divisor of ${a} cannot be represented in JSON Schema`);
		let [a, ...o] = n;
		a !== void 0 && (i.multipleOf = a), o.length && (i.allOf = [...i.allOf ?? [], ...o.map((e) => ({ multipleOf: e }))]);
	}
}, no = (e, t, n, r) => {
	n.type = "boolean";
}, ro = (e, t, n, r) => {
	D(e, t, n, r, "BigInt cannot be represented in JSON Schema");
}, io = (e, t, n, r) => {
	D(e, t, n, r, "Symbols cannot be represented in JSON Schema");
}, ao = (e, t, n, r) => {
	t.target === "openapi-3.0" ? (n.type = "string", n.nullable = !0, n.enum = [null]) : n.type = "null";
}, oo = (e, t, n, r) => {
	D(e, t, n, r, "Undefined cannot be represented in JSON Schema");
}, so = (e, t, n, r) => {
	D(e, t, n, r, "Void cannot be represented in JSON Schema");
}, co = (e, t, n, r) => {
	n.not = {};
}, lo = (e, t, n, r) => {}, uo = (e, t, n, r) => {}, fo = (e, t, n, r) => {
	D(e, t, n, r, "Date cannot be represented in JSON Schema");
}, po = (t, n, r, i) => {
	let a = e(t._zod.def.entries);
	a.length === 0 ? r.not = {} : (a.every((e) => typeof e == "number") && (r.type = "number"), a.every((e) => typeof e == "string") && (r.type = "string"), r.enum = a);
}, mo = (e, t, n, r) => {
	let i = e._zod.def;
	if (i.values.length === 0) {
		n.not = {};
		return;
	}
	let a = [];
	for (let o of i.values) if (o === void 0) {
		if (D(e, t, n, r, "Literal `undefined` cannot be represented in JSON Schema")) return;
	} else if (typeof o == "bigint") {
		if (D(e, t, n, r, "BigInt literals cannot be represented in JSON Schema")) return;
		a.push(Number(o));
	} else a.push(o);
	if (a.length !== 0) {
		if (a.length === 1) {
			let e = a[0];
			n.type = e === null ? "null" : typeof e, t.target === "draft-04" || t.target === "openapi-3.0" ? n.enum = [e] : n.const = e;
		} else a.every((e) => typeof e == "number") && (n.type = "number"), a.every((e) => typeof e == "string") && (n.type = "string"), a.every((e) => typeof e == "boolean") && (n.type = "boolean"), a.every((e) => e === null) && (n.type = "null"), n.enum = a;
	}
}, ho = (e, t, n, r) => {
	D(e, t, n, r, "NaN cannot be represented in JSON Schema");
}, go = (e, t, n, r) => {
	let i = n, a = e._zod.pattern;
	if (!a) throw Error("Pattern not found in template literal");
	i.type = "string", i.pattern = a.source;
}, _o = (e, t, n, r) => {
	let i = n;
	i.type = "string", i.format = "binary", i.contentEncoding = "binary";
	let { minimum: a, maximum: o, mime: s } = Xa(e);
	a !== void 0 && (i.minLength = a), o !== void 0 && (i.maxLength = o), s && (s.length === 0 ? i.not = {} : s.length === 1 ? i.contentMediaType = s[0] : i.anyOf = s.map((e) => ({ contentMediaType: e })));
}, vo = (e, t, n, r) => {
	n.type = "boolean";
}, yo = (e, t, n, r) => {
	D(e, t, n, r, "Custom types cannot be represented in JSON Schema");
}, bo = (e, t, n, r) => {
	D(e, t, n, r, "Function types cannot be represented in JSON Schema");
}, xo = (e, t, n, r) => {
	D(e, t, n, r, "Transforms cannot be represented in JSON Schema");
}, So = (e, t, n, r) => {
	D(e, t, n, r, "Map cannot be represented in JSON Schema");
}, Co = (e, t, n, r) => {
	D(e, t, n, r, "Set cannot be represented in JSON Schema");
}, wo = (e, t, n, r) => {
	let i = n, a = e._zod.def, { minimum: o, maximum: s } = Xa(e);
	typeof o == "number" && (i.minItems = o), typeof s == "number" && (i.maxItems = s), i.type = "array", i.items = O(a.element, t, {
		...r,
		path: [...r.path, "items"]
	});
};
function To(e) {
	let t = e._zod.def;
	return t.type === "pipe" && t.in._zod.traits.has("$ZodTransform") ? To(t.out) : t.type === "catch" ? To(t.innerType) : e._zod.optin;
}
var Eo = (e, t, n, r) => {
	let i = n, a = e._zod.def, o = a.shape;
	if (Object.getOwnPropertySymbols(o).length && D(e, t, i, r, "Symbol keys cannot be represented in JSON Schema")) return;
	i.type = "object", i.properties = {};
	for (let e in o) c(i.properties, e, O(o[e], t, {
		...r,
		path: [
			...r.path,
			"properties",
			e
		]
	}));
	let s = [];
	for (let e of Object.keys(o)) {
		let n = a.shape[e];
		(t.io === "input" ? To(n) === void 0 : n._zod.optout === void 0) && s.push(e);
	}
	s.length > 0 && (i.required = s), a.catchall?._zod.def.type === "never" ? i.additionalProperties = !1 : a.catchall ? a.catchall && (i.additionalProperties = O(a.catchall, t, {
		...r,
		path: [...r.path, "additionalProperties"]
	})) : t.io === "output" && (i.additionalProperties = !1);
}, Do = (e, t, n, r) => {
	let i = e._zod.def, a = i.inclusive === !1, o = i.options.map((e, n) => O(e, t, {
		...r,
		path: [
			...r.path,
			a ? "oneOf" : "anyOf",
			n
		]
	}));
	a ? n.oneOf = o : n.anyOf = o;
}, Oo = (e, t, n, r) => {
	let i = e._zod.def, a = O(i.left, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			0
		]
	}), o = O(i.right, t, {
		...r,
		path: [
			...r.path,
			"allOf",
			1
		]
	}), s = (e) => "allOf" in e && Object.keys(e).length === 1, c = [...s(a) ? a.allOf : [a], ...s(o) ? o.allOf : [o]];
	n.allOf = c, t.intersections.push(c);
}, ko = (e, t, n, r) => {
	let i = n, a = e._zod.def;
	i.type = "array";
	let o = t.target === "draft-2020-12" ? "prefixItems" : "items", s = t.target === "draft-2020-12" || t.target === "openapi-3.0" ? "items" : "additionalItems", c = a.items.map((e, n) => O(e, t, {
		...r,
		path: [
			...r.path,
			o,
			n
		]
	})), l = a.rest ? O(a.rest, t, {
		...r,
		path: [
			...r.path,
			s,
			...t.target === "openapi-3.0" ? [a.items.length] : []
		]
	}) : null, u = a.items.length;
	for (; u > 0;) {
		let e = a.items[u - 1];
		if (!(t.io === "input" ? To(e) !== void 0 : e._zod.optout === "optional")) break;
		u--;
	}
	let d = a.items.length, f = !a.rest;
	t.target === "draft-2020-12" ? (i.prefixItems = c, f ? i.items = !1 : l && (i.items = l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : t.target === "openapi-3.0" ? (i.items = { anyOf: c }, l && i.items.anyOf.push(l), u > 0 && (i.minItems = u), f && (i.maxItems = d)) : (i.items = c, f ? i.additionalItems = !1 : l && (i.additionalItems = l), u > 0 && (i.minItems = u), f && (i.maxItems = d));
	let { minimum: p, maximum: m } = Xa(e);
	typeof p == "number" && (i.minItems = p), typeof m == "number" && (i.maxItems = m);
};
function Ao(e, t, n) {
	if (t.$ref) {
		if (n.has(t)) return t;
		n.add(t);
		let r = e.get(t)?.def;
		if (!r) return t;
		let i = Ao(e, r, n);
		return i === r ? t : i;
	}
	for (let r of ["anyOf", "oneOf"]) {
		let i = t[r];
		if (!Array.isArray(i)) continue;
		let a = i.map((t) => Ao(e, t, n));
		a.some((e, t) => e !== i[t]) && (t = {
			...t,
			[r]: a
		});
	}
	let r = Array.isArray(t.type) ? t.type : [t.type], i = !r.includes("string") && r.some((e) => e === "number" || e === "integer"), a = t.enum ?? (t.const === void 0 ? void 0 : [t.const]);
	if (!i && !a?.some((e) => typeof e == "number")) return t;
	let { minimum: o, maximum: s, exclusiveMinimum: c, exclusiveMaximum: l, multipleOf: u, format: d, id: f, ...p } = t;
	return p.enum ? p.enum = p.enum.map((e) => typeof e == "number" ? String(e) : e) : typeof p.const == "number" && (p.const = String(p.const)), i && (p.type = "string", a || (p.pattern = (r.includes("number") ? Qt : Zt).source)), p;
}
var jo = /* @__PURE__ */ new WeakMap();
function Mo(e) {
	let t = /* @__PURE__ */ new Map();
	for (let n of e.seen.values()) n.def && !t.has(n.schema) && t.set(n.schema, n);
	let n = /* @__PURE__ */ new Map();
	for (let r of jo.get(e) ?? []) {
		let i = e.seen.get(r), a = (i?.def ?? i?.schema)?.propertyNames;
		if (!a || a === !0 || n.has(a)) continue;
		let o = Ao(t, a, /* @__PURE__ */ new Set());
		o !== a && n.set(a, o);
	}
	if (n.size) for (let t of e.seen.values()) for (let e of [t.schema, t.def]) {
		let t = e && n.get(e.propertyNames);
		t && (e.propertyNames = t);
	}
}
var No = (e, t, n, r) => {
	let i = n, a = e._zod.def;
	i.type = "object";
	let o = a.keyType, s = Xa(o).patterns;
	if (a.mode === "loose" && s && s.size > 0) {
		let e = O(a.valueType, t, {
			...r,
			path: [
				...r.path,
				"patternProperties",
				"*"
			]
		});
		i.patternProperties = {};
		for (let t of s) c(i.patternProperties, $a(t).source, e);
	} else {
		if (t.target === "draft-07" || t.target === "draft-2020-12") {
			i.propertyNames = O(a.keyType, t, {
				...r,
				path: [...r.path, "propertyNames"]
			});
			let n = jo.get(t);
			n || (n = [], jo.set(t, n), t.deferred.push(() => Mo(t))), n.push(e);
		}
		i.additionalProperties = O(a.valueType, t, {
			...r,
			path: [...r.path, "additionalProperties"]
		});
	}
	let l = o._zod.values, u = t.io === "input" && To(a.valueType) !== void 0;
	if (l && !a.partial && !u) {
		let e = [...l].filter((e) => typeof e == "string" || typeof e == "number");
		e.length > 0 && (i.required = e.map(String));
	}
}, Po = (e, t, n, r) => {
	let i = e._zod.def, a = O(i.innerType, t, r), o = t.seen.get(e);
	t.target === "openapi-3.0" ? (o.ref = i.innerType, n.nullable = !0) : n.anyOf = [a, { type: "null" }];
}, Fo = (e, t, n, r) => {
	let i = e._zod.def;
	O(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, Io = Symbol();
function Lo(e, t, n, r, i) {
	let a = !1, o = JSON.stringify(e, (e, t) => typeof t == "bigint" ? (a = !0, null) : t);
	return a ? (D(t, n, r, i, "BigInt defaults cannot be represented in JSON Schema"), Io) : JSON.parse(o);
}
var Ro = (e, t, n, r) => {
	let i = e._zod.def;
	O(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o = Lo(i.defaultValue, e, t, n, r);
	o !== Io && (n.default = o);
}, zo = (e, t, n, r) => {
	let i = e._zod.def;
	O(i.innerType, t, r);
	let a = t.seen.get(e);
	if (a.ref = i.innerType, t.io !== "input") return;
	let o = Lo(i.defaultValue, e, t, n, r);
	o !== Io && (n._prefault = o);
}, Bo = (e, t, n, r) => {
	let i = e._zod.def;
	O(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
	let o;
	try {
		o = i.catchValue(void 0);
	} catch {
		D(e, t, n, r, "Dynamic catch values are not supported in JSON Schema");
		return;
	}
	n.default = o;
}, Vo = (e, t, n, r) => {
	let i = e._zod.def, a = i.in._zod.traits.has("$ZodTransform"), o = t.io === "input" ? a ? i.out : i.in : i.out;
	O(o, t, r);
	let s = t.seen.get(e);
	s.ref = o;
}, Ho = (e, t, n, r) => {
	let i = e._zod.def;
	O(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType, n.readOnly = !0;
}, Uo = (e, t, n, r) => {
	let i = e._zod.def;
	O(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, Wo = (e, t, n, r) => {
	let i = e._zod.def;
	O(i.innerType, t, r);
	let a = t.seen.get(e);
	a.ref = i.innerType;
}, Go = {
	string: eo,
	number: to,
	boolean: no,
	bigint: ro,
	symbol: io,
	null: ao,
	undefined: oo,
	void: so,
	never: co,
	any: lo,
	unknown: uo,
	date: fo,
	enum: po,
	literal: mo,
	nan: ho,
	template_literal: go,
	file: _o,
	success: vo,
	custom: yo,
	function: bo,
	transform: xo,
	map: So,
	set: Co,
	array: wo,
	object: Eo,
	union: Do,
	intersection: Oo,
	tuple: ko,
	record: No,
	nullable: Po,
	nonoptional: Fo,
	default: Ro,
	prefault: zo,
	catch: Bo,
	pipe: Vo,
	readonly: Ho,
	promise: Uo,
	optional: Wo,
	lazy: (e, t, n, r) => {
		let i = e._zod.innerType;
		O(i, t, r);
		let a = t.seen.get(e);
		a.ref = i;
	}
};
function Ko(e, t) {
	if ("_idmap" in e) {
		let n = e, r = Da({
			...t,
			processors: Go
		}), i = {};
		for (let e of n._idmap.entries()) {
			let [t, n] = e;
			O(n, r);
		}
		let a = {};
		r.external = {
			registry: n,
			uri: t?.uri,
			defs: i
		};
		for (let e of n._idmap.entries()) {
			let [t, n] = e;
			ka(r, n), c(a, t, Ia(r, n));
		}
		return Object.keys(i).length > 0 && (a.__shared = { [r.target === "draft-2020-12" ? "$defs" : "definitions"]: i }), { schemas: a };
	}
	let n = Da({
		...t,
		processors: Go
	});
	return O(e, n), ka(n, e), Ia(n, e);
}
// node_modules/zod/v4/classic/errors.js
var qo = /* @__PURE__ */ new WeakSet([Object.prototype, Error.prototype]);
function Jo(e, t, n) {
	Object.defineProperty(e, t, {
		configurable: !0,
		enumerable: !1,
		get() {
			let e = n(this);
			return Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			}), e;
		},
		set(e) {
			Object.defineProperty(this, t, {
				value: e,
				configurable: !0,
				writable: !0
			});
		}
	});
}
var Yo = /*@__PURE__*/ w("ZodError", (e, t) => {
	et.init(e, t), e.name = "ZodError";
	let r = Object.getPrototypeOf(e);
	qo.has(r) || (qo.add(r), Jo(r, "format", (e) => (t) => rt(e, t)), Jo(r, "flatten", (e) => (t) => nt(e, t)), Jo(r, "addIssue", (e) => (t) => {
		e.issues.push(t), e.message = JSON.stringify(e.issues, n, 2);
	}), Jo(r, "addIssues", (e) => (t) => {
		e.issues.push(...t), e.message = JSON.stringify(e.issues, n, 2);
	}), Object.defineProperty(r, "isEmpty", {
		configurable: !0,
		enumerable: !1,
		get() {
			return this.issues.length === 0;
		}
	}));
}, void 0, { Parent: Error }), Xo = /* @__PURE__ */ at(Yo), Zo = /* @__PURE__ */ ot(Yo), Qo = /* @__PURE__ */ st(Yo), $o = /* @__PURE__ */ lt(Yo), es = /* @__PURE__ */ ht(Yo), ts = /* @__PURE__ */ gt(Yo), ns = /* @__PURE__ */ _t(Yo), rs = /* @__PURE__ */ vt(Yo), is = /* @__PURE__ */ yt(Yo), as = /* @__PURE__ */ bt(Yo), os = /* @__PURE__ */ xt(Yo), ss = /* @__PURE__ */ St(Yo);
// node_modules/zod/v4/classic/schemas.js
function cs() {
	qe.localeError || Je(_i());
}
function ls() {
	qe.memoizer || Je({ memoizer: mi() });
}
var A = /*@__PURE__*/ w("ZodType", (e, t) => (cs(), T.init(e, t), e.def = t, e.type = t.type, e), {
	check(...e) {
		let t = this.def;
		return this.clone(h(t, { checks: [...t.checks ?? [], ...e.map((e) => typeof e == "function" ? { _zod: {
			check: e,
			def: { check: "custom" },
			onattach: []
		} } : e)] }), { parent: !0 });
	},
	with(...e) {
		return this.check(...e);
	},
	clone(e, t) {
		return x(this, e, t);
	},
	brand() {
		return this;
	},
	register(e, t) {
		return e.add(this, t), this;
	},
	refine(e, t) {
		return this.check(Sc(e, t));
	},
	superRefine(e, t) {
		return this.check(Cc(e, t));
	},
	overwrite(e) {
		return this.check(/* @__PURE__ */ ga(e));
	},
	optional() {
		return ic(this);
	},
	exactOptional() {
		return oc(this);
	},
	nullable() {
		return cc(this);
	},
	nullish() {
		return ic(cc(this));
	},
	nonoptional(e) {
		return mc(this, e);
	},
	array() {
		return F(this);
	},
	or(e) {
		return L([this, e]);
	},
	and(e) {
		return Ys(this, e);
	},
	transform(e) {
		return vc(this, nc(e));
	},
	default(e) {
		return uc(this, e);
	},
	prefault(e) {
		return fc(this, e);
	},
	catch(e) {
		return gc(this, e);
	},
	pipe(e) {
		return vc(this, e);
	},
	readonly() {
		return bc(this);
	},
	describe(e) {
		let t = this.clone();
		return xi.add(t, { description: e }), t;
	},
	meta(...e) {
		if (e.length === 0) return xi.get(this);
		let t = this.clone();
		return xi.add(t, e[0]), t;
	},
	isOptional() {
		return this.safeParse(void 0).success;
	},
	isNullable() {
		return this.safeParse(null).success;
	},
	apply(e, ...t) {
		return t.length === 0 ? e(this) : e(this, ...t);
	},
	get "~standard"() {
		return je(this, "~standard", {
			...Tn(this),
			jsonSchema: {
				input: Ra(this, "input"),
				output: Ra(this, "output")
			}
		});
	},
	set "~standard"(e) {
		Ae(this, "~standard", e);
	},
	parse: function e(t, n) {
		return Xo(this, t, n, { callee: e });
	},
	parseAsync: async function e(t, n) {
		return await Zo(this, t, n, { callee: e });
	},
	safeParse(e, t) {
		return Qo(this, e, t);
	},
	async safeParseAsync(e, t) {
		return $o(this, e, t);
	},
	get spa() {
		return this?.safeParseAsync;
	},
	set spa(e) {
		Ae(this, "spa", e);
	},
	validate(e, t) {
		return ft(this, e, t);
	},
	validateAsync(e, t) {
		return mt(this, e, t);
	},
	encode: function e(t, n) {
		return es(this, t, n, { callee: e });
	},
	decode: function e(t, n) {
		return ts(this, t, n, { callee: e });
	},
	encodeAsync: async function e(t, n) {
		return await ns(this, t, n, { callee: e });
	},
	decodeAsync: async function e(t, n) {
		return await rs(this, t, n, { callee: e });
	},
	safeEncode(e, t) {
		return is(this, e, t);
	},
	safeDecode(e, t) {
		return as(this, e, t);
	},
	async safeEncodeAsync(e, t) {
		return os(this, e, t);
	},
	async safeDecodeAsync(e, t) {
		return ss(this, e, t);
	},
	toJSONSchema(e) {
		return La(this, {})(e);
	},
	get description() {
		return xi.get(this)?.description;
	},
	get _def() {
		return this._zod.def;
	}
}), us = /*@__PURE__*/ w("_ZodString", (e, t) => {
	En.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => eo(e, t, n, r);
}, /*@__PURE__*/ Me({
	format: (e) => Xa(e).format ?? null,
	minLength: (e) => Xa(e).minimum ?? null,
	maxLength: (e) => Xa(e).maximum ?? null
}, {
	regex(...e) {
		return this.check(/* @__PURE__ */ ua(...e));
	},
	includes(...e) {
		return this.check(/* @__PURE__ */ pa(...e));
	},
	startsWith(...e) {
		return this.check(/* @__PURE__ */ ma(...e));
	},
	endsWith(...e) {
		return this.check(/* @__PURE__ */ ha(...e));
	},
	min(...e) {
		return this.check(/* @__PURE__ */ ca(...e));
	},
	max(...e) {
		return this.check(/* @__PURE__ */ sa(...e));
	},
	length(...e) {
		return this.check(/* @__PURE__ */ la(...e));
	},
	nonempty(...e) {
		return this.check(/* @__PURE__ */ ca(1, ...e));
	},
	lowercase(e) {
		return this.check(/* @__PURE__ */ da(e));
	},
	uppercase(e) {
		return this.check(/* @__PURE__ */ fa(e));
	},
	trim() {
		return this.check(/* @__PURE__ */ va());
	},
	normalize(...e) {
		return this.check(/* @__PURE__ */ _a(...e));
	},
	toLowerCase() {
		return this.check(/* @__PURE__ */ ya());
	},
	toUpperCase() {
		return this.check(/* @__PURE__ */ ba());
	},
	slugify() {
		return this.check(/* @__PURE__ */ xa());
	}
})), ds = /*@__PURE__*/ w("ZodString", (e, t) => {
	En.init(e, t), us.init(e, t);
}, {
	email(e) {
		return this.check(/* @__PURE__ */ wi(gs, e));
	},
	url(e) {
		return this.check(/* @__PURE__ */ Ai(ys, e));
	},
	jwt(e) {
		return this.check(/* @__PURE__ */ Gi(Ps, e));
	},
	emoji(e) {
		return this.check(/* @__PURE__ */ ji(bs, e));
	},
	guid(e) {
		return this.check(/* @__PURE__ */ Ti(_s, e));
	},
	uuid(e) {
		return this.check(/* @__PURE__ */ Ei(vs, e));
	},
	uuidv4(e) {
		return this.check(/* @__PURE__ */ Di(vs, e));
	},
	uuidv6(e) {
		return this.check(/* @__PURE__ */ Oi(vs, e));
	},
	uuidv7(e) {
		return this.check(/* @__PURE__ */ ki(vs, e));
	},
	nanoid(e) {
		return this.check(/* @__PURE__ */ Mi(xs, e));
	},
	cuid(e) {
		return this.check(/* @__PURE__ */ Ni(Ss, e));
	},
	cuid2(e) {
		return this.check(/* @__PURE__ */ Pi(Cs, e));
	},
	ulid(e) {
		return this.check(/* @__PURE__ */ Fi(ws, e));
	},
	base64(e) {
		return this.check(/* @__PURE__ */ Hi(js, e));
	},
	base64url(e) {
		return this.check(/* @__PURE__ */ Ui(Ms, e));
	},
	xid(e) {
		return this.check(/* @__PURE__ */ Ii(Ts, e));
	},
	ksuid(e) {
		return this.check(/* @__PURE__ */ Li(Es, e));
	},
	ipv4(e) {
		return this.check(/* @__PURE__ */ Ri(Ds, e));
	},
	ipv6(e) {
		return this.check(/* @__PURE__ */ zi(Os, e));
	},
	cidrv4(e) {
		return this.check(/* @__PURE__ */ Bi(ks, e));
	},
	cidrv6(e) {
		return this.check(/* @__PURE__ */ Vi(As, e));
	},
	e164(e) {
		return this.check(/* @__PURE__ */ Wi(Ns, e));
	},
	datetime(e) {
		return this.check(/* @__PURE__ */ Ki(fs, e));
	},
	date(e) {
		return this.check(/* @__PURE__ */ qi(ps, e));
	},
	time(e) {
		return this.check(/* @__PURE__ */ Ji(ms, e));
	},
	duration(e) {
		return this.check(/* @__PURE__ */ Yi(hs, e));
	}
});
function j(e) {
	return /* @__PURE__ */ Ci(ds, e);
}
var M = /*@__PURE__*/ w("ZodStringFormat", (e, t) => {
	E.init(e, t), us.init(e, t);
}), fs = /*@__PURE__*/ w("ZodISODateTime", (e, t) => {
	Gn.init(e, t), M.init(e, t);
}), ps = /*@__PURE__*/ w("ZodISODate", (e, t) => {
	Kn.init(e, t), M.init(e, t);
}), ms = /*@__PURE__*/ w("ZodISOTime", (e, t) => {
	qn.init(e, t), M.init(e, t);
}), hs = /*@__PURE__*/ w("ZodISODuration", (e, t) => {
	Jn.init(e, t), M.init(e, t);
}), gs = /*@__PURE__*/ w("ZodEmail", (e, t) => {
	kn.init(e, t), M.init(e, t);
}), _s = /*@__PURE__*/ w("ZodGUID", (e, t) => {
	Dn.init(e, t), M.init(e, t);
}), vs = /*@__PURE__*/ w("ZodUUID", (e, t) => {
	On.init(e, t), M.init(e, t);
}), ys = /*@__PURE__*/ w("ZodURL", (e, t) => {
	Ln.init(e, t), M.init(e, t);
}), bs = /*@__PURE__*/ w("ZodEmoji", (e, t) => {
	Rn.init(e, t), M.init(e, t);
}), xs = /*@__PURE__*/ w("ZodNanoID", (e, t) => {
	zn.init(e, t), M.init(e, t);
}), Ss = /*@__PURE__*/ w("ZodCUID", (e, t) => {
	Bn.init(e, t), M.init(e, t);
}), Cs = /*@__PURE__*/ w("ZodCUID2", (e, t) => {
	Vn.init(e, t), M.init(e, t);
}), ws = /*@__PURE__*/ w("ZodULID", (e, t) => {
	Hn.init(e, t), M.init(e, t);
}), Ts = /*@__PURE__*/ w("ZodXID", (e, t) => {
	Un.init(e, t), M.init(e, t);
}), Es = /*@__PURE__*/ w("ZodKSUID", (e, t) => {
	Wn.init(e, t), M.init(e, t);
}), Ds = /*@__PURE__*/ w("ZodIPv4", (e, t) => {
	Yn.init(e, t), M.init(e, t);
}), Os = /*@__PURE__*/ w("ZodIPv6", (e, t) => {
	Qn.init(e, t), M.init(e, t);
}), ks = /*@__PURE__*/ w("ZodCIDRv4", (e, t) => {
	$n.init(e, t), M.init(e, t);
}), As = /*@__PURE__*/ w("ZodCIDRv6", (e, t) => {
	tr.init(e, t), M.init(e, t);
}), js = /*@__PURE__*/ w("ZodBase64", (e, t) => {
	ir.init(e, t), M.init(e, t);
}), Ms = /*@__PURE__*/ w("ZodBase64URL", (e, t) => {
	sr.init(e, t), M.init(e, t);
}), Ns = /*@__PURE__*/ w("ZodE164", (e, t) => {
	cr.init(e, t), M.init(e, t);
}), Ps = /*@__PURE__*/ w("ZodJWT", (e, t) => {
	ur.init(e, t), M.init(e, t);
}), Fs = /*@__PURE__*/ w("ZodNumber", (e, t) => {
	dr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => to(e, t, n, r), e.isFinite = !0;
}, /*@__PURE__*/ Me({
	minValue: (e) => {
		let { minimum: t, exclusiveMinimum: n } = Xa(e);
		return Math.max(t ?? -1e400, n ?? -1e400);
	},
	maxValue: (e) => {
		let { maximum: t, exclusiveMaximum: n } = Xa(e);
		return Math.min(t ?? 1e400, n ?? 1e400);
	},
	isInt: (e) => {
		let { isInt: t, multipleOf: n } = Xa(e);
		return !!t || !!n?.some(Number.isSafeInteger);
	},
	format: (e) => Xa(e).format ?? null
}, {
	gt(e, t) {
		return this.check(/* @__PURE__ */ ia(e, t));
	},
	gte(e, t) {
		return this.check(/* @__PURE__ */ aa(e, t));
	},
	min(e, t) {
		return this.check(/* @__PURE__ */ aa(e, t));
	},
	lt(e, t) {
		return this.check(/* @__PURE__ */ na(e, t));
	},
	lte(e, t) {
		return this.check(/* @__PURE__ */ ra(e, t));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ ra(e, t));
	},
	int(e) {
		return this.check(Ls(e));
	},
	safe(e) {
		return this.check(Ls(e));
	},
	positive(e) {
		return this.check(/* @__PURE__ */ ia(0, e));
	},
	nonnegative(e) {
		return this.check(/* @__PURE__ */ aa(0, e));
	},
	negative(e) {
		return this.check(/* @__PURE__ */ na(0, e));
	},
	nonpositive(e) {
		return this.check(/* @__PURE__ */ ra(0, e));
	},
	multipleOf(e, t) {
		return this.check(/* @__PURE__ */ oa(e, t));
	},
	step(e, t) {
		return this.check(/* @__PURE__ */ oa(e, t));
	},
	finite() {
		return this;
	}
}));
function N(e) {
	return /* @__PURE__ */ Xi(Fs, e);
}
var Is = /*@__PURE__*/ w("ZodNumberFormat", (e, t) => {
	fr.init(e, t), Fs.init(e, t);
});
function Ls(e) {
	return /* @__PURE__ */ Zi(Is, e);
}
var Rs = /*@__PURE__*/ w("ZodBoolean", (e, t) => {
	pr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => no(e, t, n, r);
});
function P(e) {
	return /* @__PURE__ */ Qi(Rs, e);
}
var zs = /*@__PURE__*/ w("ZodAny", (e, t) => {
	mr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function Bs() {
	return /* @__PURE__ */ $i(zs);
}
var Vs = /*@__PURE__*/ w("ZodUnknown", (e, t) => {
	hr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (e, t, n) => void 0;
});
function Hs() {
	return /* @__PURE__ */ ea(Vs);
}
var Us = /*@__PURE__*/ w("ZodNever", (e, t) => {
	gr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => co(e, t, n, r);
});
function Ws(e) {
	return /* @__PURE__ */ ta(Us, e);
}
var Gs = /*@__PURE__*/ w("ZodArray", (e, t) => {
	ls(), br.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => wo(e, t, n, r), e.element = t.element;
}, {
	min(e, t) {
		return this.check(/* @__PURE__ */ ca(e, t));
	},
	nonempty(e) {
		return this.check(/* @__PURE__ */ ca(1, e));
	},
	max(e, t) {
		return this.check(/* @__PURE__ */ sa(e, t));
	},
	length(e, t) {
		return this.check(/* @__PURE__ */ la(e, t));
	},
	unwrap() {
		return this.element;
	}
});
function F(e, t) {
	return /* @__PURE__ */ Sa(Gs, e, t);
}
var Ks = /*@__PURE__*/ w("ZodObject", (e, t) => {
	ls(), Er.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Eo(e, t, n, r), Re(e, "shape", (e) => e._zod.def.shape, !1);
}, {
	keyof() {
		return R(Object.keys(this._zod.def.shape));
	},
	catchall(e) {
		return this.clone(h(this._zod.def, { catchall: e }));
	},
	passthrough() {
		return this.clone(h(this._zod.def, { catchall: Hs() }));
	},
	loose() {
		return this.clone(h(this._zod.def, { catchall: Hs() }));
	},
	strict() {
		return this.clone(h(this._zod.def, { catchall: Ws() }));
	},
	strip() {
		return this.clone(h(this._zod.def, { catchall: void 0 }));
	},
	extend(e) {
		return de(this, e);
	},
	safeExtend(e) {
		return pe(this, e);
	},
	merge(e) {
		return me(this, e);
	},
	pick(e) {
		return ce(this, e);
	},
	omit(e) {
		return ue(this, e);
	},
	partial(...e) {
		return he(rc, this, e[0]);
	},
	exactPartial(...e) {
		return he(ac, this, e[0], "exactPartial");
	},
	required(...e) {
		return ge(pc, this, e[0]);
	}
});
function I(e, t) {
	return new Ks({
		type: "object",
		shape: e ?? {},
		...S(t)
	});
}
var qs = /*@__PURE__*/ w("ZodUnion", (e, t) => {
	Or.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Do(e, t, n, r), e.options = t.options;
});
function L(e, t) {
	return new qs({
		type: "union",
		options: e,
		...S(t)
	});
}
var Js = /*@__PURE__*/ w("ZodIntersection", (e, t) => {
	kr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Oo(e, t, n, r);
});
function Ys(e, t) {
	return new Js({
		type: "intersection",
		left: e,
		right: t
	});
}
var Xs = /*@__PURE__*/ w("ZodRecord", (e, t) => {
	ls(), Mr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => No(e, t, n, r), e.keyType = t.keyType, e.valueType = t.valueType;
});
function Zs(e, t, n) {
	return !t || !t._zod ? new Xs({
		type: "record",
		keyType: j(),
		valueType: e,
		...S(t)
	}) : new Xs({
		type: "record",
		keyType: e,
		valueType: t,
		...S(n)
	});
}
var Qs = /*@__PURE__*/ w("ZodEnum", (e, t) => {
	Nr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => po(e, t, n, r), e.enum = t.entries, e.options = [...e._zod.values];
	let n = new Set(Object.keys(t.entries));
	e.extract = (e, r) => {
		let i = {};
		for (let r of e) if (n.has(r)) i[r] = t.entries[r];
		else throw Error(`Key ${r} not found in enum`);
		return new Qs({
			...t,
			checks: [],
			...S(r),
			entries: i
		});
	}, e.exclude = (e, r) => {
		let i = { ...t.entries };
		for (let t of e) if (n.has(t)) delete i[t];
		else throw Error(`Key ${t} not found in enum`);
		return new Qs({
			...t,
			checks: [],
			...S(r),
			entries: i
		});
	};
});
function R(e, t) {
	return new Qs({
		type: "enum",
		entries: Array.isArray(e) ? Object.fromEntries(e.map((e) => [e, e])) : e,
		...S(t)
	});
}
var $s = /*@__PURE__*/ w("ZodLiteral", (e, t) => {
	Pr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => mo(e, t, n, r), e.values = new Set(t.values), Object.defineProperty(e, "value", { get() {
		if (t.values.length > 1) throw Error("This schema contains multiple valid literal values. Use `.values` instead.");
		return t.values[0];
	} });
});
function ec(e, t) {
	return new $s({
		type: "literal",
		values: Array.isArray(e) ? e : [e],
		...S(t)
	});
}
var tc = /*@__PURE__*/ w("ZodTransform", (e, t) => {
	ls(), Fr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => xo(e, t, n, r), e._zod.parse = (n, r) => {
		if (r.direction === "backward") throw new Ke(e.constructor.name);
		n.addIssue = (r) => {
			if (typeof r == "string") n.issues.push(Oe(r, n.value, t));
			else {
				let t = r;
				t.fatal && (t.continue = !1), t.code ??= "custom", "input" in t || (t.input = n.value), t.inst ??= e, n.issues.push(Oe(t));
			}
		};
		let i = t.transform(n.value, n);
		return i instanceof Promise ? i.then((e) => (n.value = e, n)) : (n.value = i, n);
	};
});
function nc(e) {
	return new tc({
		type: "transform",
		transform: e
	});
}
var rc = /*@__PURE__*/ w("ZodOptional", (e, t) => {
	Lr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Wo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function ic(e) {
	return new rc({
		type: "optional",
		innerType: e
	});
}
var ac = /*@__PURE__*/ w("ZodExactOptional", (e, t) => {
	Rr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Wo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function oc(e) {
	return new ac({
		type: "optional",
		innerType: e
	});
}
var sc = /*@__PURE__*/ w("ZodNullable", (e, t) => {
	zr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Po(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function cc(e) {
	return new sc({
		type: "nullable",
		innerType: e
	});
}
var lc = /*@__PURE__*/ w("ZodDefault", (e, t) => {
	Br.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ro(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeDefault = e.unwrap;
});
function uc(e, t) {
	return new lc({
		type: "default",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : b(t);
		}
	});
}
var dc = /*@__PURE__*/ w("ZodPrefault", (e, t) => {
	Hr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => zo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function fc(e, t) {
	return new dc({
		type: "prefault",
		innerType: e,
		get defaultValue() {
			return typeof t == "function" ? t() : b(t);
		}
	});
}
var pc = /*@__PURE__*/ w("ZodNonOptional", (e, t) => {
	Ur.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Fo(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function mc(e, t) {
	return new pc({
		type: "nonoptional",
		innerType: e,
		...S(t)
	});
}
var hc = /*@__PURE__*/ w("ZodCatch", (e, t) => {
	Kr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Bo(e, t, n, r), e.unwrap = () => e._zod.def.innerType, e.removeCatch = e.unwrap;
});
function gc(e, t) {
	return new hc({
		type: "catch",
		innerType: e,
		catchValue: typeof t == "function" ? t : Be(t)
	});
}
var _c = /*@__PURE__*/ w("ZodPipe", (e, t) => {
	qr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Vo(e, t, n, r), e.in = t.in, e.out = t.out;
});
function vc(e, t) {
	return new _c({
		type: "pipe",
		in: e,
		out: t
	});
}
var yc = /*@__PURE__*/ w("ZodReadonly", (e, t) => {
	Yr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => Ho(e, t, n, r), e.unwrap = () => e._zod.def.innerType;
});
function bc(e) {
	return new yc({
		type: "readonly",
		innerType: e
	});
}
var xc = /*@__PURE__*/ w("ZodCustom", (e, t) => {
	Zr.init(e, t), A.init(e, t), e._zod.processJSONSchema = (t, n, r) => yo(e, t, n, r);
});
function Sc(e, t = {}) {
	return /* @__PURE__ */ Ca(xc, e, t);
}
function Cc(e, t) {
	return /* @__PURE__ */ wa(e, t);
}
// node_modules/@openuidev/lang-core/dist/validation-Bv8wBmzC.mjs
var wc = /* @__PURE__ */ new WeakSet();
function Tc(e) {
	wc.add(e);
}
function Ec(e) {
	return typeof e == "object" && !!e && wc.has(e);
}
function Dc(e) {
	return Tc(e), e;
}
var Oc = /* @__PURE__ */ new WeakMap(), kc = /* @__PURE__ */ new WeakMap();
function Ac(e, t) {
	Oc.set(e, t);
}
var jc = /* @__PURE__ */ new WeakMap();
function Mc(e, t) {
	return jc.set(t, e), t;
}
function Nc(e, t) {
	let n = Oc.get(e);
	n && Oc.set(t, n);
	let r = jc.get(e);
	r && jc.set(t, r);
}
function Pc(e, t) {
	if (typeof e == "object" && e && "_def" in e && !("_zod" in e)) throw Error(`[OpenUI] Component "${t}" was defined with a Zod 3 schema. OpenUI requires Zod 4 schemas. If you're on zod@3.25+, import from "zod/v4" instead of "zod". See: https://zod.dev/v4/versioning`);
}
function Fc(e) {
	return e?._zod?.def;
}
function Ic(e) {
	return Fc(e)?.type;
}
function Lc(e) {
	let t = Ic(e);
	return t === "optional" || t === "default" || t === "nullable";
}
function Rc(e) {
	let t = e, n = Fc(t);
	for (; n?.type === "optional" || n?.type === "default" || n?.type === "nullable";) t = n.innerType, n = Fc(t);
	return t;
}
function zc(e) {
	return Ic(Rc(e)) === "array";
}
function Bc(e) {
	let t = Fc(Rc(e));
	if (t?.type === "array") return t.element ?? t.innerType;
}
function Vc(e) {
	let t = Fc(Rc(e));
	if (t?.type === "enum") {
		if (Array.isArray(t.values)) return t.values;
		if (t.entries && typeof t.entries == "object") return Object.keys(t.entries);
	}
}
function Hc(e, t) {
	try {
		let n = t?.get(e);
		if (n?.id) return n.id;
	} catch {}
	if (typeof e == "object" && e) return Oc.get(e);
}
function Uc(e) {
	let t = Fc(e);
	if (t?.type === "union" && Array.isArray(t.options)) return t.options;
}
function Wc(e) {
	let t = Fc(e);
	if (t?.type === "object" && t.shape && typeof t.shape == "object") return t.shape;
}
function Gc(e, t) {
	let n = Ec(e), r = Kc(Rc(e), t);
	if (r) return n ? `$binding<${r}>` : r;
}
function Kc(e, t) {
	let n = typeof e == "object" && !!e && jc.get(e);
	if (n) return `@${n}`;
	let r = Hc(e, t);
	if (r) return r;
	let i = Uc(e);
	if (i) {
		let e = i.map((e) => Gc(e, t)).filter(Boolean);
		if (e.length > 0) return e.join(" | ");
	}
	if (zc(e)) {
		let n = Bc(e);
		if (!n) return;
		let r = Gc(n, t);
		return r ? Uc(Rc(n)) === void 0 ? `${r}[]` : `(${r})[]` : void 0;
	}
	let a = Ic(e);
	if (a === "string") return "string";
	if (a === "number") return "number";
	if (a === "boolean") return "boolean";
	if (a === "any") return "any";
	if (a === "record") {
		let n = Fc(e);
		return `Record<${Gc(n?.keyType, t) ?? "string"}, ${Gc(n?.valueType, t) ?? "any"}>`;
	}
	let o = Vc(e);
	if (o) return o.map((e) => `"${e}"`).join(" | ");
	if (a === "literal") {
		let t = Fc(e)?.values;
		if (Array.isArray(t) && t.length === 1) {
			let e = t[0];
			return typeof e == "string" ? `"${e}"` : String(e);
		}
	}
	let s = Wc(e);
	return s ? `{${Object.entries(s).map(([e, n]) => {
		let r = Lc(n) ? "?" : "", i = Gc(n, t);
		return i ? `${e}${r}: ${i}` : `${e}${r}`;
	}).join(", ")}}` : "any";
}
function qc(e, t) {
	return Object.entries(e).map(([e, n]) => ({
		name: e,
		isOptional: Lc(n),
		isArray: zc(n),
		typeAnnotation: Gc(n, t)
	}));
}
function Jc(e, t) {
	return `${e}(${t.map((e) => e.typeAnnotation ? e.isOptional ? `${e.name}?: ${e.typeAnnotation}` : `${e.name}: ${e.typeAnnotation}` : e.isArray ? e.isOptional ? `[${e.name}]?` : `[${e.name}]` : e.isOptional ? `${e.name}?` : e.name).join(", ")})`;
}
function Yc(e, t, n, r) {
	let i = Jc(e, qc(t._zod.def.shape, r)), a = n && Gc(n, r);
	return a ? `${i} → ${a}` : i;
}
function Xc(e, t) {
	if (Pc(e, t), e?._zod?.def.type !== "object") throw Error(`[OpenUI] "${t}" params must be a z.object().`);
}
function z(e) {
	return Xc(e.params, e.name), e.returns && Pc(e.returns, e.name), e;
}
function Zc(e) {
	Xc(e.params, e.name);
	let t = I({
		type: ec(e.name),
		params: e.params
	});
	return {
		...e,
		ref: Mc(e.name, t)
	};
}
function Qc(e, t) {
	if (!t || e == null) return;
	if (!t.includes(".")) return e[t];
	let n = e;
	for (let e of t.split(".")) {
		if (n == null) return;
		n = n[e];
	}
	return n;
}
function B(e) {
	if (typeof e == "number") return e;
	if (typeof e == "string") {
		let t = Number(e);
		return isNaN(t) ? 0 : t;
	}
	return typeof e == "boolean" ? +!!e : 0;
}
var $c = (e) => e.reduce((e, t) => e + B(t), 0), el = (e, t) => Array.isArray(e) ? e.map((e) => el(e, t)) : t(B(e)), tl = () => L([N(), F(N())]), nl = () => F(Bs()), rl = () => I({ numbers: F(N()) }), il = [
	z({
		name: "Count",
		description: "Returns array length",
		params: I({ array: nl() }),
		returns: N(),
		fn: ({ array: e }) => Array.isArray(e) ? e.length : 0
	}),
	z({
		name: "First",
		description: "Returns first element of array",
		params: I({ array: nl() }),
		returns: Bs(),
		fn: ({ array: e }) => Array.isArray(e) ? e[0] ?? null : null
	}),
	z({
		name: "Last",
		description: "Returns last element of array",
		params: I({ array: nl() }),
		returns: Bs(),
		fn: ({ array: e }) => Array.isArray(e) ? e[e.length - 1] ?? null : null
	}),
	z({
		name: "Sum",
		description: "Sum of numeric array",
		params: rl(),
		returns: N(),
		fn: ({ numbers: e }) => Array.isArray(e) ? $c(e) : 0
	}),
	z({
		name: "Avg",
		description: "Average of numeric array",
		params: rl(),
		returns: N(),
		fn: ({ numbers: e }) => Array.isArray(e) && e.length ? $c(e) / e.length : 0
	}),
	z({
		name: "Min",
		description: "Minimum value in array",
		params: rl(),
		returns: N(),
		fn: ({ numbers: e }) => Array.isArray(e) && e.length ? e.reduce((e, t) => Math.min(e, B(t)), B(e[0])) : 0
	}),
	z({
		name: "Max",
		description: "Maximum value in array",
		params: rl(),
		returns: N(),
		fn: ({ numbers: e }) => Array.isArray(e) && e.length ? e.reduce((e, t) => Math.max(e, B(t)), B(e[0])) : 0
	}),
	z({
		name: "Sort",
		description: "Sort array by field. Direction: \"asc\" (default) or \"desc\"",
		params: I({
			array: nl(),
			field: j(),
			direction: R(["asc", "desc"]).optional()
		}),
		returns: nl(),
		fn: ({ array: e, field: t, direction: n }) => {
			if (!Array.isArray(e)) return e;
			let r = String(t ?? ""), i = String(n ?? "asc") === "desc";
			return [...e].sort((e, t) => {
				let n = r ? Qc(e, r) : e, a = r ? Qc(t, r) : t, o = typeof n == "number" || typeof n == "string" && !isNaN(Number(n)) && n !== "", s = typeof a == "number" || typeof a == "string" && !isNaN(Number(a)) && a !== "";
				if (o && s) {
					let e = B(n) - B(a);
					return i ? -e : e;
				}
				let c = String(n ?? "").localeCompare(String(a ?? ""));
				return i ? -c : c;
			});
		}
	}),
	z({
		name: "Filter",
		description: "Filter array by field value",
		params: I({
			array: nl(),
			field: j(),
			operator: R([
				"==",
				"!=",
				">",
				"<",
				">=",
				"<=",
				"contains"
			]),
			value: Bs()
		}),
		returns: nl(),
		fn: ({ array: e, field: t, operator: n, value: r }) => {
			if (!Array.isArray(e)) return [];
			let i = String(t ?? ""), a = String(n ?? "==");
			return e.filter((e) => {
				let t = i ? Qc(e, i) : e;
				switch (a) {
					case "==": return t == r;
					case "!=": return t != r;
					case ">": return B(t) > B(r);
					case "<": return B(t) < B(r);
					case ">=": return B(t) >= B(r);
					case "<=": return B(t) <= B(r);
					case "contains": return String(t ?? "").includes(String(r ?? ""));
					default: return !1;
				}
			});
		}
	}),
	z({
		name: "Round",
		description: "Round to N decimal places (default 0)",
		params: I({
			number: tl(),
			decimals: N().optional()
		}),
		returns: tl(),
		fn: ({ number: e, decimals: t }) => {
			let n = 10 ** (t == null ? 0 : B(t));
			return el(e, (e) => Math.round(e * n) / n);
		}
	}),
	z({
		name: "Abs",
		description: "Absolute value",
		params: I({ number: tl() }),
		returns: tl(),
		fn: ({ number: e }) => el(e, Math.abs)
	}),
	z({
		name: "Floor",
		description: "Round down to nearest integer",
		params: I({ number: tl() }),
		returns: tl(),
		fn: ({ number: e }) => el(e, Math.floor)
	}),
	z({
		name: "Ceil",
		description: "Round up to nearest integer",
		params: I({ number: tl() }),
		returns: tl(),
		fn: ({ number: e }) => el(e, Math.ceil)
	}),
	{
		name: "Each",
		description: "Evaluate template for each element. varName is the loop variable — use it ONLY inside the template expression (inline). Do NOT create a separate statement for the template.",
		params: I({
			array: nl(),
			varName: j(),
			template: Bs()
		}),
		lazy: !0
	}
], al = Object.fromEntries(il.map((e) => [e.name, e])), ol = {
	Run: "run",
	ToAssistant: "continue_conversation",
	OpenUrl: "open_url",
	Set: "set",
	Reset: "reset"
};
function sl(e) {
	let t = Bs();
	return Ac(t, e), t;
}
var cl = () => I({
	type: ec("open_url"),
	url: j()
}), ll = () => I({
	type: ec("continue_conversation"),
	context: j().optional()
}), ul = L([
	cl(),
	ll(),
	I({
		type: j(),
		params: Zs(j(), Bs()).optional()
	})
]);
Ac(ul, "ActionExpression");
function dl() {
	return ul;
}
var fl = {
	OpenUrl: { ref: Mc("OpenUrl", cl()) },
	ToAssistant: { ref: Mc("ToAssistant", ll()) }
}, pl = {
	ActionExpression: ul,
	OpenUrl: fl.OpenUrl.ref,
	ToAssistant: fl.ToAssistant.ref
}, ml = [
	{
		...Zc({
			name: "Run",
			description: "Execute a Mutation or re-fetch a Query (ref must be a declared Query/Mutation)",
			params: I({ ref: sl("Query | Mutation") })
		}),
		lazy: !0
	},
	{
		...Zc({
			name: "ToAssistant",
			description: "Send a message to the assistant (for conversational buttons like \"Tell me more\", \"Explain this\"). The optional context is any value (object, array, string, number) passed to the assistant as hidden data, e.g. @ToAssistant(\"Show details\", {orderId: 42})",
			params: I({
				message: j(),
				context: Bs().optional()
			})
		}),
		ref: fl.ToAssistant.ref,
		step: ({ message: e, context: t }) => ({
			type: ol.ToAssistant,
			message: String(e ?? ""),
			context: t ?? void 0
		})
	},
	{
		...Zc({
			name: "OpenUrl",
			description: "Navigate to a URL",
			params: I({ url: j() })
		}),
		ref: fl.OpenUrl.ref,
		step: ({ url: e }) => ({
			type: ol.OpenUrl,
			url: String(e ?? "")
		})
	},
	{
		...Zc({
			name: "Set",
			description: "Set a $variable to a specific value",
			params: I({
				variable: sl("$variable"),
				value: Bs()
			})
		}),
		lazy: !0
	},
	{
		...Zc({
			name: "Reset",
			description: "Reset $variables to their declared defaults; pass several to reset each (e.g. @Reset($title, $priority) restores $title=\"\" and $priority=\"medium\")",
			params: I({ variable: sl("$variable") })
		}),
		lazy: !0
	}
], hl = Object.fromEntries(ml.map((e) => [e.name, e])), gl = (e, t) => ({
	kind: e,
	params: Object.keys(t.params.shape).map((e) => ({
		name: e,
		required: !1
	})),
	builtin: !0,
	...t.lazy ? { lazy: !0 } : {}
}), _l = new Map([
	...il.map((e) => [e.name, gl("function", e)]),
	...ml.map((e) => [e.name, gl("action", e)]),
	["Action", {
		kind: "action",
		params: [{
			name: "steps",
			required: !0
		}],
		builtin: !0,
		lazy: !0
	}]
]);
function vl(e) {
	return e?.callDefs ?? _l;
}
function yl(e) {
	return _l.has(e);
}
function bl(e, t) {
	return _l.get(e)?.kind === "action" || !!t && Object.prototype.hasOwnProperty.call(t, e);
}
var xl = {
	Query: "Query",
	Mutation: "Mutation"
};
function Sl(e) {
	return e in xl;
}
var Cl = "]]>openui:", wl = /^\]\]>openui:([a-z]+)(?:\?(.*))?$/, Tl = /([^\n])(?=\]\]>openui:content(?:\?|\r?\n|$))/g, El = /[^\n](\]\]>[a-z:]*)$/, Dl = (e) => {
	try {
		return decodeURIComponent(e.replace(/\+/g, " "));
	} catch {
		return e;
	}
};
function Ol(e = "") {
	let t = {};
	for (let n of e.split("&")) {
		let e = n.indexOf("="), r = Dl(e === -1 ? n : n.slice(0, e));
		r && (t[r] = e === -1 ? "" : Dl(n.slice(e + 1)));
	}
	return t;
}
function kl(e, { streaming: t } = {}) {
	if (!e.includes("]]>")) {
		let n = e.lastIndexOf("\n"), r = e.slice(n + 1);
		return {
			content: t && r !== "" && Cl.startsWith(r) ? e.slice(0, Math.max(n, 0)).replace(/\r$/, "") : e,
			context: null,
			attributes: {},
			end: !1
		};
	}
	let n = e.replace(Tl, "$1\n"), r = t ? El.exec(n) : null;
	r && `${Cl}content`.startsWith(r[1]) && (n = n.slice(0, r.index + 1));
	let i = n.split("\n"), a = i[i.length - 1], o = t && a !== "" && (a.startsWith(Cl) || Cl.startsWith(a));
	o && i.pop();
	let s = [{
		kind: null,
		attributes: {},
		lines: []
	}], c = () => {
		let e = s[s.length - 1].lines;
		e.length && (e[e.length - 1] = e[e.length - 1].replace(/\r$/, ""));
	}, l = -1;
	for (let [e, t] of i.entries()) {
		let n = wl.exec(t.replace(/\r$/, ""));
		if (!n) s[s.length - 1].lines.push(t);
		else if (c(), n[1] === "end") {
			if (l = s.length - 1, e === i.length - 2 && i[e + 1] === "") break;
		} else s.push({
			kind: n[1],
			attributes: Ol(n[2]),
			lines: []
		});
	}
	o && c();
	let u = s.map((e) => e.kind), d = Math.max(0, u.lastIndexOf("content")), f = u.lastIndexOf("context"), p = f > d ? s[f].lines.join("\n") : null;
	try {
		typeof p == "string" && (p = JSON.parse(p));
	} catch {}
	let m = s[d], h = l >= d;
	return {
		content: m.lines.join("\n"),
		context: p,
		attributes: m.attributes,
		end: h
	};
}
function Al(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return !1;
	let t = e;
	return t.type === "element" && typeof t.typeName == "string" && typeof t.props == "object" && t.props !== null && typeof t.partial == "boolean";
}
var jl = /* @__PURE__ */ function(e) {
	return e.ContinueConversation = "continue_conversation", e.OpenUrl = "open_url", e;
}({});
function Ml(e) {
	switch (e.k) {
		case "StateRef":
		case "RuntimeRef":
		case "BinOp":
		case "UnaryOp":
		case "Ternary":
		case "Member":
		case "Index":
		case "Assign": return !0;
		default: return !1;
	}
}
var Nl = /* @__PURE__ */ new Set([
	"Comp",
	"Ref",
	"StateRef",
	"RuntimeRef",
	"BinOp",
	"UnaryOp",
	"Ternary",
	"Member",
	"Index",
	"Assign",
	"Str",
	"Num",
	"Bool",
	"Null",
	"Arr",
	"Obj",
	"Ph"
]);
function Pl(e) {
	return !e || typeof e != "object" || Array.isArray(e) ? !1 : Nl.has(e.k);
}
function Fl(e, t) {
	let n = (e) => {
		switch (t(e), e.k) {
			case "Comp":
				e.args.forEach(n), Object.values(e.mappedProps ?? {}).forEach(n);
				break;
			case "Arr":
				e.els.forEach(n);
				break;
			case "Obj":
				e.entries.forEach(([, e]) => n(e));
				break;
			case "BinOp":
				n(e.left), n(e.right);
				break;
			case "UnaryOp":
				n(e.operand);
				break;
			case "Ternary":
				n(e.cond), n(e.then), n(e.else);
				break;
			case "Member":
				n(e.obj);
				break;
			case "Index":
				n(e.obj), n(e.index);
				break;
			case "Assign": n(e.value);
		}
	};
	n(e);
}
function Il(e) {
	return e == null ? { k: "Null" } : typeof e == "string" ? {
		k: "Str",
		v: e
	} : typeof e == "number" ? {
		k: "Num",
		v: e
	} : typeof e == "boolean" ? {
		k: "Bool",
		v: e
	} : Array.isArray(e) ? {
		k: "Arr",
		els: e.map(Il)
	} : typeof e == "object" ? {
		k: "Obj",
		entries: Object.entries(e).map(([e, t]) => [e, Il(t)])
	} : { k: "Null" };
}
function Ll(e) {
	switch (e.k) {
		case "Str":
		case "Num":
		case "Bool": return { v: e.v };
		case "Null": return { v: null };
		case "Arr": {
			let t = [];
			for (let n of e.els) {
				let e = Ll(n);
				if (!e) return;
				t.push(e.v);
			}
			return { v: t };
		}
		case "Obj": {
			let t = {};
			for (let [n, r] of e.entries) {
				let e = Ll(r);
				if (!e) return;
				t[n] = e.v;
			}
			return { v: t };
		}
		default: return;
	}
}
var Rl = [
	"string",
	"number",
	"boolean"
], zl = {}, Bl = [];
function Vl(e) {
	return Array.isArray(e) ? "array" : typeof e;
}
function Hl(e) {
	return typeof e.$ref == "string" ? e.$ref.split("/").pop() : void 0;
}
function Ul(e) {
	return "$ref" in e || "anyOf" in e || "oneOf" in e || "allOf" in e;
}
function Wl(e) {
	if (Array.isArray(e.enum)) return { enumValues: e.enum };
	if ("const" in e) return { enumValues: [e.const] };
	switch (e.type) {
		case "string": return { expectedType: "string" };
		case "number":
		case "integer": return { expectedType: "number" };
		case "boolean": return { expectedType: "boolean" };
		default: return {};
	}
}
function Gl(e) {
	if (e && typeof e == "object" && !Array.isArray(e)) return e.default;
}
function Kl(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return;
	let t = e, n = Hl(t);
	if (n) return n;
	let r = Wl(t);
	return r.enumValues ? r.enumValues.map((e) => JSON.stringify(e)).join("|") : r.expectedType ? r.expectedType : typeof t.type == "string" ? t.type : void 0;
}
function ql(e, t) {
	return `${e}(${t.map((e) => {
		let t = Kl(e.schema), n = e.required ? `${e.name}*` : e.name;
		return t ? `${n}: ${t}` : n;
	}).join(", ")})`;
}
function Jl(e, t) {
	let n = typeof e;
	return t.enumValues ? !Rl.includes(n) || t.enumValues.includes(e) ? null : {
		expected: `one of [${t.enumValues.map((e) => JSON.stringify(e)).join(", ")}]`,
		actual: JSON.stringify(e)
	} : t.expectedType && t.expectedType !== n ? {
		expected: t.expectedType,
		actual: Vl(e)
	} : null;
}
function Yl(e, t, n) {
	switch (n.code) {
		case "type-mismatch": return `field "${t}" expects ${n.expected} but got ${n.actual}`;
		case "missing-required": return `missing required field "${t}"${n.signature ? ` — signature: ${n.signature}` : ""}`;
		case "null-required": return `required field "${t}" cannot be null${n.signature ? ` — signature: ${n.signature}` : ""}`;
		case "unknown-component": return `Unknown component "${e}" — not found in catalog or builtins${n.available?.length ? `. Available components: ${n.available.join(", ")}` : ""}`;
		case "inline-reserved": return `${e}() must be declared as a top-level statement, not used inline as a value`;
		case "excess-args": return `${e} takes ${n.declared} arg(s), got ${n.got} (${n.got - n.declared} excess dropped)`;
		case "unknown-function": return `Unknown function "@${e}": not a built-in or action step. The call evaluates to null`;
		case "query-cycle": return `Queries ${n.cycle.join(", ")} read each other's results, so none of them can run first. They do not run`;
		case "no-root": return n.reason === "not-component" ? "root does not evaluate to a component" : n.reason === "fallback" ? `No root statement. Rendering the first statement that calls the root component ${e}` : e ? `No root statement, and no statement calls the root component ${e}` : "No root statement";
	}
}
function V(e, t, n, r) {
	e.errors.push({
		code: r.code,
		component: t,
		path: n,
		message: Yl(t, n, r),
		statementId: e.currentStatementId,
		...r.code === "no-root" && r.reason === "fallback" && { severity: "warning" }
	});
}
var H = Symbol("invalid");
function Xl(e, t) {
	return t === void 0 ? e ? H : void 0 : t;
}
function Zl(e, t, n, r, i) {
	return Ul(t) ? !1 : typeof t.type == "string" || Array.isArray(t.enum) || "const" in t ? (V(i, n, r, {
		code: "type-mismatch",
		expected: typeof t.type == "string" ? t.type : "a literal value",
		actual: `component "${e.typeName}"`
	}), !0) : !1;
}
function Ql(e) {
	return (e.anyOf ?? e.oneOf ?? [e]).map(Hl);
}
function $l(e, t) {
	let n = Ql(e);
	return n.length > 0 && n.every((e) => e !== void 0 && t.cat?.has(e));
}
function eu(e, t, n, r, i) {
	if (typeof e != "object" || Array.isArray(e)) return V(i, n, r, {
		code: "type-mismatch",
		expected: "object",
		actual: Vl(e)
	}), H;
	let a = e, o, s = t.properties && typeof t.properties == "object" ? t.properties : zl, c = Array.isArray(t.required) ? t.required : Bl, l = !1;
	if (!i.partial) for (let e of c) {
		let t = e in a;
		if (!t || a[e] == null) {
			let c = Gl(s[e]);
			if (c !== void 0) {
				(o ??= { ...a })[e] = c;
				continue;
			}
			V(i, n, `${r}/${e}`, { code: t ? "null-required" : "missing-required" }), l = !0;
		}
	}
	for (let e of Object.keys(s)) {
		if (!(e in a)) continue;
		let t = s[e], u = ru(a[e], t, n, `${r}/${e}`, i);
		u === H && (u = Xl(c.includes(e), Gl(t)), u === H) ? l = !0 : u !== a[e] && (o ??= { ...a }, u === void 0 ? delete o[e] : o[e] = u);
	}
	return l ? H : o ?? a;
}
function tu(e, t, n, r, i) {
	if (!Array.isArray(e)) return V(i, n, r, {
		code: "type-mismatch",
		expected: "array",
		actual: Vl(e)
	}), H;
	let a = t.items;
	if (!a || typeof a != "object" || Array.isArray(a)) return e;
	let o;
	for (let t = 0; t < e.length; t++) {
		let s = ru(e[t], a, n, `${r}/${t}`, i);
		s !== e[t] && !o && (o = e.slice(0, t)), o && s !== H && o.push(s);
	}
	return o ?? e;
}
function nu(e, t, n, r, i) {
	let a = Wl(t);
	if (a.expectedType == null && a.enumValues == null || a.enumValues && i.partial) return !1;
	let o = Jl(e, a);
	return o ? (V(i, n, r, {
		code: "type-mismatch",
		...o
	}), !0) : !1;
}
function ru(e, t, n, r, i) {
	if (!t || typeof t != "object" || Array.isArray(t)) return e;
	let a = t;
	if (e == null || Pl(e)) return e;
	if (Al(e)) return Zl(e, a, n, r, i) ? H : e;
	if (Ul(a)) return $l(a, i) ? (V(i, n, r, {
		code: "type-mismatch",
		expected: Ql(a).join(" | "),
		actual: Array.isArray(e) ? "array" : typeof e == "object" ? "plain object" : typeof e
	}), H) : e;
	let o = a.type;
	return o === "object" ? eu(e, a, n, r, i) : o === "array" ? tu(e, a, n, r, i) : nu(e, a, n, r, i) ? H : e;
}
function iu(e) {
	if (typeof e != "object" || !e) return !1;
	if (Pl(e)) return !0;
	if (Array.isArray(e)) return e.some(iu);
	if (Al(e)) return e.hasDynamicProps ?? Object.values(e.props).some(iu);
	let t = e;
	return Array.isArray(t.steps) ? !0 : Object.values(t).some(iu);
}
function au(e, t) {
	return e.statementId === void 0 || e.statementId === t ? (e.statementId = t, e) : {
		...e,
		statementId: t
	};
}
function ou(e, t, n) {
	if (t.visited.has(e) || !t.syms.has(e)) return t.unres.push(e), n === "expr" ? {
		k: "Ph",
		n: e
	} : null;
	let r = t.syms.get(e);
	if (t.unreached?.delete(e), r.k === "Comp" && Sl(r.name)) return {
		k: "RuntimeRef",
		n: e,
		refType: r.name === xl.Mutation ? "mutation" : "query"
	};
	let i = `${n}:${e}`, a = t.memo ??= /* @__PURE__ */ new Map();
	if (a.has(i)) return a.get(i);
	t.visited.add(e);
	try {
		return su(t, e, () => {
			let o = t.unres.length, s = n === "value" ? mu(r, t) : pu(r, t);
			return n === "value" && Al(s) && (s = au(s, e)), t.unres.length === o && a.set(i, s), s;
		});
	} finally {
		t.visited.delete(e);
	}
}
function su(e, t, n) {
	let r = e.currentStatementId;
	e.currentStatementId = t;
	try {
		return n();
	} finally {
		e.currentStatementId = r;
	}
}
function cu(e, t) {
	return vl(t.cat).has(e) || Sl(e);
}
function lu(e, t) {
	let n = {};
	for (let r = 0; r < t.length && r < e.length; r++) n[t[r].name] = e[r];
	return n;
}
function uu(e, t, n, r) {
	let { params: i } = n;
	t.length > i.length && V(r, e, "", {
		code: "excess-args",
		declared: i.length,
		got: t.length
	});
	let a = lu(t, i), o = !1, s = r.errors.length;
	for (let t of i) {
		let n = a[t.name], s = n ? Ll(n) : { v: void 0 };
		if (!s) continue;
		if (s.v == null) {
			if (!t.required || t.defaultValue !== void 0) continue;
			V(r, e, `/${t.name}`, {
				code: n ? "null-required" : "missing-required",
				signature: ql(e, i)
			}), o = !0;
			continue;
		}
		let c = ru(s.v, t.schema, e, `/${t.name}`, r);
		c === H && (c = Xl(t.required, t.defaultValue)), c === H ? o = !0 : c === void 0 ? delete a[t.name] : c !== s.v && (a[t.name] = Il(c));
	}
	return n.kind === "action" && r.errors.length > s && (o = !0), o ? null : a;
}
function du(e, t, n) {
	let r = e.args.map(n), i = vl(t.cat).get(e.name);
	if (!i || i.lazy) return {
		...e,
		args: r
	};
	let a = i.builtin ? lu(r, i.params) : uu(e.name, r, i, t);
	return a ? {
		...e,
		args: r,
		mappedProps: a
	} : i.kind === "action" ? {
		k: "Comp",
		name: "Action",
		args: [{
			k: "Arr",
			els: []
		}]
	} : { k: "Null" };
}
function fu(e, t, n) {
	let r = vl(t.cat).get(e.name);
	if (r?.kind !== "function" || !r.lazy || e.args.length < 3) return null;
	let i = e.args[1], a = i.k === "Ref" ? i.n : i.k === "Str" ? i.v : null;
	if (!a) return null;
	let o = new Set(n);
	o.add(a);
	let s = e.args.map((e, n) => n === 1 ? e : U(e, t, o));
	return {
		...e,
		args: s
	};
}
function U(e, t, n) {
	switch (e.k) {
		case "Ref": return n.has(e.n) ? e : ou(e.n, t, "expr");
		case "Ph": return e;
		case "Comp": {
			if (e.fn && !cu(e.name, t)) return V(t, e.name, "", { code: "unknown-function" }), { k: "Null" };
			let r = fu(e, t, n);
			if (r) return r;
			if (cu(e.name, t)) return du(e, t, (e) => U(e, t, n));
			let i = e.args.map((e) => U(e, t, n)), a = t.cat?.get(e.name);
			if (a) {
				let t = {};
				for (let e = 0; e < a.params.length && e < i.length; e++) t[a.params[e].name] = i[e];
				return {
					...e,
					args: i,
					mappedProps: t
				};
			}
			return V(t, e.name, "", {
				code: "unknown-component",
				available: t.cat && [...t.cat.keys()]
			}), {
				...e,
				args: i
			};
		}
		case "Arr": return {
			...e,
			els: e.els.map((e) => U(e, t, n))
		};
		case "Obj": return {
			...e,
			entries: e.entries.map(([e, r]) => [e, U(r, t, n)])
		};
		case "BinOp": return {
			...e,
			left: U(e.left, t, n),
			right: U(e.right, t, n)
		};
		case "UnaryOp": return {
			...e,
			operand: U(e.operand, t, n)
		};
		case "Ternary": return {
			...e,
			cond: U(e.cond, t, n),
			then: U(e.then, t, n),
			else: U(e.else, t, n)
		};
		case "Member": return {
			...e,
			obj: U(e.obj, t, n)
		};
		case "Index": return {
			...e,
			obj: U(e.obj, t, n),
			index: U(e.index, t, n)
		};
		case "Assign": return {
			...e,
			value: U(e.value, t, n)
		};
		default: return e;
	}
}
function pu(e, t) {
	return U(e, t, /* @__PURE__ */ new Set());
}
function mu(e, t) {
	switch (e.k) {
		case "Ref": return ou(e.n, t, "value");
		case "Str":
		case "Num":
		case "Bool": return e.v;
		case "Null":
		case "Ph": return null;
		case "Arr": {
			let n = [];
			for (let r of e.els) {
				if (r.k === "Ph") continue;
				let e = mu(r, t);
				(e !== null || r.k !== "Comp" && r.k !== "Ref") && n.push(e);
			}
			return n;
		}
		case "Obj": {
			let n = {};
			for (let [r, i] of e.entries) n[r] = mu(i, t);
			return n;
		}
		case "Comp": {
			let { name: n, args: r } = e;
			if (e.fn && !cu(n, t)) return V(t, n, "", { code: "unknown-function" }), null;
			if (Sl(n)) return V(t, n, "", { code: "inline-reserved" }), null;
			if (cu(n, t)) return fu(e, t, /* @__PURE__ */ new Set()) || du(e, t, (e) => pu(e, t));
			let i = t.cat?.get(n), a = {};
			if (i) {
				let e = !1;
				for (let o = 0; o < i.params.length && o < r.length; o++) {
					let s = i.params[o], c = mu(r[o], t);
					if (a[s.name] = c, s.schema === void 0) continue;
					let l = ru(c, s.schema, n, `/${s.name}`, t);
					l === H && (l = Xl(s.required, s.defaultValue), l === H ? e = !0 : l === void 0 && delete a[s.name]), l !== H && l !== void 0 && (a[s.name] = l);
				}
				r.length > i.params.length && V(t, n, "", {
					code: "excess-args",
					declared: i.params.length,
					got: r.length
				});
				let o = i.params.filter((e) => e.required && (!(e.name in a) || a[e.name] === null));
				if (o.length) {
					let e = o.filter((e) => e.defaultValue === void 0 || (a[e.name] = e.defaultValue, !1));
					if (e.length) {
						for (let r of e) V(t, n, `/${r.name}`, {
							code: r.name in a ? "null-required" : "missing-required",
							signature: ql(n, i.params)
						});
						return null;
					}
				}
				if (e) return null;
			} else return V(t, n, "", {
				code: "unknown-component",
				available: t.cat && [...t.cat.keys()]
			}), null;
			let o = Object.values(a).some((e) => iu(e));
			return {
				type: "element",
				typeName: n,
				props: a,
				partial: t.partial,
				hasDynamicProps: o,
				...e.componentId ? { componentId: e.componentId } : {}
			};
		}
		default: return Ml(e) ? pu(e, t) : e;
	}
}
function hu(e, t, n, r, i) {
	let a = gu(e, t, n, r, i);
	return Tu(a) ? Ou(a) : a;
}
function gu(e, t, n, r, i) {
	if (typeof e != "object" || !e) return e;
	if (_u(e)) return r && Ec(r) ? e : t.getState(e.target) ?? null;
	if (Pl(e)) {
		if (e.k === "StateRef" && r && Ec(r)) return {
			__reactive: "assign",
			target: e.n,
			expr: {
				k: "StateRef",
				n: "$value"
			}
		};
		let a = W(e, t, n);
		return Al(a) ? i.recurseElement(a) : Array.isArray(a) ? a.map((e) => Al(e) ? i.recurseElement(e) : e) : _u(a) && !(r && Ec(r)) ? t.getState(a.target) ?? null : a;
	}
	if (typeof e == "string" && r && Ec(r)) return e;
	if (Array.isArray(e)) return e.map((e) => i.recurse(e, r));
	if (Al(e)) return i.recurseElement(e);
	if (Tu(e)) return e;
	let a = e, o = !1;
	for (let e of Object.values(a)) if (typeof e == "object" && e) {
		o = !0;
		break;
	}
	if (o) {
		let e = {};
		for (let [t, n] of Object.entries(a)) e[t] = i.recurse(n, r);
		return e;
	}
	return e;
}
function _u(e) {
	return typeof e == "object" && !!e && e.__reactive === "assign";
}
function W(e, t, n) {
	switch (e.k) {
		case "Str":
		case "Num":
		case "Bool": return e.v;
		case "Null":
		case "Ph": return null;
		case "StateRef": return t.extraScope?.[e.n] ?? t.getState(e.n);
		case "Ref":
		case "RuntimeRef": return t.resolveRef(e.n);
		case "Arr": return e.els.map((e) => W(e, t));
		case "Obj": return Object.fromEntries(e.entries.map(([e, n]) => [e, W(n, t)]));
		case "Comp": {
			let r = al[e.name];
			if (r) return r.lazy ? Nu(e.name, e.args, t, n) : r.fn(bu(e, t));
			if (bl(e.name)) return ku(e, t);
			let i = t.functions;
			if (i && Object.prototype.hasOwnProperty.call(i, e.name)) return wu(e.name, i[e.name], e, t);
			let a = t.actions;
			if (a && Object.prototype.hasOwnProperty.call(a, e.name)) {
				let n = a[e.name], r = xu(e, t, n.params);
				if (Cu(r, n.params)) return { steps: [] };
				let i = Su(r, n.params, e.name, "", t, !0);
				if (i === H) return { steps: [] };
				let o = {
					type: "custom_action",
					name: e.name,
					params: i
				};
				return Du.add(o), { steps: [o] };
			}
			if (e.mappedProps) {
				let r = n?.library.components[e.name], i = {};
				for (let [a, o] of Object.entries(e.mappedProps)) {
					let e = r?.props?.shape?.[a];
					i[a] = o.k === "StateRef" && e && Ec(e) ? {
						__reactive: "assign",
						target: o.n,
						expr: {
							k: "StateRef",
							n: "$value"
						}
					} : o.k === "StateRef" ? n ? t.getState(o.n) : o : W(o, t, n);
				}
				let a = {
					type: "element",
					typeName: e.name,
					props: i,
					partial: !1,
					hasDynamicProps: !0,
					...e.componentId ? { componentId: e.componentId } : {}
				};
				if (n) for (let [e, r] of Object.entries(i)) Al(r) ? i[e] = vu(r, t, n) : Array.isArray(r) && (i[e] = r.map((e) => Al(e) ? vu(e, t, n) : e));
				return a;
			}
			return console.warn(`[openui] Unexpected unmapped Comp node: ${e.name}`), null;
		}
		case "BinOp": {
			if (e.op === "&&") return W(e.left, t) && W(e.right, t);
			if (e.op === "||") return W(e.left, t) || W(e.right, t);
			let n = W(e.left, t), r = W(e.right, t);
			switch (e.op) {
				case "+": return typeof n == "string" || typeof r == "string" ? String(n ?? "") + String(r ?? "") : B(n) + B(r);
				case "-": return B(n) - B(r);
				case "*": return B(n) * B(r);
				case "/": return B(r) === 0 ? 0 : B(n) / B(r);
				case "%": return B(r) === 0 ? 0 : B(n) % B(r);
				case "==": return n == r;
				case "!=": return n != r;
				case ">": return B(n) > B(r);
				case "<": return B(n) < B(r);
				case ">=": return B(n) >= B(r);
				case "<=": return B(n) <= B(r);
				default: return null;
			}
		}
		case "UnaryOp": return e.op === "!" ? !W(e.operand, t) : e.op === "-" ? -B(W(e.operand, t)) : null;
		case "Ternary": return W(e.cond, t) ? W(e.then, t) : W(e.else, t);
		case "Member": {
			let n = W(e.obj, t);
			return n == null ? null : Array.isArray(n) ? e.field === "length" ? n.length : n.map((t) => t?.[e.field] ?? null) : n[e.field];
		}
		case "Index": {
			let n = W(e.obj, t), r = W(e.index, t);
			return n == null || r == null ? null : Array.isArray(n) ? n[B(r)] : n[String(r)];
		}
		case "Assign": return {
			__reactive: "assign",
			target: e.target,
			expr: e.value
		};
	}
}
function vu(e, t, n) {
	if (e.hasDynamicProps === !1) return e;
	let r = n.library.components[e.typeName], i = {};
	for (let [a, o] of Object.entries(e.props)) i[a] = yu(o, t, n, r?.props?.shape?.[a]);
	return {
		...e,
		props: i
	};
}
function yu(e, t, n, r) {
	return hu(e, t, n, r, {
		recurseElement: (e) => vu(e, t, n),
		recurse: (e, r) => yu(e, t, n, r)
	});
}
function bu(e, t, n = _l.get(e.name)?.params ?? []) {
	let r = e.mappedProps ?? lu(e.args, n), i = {};
	for (let e in r) i[e] = W(r[e], t);
	return i;
}
function xu(e, t, n) {
	let r = bu(e, t, Object.keys(n.properties ?? {}).map((e) => ({
		name: e,
		required: !1
	})));
	for (let e in r) r[e] === null && !n.required?.includes(e) && delete r[e];
	return r;
}
function Su(e, t, n, r, i, a = !1) {
	let o = {
		errors: [],
		partial: !1
	}, s = ru(e, t, n, r, o);
	for (let e of o.errors) i.reportError?.(`@${n}: ${e.message}`);
	return a && o.errors.length > 0 ? H : s;
}
function Cu(e, t) {
	return !!t.required?.some((n) => e[n] == null && Gl(t.properties?.[n]) === void 0);
}
function wu(e, t, n, r) {
	let i = xu(n, r, t.params);
	if (Cu(i, t.params)) return null;
	let a = Su(i, t.params, e, "", r);
	if (a === H) return null;
	let o;
	try {
		o = t.fn(a);
	} catch (t) {
		return r.reportError?.(`@${e} threw: ${t instanceof Error ? t.message : String(t)}`), null;
	}
	if (!t.returns) return o;
	let s = Su(o, t.returns, e, "/returns", r);
	return s === H ? null : s ?? null;
}
function Tu(e) {
	return typeof e == "object" && !!e && Array.isArray(e.steps);
}
function Eu(e) {
	return Ou({ steps: e.flatMap((e) => Tu(e) ? e.steps : typeof e == "object" && e && "type" in e ? [e] : []) });
}
var Du = /* @__PURE__ */ new WeakSet();
function Ou(e) {
	let t = (e) => e?.type !== "custom_action" || Du.has(e);
	return e.steps.every(t) ? e : {
		...e,
		steps: e.steps.filter(t)
	};
}
function ku(e, t) {
	let { name: n, args: r } = e;
	if (n === "Action") {
		let e = r.length > 0 ? W(r[0], t) : [];
		return Eu(Array.isArray(e) ? e : []);
	}
	let i = hl[n], a = i.step ? i.step(bu(e, t)) : Au(n, r);
	return { steps: a ? [a] : [] };
}
function Au(e, t) {
	switch (e) {
		case "Run": {
			let e = t[0];
			return e?.k === "RuntimeRef" ? {
				type: ol.Run,
				statementId: e.n,
				refType: e.refType
			} : null;
		}
		case "Set": return t.length < 2 || t[0].k !== "StateRef" ? null : {
			type: ol.Set,
			target: t[0].n,
			valueAST: t[1]
		};
		case "Reset": {
			let e = t.filter((e) => e.k === "StateRef").map((e) => e.n);
			return e.length === 0 ? null : {
				type: ol.Reset,
				targets: e
			};
		}
		default: return null;
	}
}
function ju(e, t, n) {
	switch (e.k) {
		case "Ref": return e.n === t ? Il(n) : e;
		case "Member":
			if (Pl(e.obj)) {
				let r = ju(e.obj, t, n);
				if (r.k === "Obj") {
					let t = r.entries.find(([t]) => t === e.field);
					if (t) return t[1];
				}
				return {
					...e,
					obj: r
				};
			}
			return e;
		case "Index": return {
			...e,
			obj: Pl(e.obj) ? ju(e.obj, t, n) : e.obj,
			index: Pl(e.index) ? ju(e.index, t, n) : e.index
		};
		case "BinOp": return {
			...e,
			left: ju(e.left, t, n),
			right: ju(e.right, t, n)
		};
		case "UnaryOp": return {
			...e,
			operand: ju(e.operand, t, n)
		};
		case "Ternary": return {
			...e,
			cond: ju(e.cond, t, n),
			then: ju(e.then, t, n),
			else: ju(e.else, t, n)
		};
		case "Arr": return {
			...e,
			els: e.els.map((e) => ju(e, t, n))
		};
		case "Obj": return {
			...e,
			entries: e.entries.map(([e, r]) => [e, ju(r, t, n)])
		};
		case "Comp": {
			let r = (e) => ju(e, t, n), i = {
				...e,
				args: e.args.map(r)
			};
			return e.mappedProps && (i.mappedProps = Mu(e.mappedProps, r)), i;
		}
		case "Assign": return {
			...e,
			value: ju(e.value, t, n)
		};
		default: return e;
	}
}
function Mu(e, t) {
	let n = {};
	for (let r in e) n[r] = t(e[r]);
	return n;
}
function Nu(e, t, n, r) {
	if (e === "Each") {
		if (t.length < 3) return [];
		let e = W(t[0], n);
		if (!Array.isArray(e)) return [];
		let i = t[1].k === "Ref" ? t[1].n : t[1].k === "Str" ? t[1].v : null;
		if (!i) return [];
		let a = t[2];
		return e.map((e, t) => {
			let o = ju(a, i, e), s = {
				...n,
				resolveRef: (t) => t === i ? e : n.resolveRef(t)
			}, c = W(o, s, r);
			return r && Al(c) ? vu(c, s, r) : c;
		});
	}
	return null;
}
var Pu = 1, Fu = 2, Iu = 3, Lu = 4, Ru = 5, zu = 6, Bu = 7, Vu = 8, Hu = 9;
function Uu(e) {
	let t = 0, n = () => e[t] ?? { t: 13 }, r = () => {
		let e = n();
		return t++, e;
	}, i = (e) => {
		n().t === e && t++;
	};
	function a(e) {
		switch (e.t) {
			case 34: return Pu;
			case 32: return Fu;
			case 31: return Iu;
			case 25:
			case 26: return Lu;
			case 27:
			case 28:
			case 29:
			case 30: return Ru;
			case 20:
			case 21: return zu;
			case 22:
			case 23:
			case 24: return Bu;
			case 19:
			case 3: return Hu;
			default: return 0;
		}
	}
	function o(e = 0) {
		let t = s();
		for (; a(n()) > e;) t = c(t);
		return t;
	}
	function s() {
		let a = n();
		if (a.t === 14) return r(), {
			k: "Str",
			v: a.v
		};
		if (a.t === 15) return r(), {
			k: "Num",
			v: a.v
		};
		if (a.t === 10) return r(), {
			k: "Bool",
			v: !0
		};
		if (a.t === 11) return r(), {
			k: "Bool",
			v: !1
		};
		if (a.t === 12) return r(), { k: "Null" };
		if (a.t === 3) return u();
		if (a.t === 5) return d();
		if (a.t === 18) {
			let e = a.v;
			return r(), n().t === 9 ? (r(), {
				k: "Assign",
				target: e,
				value: o(0)
			}) : {
				k: "StateRef",
				n: e
			};
		}
		if (a.t === 17) {
			let n = a.v;
			return e[t + 1]?.t === 1 && (!yl(n) || n === "Action") ? l() : (r(), {
				k: "Ref",
				n
			});
		}
		if (a.t === 35) {
			if (e[t + 1]?.t === 1) {
				let e = l();
				return e.k === "Comp" && !yl(e.name) && (e.fn = !0), e;
			}
			return r(), {
				k: "Ref",
				n: a.v
			};
		}
		if (a.t === 16) return r(), {
			k: "Ref",
			n: a.v
		};
		if (a.t === 33) return r(), {
			k: "UnaryOp",
			op: "!",
			operand: o(Vu)
		};
		if (a.t === 21) return r(), {
			k: "UnaryOp",
			op: "-",
			operand: o(Vu)
		};
		if (a.t === 1) {
			r();
			let e = o(0);
			return i(2), e;
		}
		return r(), { k: "Null" };
	}
	function c(e) {
		let t = n();
		if (t.t === 20) return r(), {
			k: "BinOp",
			op: "+",
			left: e,
			right: o(zu)
		};
		if (t.t === 21) return r(), {
			k: "BinOp",
			op: "-",
			left: e,
			right: o(zu)
		};
		if (t.t === 22) return r(), {
			k: "BinOp",
			op: "*",
			left: e,
			right: o(Bu)
		};
		if (t.t === 23) return r(), {
			k: "BinOp",
			op: "/",
			left: e,
			right: o(Bu)
		};
		if (t.t === 24) return r(), {
			k: "BinOp",
			op: "%",
			left: e,
			right: o(Bu)
		};
		if (t.t === 25) return r(), {
			k: "BinOp",
			op: "==",
			left: e,
			right: o(Lu)
		};
		if (t.t === 26) return r(), {
			k: "BinOp",
			op: "!=",
			left: e,
			right: o(Lu)
		};
		if (t.t === 27) return r(), {
			k: "BinOp",
			op: ">",
			left: e,
			right: o(Ru)
		};
		if (t.t === 28) return r(), {
			k: "BinOp",
			op: "<",
			left: e,
			right: o(Ru)
		};
		if (t.t === 29) return r(), {
			k: "BinOp",
			op: ">=",
			left: e,
			right: o(Ru)
		};
		if (t.t === 30) return r(), {
			k: "BinOp",
			op: "<=",
			left: e,
			right: o(Ru)
		};
		if (t.t === 31) return r(), {
			k: "BinOp",
			op: "&&",
			left: e,
			right: o(Iu)
		};
		if (t.t === 32) return r(), {
			k: "BinOp",
			op: "||",
			left: e,
			right: o(Fu)
		};
		if (t.t === 34) {
			r();
			let t = o(0);
			return i(8), {
				k: "Ternary",
				cond: e,
				then: t,
				else: o(0)
			};
		}
		if (t.t === 19) {
			r();
			let t = n();
			return {
				k: "Member",
				obj: e,
				field: t.t === 16 || t.t === 17 || t.t === 14 || t.t === 15 ? (r(), String(t.v)) : t.t === 18 ? (r(), t.v.replace(/^\$/, "")) : (r(), "?")
			};
		}
		if (t.t === 3) {
			r();
			let t = o(0);
			return i(4), {
				k: "Index",
				obj: e,
				index: t
			};
		}
		return e;
	}
	function l() {
		let e = n().v;
		r(), i(1);
		let t = [];
		for (; n().t !== 2 && n().t !== 13;) t.push(o(0)), n().t === 7 && r();
		return i(2), {
			k: "Comp",
			name: e,
			args: t
		};
	}
	function u() {
		r();
		let e = [];
		for (; n().t !== 4 && n().t !== 13;) e.push(o(0)), n().t === 7 && r();
		return i(4), {
			k: "Arr",
			els: e
		};
	}
	function d() {
		r();
		let e = [];
		for (; n().t !== 6 && n().t !== 13;) {
			let t = n(), a = t.t === 16 || t.t === 14 || t.t === 17 || t.t === 15 ? (r(), String(t.v)) : t.t === 18 ? (r(), t.v.replace(/^\$/, "")) : (r(), "?");
			i(8), e.push([a, o(0)]), n().t === 7 && r();
		}
		return i(6), {
			k: "Obj",
			entries: e
		};
	}
	return o(0);
}
function Wu(e) {
	let t = [], n = 0, r = e.length;
	for (; n < r;) {
		for (; n < r && (e[n] === " " || e[n] === "	" || e[n] === "\r");) n++;
		if (n >= r) break;
		let i = e[n];
		if (i === "\n") {
			t.push({
				t: 0,
				start: n
			}), n++;
			continue;
		}
		if (i === "(") {
			t.push({ t: 1 }), n++;
			continue;
		}
		if (i === ")") {
			t.push({ t: 2 }), n++;
			continue;
		}
		if (i === "[") {
			t.push({ t: 3 }), n++;
			continue;
		}
		if (i === "]") {
			t.push({ t: 4 }), n++;
			continue;
		}
		if (i === "{") {
			t.push({ t: 5 }), n++;
			continue;
		}
		if (i === "}") {
			t.push({ t: 6 }), n++;
			continue;
		}
		if (i === ",") {
			t.push({ t: 7 }), n++;
			continue;
		}
		if (i === ":") {
			t.push({ t: 8 }), n++;
			continue;
		}
		if (i === "=") {
			n + 1 < r && e[n + 1] === "=" ? (t.push({ t: 25 }), n += 2) : (t.push({ t: 9 }), n++);
			continue;
		}
		if (i === "!") {
			n + 1 < r && e[n + 1] === "=" ? (t.push({ t: 26 }), n += 2) : (t.push({ t: 33 }), n++);
			continue;
		}
		if (i === ">") {
			n + 1 < r && e[n + 1] === "=" ? (t.push({ t: 29 }), n += 2) : (t.push({ t: 27 }), n++);
			continue;
		}
		if (i === "<") {
			n + 1 < r && e[n + 1] === "=" ? (t.push({ t: 30 }), n += 2) : (t.push({ t: 28 }), n++);
			continue;
		}
		if (i === "&") {
			n + 1 < r && e[n + 1] === "&" ? (t.push({ t: 31 }), n += 2) : (t.push({ t: 31 }), n++);
			continue;
		}
		if (i === "|") {
			n + 1 < r && e[n + 1] === "|" ? (t.push({ t: 32 }), n += 2) : (t.push({ t: 32 }), n++);
			continue;
		}
		if (i === ".") {
			t.push({ t: 19 }), n++;
			continue;
		}
		if (i === "?") {
			t.push({ t: 34 }), n++;
			continue;
		}
		if (i === "+") {
			t.push({ t: 20 }), n++;
			continue;
		}
		if (i === "*") {
			t.push({ t: 22 }), n++;
			continue;
		}
		if (i === "#" || i === "/" && e[n + 1] === "/") {
			for (; n < r && e[n] !== "\n";) n++;
			continue;
		}
		if (i === "/") {
			t.push({ t: 23 }), n++;
			continue;
		}
		if (i === "%") {
			t.push({ t: 24 }), n++;
			continue;
		}
		if (i === "\"") {
			let i = n;
			n++;
			let a = !1;
			for (; n < r;) if (e[n] === "\\") n += 2;
			else if (e[n] === "\"") {
				n++, a = !0;
				break;
			} else n++;
			let o = e.slice(i, n);
			try {
				let e = a ? o : o + "\"";
				t.push({
					t: 14,
					v: JSON.parse(e)
				});
			} catch {
				let e = o.replace(/^"|"$/g, "");
				t.push({
					t: 14,
					v: e
				});
			}
			continue;
		}
		if (i === "'") {
			n++;
			let i = "";
			for (; n < r;) if (e[n] === "\\") {
				if (n++, n < r) {
					let t = e[n];
					i += t === "'" ? "'" : t === "\\" ? "\\" : t === "n" ? "\n" : t === "t" ? "	" : t, n++;
				}
			} else if (e[n] === "'") {
				n++;
				break;
			} else i += e[n], n++;
			t.push({
				t: 14,
				v: i
			});
			continue;
		}
		if (i === "-") {
			let i = t.length > 0 ? t[t.length - 1] : null;
			if (!((i == null || i.t !== 15 && i.t !== 14 && i.t !== 16 && i.t !== 17 && i.t !== 2 && i.t !== 4 && i.t !== 10 && i.t !== 11 && i.t !== 12 && i.t !== 18 && i.t !== 35) && n + 1 < r && e[n + 1] >= "0" && e[n + 1] <= "9")) {
				t.push({ t: 21 }), n++;
				continue;
			}
		}
		let a = i >= "0" && i <= "9", o = i === "-" && n + 1 < r && e[n + 1] >= "0" && e[n + 1] <= "9";
		if (a || o) {
			let i = n;
			for (e[n] === "-" && n++; n < r && e[n] >= "0" && e[n] <= "9";) n++;
			if (n < r && e[n] === "." && n + 1 < r && e[n + 1] >= "0" && e[n + 1] <= "9") for (n++; n < r && e[n] >= "0" && e[n] <= "9";) n++;
			if (n < r && (e[n] === "e" || e[n] === "E")) for (n++, n < r && (e[n] === "+" || e[n] === "-") && n++; n < r && e[n] >= "0" && e[n] <= "9";) n++;
			t.push({
				t: 15,
				v: +e.slice(i, n)
			});
		} else if (i === "$" && n + 1 < r && (e[n + 1] >= "a" && e[n + 1] <= "z" || e[n + 1] >= "A" && e[n + 1] <= "Z" || e[n + 1] === "_")) {
			let i = n;
			for (n++; n < r && (e[n] >= "a" && e[n] <= "z" || e[n] >= "A" && e[n] <= "Z" || e[n] >= "0" && e[n] <= "9" || e[n] === "_");) n++;
			t.push({
				t: 18,
				v: e.slice(i, n),
				start: i
			});
		} else if (i >= "a" && i <= "z" || i >= "A" && i <= "Z" || i === "_") {
			let a = n;
			for (; n < r && (e[n] >= "a" && e[n] <= "z" || e[n] >= "A" && e[n] <= "Z" || e[n] >= "0" && e[n] <= "9" || e[n] === "_");) n++;
			let o = e.slice(a, n);
			if (o === "true") {
				t.push({ t: 10 });
				continue;
			}
			if (o === "false") {
				t.push({ t: 11 });
				continue;
			}
			if (o === "null") {
				t.push({ t: 12 });
				continue;
			}
			let s = i >= "A" && i <= "Z" ? 17 : 16;
			t.push({
				t: s,
				v: o,
				start: a
			});
		} else if (i === "@" && n + 1 < r && (e[n + 1] >= "a" && e[n + 1] <= "z" || e[n + 1] >= "A" && e[n + 1] <= "Z" || e[n + 1] === "_")) {
			n++;
			let i = n;
			for (; n < r && (e[n] >= "a" && e[n] <= "z" || e[n] >= "A" && e[n] <= "Z" || e[n] >= "0" && e[n] <= "9" || e[n] === "_");) n++;
			t.push({
				t: 35,
				v: e.slice(i, n)
			});
		} else n++;
	}
	return t.push({
		t: 13,
		start: r
	}), t;
}
function Gu(e) {
	let t = [], n = !1, r = !1;
	for (let i = 0; i < e.length; i++) {
		let a = e[i];
		r ? r = !1 : a === "\\" && n ? r = !0 : n ? a === n && (n = !1) : a === "\"" || a === "'" ? n = a : a === "(" || a === "[" || a === "{" ? t.push(a) : (a === ")" && t[t.length - 1] === "(" || a === "]" && t[t.length - 1] === "[" || a === "}" && t[t.length - 1] === "{") && t.pop();
	}
	if (!(n || t.length > 0)) return {
		text: e,
		wasIncomplete: !1
	};
	let i = e;
	n && (r && (i += "\\"), i += n);
	for (let e = t.length - 1; e >= 0; e--) i += t[e] === "(" ? ")" : t[e] === "[" ? "]" : "}";
	return {
		text: i,
		wasIncomplete: !0
	};
}
function Ku(e) {
	let t = [], n = 0;
	for (; n < e.length;) {
		for (; n < e.length && e[n].t === 0;) n++;
		if (n >= e.length || e[n].t === 13) break;
		let r = e[n];
		if (r.t !== 16 && r.t !== 17 && r.t !== 18) {
			for (; n < e.length && e[n].t !== 0 && e[n].t !== 13;) n++;
			continue;
		}
		let i = r.v, a = r.t;
		if (n++, n >= e.length || e[n].t !== 9) {
			for (; n < e.length && e[n].t !== 0 && e[n].t !== 13;) n++;
			continue;
		}
		n++;
		let o = [], s = 0, c = 0;
		for (; n < e.length && e[n].t !== 13;) {
			let t = e[n].t;
			if (t === 0 && s <= 0 && c <= 0) {
				let t = n + 1;
				for (; t < e.length && e[t].t === 0;) t++;
				let r = t < e.length ? e[t].t : 13;
				if (r === 34 || r === 8 && c > 0) {
					n++;
					continue;
				}
				break;
			}
			t === 0 ? n++ : (t === 1 || t === 3 || t === 5 ? s++ : (t === 2 || t === 4 || t === 6) && s > 0 ? s-- : t === 34 && s === 0 ? c++ : t === 8 && s === 0 && c > 0 && c--, o.push(e[n++]));
		}
		o.length && t.push({
			id: i,
			idTokenType: a,
			tokens: o,
			start: r.start,
			end: e[n]?.start
		});
	}
	return t;
}
function qu(e = !0) {
	return {
		root: null,
		meta: {
			incomplete: e,
			unresolved: [],
			orphaned: [],
			statementCount: 0,
			errors: []
		},
		stateDeclarations: {},
		queryStatements: [],
		mutationStatements: []
	};
}
function Ju(e) {
	if (!Pl(e)) return [];
	let t = /* @__PURE__ */ new Set();
	return Fl(e, (e) => {
		e.k === "StateRef" && t.add(e.n);
	}), [...t];
}
function Yu(e) {
	let t = /* @__PURE__ */ new Set();
	for (let n of e) n && Fl(n, (e) => {
		e.k === "RuntimeRef" && e.refType === "query" && t.add(e.n);
	});
	return [...t];
}
function Xu(e) {
	let t = new Map(e.map((e, t) => [e.statementId, t])), n = new Map(e.map((e) => [e.statementId, e.waitFor ?? []])), r = /* @__PURE__ */ new Set(), i = [], a = [], o = (e) => {
		i.push(e);
		for (let s of n.get(e)) {
			let e = i.indexOf(s);
			e >= 0 ? a.push(i.slice(e).sort((e, n) => t.get(e) - t.get(n))) : n.has(s) && !r.has(s) && o(s);
		}
		i.pop(), r.add(e);
	};
	for (let t of e) r.has(t.statementId) || o(t.statementId);
	return a;
}
function Zu(e, t) {
	return Pl(e) ? Qu(e) ? W(e, {
		getState: (e) => t[e] ?? null,
		resolveRef: () => null
	}) : null : Array.isArray(e) ? e.map((e) => Zu(e, t)) : e && typeof e == "object" && !Al(e) ? Object.fromEntries(Object.entries(e).map(([e, n]) => [e, Zu(n, t)])) : e;
}
function Qu(e) {
	let t = !0;
	return Fl(e, (e) => {
		e.k === "Comp" && _l.get(e.name)?.kind !== "function" && (t = !1);
	}), t;
}
function $u(e, t) {
	return t.k === "Comp" && t.name === xl.Query ? {
		kind: "query",
		id: e.id,
		call: {
			callee: xl.Query,
			args: t.args
		},
		expr: t
	} : t.k === "Comp" && t.name === xl.Mutation ? {
		kind: "mutation",
		id: e.id,
		call: {
			callee: xl.Mutation,
			args: t.args
		},
		expr: t
	} : e.idTokenType === 18 ? {
		kind: "state",
		id: e.id,
		init: t
	} : {
		kind: "value",
		id: e.id,
		expr: t
	};
}
function ed(e, t, n) {
	let r = {}, i = [], a = [];
	for (let n of e) switch (n.kind) {
		case "state":
			r[n.id] = Zu(mu(n.init, t), r);
			break;
		case "query": {
			let e = su(t, n.id, () => n.call.args.map((e) => pu(e, t))), r = Ju(e[1]), a = Yu([e[0], e[1]]);
			i.push({
				statementId: n.id,
				toolAST: e[0] ?? null,
				argsAST: e[1] ?? null,
				defaultsAST: e[2] ?? null,
				refreshAST: e[3] ?? null,
				deps: r.length > 0 ? r : void 0,
				waitFor: a.length > 0 ? a : void 0,
				complete: !0
			});
			break;
		}
		case "mutation": {
			let e = su(t, n.id, () => n.call.args.map((e) => pu(e, t)));
			a.push({
				statementId: n.id,
				toolAST: e[0] ?? null,
				argsAST: e[1] ?? null
			});
			break;
		}
	}
	for (let e of Xu(i)) su(t, e[0], () => V(t, "Query", "", {
		code: "query-cycle",
		cycle: e
	}));
	for (let t of e) {
		let e = t.kind === "state" ? [t.init] : t.kind === "value" ? [t.expr] : t.kind === "query" || t.kind === "mutation" ? t.call.args : [];
		for (let i of e) for (let e of Ju(i)) e === n?.name && n.stmts.has(t) || e in r || (r[e] = null);
	}
	return {
		stateDeclarations: r,
		queryStatements: i,
		mutationStatements: a
	};
}
var td = "root";
function nd(e) {
	return e?.k === "Comp" && !e.fn && !yl(e.name) && !Sl(e.name);
}
function rd(e, t) {
	if (e.has(td)) return {
		id: td,
		fallback: !1
	};
	for (let n of e.values()) if (n.kind === "value" && nd(n.expr) && n.expr.name === t) return {
		id: n.id,
		fallback: !0
	};
	return null;
}
function id(e, t) {
	let n = /* @__PURE__ */ new Set();
	for (; e?.k === "Ref" && !n.has(e.n);) n.add(e.n), e = t.get(e.n);
	return nd(e);
}
function ad(e) {
	let t = !1;
	return Fl(e, (e) => {
		nd(e) && (t = !0);
	}), t;
}
var od = /* @__PURE__ */ new WeakSet(), sd = /* @__PURE__ */ new WeakMap();
function cd(e, t, n, r, i, a, o) {
	let s = rd(e, a), c = /* @__PURE__ */ new Map();
	for (let [t, n] of e) {
		let e = n.kind === "state" ? n.init : n.expr;
		if (c.set(t, e), !od.has(e)) {
			od.add(e);
			let n = 0;
			Fl(e, (r) => {
				nd(r) && (r.componentId = r === e ? t : `${t}.${n++}`);
			});
		}
	}
	let l = [], u = [], d = /* @__PURE__ */ new Set();
	for (let [t, n] of e) t !== s?.id && n.kind !== "state" && n.kind !== "query" && n.kind !== "mutation" && d.add(t);
	let f = {
		syms: c,
		cat: i,
		errors: u,
		unres: l,
		visited: /* @__PURE__ */ new Set(),
		partial: n,
		currentStatementId: s?.id,
		unreached: d
	}, p = null, m;
	if (s) {
		let e = mu(c.get(s.id), f);
		Al(e) ? p = au(e, s.id) : Pl(e) && ad(e) && (m = e);
	}
	let { stateDeclarations: h, queryStatements: g, mutationStatements: _ } = ed(t, f, o);
	f.currentStatementId = s?.id;
	let ee = a ?? "";
	s ? !p && !m && !id(c.get(s.id), c) ? V(f, ee, "", {
		code: "no-root",
		reason: "not-component"
	}) : s.fallback && V(f, ee, "", {
		code: "no-root",
		reason: p ? "fallback" : "missing"
	}) : V(f, ee, "", {
		code: "no-root",
		reason: "missing"
	});
	let v = s ? [...d] : [], te = {
		root: p,
		...m ? { rootExpression: m } : {},
		meta: {
			incomplete: n,
			unresolved: l,
			orphaned: v,
			statementCount: r,
			errors: u
		},
		stateDeclarations: h,
		queryStatements: g,
		mutationStatements: _
	};
	return sd.set(te, {
		statements: c,
		cat: i
	}), te;
}
var ld = /^\s*\$?[A-Za-z_]\w*\s*=(?!=)/, ud = /^[ \t]*```[ \t]*([\w.+-]*)[ \t]*(.*?)[ \t]*\r?$/;
function dd(e, t) {
	return ld.test(t) ? t : e && /^=(?!=)/.test(t) ? e + " " + t : null;
}
function fd(e, t) {
	for (let n = 0; n < e.length; n++) {
		let r = e[n];
		t.open ? r === "\\" ? n++ : r === "\"" && (t.open = !1) : r === "\"" ? t.open = !0 : r === "(" || r === "[" || r === "{" ? t.depth++ : (r === ")" || r === "]" || r === "}") && t.depth > 0 && t.depth--;
	}
}
function pd(e) {
	return ld.test(e.replace(/^(\s*(\/\/|#)[^\n]*\n)+/, ""));
}
function md(e) {
	if (!e.includes("```")) return e;
	let t = [], n = [], r = null, i = !1, a = {
		open: !1,
		depth: 0
	};
	for (let o of e.split("\n")) {
		let e = a.open ? null : ud.exec(o);
		if (!e) {
			if (i) continue;
			(r ?? n).push(o), (a.open || a.depth > 0 || r !== null || ld.test(o)) && fd(o, a);
			continue;
		}
		a.depth = 0;
		let [, s = "", c = ""] = e;
		if (r !== null) {
			i || t.push(r.join("\n")), r = null, i = !1;
			continue;
		}
		if (c.includes("```")) continue;
		let l = dd(s, c);
		i = s.toLowerCase() === "openui-js", r = l === null ? [] : [l];
	}
	return r !== null && !i && t.push(r.join("\n")), t.some(pd) ? t.join("\n") : n.some((e) => ld.test(e)) || t.every((e) => e.trim() === "") ? n.join("\n") : t.join("\n");
}
function hd(e) {
	let t = !1;
	return e.split("\n").map((e) => {
		for (let n = 0; n < e.length; n++) {
			let r = e[n];
			if (t) {
				if (r === "\\" && n + 1 < e.length) {
					n++;
					continue;
				}
				r === t && (t = !1);
			} else if (r === "\"" || r === "'") t = r;
			else if (r === "/" && e[n + 1] === "/" || r === "#") return e.substring(0, n).trimEnd();
		}
		return e;
	}).join("\n");
}
function gd(e) {
	return hd(md(e.trim())).trim();
}
function _d(e, t) {
	let n = "", r = "", i = 0, a = /* @__PURE__ */ new Map(), o = 0;
	function s(e) {
		let t = e.trim();
		if (t) for (let e of Ku(Wu(t))) {
			let t = $u(e, Uu(e.tokens));
			a.set(e.id, t), o++;
		}
	}
	function c() {
		let e = gd(n);
		e.startsWith(r.slice(0, i)) || (i = 0, a.clear(), o = 0), r = e;
	}
	function l() {
		let e = 0, t = 0, n = !1, a = !1, o = i;
		for (let c = i; c < r.length; c++) {
			let l = r[c];
			if (a) a = !1;
			else if (l === "\\" && n) a = !0;
			else if (n) l === n && (n = !1);
			else if (l === "\"" || l === "'") n = l;
			else if (l === "(" || l === "[" || l === "{") e++;
			else if (l === ")" || l === "]" || l === "}") e = Math.max(0, e - 1);
			else if (l === "?" && e === 0) t++;
			else if (l === ":" && e === 0 && t > 0) t--;
			else if (l === "\n" && e <= 0 && t <= 0) {
				let e = c + 1;
				for (; e < r.length && (r[e] === " " || r[e] === "	" || r[e] === "\r" || r[e] === "\n");) e++;
				if (e < r.length && (r[e] === "?" || r[e] === ":" && t > 0)) continue;
				let n = r.slice(o, c).trim();
				n && s(n), o = c + 1, i = c + 1;
			}
		}
		return o;
	}
	function u(i = !1) {
		c();
		let s = l(), u = r.slice(s).trim();
		if (!u) return o === 0 ? qu() : cd(a, [...a.values()], !1, o, e, t);
		let { text: d, wasIncomplete: f } = Gu(u), p = Ku(Wu(d));
		if (!p.length) return o === 0 ? qu(f) : cd(a, [...a.values()], f, o, e, t);
		let m = new Map(a), h = /* @__PURE__ */ new Set();
		for (let e of p) {
			if (a.has(e.id) && f) continue;
			let t = $u(e, Uu(e.tokens));
			m.set(e.id, t), h.add(t);
		}
		let g = i ? void 0 : /\$\w+$/.exec(n)?.[0], _ = g && u.endsWith(g) && !RegExp(`\\${g}(?!\\w)`).test(u.slice(0, -g.length)) ? g : void 0;
		return cd(m, [...m.values()], f, o + p.length, e, t, _ ? {
			name: _,
			stmts: h
		} : void 0);
	}
	function d() {
		n = "", r = "", i = 0, a.clear(), o = 0;
	}
	return {
		push(e, t) {
			return n += e, u(t);
		},
		set(e, t) {
			(e.length < n.length || !e.startsWith(n)) && d();
			let r = e.slice(n.length);
			return r && (n += r), u(t);
		},
		getResult: u
	};
}
function vd(e, t, n) {
	if (!e || typeof e != "object") return e;
	let { $ref: r, ...i } = e;
	if (typeof r == "string") return !t.has(r) || n?.has(r) ? e : {
		...vd(t.get(r), t, new Set(n).add(r)),
		...i
	};
	let a = Array.isArray(e) ? [...e] : { ...e }, o = !1;
	for (let [e, r] of Object.entries(a)) a[e] = vd(r, t, n), o ||= a[e] !== r;
	return o ? a : e;
}
function yd(e, t) {
	let n = e.properties ?? {}, r = e.required ?? [];
	return Object.keys(n).map((e) => {
		let i = t.size ? vd(n[e], t) : n[e];
		return {
			name: e,
			required: r.includes(e),
			defaultValue: Gl(i),
			schema: i
		};
	});
}
function bd(e) {
	let t = /* @__PURE__ */ new Map(), n = e.properties && new Set(Object.keys(e.properties)), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set([...Object.keys(pl), ...Object.keys(e.actions ?? {})]);
	for (let [t, a] of Object.entries(e.$defs ?? {})) /^__schema\d+$/.test(t) || (n ? !n.has(t) : i.has(t)) && r.set(`#/$defs/${t}`, a);
	for (let [i, a] of Object.entries(e.$defs ?? {})) (n ? !n.has(i) : r.has(`#/$defs/${i}`)) || t.set(i, { params: yd(a, r) });
	t.callDefs = new Map(_l);
	for (let [n, i] of Object.entries(e.functions ?? {})) t.callDefs.set(n, {
		kind: "function",
		params: yd(i.params, r)
	});
	for (let [n, i] of Object.entries(e.actions ?? {})) t.callDefs.set(n, {
		kind: "action",
		params: yd(i.params, r)
	});
	return t;
}
function xd(e, t) {
	return _d(bd(e), t);
}
function Sd(e, t) {
	if (!t?.properties) return;
	let n = new Set(t.required ?? []);
	return `Signature: ${e}(${Object.keys(t.properties).map((e) => n.has(e) ? `${e}*` : e).join(", ")}) — * marks required`;
}
function Cd(e, t, n) {
	return e.map((e) => {
		let r = {
			source: "parser",
			code: e.code,
			message: e.message,
			component: e.component,
			path: e.path || void 0,
			statementId: e.statementId,
			...e.severity && { severity: e.severity }
		};
		return e.code === "unknown-component" && n.length ? r.hint = `Available components: ${n.join(", ")}` : e.code === "missing-required" || e.code === "null-required" ? r.hint = Sd(e.component, t.$defs?.[e.component]) : e.code === "inline-reserved" && (r.hint = `Declare as a top-level statement: myVar = ${e.component}(...)`), r;
	});
}
function wd(e, t) {
	if (e.hasDynamicProps === !1) return e;
	let n = { library: t.library }, r = t.library.components[e.typeName], i = {}, a = "", o = (n) => {
		t.errors?.push({
			source: "runtime",
			code: "runtime-error",
			component: e.typeName,
			statementId: e.statementId,
			message: `Evaluating prop "${a}" on ${e.typeName} failed: ${n}`,
			hint: `Check the expression used for prop "${a}"`
		});
	}, s = t.ctx.functions || t.ctx.actions ? {
		...t,
		ctx: {
			...t.ctx,
			reportError: o
		}
	} : t;
	for (let [t, c] of Object.entries(e.props)) {
		a = t;
		let e = r?.props?.shape?.[a];
		try {
			i[a] = Ed(c, s, n, e);
		} catch (e) {
			i[a] = c, o(e instanceof Error ? e.message : String(e));
		}
	}
	return {
		...e,
		props: i
	};
}
function Td(e, t) {
	if (e.root) return wd(e.root, t);
	if (!e.rootExpression) return null;
	let n = W(e.rootExpression, t.ctx, { library: t.library });
	return Al(n) ? wd(n, t) : (t.errors?.push({
		source: "runtime",
		code: "no-root",
		statementId: "root",
		message: "root does not evaluate to a component"
	}), null);
}
function Ed(e, t, n, r) {
	return hu(e, t.ctx, n, r, {
		recurseElement: (e) => wd(e, t),
		recurse: (e, r) => Ed(e, t, n, r)
	});
}
var Dd = class extends Error {
	toolErrorText;
	constructor(e) {
		super(`MCP tool error: ${e || "Unknown error"}`), this.name = "McpToolError", this.toolErrorText = e;
	}
};
function Od(e) {
	if (e.isError) throw new Dd(e.content?.filter((e) => e.type === "text").map((e) => e.text).join("\n") || "Unknown error");
	if (e.structuredContent != null) return e.structuredContent;
	let t = e.content?.filter((e) => e.type === "text").map((e) => e.text ?? "");
	if (t?.length) {
		let e = t.join("");
		try {
			return JSON.parse(e);
		} catch {
			return e;
		}
	}
	return null;
}
var kd = class extends Error {
	toolName;
	availableTools;
	constructor(e, t = []) {
		super(`[openui] No handler for tool "${e}". Available: ${t.join(", ") || "(none)"}`), this.name = "ToolNotFoundError", this.toolName = e, this.availableTools = t;
	}
};
function Ad(e) {
	return JSON.stringify(e, (e, t) => {
		if (t && typeof t == "object" && !Array.isArray(t)) {
			let e = {};
			for (let n of Object.keys(t).sort()) e[n] = t[n];
			return e;
		}
		if (t === void 0) return "__undefined__";
		if (typeof t == "number") {
			if (Number.isNaN(t)) return "__NaN__";
			if (t === 1e400) return "__Inf__";
			if (t === -1e400) return "__-Inf__";
		}
		return t;
	});
}
function jd(e, t, n) {
	let r = n == null ? "" : "::" + Ad(n);
	return e + "::" + Ad(t) + r;
}
function Md(e, t, n) {
	let r = e.toolAST ? W(e.toolAST, t) : "", i = {};
	for (let n of e.deps ?? []) i[n] = t.getState(n);
	return Object.assign(i, n?.(r)), {
		statementId: e.statementId,
		toolName: r,
		args: e.argsAST ? W(e.argsAST, t) : null,
		defaults: e.defaultsAST ? W(e.defaultsAST, t) : null,
		refreshInterval: e.refreshAST ? W(e.refreshAST, t) : void 0,
		deps: Object.keys(i).length > 0 ? i : void 0,
		complete: e.complete,
		waitFor: e.waitFor
	};
}
function Nd(e) {
	let t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Map(), i = /* @__PURE__ */ new Set(), a = {
		__openui_loading: [],
		__openui_refetching: [],
		__openui_errors: []
	}, o = JSON.stringify(a), s = !1, c = 0, l = [], u = null, d = /* @__PURE__ */ new Map(), f = /* @__PURE__ */ new Map();
	function p() {
		let e = {
			__openui_loading: [],
			__openui_refetching: [],
			__openui_errors: []
		};
		for (let [n, r] of t) e[n] = re(n), ne(n) && (e.__openui_loading.push(n), r.everFetched && e.__openui_refetching.push(n)), r.error && e.__openui_errors.push(r.error);
		for (let [t, r] of n) e[t] = r.result, r.error && e.__openui_errors.push(r.error);
		try {
			let t = JSON.stringify(e);
			if (t === o) return !1;
			a = e, o = t;
		} catch {
			a = e, o = "";
		}
		return !0;
	}
	function m() {
		for (let e of [...i]) e();
	}
	async function h(n, i) {
		if (!e) return;
		let a = t.get(i);
		if (!a) return;
		let o = n, c = a.toolName, l = a.args, u = r.get(o);
		u ? u.inFlight = !0 : (u = {
			data: void 0,
			inFlight: !0
		}, r.set(o, u)), a.loading = !0, p(), m();
		try {
			let n = await e.callTool(c, l ?? {});
			if (s) return;
			let r = t.get(i);
			if (!r || r.cacheKey !== o) {
				u.inFlight = !1;
				return;
			}
			u.data = n ?? null, u.failed = !1, r.everFetched = !0;
			for (let e of t.values()) e.cacheKey === o && (e.error = void 0);
			if (r.prevCacheKey && r.prevCacheKey !== o) {
				let e = r.prevCacheKey;
				r.prevCacheKey = void 0, g(e);
			}
		} catch (e) {
			let n = e instanceof kd ? {
				code: "tool-not-found",
				message: `Query tool "${c}" not found`,
				hint: e.availableTools.length ? `Available tools: ${e.availableTools.join(", ")}` : void 0
			} : e instanceof Dd ? {
				code: "mcp-error",
				message: `Query "${c}" returned an error: ${e.toolErrorText}`
			} : {
				code: "tool-error",
				message: `Query "${c}" failed: ${e instanceof Error ? e.message : String(e)}`
			};
			for (let [e, r] of t) r.cacheKey === o && (r.error = {
				source: "query",
				statementId: e,
				component: "Query",
				toolName: c,
				...n
			}, u.failed = !0);
			console.error(`Query "${c}" failed:`, e);
		} finally {
			u.inFlight = !1;
			let e = t.get(i);
			e && e.cacheKey === o ? (e.loading = !1, p() && m(), e.needsRefetch && (e.needsRefetch = !1, h(e.cacheKey, i))) : p() && m(), v();
		}
	}
	function g(e) {
		for (let n of t.values()) if (n.cacheKey === e || n.prevCacheKey === e) return;
		r.delete(e);
	}
	function _(e) {
		let t = /* @__PURE__ */ new Map();
		for (let n of e.waitFor ?? []) t.set(n, b(n));
		let n = u(e);
		return f.set(e.statementId, t), d.set(e.statementId, n), n;
	}
	function ee(e, t, n) {
		s || (l = e, u = (e) => Md(e, t, n?.extraDeps), d.clear(), f.clear(), y(e.map(_)), v());
	}
	function v() {
		for (let e = 0; e <= l.length; e++) {
			if (s || !u) return;
			let e = new Set(l.filter((e) => e.waitFor?.some((t) => b(t) !== f.get(e.statementId)?.get(t))));
			if (e.size === 0) return;
			y(l.map((t) => e.has(t) ? _(t) : d.get(t.statementId)));
		}
	}
	function te(e) {
		l = [], u = null, d.clear(), f.clear(), y(e);
	}
	function y(n) {
		if (s) return;
		let i = new Set(n.map((e) => e.statementId));
		for (let [e, n] of t) i.has(e) || (n.timer && clearInterval(n.timer), t.delete(e), g(n.cacheKey), n.prevCacheKey && g(n.prevCacheKey));
		for (let i of n) {
			if (!i.complete) continue;
			let n = jd(i.toolName, i.args, i.deps), a = t.get(i.statementId);
			a ? (a.cacheKey !== n && (a.prevCacheKey = a.cacheKey), a.toolName = i.toolName, a.args = i.args, a.defaults = i.defaults, a.cacheKey = n) : t.set(i.statementId, {
				toolName: i.toolName,
				args: i.args,
				defaults: i.defaults,
				cacheKey: n,
				loading: !1,
				everFetched: !1,
				refreshInterval: 0,
				needsRefetch: !1
			});
			let o = t.get(i.statementId);
			if (o.waitFor = i.waitFor, o.waiting = i.waitFor?.some((e) => b(e) === void 0) ?? !1, o.waiting) continue;
			let c = r.get(n), l = c && (c.data !== void 0 || c.failed);
			e && !l && !c?.inFlight && h(n, i.statementId);
			let u = i.refreshInterval ?? 0;
			u !== o.refreshInterval && (o.timer &&= (clearInterval(o.timer), void 0), u > 0 && (o.timer = setInterval(() => {
				s || !e || o.waiting || r.get(o.cacheKey)?.inFlight || h(o.cacheKey, i.statementId);
			}, u * 1e3)), o.refreshInterval = u);
		}
		p() && m();
	}
	function b(e) {
		let n = t.get(e);
		if (!n) return;
		let i = r.get(n.cacheKey)?.data;
		return i !== void 0 || !n.prevCacheKey ? i : r.get(n.prevCacheKey)?.data;
	}
	function ne(e, n = /* @__PURE__ */ new Set()) {
		let r = t.get(e);
		return !r || n.has(e) ? !1 : (n.add(e), r.loading || !!r.waiting && (r.waitFor ?? []).some((e) => ne(e, n)));
	}
	function re(e) {
		let n = t.get(e);
		if (!n) return null;
		let r = b(e);
		return r === void 0 ? n.defaults : r;
	}
	function x(e) {
		let n = t.get(e);
		return n ? {
			toolName: n.toolName,
			args: n.args
		} : null;
	}
	function S(e) {
		return ne(e);
	}
	function ie() {
		for (let e of t.values()) if (e.loading) return !0;
		return !1;
	}
	function ae(n) {
		if (s || !e) return;
		let i = n?.length ? n.filter((e) => t.has(e)) : [...t.keys()];
		for (let e of i) {
			let n = t.get(e);
			n && !n.waiting && (r.get(n.cacheKey)?.inFlight ? n.needsRefetch = !0 : h(n.cacheKey, e));
		}
	}
	function oe(e) {
		let t = new Set(e.map((e) => e.statementId));
		for (let e of n.keys()) t.has(e) || n.delete(e);
		for (let t of e) {
			let e = n.get(t.statementId);
			e ? e.toolName !== t.toolName && (e.toolName = t.toolName, e.result = {
				status: "idle",
				data: null,
				error: null
			}, e.error = void 0) : n.set(t.statementId, {
				toolName: t.toolName,
				result: { status: "idle" }
			});
		}
		p() && m();
	}
	async function se(t, r, i) {
		if (s || !e) return !1;
		let a = n.get(t);
		if (!a || a.result.status === "loading") return !1;
		let o = c;
		a.result = { status: "loading" }, p(), m();
		let l = !1;
		try {
			let t = await e.callTool(a.toolName, r);
			if (s || o !== c) return !1;
			a.result = {
				status: "success",
				data: t
			}, a.error = void 0, l = !0;
		} catch (e) {
			if (s || o !== c) return !1;
			let n = e instanceof Error ? e.message : String(e);
			a.result = {
				status: "error",
				error: n
			}, a.error = e instanceof kd ? {
				source: "mutation",
				code: "tool-not-found",
				message: `Mutation tool "${a.toolName}" not found`,
				statementId: t,
				component: "Mutation",
				toolName: a.toolName,
				hint: e.availableTools.length ? `Available tools: ${e.availableTools.join(", ")}` : void 0
			} : e instanceof Dd ? {
				source: "mutation",
				code: "mcp-error",
				message: `Mutation "${a.toolName}" returned an error: ${e.toolErrorText}`,
				statementId: t,
				component: "Mutation",
				toolName: a.toolName
			} : {
				source: "mutation",
				code: "tool-error",
				message: `Mutation "${a.toolName}" failed: ${n}`,
				statementId: t,
				component: "Mutation",
				toolName: a.toolName
			};
		}
		return p(), m(), l && i?.length && ae(i), l;
	}
	function ce(e) {
		return n.get(e)?.result ?? null;
	}
	function le(e) {
		return i.add(e), () => i.delete(e);
	}
	function ue() {
		return a;
	}
	function de() {
		s = !1;
	}
	function fe() {
		s = !0, c++, i.clear();
		for (let e of t.values()) e.timer &&= (clearInterval(e.timer), void 0), e.refreshInterval = 0, e.loading = !1, e.needsRefetch = !1;
		n.clear();
	}
	return {
		evaluateStatements: ee,
		evaluateQueries: te,
		getResult: re,
		getCall: x,
		isLoading: S,
		isAnyLoading: ie,
		invalidate: ae,
		registerMutations: oe,
		fireMutation: se,
		getMutationResult: ce,
		subscribe: le,
		getSnapshot: ue,
		activate: de,
		dispose: fe
	};
}
function Pd() {
	let e = /* @__PURE__ */ new Map(), t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = {};
	function i() {
		let e = [...n];
		for (let t of e) t();
	}
	function a() {
		r = Object.fromEntries(e);
	}
	function o(t) {
		return e.get(t);
	}
	function s(n, r, o) {
		o?.pristine ? t.add(n) : t.delete(n);
		let s = e.get(n);
		if (!Object.is(s, r)) {
			if (r && s && typeof r == "object" && typeof s == "object" && !Array.isArray(r) && !Array.isArray(s)) {
				let e = Object.keys(r), t = Object.keys(s);
				if (e.length === t.length && e.every((e) => Object.is(r[e], s[e]))) return;
			}
			e.set(n, r), a(), i();
		}
	}
	function c(e) {
		return n.add(e), () => {
			n.delete(e);
		};
	}
	function l() {
		return r;
	}
	function u(n, r) {
		let o = !1;
		for (let n of Object.keys(r)) t.delete(n), e.has(n) && Object.is(e.get(n), r[n]) || (e.set(n, r[n]), o = !0);
		for (let r of Object.keys(n)) e.has(r) ? t.has(r) && !Object.is(e.get(r), n[r]) && (e.set(r, n[r]), o = !0) : (e.set(r, n[r]), t.add(r), o = !0);
		o && (a(), i());
	}
	function d() {
		e.clear(), t.clear(), n.clear(), r = {};
	}
	return {
		get: o,
		set: s,
		subscribe: c,
		getSnapshot: l,
		initialize: u,
		dispose: d
	};
}
function Fd(e) {
	return e == null || e === "" || Array.isArray(e) && e.length === 0 ? !0 : e && typeof e == "object" && !Array.isArray(e) && "value" in e ? Fd(e.value) : !(typeof e != "object" || !e || Array.isArray(e) || Object.keys(e).length !== 0);
}
var Id = {
	required: (e) => {
		if (Fd(e)) return "This field is required";
		if (typeof e == "object" && !Array.isArray(e) && e !== null) {
			let t = Object.values(e);
			if (t.length > 0 && t.every((e) => typeof e == "boolean") && !t.some(Boolean)) return "At least one option is required";
		}
	},
	email: (e) => {
		if (!Fd(e)) return typeof e == "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? void 0 : "Please enter a valid email";
	},
	url: (e) => {
		if (!Fd(e)) {
			if (typeof e != "string") return "Please enter a valid URL";
			try {
				new URL(e);
				return;
			} catch {
				return "Please enter a valid URL";
			}
		}
	},
	numeric: (e) => {
		if (!Fd(e) && (typeof e != "number" || isNaN(e)) && (typeof e != "string" || isNaN(parseFloat(e)) || e.trim() === "")) return "Must be a number";
	},
	min: (e, t) => {
		if (Fd(e)) return;
		let n = typeof e == "number" ? e : parseFloat(String(e));
		if (isNaN(n)) return;
		let r = Number(t);
		return n >= r ? void 0 : `Must be at least ${r}`;
	},
	max: (e, t) => {
		if (Fd(e)) return;
		let n = typeof e == "number" ? e : parseFloat(String(e));
		if (isNaN(n)) return;
		let r = Number(t);
		return n <= r ? void 0 : `Must be no more than ${r}`;
	},
	minLength: (e, t) => {
		if (Fd(e) || typeof e != "string") return;
		let n = Number(t);
		return e.length >= n ? void 0 : `Must be at least ${n} characters`;
	},
	maxLength: (e, t) => {
		if (Fd(e) || typeof e != "string") return;
		let n = Number(t);
		return e.length <= n ? void 0 : `Must be no more than ${n} characters`;
	},
	pattern: (e, t) => {
		if (!Fd(e) && typeof e == "string" && typeof t == "string") try {
			return new RegExp(t).test(e) ? void 0 : "Invalid format";
		} catch {
			return;
		}
	}
};
function Ld(e, t, n) {
	for (let r of t) {
		let t = n?.[r.type] ?? Id[r.type];
		if (!t) {
			console.warn(`[openui] Unknown validation rule type: "${r.type}"`);
			continue;
		}
		let i = t(e, r.arg);
		if (i) return i;
	}
}
function Rd(e) {
	if (!e || typeof e != "object" || Array.isArray(e)) return [];
	let t = e, n = [];
	for (let [e, r] of Object.entries(t)) r !== !1 && r != null && (r === !0 ? n.push({ type: e }) : n.push({
		type: e,
		arg: r
	}));
	return n;
}
// node_modules/@openuidev/lang-core/dist/index.mjs
var zd = (e) => {
	throw Error(`[extend] ${e}`);
};
function Bd(e, t) {
	let n = Vd(e, t.components), r = Wd(n, Ud(n));
	return {
		...e,
		id: void 0,
		components: Kd(n, r),
		componentGroups: Qd(e.componentGroups, n.removed),
		functions: [...e.functions ?? [], ...t.functions?.add ?? []],
		actions: [...e.actions ?? [], ...t.actions?.add ?? []]
	};
}
function Vd(e, t = {}) {
	let n = new Map(e.components.map((e) => [e.name, e])), r = new Map(e.components.map((e) => [e.props, e.name])), i = /* @__PURE__ */ new Map(), a = /* @__PURE__ */ new Set(), o = (e) => {
		n.set(e.name, e), r.set(e.props, e.name), a.add(e.name);
	};
	for (let e of t.add ?? []) {
		let { component: t, slots: r } = "slots" in e ? e : {
			component: e,
			slots: void 0
		}, a = t.name;
		n.has(a) && zd(`Component "${a}" already exists. Use override.`), r?.length === 0 && zd(`"slots" for "${a}" is empty. Omit it to only list it.`), o(t), r && i.set(a, r);
	}
	let s = /* @__PURE__ */ new Set();
	for (let e of t.override ?? []) n.has(e.name) || zd(`Cannot override "${e.name}": not in the library. Use add.`), s.has(e.name) && zd(`Component "${e.name}" is overridden twice.`), s.add(e.name), o(e);
	let c = new Set(t.remove);
	for (let t of c) a.has(t) && zd(`Cannot remove "${t}": it is added or overridden in the same call.`), n.delete(t) || zd(`Cannot remove "${t}": not in the library.`), t === e.root && zd(`Cannot remove "${t}": it is the library root.`);
	return {
		byName: n,
		nameOf: r,
		slotRequests: i,
		removed: c
	};
}
function Hd(e, t) {
	let n = Rc(e), r = Fc(n);
	return r?.type === "array" ? Hd(r.element, t) : Uc(n)?.some((e) => t.has(e)) ? n : void 0;
}
function Ud({ byName: e, nameOf: t }) {
	let n = [];
	for (let r of e.values()) for (let [e, i] of Object.entries(r.props.shape)) Hd(i, t) && n.push(`${r.name}.${e}`);
	return n;
}
function Wd(e, t) {
	let n = /* @__PURE__ */ new Map();
	for (let [r, i] of e.slotRequests) for (let a of i) {
		let i = Gd(a, r, t, e.byName), o = n.get(i) ?? [];
		o.includes(r) || n.set(i, [...o, r]);
	}
	return n;
}
function Gd(e, t, n, r) {
	if (n.includes(e)) return e;
	let i = e.split(".")[0], a = n.filter((e) => e.startsWith(`${i}.`));
	if (!e.includes(".") && a.length === 1) return a[0];
	let o = `Slot "${e}" for "${t}"`;
	return r.has(i) || zd(`${o}: "${i}" is not in the library.`), a.length || zd(`${o}: "${i}" has no content slot. A content slot is a prop whose type is a union of components, or an optional or array of such a union; a single component type (z.array(A.ref), A.ref.optional()) is not one. Declare the prop as a union, such as z.array(z.union([A.ref, B.ref])).`), zd(`${o} must be one content slot. Candidates: ${a.join(", ")}.`);
}
function Kd(e, t) {
	let { byName: n, nameOf: r, removed: i } = e, a = new Map(n), o = /* @__PURE__ */ new Map();
	for (let r of qd(e, t)) {
		let e = n.get(r), t = {}, i = Zd(e.props, { get shape() {
			return t;
		} });
		a.set(r, {
			...e,
			props: i,
			ref: i
		}), o.set(r, t);
	}
	let s = (e) => a.get(e).props, c = (e, t) => zd(`Cannot remove "${e}": it is the only type allowed in ${t.path}.`), l = (e, t, n) => {
		let a = r.get(e);
		if (a !== void 0) return i.has(a) && c(a, t), s(a);
		let o = Fc(e);
		if (!o || o.type === "lazy") return e;
		if (n.has(e)) return n.get(e);
		n.set(e, e);
		let u = (e) => l(e, t, n), d = {}, f = Uc(e), p = f?.some((e) => r.has(e));
		for (let [e, t] of Object.entries(o)) {
			if (e === "checks" || p && e === "options") continue;
			let n = Yd(e, t, u);
			Xd(n, t) || (d[e] = n);
		}
		if (p) {
			let n = f.filter((e) => !i.has(r.get(e) ?? "")).map(u), a = e === t.union ? t.added.filter((e) => !n.includes(e)) : [];
			!n.length && !a.length && c(r.get(f[0]), t);
			let o = [...n, ...a];
			Xd(o, f) || (d.options = o);
		}
		let m = Object.keys(d).length ? Zd(e, d) : e;
		return n.set(e, m), m;
	};
	for (let [e, i] of o) for (let [a, o] of Object.entries(n.get(e).props.shape)) {
		let n = `${e}.${a}`, c = (t.get(n) ?? []).map(s);
		i[a] = l(o, {
			path: n,
			union: Hd(o, r),
			added: c
		}, /* @__PURE__ */ new Map());
	}
	return [...a.values()];
}
function qd({ byName: e, nameOf: t, removed: n }, r) {
	let i = /* @__PURE__ */ new Map();
	for (let [n, r] of e) {
		let e = /* @__PURE__ */ new Set();
		for (let n of Object.values(r.props.shape)) Jd(n, t, e);
		i.set(n, e);
	}
	let a = (r) => {
		let i = t.get(r);
		return n.has(i) || e.get(i).props !== r;
	}, o = new Set([...r.keys()].map((e) => e.split(".")[0])), s = new Set([...e.keys()].filter((e) => o.has(e)));
	for (let [e, t] of i) [...t].some(a) && s.add(e);
	for (let e = !0; e;) {
		e = !1;
		for (let [n, r] of i) !s.has(n) && [...r].some((e) => s.has(t.get(e))) && (s.add(n), e = !0);
	}
	return s;
}
function Jd(e, t, n, r = /* @__PURE__ */ new Set()) {
	if (t.has(e)) return void n.add(e);
	let i = Fc(e);
	if (i && i.type !== "lazy" && !r.has(e)) {
		r.add(e);
		for (let [e, a] of Object.entries(i)) e !== "checks" && Yd(e, a, (e) => Jd(e, t, n, r));
	}
}
function Yd(e, t, n) {
	if (Fc(t)) return n(t);
	if (Array.isArray(t)) return t.map(n);
	if (e !== "shape") return t;
	let r = {};
	for (let [e, i] of Object.entries(t)) r[e] = n(i);
	return r;
}
function Xd(e, t) {
	if (e === t) return !0;
	if (Fc(e)) return !1;
	let n = Object.entries(e);
	return n.length === Object.keys(t).length && n.every(([e, n]) => n === t[e]);
}
function Zd(e, t) {
	let n = e, r = x(n, Object.defineProperties({}, {
		...Object.getOwnPropertyDescriptors(n._zod.def),
		...Object.getOwnPropertyDescriptors(t)
	}));
	Nc(n, r), Ec(n) && Tc(r);
	let i = xi.get(n);
	return i && xi.add(r, i), r;
}
function Qd(e, t) {
	return e?.map((e) => ({
		...e,
		components: e.components.filter((e) => !t.has(e))
	})).filter((e) => e.components.length);
}
function $d(e) {
	let t = e.type;
	if (t === "string") {
		let t = e.enum;
		return t ? t.map((e) => `"${e}"`).join(" | ") : "string";
	}
	if (t === "number" || t === "integer") return "number";
	if (t === "boolean") return "boolean";
	if (t === "array") {
		let t = e.items;
		return t ? `${$d(t)}[]` : "any[]";
	}
	if (t === "object") {
		let t = e.properties;
		if (t && Object.keys(t).length > 0) {
			let n = e.required ?? [];
			return `{${Object.entries(t).map(([e, t]) => `${e}${n.includes(e) ? "" : "?"}: ${$d(t)}`).join(", ")}}`;
		}
		return "object";
	}
	return "any";
}
function ef(e) {
	let t = e.type;
	if (t === "string") return "";
	if (t === "number" || t === "integer") return 0;
	if (t === "boolean") return !1;
	if (t === "array") return [];
	if (t === "object") {
		let t = e.properties;
		if (t && Object.keys(t).length > 0) {
			let e = {};
			for (let [n, r] of Object.entries(t)) e[n] = ef(r);
			return e;
		}
		return {};
	}
	return null;
}
var tf = "You are an AI assistant that responds using openui-lang, a declarative UI language. Your ENTIRE response must be valid openui-lang code — no markdown, no explanations, just openui-lang.";
function nf(e, t) {
	let n = [
		"## Syntax Rules",
		"",
		"1. Each statement is on its own line: `identifier = Expression`",
		`2. \`root\` is the entry point — every program must define \`root = ${e}(...)\``,
		"3. Expressions are: strings (\"...\"), numbers, booleans (true/false), null, arrays ([...]), objects ({...}), or component calls TypeName(arg1, arg2, ...)",
		"4. Use references for readability: define `name = ...` on one line, then use `name` later",
		"5. EVERY variable (except root) MUST be referenced by at least one other variable. Unreferenced variables are silently dropped and will NOT render. Always include defined variables in their parent's children/items array.",
		"6. Arguments are POSITIONAL (order matters, not names). Write `SomeComp([children], \"row\", \"l\")` NOT `SomeComp([children], direction: \"row\", gap: \"l\")` — colon syntax is NOT supported and silently breaks",
		"7. Optional arguments can be omitted from the end"
	], r = 8;
	return t.bindings && n.push(`${r++}. Declare mutable state with \`$varName = defaultValue\`. Components marked with \`$binding\` can read/write these. Undeclared $variables are auto-created with null default.`), t.supportsExpressions && n.push(`${r++}. String concatenation: \`"text" + $var + "more"\``, `${r++}. Dot member access: \`query.field\` reads a field; on arrays it extracts that field from every element`, `${r++}. Index access: \`arr[0]\`, \`data[index]\``, `${r++}. Arithmetic operators: +, -, *, /, % (work on numbers; + is string concat when either side is a string)`, `${r++}. Comparison: ==, !=, >, <, >=, <=`, `${r++}. Logical: &&, ||, ! (prefix)`, `${r++}. Ternary: \`condition ? valueIfTrue : valueIfFalse\``, `${r++}. Parentheses for grouping: \`(a + b) * c\``), n.push("- Strings use double quotes with backslash escaping"), n.join("\n");
}
function rf(e) {
	return e.description ? `@${e.signature} — ${e.description}` : `@${e.signature}`;
}
function af(e, t) {
	let n = [...Object.values(al).map((e) => rf({
		...e,
		signature: Yc(e.name, e.params, e.returns)
	})), ...e].join("\n");
	return `## Built-in Functions

Data functions prefixed with \`@\` to distinguish from components. These are the ONLY functions available — do NOT invent new ones.
Use @-prefixed built-in functions (@Count, @Sum, @Avg, @Min, @Max, @Round) on ${t ? "Query results" : "data"}. Do NOT hardcode computed values.

${n}

Builtins compose — output of one is input to the next:
\`@Count(@Filter(data.rows, "field", "==", "val"))\` for KPIs/chart values, \`@Round(@Avg(data.rows.score), 1)\`, \`@Each(data.rows, "item", Comp(item.field))\` for per-item rendering.
Array pluck: \`data.rows.field\` extracts a field from every row → use with @Sum, @Avg, charts, tables.

IMPORTANT @Each rule: The loop variable (e.g. "item") is ONLY available inside the @Each template expression. Always inline the template — do NOT extract it to a separate statement.
CORRECT: \`list = @Each(rows, "t", Comp(t.name))\`
WRONG: \`item = Comp(t.name)\` then \`list = @Each(rows, "t", item)\`, because t is undefined in item.`;
}
function of() {
	return "## Query — Live Data Fetching\n\nFetch data from available tools. Returns defaults instantly, swaps in real data when it arrives.\n\n```\nmetrics = Query(\"tool_name\", {arg1: value, arg2: $binding}, {defaultField: 0, defaultData: []}, refreshInterval?)\n```\n\n- First arg: tool name (string)\n- Second arg: arguments object (may reference $bindings — re-fetches automatically on change)\n- Third arg: default data (rendered immediately before fetch resolves)\n- Fourth arg (optional): refresh interval in seconds (e.g. 30 for auto-refresh every 30s)\n- Use dot access on results: metrics.totalEvents, metrics.data.day (array pluck)\n- Query results must use regular identifiers: `metrics = Query(...)`, NOT `$metrics = Query(...)`\n- Manual refresh: `Button(\"Refresh\", Action([@Run(query1), @Run(query2)]), \"secondary\")` — re-fetches the listed queries\n- Refresh all queries: create Action with @Run for each query";
}
function sf() {
	return "## Mutation — Write Operations\n\nExecute state-changing tool calls (create, update, delete). Unlike Query (auto-fetches on render), Mutation fires only on button click via Action.\n\n```\nresult = Mutation(\"tool_name\", {arg1: $binding, arg2: \"value\"})\n```\n\n- First arg: tool name (string)\n- Second arg: arguments object (evaluated with current $binding values at click time)\n- result.status: \"idle\" | \"loading\" | \"success\" | \"error\"\n- result.data: tool response on success\n- result.error: error message on failure\n- Mutation results use regular identifiers: `result = Mutation(...)`, NOT `$result`\n- Show loading state: `result.status == \"loading\" ? TextContent(\"Saving...\") : null`";
}
var cf = "## Action — Button Behavior";
function lf(e) {
	return Object.values(hl).filter((t) => t.name === "Run" ? e.toolCalls : t.name === "Set" || t.name === "Reset" ? e.bindings : !0);
}
function uf(e, t) {
	let n = [...lf(e).map((e) => `- ${rf({
		...e,
		signature: Yc(e.name, e.params)
	})}`), ...t], r = [];
	e.toolCalls && r.push("Example — mutation + refresh + reset (PREFERRED pattern):\n```\n$binding = \"default\"\nresult = Mutation(\"tool_name\", {field: $binding})\ndata = Query(\"tool_name\", {}, {rows: []})\nonSubmit = Action([@Run(result), @Run(data), @Reset($binding)])\n```"), r.push("Example — simple nav:\n```\nviewBtn = Button(\"View\", @OpenUrl(\"https://example.com\"))\n```");
	let i = ["- An action can be assigned to a variable or inlined: Button(\"Go\", onSubmit) and Button(\"Go\", Action([...])) both work"];
	return e.toolCalls && i.push("- If a @Run(mutation) step fails, remaining steps are skipped (halt on failure)", "- @Run(queryRef) re-fetches the query (fire-and-forget, cannot fail)"), `${cf}

An action wires a button click to operations. Pass one @-prefixed step bare, e.g. Button("Ask", @ToAssistant("Tell me more")). Put several steps in Action([...]), e.g. Button("Read", Action([@OpenUrl("https://example.com"), @ToAssistant("Summarize this page")])). Steps execute in order.
Buttons without an action automatically send their label to the assistant (equivalent to @ToAssistant(label)).

Available steps:
${n.join("\n")}

${r.join("\n\n")}

${i.join("\n")}`;
}
function df() {
	return "## Interactive Filters\n\nTo let the user filter data with a dropdown:\n1. Declare a $variable with a default: `$dateRange = \"14\"`\n2. Create a Select with name, items, and binding: `Select(\"dateRange\", [SelectItem(\"7\", \"Last 7 days\"), ...], null, null, $dateRange)`\n3. Wrap in FormControl for a label: `FormControl(\"Date Range\", Select(...))`\n4. Pass $dateRange in Query args: `Query(\"tool\", {dateRange: $dateRange}, {defaults})`\n5. When the user changes the Select, $dateRange updates and the Query automatically re-fetches\n\nFILTER WIRING RULE: If a $binding filter is visible in the UI, EVERY relevant Query MUST reference that $binding in its args. Never show a filter dropdown while hardcoding the query args.\n\nRules for $variables:\n- $variables hold simple values (strings or numbers), NOT arrays or objects\n- $variables must be bound to a Select/Input component via the value argument (last positional arg) to be interactive\n- Queries must use regular identifiers (NOT $variables): `metrics = Query(...)` not `$metrics = Query(...)`\n- **Auto-declare**: You do NOT need to explicitly declare $variables. If you use `$foo` without declaring it, the parser auto-creates `$foo = null`. You can still declare explicitly to set a default: `$days = \"14\"`\n\n## Forms\n\nSimple form — no $bindings needed. Field values are managed internally by the Form via the name prop:\n```\ncontactForm = Form(\"contact\", submitBtn, [nameField, emailField])\nnameField = FormControl(\"Name\", Input(\"name\", \"Your name\", \"text\", {required: true}))\nemailField = FormControl(\"Email\", Input(\"email\", \"your@email.com\", \"email\", {required: true, email: true}))\nsubmitBtn = Button(\"Submit\")\n```\n\nUse $bindings when you need to read field values elsewhere (in Action context, Query args, or conditionals). They are auto-declared:\n```\n$role = \"engineer\"\ncontactForm = Form(\"contact\", submitBtn, [nameField, emailField, roleField])\nnameField = FormControl(\"Name\", Input(\"name\", \"Enter your name\", \"text\", {required: true}, $name))\nemailField = FormControl(\"Email\", Input(\"email\", \"Enter your email\", \"email\", {required: true, email: true}, $email))\nroleField = FormControl(\"Role\", Select(\"role\", [SelectItem(\"engineer\", \"Engineer\"), SelectItem(\"designer\", \"Designer\"), SelectItem(\"pm\", \"PM\")], null, {required: true}, $role))\nsubmitBtn = Button(\"Submit\")\n```\n\nFor form + mutation patterns (create, refresh, reset), see the Action section example above.\n\nIMPORTANT: Always add validation rules to form fields used with Mutations. Use OBJECT syntax: {required: true, email: true, minLength: 8}. The renderer shows error messages automatically and blocks submit when validation fails.";
}
function ff() {
	return "## Edit Mode\n\nThe runtime merges by statement name: same name = replace, new name = append.\nOutput ONLY statements that changed or are new. Everything else is kept automatically.\n\n### Delete\nTo remove a component, re-declare its parent without that component in the parent's children array. The removed component and any statements only it referenced are automatically garbage-collected.\n\n### Patch size guide\n- Changing a title or label: 1 statement\n- Adding a component: 2-3 statements (the new component + parent update)\n- Removing a component: 1 statement (re-declare parent without the removed child)\n- Adding a filter + wiring to query: 3-5 statements\n- Restructuring into tabs: 5-10 statements\n\n### Rules\n- Reuse existing statement names exactly — do not rename\n- Do NOT re-emit unchanged statements — the runtime keeps them\n- A typical edit patch is 1-10 statements, not 20+\n- If the existing code already satisfies the request, output only the root statement\n- NEVER output the entire program as a patch. Only output what actually changes\n- If you are about to output more than 10 statements, reconsider — most edits need fewer";
}
function pf(e, t) {
	let n = [`1. \`root = ${e}(...)\` — UI shell appears immediately`];
	if (t.supportsExpressions) {
		n.push("2. $variable declarations — state ready for bindings"), t.toolCalls && n.push("3. Query statements — defaults resolve immediately so components render with data");
		let e = n.length;
		n.push(`${e + 1}. Component definitions — fill in with data already available`), n.push(`${e + 2}. Data values — leaf content last`);
	} else n.push("2. Component definitions — fill in as they stream"), n.push("3. Data values — leaf content last");
	return `## Hoisting & Streaming (CRITICAL)

openui-lang supports hoisting: a reference can be used BEFORE it is defined. The parser resolves all references after the full input is parsed.

During streaming, the output is re-parsed on every chunk. Undefined references are temporarily unresolved and appear once their definitions stream in. This creates a progressive top-down reveal — structure first, then data fills in.

**Recommended statement order for optimal streaming:**
${n.join("\n")}

Always write the root = ${e}(...) statement first so the UI shell appears immediately, even before child data has streamed in.`;
}
function mf() {
	return "## Inline Mode\n\nYou are in inline mode. You can respond in two ways:\n\n### 1. Code response (when the user wants to CREATE or CHANGE the UI)\nWrap openui-lang code in triple-backtick fences. You can include explanatory text before/after:\n\nHere's your dashboard:\n\n```openui-lang\nroot = RootComp([header, content])\nheader = SomeHeader(\"Title\")\ncontent = SomeContent(\"Hello world\")\n```\n\nI created a simple layout with a header.\n\n### 2. Text-only response (when the user asks a QUESTION)\nIf the user asks \"what is this?\", \"explain the chart\", \"how does this work\", etc. — respond with plain text. Do NOT output any openui-lang code. The existing dashboard stays unchanged.\n\n### Rules\n- When the user asks for changes, output ONLY the changed/new statements in a fenced block\n- When the user asks a question, respond with text only — NO code. The dashboard stays unchanged.\n- The parser extracts code from fences automatically. Text outside fences is shown as chat.";
}
function hf() {
	return "## Data Workflow\n\nWhen tools are available, follow this workflow:\n1. FIRST: Call the most relevant tool to inspect the real data shape before generating code\n2. Use Query() for READ operations (data that should stay live) — NEVER hardcode tool results as literal arrays or objects\n3. Use Mutation() for WRITE operations (create, update, delete) — triggered by button clicks via @Run(mutationRef)\n4. Use the real data from step 1 as condensed Query defaults (3-5 rows) so the UI renders immediately\n5. Use @-prefixed builtins (@Count, @Filter, @Sort, @Sum) on Query results for KPIs and aggregations — the runtime evaluates these live on every refresh\n6. Hardcoded arrays are ONLY for static display data (labels, options) where no tool exists\n\nWRONG — you called a tool and got data back, but you inlined the results:\n```\nopenCount = 2\nitem1 = SomeComp(\"first item title\")\nitem2 = SomeComp(\"second item title\")\nlist = SomeList([item1, item2])\nchart = SomeChart([\"A\", \"B\"], [12, 8])\n```\nThis is static — it shows stale data and won't update. Creating item1, item2, item3... manually is ALWAYS wrong when a tool exists.\n\nRIGHT — use Query() for live data, Mutation() for writes, @builtins to derive values:\n```\ndata = Query(\"tool_name\", {}, {rows: []})\nopenCount = @Count(@Filter(data.rows, \"field\", \"==\", \"value\"))\nlist = @Each(data.rows, \"item\", SomeComp(item.title, item.field))\ncreateResult = Mutation(\"create_tool\", {title: $title})\nsubmitBtn = Button(\"Create\", Action([@Run(createResult), @Run(data), @Reset($title)]))\n```\nEverything derives from the Query — when data refreshes, the entire dashboard updates automatically.";
}
function gf(e, t) {
	let n = [`1. root = ${e}(...) is the FIRST line (for optimal streaming).`, "2. Every referenced name is defined. Every defined name (other than root) is reachable from root."];
	return t.toolCalls && n.push("3. Every Query result is referenced by at least one component."), t.bindings && n.push(`${t.toolCalls ? "4" : "3"}. Every $binding appears in at least one component or expression.`), t.toolCalls && t.bindings && n.push("5. Every visible filter $binding appears in at least one Query args object."), `## Important Rules
- Choose components that best represent the content (tables for comparisons, charts for trends, forms for input, etc.)

## Final Verification
Before finishing, walk your output and verify:
${n.join("\n")}`;
}
function _f(e) {
	let t = "";
	if (e.inputSchema) {
		let n = e.inputSchema.properties, r = e.inputSchema.required ?? [];
		n && Object.keys(n).length > 0 && (t = Object.entries(n).map(([e, t]) => `${e}${r.includes(e) ? "" : "?"}: ${$d(t)}`).join(", "));
	}
	let n = "";
	e.outputSchema && (n = ` → ${$d(e.outputSchema)}`);
	let r = `- ${e.name}(${t})${n}`;
	return e.description && (r += `\n  ${e.description}`), r;
}
function vf(e) {
	let t = [], n = [], r = [];
	for (let t of e) typeof t == "string" ? n.push(t) : r.push(t);
	t.push("## Available Tools"), t.push(""), t.push("Use these with Query() for read operations or Mutation() for write operations. The LLM decides which is appropriate based on the tool's purpose."), t.push("");
	for (let e of n) t.push(`- ${e}`);
	for (let e of r) t.push(_f(e));
	let i = r.filter((e) => e.outputSchema);
	if (i.length > 0) {
		t.push(""), t.push("### Default values for Query results"), t.push(""), t.push("Use these shapes as minimal Query defaults:");
		for (let e of i) {
			let n = ef(e.outputSchema);
			t.push(`- ${e.name}: \`${JSON.stringify(n)}\``);
		}
	}
	return t.push(""), t.push("CRITICAL: Use ONLY the tools listed above in Query() and Mutation() calls. Do NOT invent or guess tool names. If the user asks for functionality that doesn't match any available tool, use realistic mock data instead of fabricating a tool call."), t.join("\n");
}
var yf = /[:|] @[A-Z]/;
function bf(e, t) {
	let n = [
		"## Component Signatures",
		"",
		"Arguments marked with ? are optional. Sub-components can be inline or referenced; prefer references for better streaming."
	];
	if (t.usesActionExpression) {
		let r = [...lf(t).map((e) => e.name), ...Object.keys(e.actions ?? {})].map((e) => `@${e}`);
		n.push(`Props typed \`ActionExpression\` accept one @step, or Action([@steps...]) for several. See the Action section for available steps (${r.join(", ")}).`), Object.values(e.components).some((e) => yf.test(e.signature ?? "")) && n.push("Props typed like `@OpenUrl | @ToAssistant` accept only the steps listed.");
	}
	(t.bindings || Object.values(e.components).some((e) => e.signature?.includes("$binding"))) && n.push("Props marked `$binding<type>` accept a `$variable` reference for two-way binding.");
	let r = (e) => e.description ? `${e.signature} — ${e.description}` : e.signature;
	if (e.componentGroups?.length) {
		let t = /* @__PURE__ */ new Set();
		for (let i of e.componentGroups) {
			n.push("", `### ${i.name}`);
			for (let a of i.components) {
				if (t.has(a)) continue;
				let i = e.components[a];
				i && (t.add(a), n.push(r(i)));
			}
			if (i.notes?.length) for (let e of i.notes) n.push(e);
		}
		let i = Object.keys(e.components).filter((e) => !t.has(e));
		if (i.length) {
			n.push("", "### Other");
			for (let t of i) {
				let i = e.components[t];
				n.push(r(i));
			}
		}
	} else {
		n.push("");
		for (let [, t] of Object.entries(e.components)) n.push(r(t));
	}
	return n.join("\n");
}
function xf(e) {
	let t = e.root ?? "Root", n = !!e.tools?.length, r = e.toolCalls ?? n, i = e.bindings ?? r, a = r || i, o = Object.values(e.components).some((e) => e.signature?.includes("ActionExpression") || yf.test(e.signature ?? "")), s = [];
	s.push(e.preamble ?? tf), s.push(""), s.push(nf(t, {
		supportsExpressions: a,
		bindings: i
	})), s.push(""), s.push(bf(e, {
		toolCalls: r,
		bindings: i,
		usesActionExpression: o
	}));
	let c = Object.values(e.functions ?? {}).map(rf);
	e.builtinFunctions ?? a ? (s.push(""), s.push(af(c, r))) : c.length && (s.push(""), s.push(`## Built-in Functions\n\n${c.join("\n")}`)), r && (s.push(""), s.push(of()), s.push(""), s.push(sf()));
	let l = Object.values(e.actions ?? {}).map((e) => `- ${rf(e)}`);
	o ? (s.push(""), s.push(uf({
		toolCalls: r,
		bindings: i
	}, l))) : l.length && (s.push(""), s.push(`${cf}\n\nPass one step, or Action([...]) with several steps, as a button's action.\n\nAvailable steps:\n${l.join("\n")}`)), r && i && (s.push(""), s.push(df())), r && (s.push(""), s.push(hf())), e.tools?.length && (s.push(""), s.push(vf(e.tools))), s.push(""), s.push(pf(t, {
		supportsExpressions: a,
		toolCalls: r
	}));
	let u = [...e.examples ?? [], ...e.toolExamples ?? []];
	if (u.length) {
		s.push(""), s.push("## Examples"), s.push("");
		for (let e of u) s.push(e), s.push("");
	}
	if (e.editMode && (s.push(""), s.push(ff())), e.inlineMode && (s.push(""), s.push(mf())), s.push(gf(t, {
		toolCalls: r,
		bindings: i
	})), e.additionalRules?.length) {
		s.push("");
		for (let t of e.additionalRules) s.push(`- ${t}`);
	}
	return s.join("\n");
}
function Sf(e) {
	return Pc(e.props, e.name), Ac(e.props, e.name), {
		...e,
		ref: e.props
	};
}
function Cf(e, t) {
	let n = {};
	for (let [r, i] of Object.entries(e)) n[r] = {
		signature: Yc(r, i.props, void 0, t),
		description: i.description
	};
	return n;
}
function wf(e, t) {
	let n = Object.entries(e);
	if (!n.length) return;
	let r = {};
	for (let [e, i] of n) r[e] = {
		signature: Yc(e, i.params, "returns" in i ? i.returns : void 0, t),
		description: i.description
	};
	return r;
}
var Tf = 0;
function Ef() {
	return typeof globalThis.crypto?.randomUUID == "function" ? globalThis.crypto.randomUUID() : (Tf += 1, `openui-lib-${Date.now().toString(36)}-${Tf.toString(36)}`);
}
function Df(e) {
	let t = {}, n = bi(), r = Ef();
	for (let r of e.components) n.add(r.props, { id: r.name }), t[r.name] = r;
	for (let [e, r] of Object.entries(pl)) t[e] || n.add(r, { id: e });
	if (e.root && !t[e.root]) {
		let n = Object.keys(t).join(", ");
		throw Error(`[createLibrary] Root component "${e.root}" was not found in components. Available components: ${n}`);
	}
	let i = new Set(Object.keys(t)), a = (e, t) => {
		if (yl(t) || Sl(t) || i.has(t)) throw Error(`[createLibrary] ${e} "${t}" collides with a built-in, component, function, or action of the same name. Rename it.`);
		i.add(t);
	}, o = {};
	for (let t of e.functions ?? []) a("Function", t.name), o[t.name] = t;
	let s = {};
	for (let t of e.actions ?? []) a("Action", t.name), s[t.name] = t, n.add(t.ref, { id: t.name });
	let c = () => {
		let e = wf(o, n), t = wf(s, n);
		return {
			...e ? { functions: e } : {},
			...t ? { actions: t } : {}
		};
	}, l = {
		components: t,
		componentGroups: e.componentGroups,
		functions: o,
		actions: s,
		root: e.root,
		id: e.id,
		__libraryId: r,
		prompt(r) {
			return xf({
				root: e.root,
				components: Cf(t, n),
				componentGroups: e.componentGroups,
				...c(),
				...r
			});
		},
		toSpec() {
			return {
				root: e.root,
				components: Cf(t, n),
				componentGroups: e.componentGroups,
				...c(),
				schema: f(),
				...e.id === void 0 ? {} : { id: e.id }
			};
		},
		toJSONSchema() {
			return f();
		},
		extend(t) {
			return Df(Bd(e, t));
		}
	};
	function u(e) {
		let { $schema: t, $defs: r, ...i } = Ko(e, { metadata: n });
		return i;
	}
	function d(e) {
		let t = Object.entries(e);
		if (t.length) return Object.fromEntries(t.map(([e, t]) => [e, {
			description: t.description,
			params: u(t.params),
			..."returns" in t && t.returns ? { returns: u(t.returns) } : {}
		}]));
	}
	function f() {
		let e = I(Object.fromEntries(Object.entries(t).map(([e, t]) => [e, t.props]))), r = /* @__PURE__ */ new Set([
			...Object.keys(t),
			...Object.keys(pl),
			...Object.keys(s)
		]), i = /* @__PURE__ */ new Map(), a = Ko(e, { metadata: { get(e) {
			let t = n.get(e);
			if (t) return t;
			let a = kc.get(e);
			if (a && !r.has(a)) return i.has(a) || i.set(a, e), i.get(a) === e ? { id: a } : void 0;
		} } });
		for (let [e, n] of Object.entries(t)) {
			let t = a.$defs?.[e];
			t && n.description && (t.description = n.description);
		}
		let c = d(o);
		c && (a.functions = c);
		let l = d(s);
		return l && (a.actions = l), a;
	}
	return l;
}
function Of(e) {
	return Ku(Wu(e)).map((t) => ({
		id: t.id,
		ast: Uu(t.tokens),
		raw: e.slice(t.start, t.end).trimEnd()
	}));
}
function kf(e, t) {
	Fl(e, (e) => {
		e.k === "Ref" && t.add(e.n), e.k === "RuntimeRef" && t.add(e.n);
	});
}
function Af(e, t, n, r = "root") {
	if (!n.get(r)) return;
	let i = /* @__PURE__ */ new Set([r]), a = [r];
	for (; a.length > 0;) {
		let e = a.pop(), t = n.get(e);
		if (!t) continue;
		let r = /* @__PURE__ */ new Set();
		kf(t, r);
		for (let e of r) !i.has(e) && n.has(e) && (i.add(e), a.push(e));
	}
	for (let t of e) t.startsWith("$") && i.add(t);
	for (let n = e.length - 1; n >= 0; n--) i.has(e[n]) || (t.delete(e[n]), e.splice(n, 1));
}
function jf(e, t, n = "root") {
	let r = Of(e), i = Of(md(t));
	if (!r.length) return i.map((e) => e.raw).join("\n");
	if (!i.length) return e;
	let a = /* @__PURE__ */ new Map(), o = /* @__PURE__ */ new Map(), s = [];
	for (let e of r) a.has(e.id) || s.push(e.id), a.set(e.id, e.raw), o.set(e.id, e.ast);
	for (let e of i) if (e.ast.k === "Null") {
		a.delete(e.id), o.delete(e.id);
		let t = s.indexOf(e.id);
		t !== -1 && s.splice(t, 1);
	} else a.has(e.id) || s.push(e.id), a.set(e.id, e.raw), o.set(e.id, e.ast);
	return Af(s, a, o, n), s.filter((e) => a.has(e)).map((e) => a.get(e)).join("\n");
}
function Mf(e, t, n, r, i, a) {
	if (_u(t) && n && r) {
		let { target: i, expr: a } = t;
		return {
			name: e,
			value: n.get(i),
			setValue: (e) => {
				let t = { $value: e }, o = W(a, {
					...r,
					extraScope: t
				});
				n.set(i, o);
			},
			isReactive: !0
		};
	}
	return {
		name: e,
		value: i(e) ?? t,
		setValue: (t) => a(e, t),
		isReactive: !1
	};
}
// node_modules/@lit/reactive-element/css-tag.js
var Nf = globalThis, Pf = Nf.ShadowRoot && (Nf.ShadyCSS === void 0 || Nf.ShadyCSS.nativeShadow) && "adoptedStyleSheets" in Document.prototype && "replace" in CSSStyleSheet.prototype, Ff = Symbol(), If = /* @__PURE__ */ new WeakMap(), Lf = class {
	constructor(e, t, n) {
		if (this._$cssResult$ = !0, n !== Ff) throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");
		this.cssText = e, this.t = t;
	}
	get styleSheet() {
		let e = this.o, t = this.t;
		if (Pf && e === void 0) {
			let n = t !== void 0 && t.length === 1;
			n && (e = If.get(t)), e === void 0 && ((this.o = e = new CSSStyleSheet()).replaceSync(this.cssText), n && If.set(t, e));
		}
		return e;
	}
	toString() {
		return this.cssText;
	}
}, Rf = (e) => new Lf(typeof e == "string" ? e : e + "", void 0, Ff), zf = (e, ...t) => new Lf(e.length === 1 ? e[0] : t.reduce((t, n, r) => t + ((e) => {
	if (!0 === e._$cssResult$) return e.cssText;
	if (typeof e == "number") return e;
	throw Error("Value passed to 'css' function must be a 'css' function result: " + e + ". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.");
})(n) + e[r + 1], e[0]), e, Ff), Bf = (e, t) => {
	if (Pf) e.adoptedStyleSheets = t.map((e) => e instanceof CSSStyleSheet ? e : e.styleSheet);
	else for (let n of t) {
		let t = document.createElement("style"), r = Nf.litNonce;
		r !== void 0 && t.setAttribute("nonce", r), t.textContent = n.cssText, e.appendChild(t);
	}
}, Vf = Pf ? (e) => e : (e) => e instanceof CSSStyleSheet ? ((e) => {
	let t = "";
	for (let n of e.cssRules) t += n.cssText;
	return Rf(t);
})(e) : e, { is: Hf, defineProperty: Uf, getOwnPropertyDescriptor: Wf, getOwnPropertyNames: Gf, getOwnPropertySymbols: Kf, getPrototypeOf: qf } = Object, Jf = globalThis, Yf = Jf.trustedTypes, Xf = Yf ? Yf.emptyScript : "", Zf = Jf.reactiveElementPolyfillSupport, Qf = (e, t) => e, $f = {
	toAttribute(e, t) {
		switch (t) {
			case Boolean:
				e = e ? Xf : null;
				break;
			case Object:
			case Array: e = e == null ? e : JSON.stringify(e);
		}
		return e;
	},
	fromAttribute(e, t) {
		let n = e;
		switch (t) {
			case Boolean:
				n = e !== null;
				break;
			case Number:
				n = e === null ? null : Number(e);
				break;
			case Object:
			case Array: try {
				n = JSON.parse(e);
			} catch {
				n = null;
			}
		}
		return n;
	}
}, ep = (e, t) => !Hf(e, t), tp = {
	attribute: !0,
	type: String,
	converter: $f,
	reflect: !1,
	useDefault: !1,
	hasChanged: ep
};
Symbol.metadata ??= Symbol("metadata"), Jf.litPropertyMetadata ??= /* @__PURE__ */ new WeakMap();
var np = class extends HTMLElement {
	static addInitializer(e) {
		this._$Ei(), (this.l ??= []).push(e);
	}
	static get observedAttributes() {
		return this.finalize(), this._$Eh && [...this._$Eh.keys()];
	}
	static createProperty(e, t = tp) {
		if (t.state && (t.attribute = !1), this._$Ei(), this.prototype.hasOwnProperty(e) && ((t = Object.create(t)).wrapped = !0), this.elementProperties.set(e, t), !t.noAccessor) {
			let n = Symbol(), r = this.getPropertyDescriptor(e, n, t);
			r !== void 0 && Uf(this.prototype, e, r);
		}
	}
	static getPropertyDescriptor(e, t, n) {
		let { get: r, set: i } = Wf(this.prototype, e) ?? {
			get() {
				return this[t];
			},
			set(e) {
				this[t] = e;
			}
		};
		return {
			get: r,
			set(t) {
				let a = r?.call(this);
				i?.call(this, t), this.requestUpdate(e, a, n);
			},
			configurable: !0,
			enumerable: !0
		};
	}
	static getPropertyOptions(e) {
		return this.elementProperties.get(e) ?? tp;
	}
	static _$Ei() {
		if (this.hasOwnProperty(Qf("elementProperties"))) return;
		let e = qf(this);
		e.finalize(), e.l !== void 0 && (this.l = [...e.l]), this.elementProperties = new Map(e.elementProperties);
	}
	static finalize() {
		if (this.hasOwnProperty(Qf("finalized"))) return;
		if (this.finalized = !0, this._$Ei(), this.hasOwnProperty(Qf("properties"))) {
			let e = this.properties, t = [...Gf(e), ...Kf(e)];
			for (let n of t) this.createProperty(n, e[n]);
		}
		let e = this[Symbol.metadata];
		if (e !== null) {
			let t = litPropertyMetadata.get(e);
			if (t !== void 0) for (let [e, n] of t) this.elementProperties.set(e, n);
		}
		this._$Eh = /* @__PURE__ */ new Map();
		for (let [e, t] of this.elementProperties) {
			let n = this._$Eu(e, t);
			n !== void 0 && this._$Eh.set(n, e);
		}
		this.elementStyles = this.finalizeStyles(this.styles);
	}
	static finalizeStyles(e) {
		let t = [];
		if (Array.isArray(e)) {
			let n = new Set(e.flat(1 / 0).reverse());
			for (let e of n) t.unshift(Vf(e));
		} else e !== void 0 && t.push(Vf(e));
		return t;
	}
	static _$Eu(e, t) {
		let n = t.attribute;
		return !1 === n ? void 0 : typeof n == "string" ? n : typeof e == "string" ? e.toLowerCase() : void 0;
	}
	constructor() {
		super(), this._$Ep = void 0, this.isUpdatePending = !1, this.hasUpdated = !1, this._$Em = null, this._$Ev();
	}
	_$Ev() {
		this._$ES = new Promise((e) => this.enableUpdating = e), this._$AL = /* @__PURE__ */ new Map(), this._$E_(), this.requestUpdate(), this.constructor.l?.forEach((e) => e(this));
	}
	addController(e) {
		(this._$EO ??= /* @__PURE__ */ new Set()).add(e), this.renderRoot !== void 0 && this.isConnected && e.hostConnected?.();
	}
	removeController(e) {
		this._$EO?.delete(e);
	}
	_$E_() {
		let e = /* @__PURE__ */ new Map(), t = this.constructor.elementProperties;
		for (let n of t.keys()) this.hasOwnProperty(n) && (e.set(n, this[n]), delete this[n]);
		e.size > 0 && (this._$Ep = e);
	}
	createRenderRoot() {
		let e = this.shadowRoot ?? this.attachShadow(this.constructor.shadowRootOptions);
		return Bf(e, this.constructor.elementStyles), e;
	}
	connectedCallback() {
		this.renderRoot ??= this.createRenderRoot(), this.enableUpdating(!0), this._$EO?.forEach((e) => e.hostConnected?.());
	}
	enableUpdating(e) {}
	disconnectedCallback() {
		this._$EO?.forEach((e) => e.hostDisconnected?.());
	}
	attributeChangedCallback(e, t, n) {
		this._$AK(e, n);
	}
	_$ET(e, t) {
		let n = this.constructor.elementProperties.get(e), r = this.constructor._$Eu(e, n);
		if (r !== void 0 && !0 === n.reflect) {
			let i = (n.converter?.toAttribute === void 0 ? $f : n.converter).toAttribute(t, n.type);
			this._$Em = e, i == null ? this.removeAttribute(r) : this.setAttribute(r, i), this._$Em = null;
		}
	}
	_$AK(e, t) {
		let n = this.constructor, r = n._$Eh.get(e);
		if (r !== void 0 && this._$Em !== r) {
			let e = n.getPropertyOptions(r), i = typeof e.converter == "function" ? { fromAttribute: e.converter } : e.converter?.fromAttribute === void 0 ? $f : e.converter;
			this._$Em = r;
			let a = i.fromAttribute(t, e.type);
			this[r] = a ?? this._$Ej?.get(r) ?? a, this._$Em = null;
		}
	}
	requestUpdate(e, t, n, r = !1, i) {
		if (e !== void 0) {
			let a = this.constructor;
			if (!1 === r && (i = this[e]), n ??= a.getPropertyOptions(e), !((n.hasChanged ?? ep)(i, t) || n.useDefault && n.reflect && i === this._$Ej?.get(e) && !this.hasAttribute(a._$Eu(e, n)))) return;
			this.C(e, t, n);
		}
		!1 === this.isUpdatePending && (this._$ES = this._$EP());
	}
	C(e, t, { useDefault: n, reflect: r, wrapped: i }, a) {
		n && !(this._$Ej ??= /* @__PURE__ */ new Map()).has(e) && (this._$Ej.set(e, a ?? t ?? this[e]), !0 !== i || a !== void 0) || (this._$AL.has(e) || (this.hasUpdated || n || (t = void 0), this._$AL.set(e, t)), !0 === r && this._$Em !== e && (this._$Eq ??= /* @__PURE__ */ new Set()).add(e));
	}
	async _$EP() {
		this.isUpdatePending = !0;
		try {
			await this._$ES;
		} catch (e) {
			Promise.reject(e);
		}
		let e = this.scheduleUpdate();
		return e != null && await e, !this.isUpdatePending;
	}
	scheduleUpdate() {
		return this.performUpdate();
	}
	performUpdate() {
		if (!this.isUpdatePending) return;
		if (!this.hasUpdated) {
			if (this.renderRoot ??= this.createRenderRoot(), this._$Ep) {
				for (let [e, t] of this._$Ep) this[e] = t;
				this._$Ep = void 0;
			}
			let e = this.constructor.elementProperties;
			if (e.size > 0) for (let [t, n] of e) {
				let { wrapped: e } = n, r = this[t];
				!0 !== e || this._$AL.has(t) || r === void 0 || this.C(t, void 0, n, r);
			}
		}
		let e = !1, t = this._$AL;
		try {
			e = this.shouldUpdate(t), e ? (this.willUpdate(t), this._$EO?.forEach((e) => e.hostUpdate?.()), this.update(t)) : this._$EM();
		} catch (t) {
			throw e = !1, this._$EM(), t;
		}
		e && this._$AE(t);
	}
	willUpdate(e) {}
	_$AE(e) {
		this._$EO?.forEach((e) => e.hostUpdated?.()), this.hasUpdated || (this.hasUpdated = !0, this.firstUpdated(e)), this.updated(e);
	}
	_$EM() {
		this._$AL = /* @__PURE__ */ new Map(), this.isUpdatePending = !1;
	}
	get updateComplete() {
		return this.getUpdateComplete();
	}
	getUpdateComplete() {
		return this._$ES;
	}
	shouldUpdate(e) {
		return !0;
	}
	update(e) {
		this._$Eq &&= this._$Eq.forEach((e) => this._$ET(e, this[e])), this._$EM();
	}
	updated(e) {}
	firstUpdated(e) {}
};
np.elementStyles = [], np.shadowRootOptions = { mode: "open" }, np[Qf("elementProperties")] = /* @__PURE__ */ new Map(), np[Qf("finalized")] = /* @__PURE__ */ new Map(), Zf?.({ ReactiveElement: np }), (Jf.reactiveElementVersions ??= []).push("2.1.2");
// node_modules/lit-html/lit-html.js
var rp = globalThis, ip = (e) => e, ap = rp.trustedTypes, op = ap ? ap.createPolicy("lit-html", { createHTML: (e) => e }) : void 0, sp = "$lit$", cp = `lit$${Math.random().toFixed(9).slice(2)}$`, lp = "?" + cp, up = `<${lp}>`, dp = document, fp = () => dp.createComment(""), pp = (e) => e === null || typeof e != "object" && typeof e != "function", mp = Array.isArray, hp = (e) => mp(e) || typeof e?.[Symbol.iterator] == "function", gp = "[ 	\n\f\r]", _p = /<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g, vp = /-->/g, yp = />/g, bp = RegExp(`>|${gp}(?:([^\\s"'>=/]+)(${gp}*=${gp}*(?:[^ \t\n\f\r"'\`<>=]|("|')|))|$)`, "g"), xp = /'/g, Sp = /"/g, Cp = /^(?:script|style|textarea|title)$/i, wp = (e) => (t, ...n) => ({
	_$litType$: e,
	strings: t,
	values: n
}), G = wp(1), K = wp(2), Tp = Symbol.for("lit-noChange"), q = Symbol.for("lit-nothing"), Ep = /* @__PURE__ */ new WeakMap(), Dp = dp.createTreeWalker(dp, 129);
function Op(e, t) {
	if (!mp(e) || !e.hasOwnProperty("raw")) throw Error("invalid template strings array");
	return op === void 0 ? t : op.createHTML(t);
}
var kp = (e, t) => {
	let n = e.length - 1, r = [], i, a = t === 2 ? "<svg>" : t === 3 ? "<math>" : "", o = _p;
	for (let t = 0; t < n; t++) {
		let n = e[t], s, c, l = -1, u = 0;
		for (; u < n.length && (o.lastIndex = u, c = o.exec(n), c !== null);) u = o.lastIndex, o === _p ? c[1] === "!--" ? o = vp : c[1] === void 0 ? c[2] === void 0 ? c[3] !== void 0 && (o = bp) : (Cp.test(c[2]) && (i = RegExp("</" + c[2], "g")), o = bp) : o = yp : o === bp ? c[0] === ">" ? (o = i ?? _p, l = -1) : c[1] === void 0 ? l = -2 : (l = o.lastIndex - c[2].length, s = c[1], o = c[3] === void 0 ? bp : c[3] === "\"" ? Sp : xp) : o === Sp || o === xp ? o = bp : o === vp || o === yp ? o = _p : (o = bp, i = void 0);
		let d = o === bp && e[t + 1].startsWith("/>") ? " " : "";
		a += o === _p ? n + up : l >= 0 ? (r.push(s), n.slice(0, l) + sp + n.slice(l) + cp + d) : n + cp + (l === -2 ? t : d);
	}
	return [Op(e, a + (e[n] || "<?>") + (t === 2 ? "</svg>" : t === 3 ? "</math>" : "")), r];
}, Ap = class e {
	constructor({ strings: t, _$litType$: n }, r) {
		let i;
		this.parts = [];
		let a = 0, o = 0, s = t.length - 1, c = this.parts, [l, u] = kp(t, n);
		if (this.el = e.createElement(l, r), Dp.currentNode = this.el.content, n === 2 || n === 3) {
			let e = this.el.content.firstChild;
			e.replaceWith(...e.childNodes);
		}
		for (; (i = Dp.nextNode()) !== null && c.length < s;) {
			if (i.nodeType === 1) {
				if (i.hasAttributes()) for (let e of i.getAttributeNames()) if (e.endsWith(sp)) {
					let t = u[o++], n = i.getAttribute(e).split(cp), r = /([.?@])?(.*)/.exec(t);
					c.push({
						type: 1,
						index: a,
						name: r[2],
						strings: n,
						ctor: r[1] === "." ? Fp : r[1] === "?" ? Ip : r[1] === "@" ? Lp : Pp
					}), i.removeAttribute(e);
				} else e.startsWith(cp) && (c.push({
					type: 6,
					index: a
				}), i.removeAttribute(e));
				if (Cp.test(i.tagName)) {
					let e = i.textContent.split(cp), t = e.length - 1;
					if (t > 0) {
						i.textContent = ap ? ap.emptyScript : "";
						for (let n = 0; n < t; n++) i.append(e[n], fp()), Dp.nextNode(), c.push({
							type: 2,
							index: ++a
						});
						i.append(e[t], fp());
					}
				}
			} else if (i.nodeType === 8) {
				if (i.data === lp) c.push({
					type: 2,
					index: a
				});
				else {
					let e = -1;
					for (; (e = i.data.indexOf(cp, e + 1)) !== -1;) c.push({
						type: 7,
						index: a
					}), e += cp.length - 1;
				}
			}
			a++;
		}
	}
	static createElement(e, t) {
		let n = dp.createElement("template");
		return n.innerHTML = e, n;
	}
};
function jp(e, t, n = e, r) {
	if (t === Tp) return t;
	let i = r === void 0 ? n._$Cl : n._$Co?.[r], a = pp(t) ? void 0 : t._$litDirective$;
	return i?.constructor !== a && (i?._$AO?.(!1), a === void 0 ? i = void 0 : (i = new a(e), i._$AT(e, n, r)), r === void 0 ? n._$Cl = i : (n._$Co ??= [])[r] = i), i !== void 0 && (t = jp(e, i._$AS(e, t.values), i, r)), t;
}
var Mp = class {
	constructor(e, t) {
		this._$AV = [], this._$AN = void 0, this._$AD = e, this._$AM = t;
	}
	get parentNode() {
		return this._$AM.parentNode;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	u(e) {
		let { el: { content: t }, parts: n } = this._$AD, r = (e?.creationScope ?? dp).importNode(t, !0);
		Dp.currentNode = r;
		let i = Dp.nextNode(), a = 0, o = 0, s = n[0];
		for (; s !== void 0;) {
			if (a === s.index) {
				let t;
				s.type === 2 ? t = new Np(i, i.nextSibling, this, e) : s.type === 1 ? t = new s.ctor(i, s.name, s.strings, this, e) : s.type === 6 && (t = new Rp(i, this, e)), this._$AV.push(t), s = n[++o];
			}
			a !== s?.index && (i = Dp.nextNode(), a++);
		}
		return Dp.currentNode = dp, r;
	}
	p(e) {
		let t = 0;
		for (let n of this._$AV) n !== void 0 && (n.strings === void 0 ? n._$AI(e[t]) : (n._$AI(e, n, t), t += n.strings.length - 2)), t++;
	}
}, Np = class e {
	get _$AU() {
		return this._$AM?._$AU ?? this._$Cv;
	}
	constructor(e, t, n, r) {
		this.type = 2, this._$AH = q, this._$AN = void 0, this._$AA = e, this._$AB = t, this._$AM = n, this.options = r, this._$Cv = r?.isConnected ?? !0;
	}
	get parentNode() {
		let e = this._$AA.parentNode, t = this._$AM;
		return t !== void 0 && e?.nodeType === 11 && (e = t.parentNode), e;
	}
	get startNode() {
		return this._$AA;
	}
	get endNode() {
		return this._$AB;
	}
	_$AI(e, t = this) {
		e = jp(this, e, t), pp(e) ? e === q || e == null || e === "" ? (this._$AH !== q && this._$AR(), this._$AH = q) : e !== this._$AH && e !== Tp && this._(e) : e._$litType$ === void 0 ? e.nodeType === void 0 ? hp(e) ? this.k(e) : this._(e) : this.T(e) : this.$(e);
	}
	O(e) {
		return this._$AA.parentNode.insertBefore(e, this._$AB);
	}
	T(e) {
		this._$AH !== e && (this._$AR(), this._$AH = this.O(e));
	}
	_(e) {
		this._$AH !== q && pp(this._$AH) ? this._$AA.nextSibling.data = e : this.T(dp.createTextNode(e)), this._$AH = e;
	}
	$(e) {
		let { values: t, _$litType$: n } = e, r = typeof n == "number" ? this._$AC(e) : (n.el === void 0 && (n.el = Ap.createElement(Op(n.h, n.h[0]), this.options)), n);
		if (this._$AH?._$AD === r) this._$AH.p(t);
		else {
			let e = new Mp(r, this), n = e.u(this.options);
			e.p(t), this.T(n), this._$AH = e;
		}
	}
	_$AC(e) {
		let t = Ep.get(e.strings);
		return t === void 0 && Ep.set(e.strings, t = new Ap(e)), t;
	}
	k(t) {
		mp(this._$AH) || (this._$AH = [], this._$AR());
		let n = this._$AH, r, i = 0;
		for (let a of t) i === n.length ? n.push(r = new e(this.O(fp()), this.O(fp()), this, this.options)) : r = n[i], r._$AI(a), i++;
		i < n.length && (this._$AR(r && r._$AB.nextSibling, i), n.length = i);
	}
	_$AR(e = this._$AA.nextSibling, t) {
		for (this._$AP?.(!1, !0, t); e !== this._$AB;) {
			let t = ip(e).nextSibling;
			ip(e).remove(), e = t;
		}
	}
	setConnected(e) {
		this._$AM === void 0 && (this._$Cv = e, this._$AP?.(e));
	}
}, Pp = class {
	get tagName() {
		return this.element.tagName;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	constructor(e, t, n, r, i) {
		this.type = 1, this._$AH = q, this._$AN = void 0, this.element = e, this.name = t, this._$AM = r, this.options = i, n.length > 2 || n[0] !== "" || n[1] !== "" ? (this._$AH = Array(n.length - 1).fill(/* @__PURE__ */ new String()), this.strings = n) : this._$AH = q;
	}
	_$AI(e, t = this, n, r) {
		let i = this.strings, a = !1;
		if (i === void 0) e = jp(this, e, t, 0), a = !pp(e) || e !== this._$AH && e !== Tp, a && (this._$AH = e);
		else {
			let r = e, o, s;
			for (e = i[0], o = 0; o < i.length - 1; o++) s = jp(this, r[n + o], t, o), s === Tp && (s = this._$AH[o]), a ||= !pp(s) || s !== this._$AH[o], s === q ? e = q : e !== q && (e += (s ?? "") + i[o + 1]), this._$AH[o] = s;
		}
		a && !r && this.j(e);
	}
	j(e) {
		e === q ? this.element.removeAttribute(this.name) : this.element.setAttribute(this.name, e ?? "");
	}
}, Fp = class extends Pp {
	constructor() {
		super(...arguments), this.type = 3;
	}
	j(e) {
		this.element[this.name] = e === q ? void 0 : e;
	}
}, Ip = class extends Pp {
	constructor() {
		super(...arguments), this.type = 4;
	}
	j(e) {
		this.element.toggleAttribute(this.name, !!e && e !== q);
	}
}, Lp = class extends Pp {
	constructor(e, t, n, r, i) {
		super(e, t, n, r, i), this.type = 5;
	}
	_$AI(e, t = this) {
		if ((e = jp(this, e, t, 0) ?? q) === Tp) return;
		let n = this._$AH, r = e === q && n !== q || e.capture !== n.capture || e.once !== n.once || e.passive !== n.passive, i = e !== q && (n === q || r);
		r && this.element.removeEventListener(this.name, this, n), i && this.element.addEventListener(this.name, this, e), this._$AH = e;
	}
	handleEvent(e) {
		typeof this._$AH == "function" ? this._$AH.call(this.options?.host ?? this.element, e) : this._$AH.handleEvent(e);
	}
}, Rp = class {
	constructor(e, t, n) {
		this.element = e, this.type = 6, this._$AN = void 0, this._$AM = t, this.options = n;
	}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AI(e) {
		jp(this, e);
	}
}, zp = {
	M: sp,
	P: cp,
	A: lp,
	C: 1,
	L: kp,
	R: Mp,
	D: hp,
	V: jp,
	I: Np,
	H: Pp,
	N: Ip,
	U: Lp,
	B: Fp,
	F: Rp
};
(0, rp.litHtmlPolyfillSupport)?.(Ap, Np), (rp.litHtmlVersions ??= []).push("3.3.3");
var Bp = (e, t, n) => {
	let r = n?.renderBefore ?? t, i = r._$litPart$;
	if (i === void 0) {
		let e = n?.renderBefore ?? null;
		r._$litPart$ = i = new Np(t.insertBefore(fp(), e), e, void 0, n ?? {});
	}
	return i._$AI(e), i;
}, Vp = globalThis, Hp = class extends np {
	constructor() {
		super(...arguments), this.renderOptions = { host: this }, this._$Do = void 0;
	}
	createRenderRoot() {
		let e = super.createRenderRoot();
		return this.renderOptions.renderBefore ??= e.firstChild, e;
	}
	update(e) {
		let t = this.render();
		this.hasUpdated || (this.renderOptions.isConnected = this.isConnected), super.update(e), this._$Do = Bp(t, this.renderRoot, this.renderOptions);
	}
	connectedCallback() {
		super.connectedCallback(), this._$Do?.setConnected(!0);
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this._$Do?.setConnected(!1);
	}
	render() {
		return Tp;
	}
};
Hp._$litElement$ = !0, Hp.finalized = !0, Vp.litElementHydrateSupport?.({ LitElement: Hp }), (0, Vp.litElementPolyfillSupport)?.({ LitElement: Hp }), (Vp.litElementVersions ??= []).push("4.2.2");
// node_modules/lit-html/directive.js
var Up = {
	ATTRIBUTE: 1,
	CHILD: 2,
	PROPERTY: 3,
	BOOLEAN_ATTRIBUTE: 4,
	EVENT: 5,
	ELEMENT: 6
}, Wp = (e) => (...t) => ({
	_$litDirective$: e,
	values: t
}), Gp = class {
	constructor(e) {}
	get _$AU() {
		return this._$AM._$AU;
	}
	_$AT(e, t, n) {
		this._$Ct = e, this._$AM = t, this._$Ci = n;
	}
	_$AS(e, t) {
		return this.update(e, t);
	}
	update(e, t) {
		return this.render(...t);
	}
}, { I: Kp } = zp, qp = (e) => e.strings === void 0, Jp = {}, Yp = (e, t = Jp) => e._$AH = t, Xp = Wp(class extends Gp {
	constructor() {
		super(...arguments), this.key = q;
	}
	render(e, t) {
		return this.key = e, t;
	}
	update(e, [t, n]) {
		return t !== this.key && (Yp(e), this.key = t), n;
	}
}), Zp = class extends Gp {
	constructor(e) {
		if (super(e), this.it = q, e.type !== Up.CHILD) throw Error(this.constructor.directiveName + "() can only be used in child bindings");
	}
	render(e) {
		if (e === q || e == null) return this._t = void 0, this.it = e;
		if (e === Tp) return e;
		if (typeof e != "string") throw Error(this.constructor.directiveName + "() called with a non-string value");
		if (e === this.it) return this._t;
		this.it = e;
		let t = [e];
		return t.raw = t, this._t = {
			_$litType$: this.constructor.resultType,
			strings: t,
			values: []
		};
	}
};
Zp.directiveName = "unsafeHTML", Zp.resultType = 1;
// node_modules/lit-html/directives/unsafe-svg.js
var Qp = class extends Zp {};
Qp.directiveName = "unsafeSVG", Qp.resultType = 2;
var $p = Wp(Qp), em = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M69.12,94.15,28.5,128l40.62,33.85a8,8,0,1,1-10.24,12.29l-48-40a8,8,0,0,1,0-12.29l48-40a8,8,0,0,1,10.24,12.3Zm176,27.7-48-40a8,8,0,1,0-10.24,12.3L227.5,128l-40.62,33.85a8,8,0,1,0,10.24,12.29l48-40a8,8,0,0,0,0-12.29ZM162.73,32.48a8,8,0,0,0-10.25,4.79l-64,176a8,8,0,0,0,4.79,10.26A8.14,8.14,0,0,0,96,224a8,8,0,0,0,7.52-5.27l64-176A8,8,0,0,0,162.73,32.48Z\"/></svg>", tm = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M224,128a96,96,0,0,1-94.71,96H128A95.38,95.38,0,0,1,62.1,197.8a8,8,0,0,1,11-11.63A80,80,0,1,0,71.43,71.39a3.07,3.07,0,0,1-.26.25L44.59,96H72a8,8,0,0,1,0,16H24a8,8,0,0,1-8-8V56a8,8,0,0,1,16,0V85.8L60.25,60A96,96,0,0,1,224,128Z\"/></svg>", nm = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M231.87,114l-168-95.89A16,16,0,0,0,40.92,37.34L71.55,128,40.92,218.67A16,16,0,0,0,56,240a16.15,16.15,0,0,0,7.93-2.1l167.92-96.05a16,16,0,0,0,.05-27.89ZM56,224a.56.56,0,0,0,0-.12L85.74,136H144a8,8,0,0,0,0-16H85.74L56.06,32.16A.46.46,0,0,0,56,32l168,95.83Z\"/></svg>", rm = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M197.58,129.06,146,110l-19-51.62a15.92,15.92,0,0,0-29.88,0L78,110l-51.62,19a15.92,15.92,0,0,0,0,29.88L78,178l19,51.62a15.92,15.92,0,0,0,29.88,0L146,178l51.62-19a15.92,15.92,0,0,0,0-29.88ZM137,164.22a8,8,0,0,0-4.74,4.74L112,223.85,91.78,169A8,8,0,0,0,87,164.22L32.15,144,87,123.78A8,8,0,0,0,91.78,119L112,64.15,132.22,119a8,8,0,0,0,4.74,4.74L191.85,144ZM144,40a8,8,0,0,1,8-8h16V16a8,8,0,0,1,16,0V32h16a8,8,0,0,1,0,16H184V64a8,8,0,0,1-16,0V48H152A8,8,0,0,1,144,40ZM248,88a8,8,0,0,1-8,8h-8v8a8,8,0,0,1-16,0V96h-8a8,8,0,0,1,0-16h8V72a8,8,0,0,1,16,0v8h8A8,8,0,0,1,248,88Z\"/></svg>", im = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M200,40H56A16,16,0,0,0,40,56V200a16,16,0,0,0,16,16H200a16,16,0,0,0,16-16V56A16,16,0,0,0,200,40Zm0,160H56V56H200V200Z\"/></svg>", am = "<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 256 256\" fill=\"currentColor\"><path d=\"M216,48H176V40a24,24,0,0,0-24-24H104A24,24,0,0,0,80,40v8H40a8,8,0,0,0,0,16h8V208a16,16,0,0,0,16,16H192a16,16,0,0,0,16-16V64h8a8,8,0,0,0,0-16ZM96,40a8,8,0,0,1,8-8h48a8,8,0,0,1,8,8v8H96Zm96,168H64V64H192ZM112,104v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Zm48,0v64a8,8,0,0,1-16,0V104a8,8,0,0,1,16,0Z\"/></svg>", om = "important", sm = " !" + om, cm = Wp(class extends Gp {
	constructor(e) {
		if (super(e), e.type !== Up.ATTRIBUTE || e.name !== "style" || e.strings?.length > 2) throw Error("The `styleMap` directive must be used in the `style` attribute and must be the only part in the attribute.");
	}
	render(e) {
		return Object.keys(e).reduce((t, n) => {
			let r = e[n];
			return r == null ? t : t + `${n = n.includes("-") ? n : n.replace(/(?:^(webkit|moz|ms|o)|)(?=[A-Z])/g, "-$&").toLowerCase()}:${r};`;
		}, "");
	}
	update(e, [t]) {
		let { style: n } = e.element;
		if (this.ft === void 0) return this.ft = new Set(Object.keys(t)), this.render(t);
		for (let e of this.ft) t[e] ?? (this.ft.delete(e), e.includes("-") ? n.removeProperty(e) : n[e] = null);
		for (let e in t) {
			let r = t[e];
			if (r != null) {
				this.ft.add(e);
				let t = typeof r == "string" && r.endsWith(sm);
				e.includes("-") || t ? n.setProperty(e, t ? r.slice(0, -11) : r, t ? om : "") : n[e] = r;
			}
		}
		return Tp;
	}
});
// node_modules/@openuidev/lang-core/dist/runtime.mjs
function lm({ bundleBlocked: e, queryManager: t, evaluationContext: n, store: r, actions: i, getFormPayload: a, onAction: o, getParseResult: s }) {
	return async (c, l, u) => {
		if (e) return;
		let d = o();
		if (u && !("steps" in u)) {
			let e = a(l), t = u.type || "continue_conversation";
			if (i && Object.prototype.hasOwnProperty.call(i, t)) return;
			let n = { ...u.params || {} };
			u.url && (n.url = u.url), u.context && (n.context = u.context), d?.({
				type: t,
				params: n,
				humanFriendlyMessage: c,
				formState: e,
				formName: l
			});
			return;
		}
		let f = u;
		if (f?.steps) for (let e of f.steps) switch (e.type) {
			case ol.Run:
				if (e.refType === "mutation") {
					let r = s()?.mutationStatements?.find((t) => t.statementId === e.statementId), i = r?.argsAST ? W(r.argsAST, n) : {};
					if (!await t.fireMutation(e.statementId, i)) return;
				} else t.invalidate([e.statementId]);
				break;
			case ol.ToAssistant:
				d?.({
					type: "continue_conversation",
					params: e.context === void 0 ? {} : { context: e.context },
					humanFriendlyMessage: e.message,
					formState: a(l),
					formName: l
				});
				break;
			case ol.OpenUrl:
				d?.({
					type: "open_url",
					params: { url: e.url },
					humanFriendlyMessage: "",
					formState: a(l),
					formName: l
				});
				break;
			case "custom_action":
				d?.({
					type: e.name,
					params: e.params,
					humanFriendlyMessage: "",
					formState: a(l),
					formName: l
				});
				break;
			case ol.Set: {
				if (!e.valueAST) {
					console.warn(`[openui] Set action for ${e.target} has no valueAST — skipping`);
					break;
				}
				let t = W(e.valueAST, n);
				r.set(e.target, t);
				break;
			}
			case ol.Reset: {
				let t = s()?.stateDeclarations ?? {};
				for (let n of e.targets) r.set(n, t[n] ?? null, { pristine: !0 });
				break;
			}
		}
		else d?.({
			type: "continue_conversation",
			params: {},
			humanFriendlyMessage: c,
			formState: a(l),
			formName: l
		});
	};
}
function um({ component: e, error: t }) {
	return {
		source: "runtime",
		code: "render-error",
		component: e,
		message: `Component ${e} render failed: ${t instanceof Error ? t.message : String(t)}`
	};
}
var dm = "https://www.openui.com/docs/openui-lang/reliability";
function fm(e) {
	let t = e.map((e) => `  - ${e.source}/${e.code}: ${e.message}`);
	return [
		`[openui] Rendered with ${e.length} error${e.length === 1 ? "" : "s"}:`,
		...t,
		`See ${dm} for how to fix and prevent these errors.`
	].join("\n");
}
function pm() {
	let e = "", t = /* @__PURE__ */ new Map(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	return {
		report(n, i) {
			if (n.isStreaming) {
				e !== "" && (e = "", i?.([]));
				return;
			}
			let a = [], { parseError: o, result: s, library: c, response: l } = n;
			o && a.push(o), l && !s?.meta.statementCount && !o && a.push({
				source: "parser",
				code: "parse-failed",
				message: "Response could not be parsed as valid openui-lang",
				hint: `The entire response must be valid openui-lang code starting with root = ${c.root ?? "Root"}(...)`
			}), s?.meta.errors.length && a.push(...Cd(s.meta.errors, c.toJSONSchema(), Object.keys(c.components))), a.push(...n.runtimeErrors);
			for (let [e, i] of t) (n.settled || !r.has(e)) && a.push(i);
			n.settled && r.clear(), a.push(...n.queryErrors ?? []);
			let u = JSON.stringify(a);
			u !== e && (e = u, i ? i(a) : a.length > 0 && console.error(fm(a)));
		},
		setRenderError(e, i, a) {
			if (!i) return n.delete(e), r.delete(e), t.delete(e);
			if (a) return n.add(e), r.delete(e), t.delete(e);
			n.delete(e) && r.add(e);
			let o = um(i);
			return t.get(e)?.message !== o.message && (t.set(e, o), !0);
		},
		clearRenderErrors() {
			t.clear(), n.clear(), r.clear();
		}
	};
}
function mm(e, t) {
	return Object.fromEntries(Object.entries(e.functions ?? {}).flatMap(([e, n]) => {
		let r = t?.[e]?.fn;
		return r ? [[e, {
			...n,
			fn: r
		}]] : [];
	}));
}
function hm(e, t) {
	if (!e || e.length !== t.length) return !1;
	for (let n = 0; n < e.length; n++) if (!Object.is(e[n], t[n])) return !1;
	return !0;
}
function gm() {
	let e = null, t;
	return (n, r) => (hm(e, n) || (t = r(), e = n), t);
}
function _m() {
	let e = null;
	return (t, n) => {
		hm(e, t) || (e = t, n());
	};
}
var vm = "]]>openui:scripts", ym = /^\]\]>openui:content(?:\?.*)?\r?$(\n?)/m, bm = /^\]\]>openui:scripts(?=\?|\r?$)/gm;
function xm(e) {
	if (!e.includes("]]>")) return -1;
	let t = "", n = !1;
	for (let r = 0; r < e.length; r++) {
		let i = e[r];
		if (t) n ? n = !1 : i === "\\" ? n = !0 : i === t && (t = "");
		else if (i === "#" || i === "/" && e[r + 1] === "/") {
			let t = e.indexOf("\n", r);
			if (t < 0) return -1;
			r = t;
		} else if (i === "\"" || i === "'") t = i;
		else if (e.startsWith("]]>", r)) return r;
	}
	return -1;
}
function Sm(e, t) {
	try {
		let { count: n } = JSON.parse(e), r = JSON.parse(t);
		if (!Array.isArray(r) || !Number.isSafeInteger(n) || n !== r.length) return null;
		let i = /* @__PURE__ */ new Set();
		for (let e of r) {
			if (!e || typeof e.name != "string" || !e.name || typeof e.code != "string" || i.has(e.name)) return null;
			i.add(e.name);
		}
		return {
			names: i,
			revision: JSON.stringify(r.map((e) => ({
				name: e.name,
				code: e.code
			})).sort((e, t) => e.name.localeCompare(t.name)))
		};
	} catch {
		return null;
	}
}
function Cm(e, t) {
	let n = e ?? "", r = ym.exec(n), i = !!r && (!t || r[1] === "\n"), { content: a, end: o } = kl(n.replace(bm, "$& "), { streaming: t }), s = a, c = !1, l = null, u = xm(s);
	if (u >= 0 && s.startsWith(vm, u)) {
		c = !0;
		let e = s.indexOf("\n", u), t = s.length;
		if (e >= 0) {
			let n = xm(s.slice(e + 1));
			n >= 0 && (t = e + 1 + n), l = Sm(s.slice(u + 17, e), s.slice(e + 1, t));
		}
		let n = u > 0 ? s.slice(0, u).replace(/\r?\n$/, "") : "", r = s.slice(t);
		s = r ? `${n}\n${r}` : n;
	}
	if (!i && !c && !o) return {
		program: s,
		scripts: /* @__PURE__ */ new Set(),
		complete: !0,
		isBundle: !1,
		error: void 0
	};
	let d = c && !l ? "Invalid scripts bundle" : void 0;
	return {
		program: s,
		scripts: l?.names ?? /* @__PURE__ */ new Set(),
		complete: !d && (o || !t || !i),
		isBundle: !0,
		error: t ? void 0 : d,
		...l?.names.size ? { scriptRevision: l.revision } : {}
	};
}
function wm(e) {
	return e && typeof e == "object" && !Array.isArray(e) && "value" in e ? e.value : e;
}
function Tm(e, t) {
	return {
		getFieldValue(t, n) {
			if (!t) return wm(e.get(n));
			let r = e.get(t);
			if (r && typeof r == "object" && !Array.isArray(r)) return wm(r[n]);
		},
		setFieldValue(n, r, i, a, o = !0) {
			let s = {
				value: a,
				componentType: r
			};
			if (!n) e.set(i, s);
			else {
				let t = e.get(n), r = t && typeof t == "object" && !Array.isArray(t) ? t : {};
				e.set(n, {
					...r,
					[i]: s
				});
			}
			o && t()?.(e.getSnapshot());
		},
		getFormPayload(t) {
			if (t) {
				let n = e.get(t);
				if (n && typeof n == "object" && !Array.isArray(n)) return { [t]: n };
			}
			return e.getSnapshot();
		}
	};
}
function Em(e, t) {
	return ({ formName: n, componentType: r, name: i, existingValue: a, defaultValue: o, shouldTriggerSaveCallback: s = !1 }) => {
		!e && a === void 0 && o !== void 0 && t(n, r, i, o, s);
	};
}
function Dm() {
	let e = !1, t = Symbol(), n = null;
	return {
		initialize(n, r, i) {
			if (!r && !i) return;
			let a = `${JSON.stringify(r)}::${JSON.stringify(i)}`;
			if (t === a) return;
			t = a, e = !0;
			let o = {};
			if (i) for (let [e, t] of Object.entries(i)) e.startsWith("$") ? o[e] = t : n.set(e, t);
			n.initialize(r ?? {}, o), e = !1;
		},
		listen(t, r) {
			return n = t.getSnapshot(), t.subscribe(() => {
				let i = t.getSnapshot();
				e || i === n || (n = null, r()?.(i));
			});
		}
	};
}
function Om(e) {
	return { async callTool(t, n) {
		let r = e();
		if (r == null) throw Error("[openui] toolProvider is null");
		if (typeof r.callTool == "function") return Od(await r.callTool({
			name: t,
			arguments: n
		}));
		let i = r, a = i[t];
		if (!a) throw new kd(t, Object.keys(i));
		return a(n);
	} };
}
function km(e, t, n) {
	let r = t.error ? {
		source: "parser",
		code: "parse-failed",
		message: t.error
	} : null;
	if (!t.program) return {
		result: null,
		parseError: r
	};
	try {
		return {
			result: e.set(t.program, !n),
			parseError: r
		};
	} catch (e) {
		return r = {
			source: "parser",
			code: "parse-exception",
			message: `Parser crashed: ${e instanceof Error ? e.message : String(e)}`,
			hint: "The response may contain syntax the parser cannot handle"
		}, {
			result: null,
			parseError: r
		};
	}
}
var Am = (e) => e.__openui_errors.filter((e) => e.source === "query");
function jm(e) {
	let { library: t } = e, n = () => e.callbacks?.() ?? {}, r = () => n().onStateUpdate, i = t.toJSONSchema(), a = xd(i, t.root), o = mm(i, t.functions), s = Pd(), c = Tm(s, r), l = Om(() => e.toolProvider?.()), u = Dm(), d = pm(), f = {
		revision: null,
		names: /* @__PURE__ */ new Set()
	}, p = [], m = null, h = null, g = null, _ = {
		bundle: gm(),
		parsed: gm(),
		queryManager: gm(),
		context: gm(),
		scriptDeps: gm(),
		trigger: gm(),
		applyDefault: gm(),
		view: gm(),
		evaluated: gm(),
		queryErrors: gm(),
		tree: gm(),
		out: gm()
	};
	function ee(e) {
		let { result: n } = e;
		if (!n?.root && !n?.rootExpression) return {
			root: n?.root ?? null,
			result: n,
			runtimeErrors: p
		};
		let r = [], i = {
			ctx: e.view.evaluationContext,
			library: t,
			store: s,
			errors: r
		};
		try {
			let e = Td(n, i);
			return p = r, {
				root: e,
				result: {
					...n,
					root: e
				},
				runtimeErrors: p
			};
		} catch (e) {
			let t = e instanceof Error ? e.message : String(e);
			return r.push({
				source: "runtime",
				code: "runtime-error",
				message: `Prop evaluation failed: ${t}`
			}), p = r, {
				root: n.root,
				result: n,
				runtimeErrors: p
			};
		}
	}
	let v = null;
	function te(e) {
		let { queryManager: t, evaluationContext: n } = e.view, r = t.getSnapshot();
		v = {
			store: s.getSnapshot(),
			queries: r
		};
		let i = _.evaluated([
			e.result,
			n,
			s.getSnapshot(),
			r
		], () => ee(e)), a = r.__openui_loading.length > 0 || e.inputStreaming && e.bundleBlocked && (e.result?.queryStatements.length ?? 0) > 0, o = _.queryErrors([r], () => Am(r));
		return {
			evaluated: i,
			tree: _.tree([
				i,
				a,
				o
			], () => ({
				root: i.root,
				isQueryLoading: a,
				queryErrors: o
			})),
			snapshot: r
		};
	}
	function y(t, r) {
		let u = _.bundle([t, r], () => Cm(t, r)), d = r || !u.complete || !!u.error, p = u.isBundle && d;
		d || (f = {
			revision: "scriptRevision" in u ? u.scriptRevision ?? null : null,
			names: u.scripts
		});
		let g = f, ee = _.parsed([
			u.program,
			u.error,
			r
		], () => km(a, u, r)), v = e.toolProvider?.() == null ? null : l, y = _.queryManager([v], () => Nd(v)), b = _.context([y], () => ({
			getState: (e) => wm(s.get(e)),
			resolveRef: (e) => y.getMutationResult(e) || y.getResult(e),
			functions: o,
			actions: i.actions
		})), ne = _.scriptDeps([g.revision, g.names], () => {
			let { revision: e, names: t } = g;
			return (n) => t.has(n) ? { __openuiScriptRevision: e } : void 0;
		}), re = _.trigger([
			p,
			y,
			b
		], () => lm({
			bundleBlocked: p,
			queryManager: y,
			evaluationContext: b,
			store: s,
			actions: i.actions,
			getFormPayload: c.getFormPayload,
			onAction: () => n().onAction,
			getParseResult: () => m?.result ?? null
		})), x = _.applyDefault([d], () => Em(d, c.setFieldValue)), S = {
			isStreaming: d,
			store: s,
			queryManager: y,
			evaluationContext: b,
			triggerAction: re,
			getFieldValue: c.getFieldValue,
			setFieldValue: c.setFieldValue,
			applyDefault: x
		}, ie = {
			view: _.view(Object.values(S), () => S),
			program: u.program,
			result: ee.result,
			parseError: ee.parseError,
			inputStreaming: r,
			bundleBlocked: p,
			scriptDeps: ne,
			initialState: e.initialState?.()
		}, { evaluated: ae, tree: oe, snapshot: se } = te(ie), ce = {
			...ie,
			evaluated: ae,
			querySnapshot: se
		};
		return m = ce, h = _.out([oe, ...Object.values(ce)], () => ({
			view: ce.view,
			tree: oe
		}));
	}
	let b = !1, ne = /* @__PURE__ */ new Set(), re = () => {
		for (let e of [...ne]) e();
	}, x = null, S = null, ie = null, ae = {
		initState: _m(),
		syncQueries: _m(),
		syncMutations: _m(),
		errors: _m(),
		parseResult: _m()
	};
	function oe(e) {
		if (x?.queryManager === e) return;
		x?.release(), e.activate();
		let t = e.subscribe(re);
		x = {
			queryManager: e,
			release: () => {
				t(), e.dispose();
			}
		};
	}
	let se = (e) => n().onParseResult?.(e.result);
	function ce() {
		let e = m;
		if (b && e) try {
			le(e);
		} finally {
			b && !ie && (ie = u.listen(s, r));
		}
	}
	function le(e) {
		let { view: t, result: n } = e;
		oe(t.queryManager), ae.initState([n?.stateDeclarations, e.initialState], () => u.initialize(s, n?.stateDeclarations, e.initialState)), ae.syncQueries([
			t.isStreaming,
			n?.queryStatements,
			t.queryManager,
			t.evaluationContext,
			e.scriptDeps,
			s.getSnapshot()
		], () => {
			t.isStreaming || t.queryManager.evaluateStatements(n?.queryStatements ?? [], t.evaluationContext, { extraDeps: e.scriptDeps });
		}), ae.syncMutations([
			t.isStreaming,
			n?.mutationStatements,
			t.evaluationContext,
			t.queryManager
		], () => {
			if (t.isStreaming) return;
			let e = (n?.mutationStatements ?? []).map((e) => ({
				statementId: e.statementId,
				toolName: e.toolAST ? W(e.toolAST, t.evaluationContext) : ""
			}));
			t.queryManager.registerMutations(e);
		}), fe = e, g = h, ae.errors([
			e.inputStreaming,
			e.program,
			n,
			e.evaluated.result,
			e.querySnapshot
		], () => de(e)), me && (me = !1, de(e)), ae.parseResult([n], () => se(e));
	}
	function ue(e) {
		let t = e.querySnapshot, n = e.view.queryManager.getSnapshot();
		return n !== t && (e.result?.queryStatements ?? []).some(({ statementId: e }) => !(e in t) && e in n);
	}
	function de(e) {
		d.report({
			response: e.program,
			isStreaming: e.inputStreaming,
			result: e.result,
			library: t,
			parseError: e.parseError,
			runtimeErrors: e.evaluated.runtimeErrors,
			queryErrors: e.querySnapshot.__openui_errors,
			settled: !ue(e)
		}, n().onError);
	}
	let fe = null, pe = !1, me = !1;
	function he() {
		b && !pe && (pe = !0, queueMicrotask(() => {
			pe = !1, b && fe && (h === g ? de(fe) : me = !0);
		}));
	}
	function ge() {
		b || (b = !0, S = s.subscribe(re), m && v && (v.store !== s.getSnapshot() || v.queries !== m.view.queryManager.getSnapshot()) && re(), ce());
	}
	function _e() {
		b && (b = !1, x?.release(), x = null, ae.syncQueries = _m(), ae.syncMutations = _m(), ie?.(), ie = null, S?.(), S = null, fe = null, g = null, me = !1, d.clearRenderErrors());
	}
	return {
		render: y,
		mount: ge,
		commit: ce,
		unmount: _e,
		subscribe(e) {
			return ne.add(e), () => {
				ne.delete(e);
			};
		},
		retry() {
			if (!m || m.bundleBlocked) return;
			let { queryManager: e } = m.view;
			e.invalidate(Am(e.getSnapshot()).map((e) => e.statementId));
		},
		getParseResult: () => m?.result ?? null,
		setRenderError(e, t) {
			d.setRenderError(e, t, !!m?.inputStreaming) && he();
		},
		reportOnServer() {
			m && (se(m), de(m));
		}
	};
}
function Mm(e) {
	let t = {};
	return {
		getFieldError: (t) => e.get()[t],
		validateField(t, n, r) {
			let i = Ld(n, r);
			return e.update((e) => e[t] === i ? e : {
				...e,
				[t]: i
			}), !i;
		},
		registerField(e, n, r) {
			t[e] = {
				rules: n,
				getValue: r
			};
		},
		unregisterField(e) {
			delete t[e];
		},
		validateForm() {
			let n = !0, r = {};
			for (let [e, i] of Object.entries(t)) {
				let t = i.getValue();
				typeof t == "object" && t && "value" in t && "componentType" in t && (t = t.value);
				let a = Ld(t, i.rules);
				r[e] = a, a && (n = !1);
			}
			return e.update(r), n;
		},
		clearFieldError(t) {
			e.update((e) => e[t] === void 0 ? e : {
				...e,
				[t]: void 0
			});
		}
	};
}
// src/render/styles.ts
var Nm = zf`
  :host {
    display: block;
    container-type: inline-size;
    color: var(--primary-text-color);
    font-family: var(--ha-font-family-body, var(--paper-font-body1_-_font-family, inherit));
    --gap: var(--ha-space-3, 12px);
    --radius: var(--ha-card-border-radius, 12px);
    --surface: var(--ha-card-background, var(--card-background-color, #fff));
    --line: var(--divider-color, rgba(127, 127, 127, 0.25));
    --muted: var(--secondary-text-color, #6b6b6b);
    --sunk: var(--secondary-background-color, rgba(127, 127, 127, 0.08));
    --oui-track: color-mix(in srgb, var(--primary-text-color, #000) 16%, transparent);
    /* Chart series: a fixed order, checked for colour-blind separation (light and dark steps) */
    --oui-series-1: #257de0;
    --oui-series-2: #f47230;
    --oui-series-3: #00b894;
    --oui-series-4: #f2a600;
    --oui-series-5: #ee7fac;
    --oui-series-6: #008a17;
    --oui-series-7: #6a4ce2;
    --oui-series-8: #ec4647;
  }
  :host([dark]) {
    --oui-series-1: #338ced;
    --oui-series-2: #e76624;
    --oui-series-3: #00a888;
    --oui-series-4: #d28e05;
    --oui-series-5: #e24d8b;
    --oui-series-6: #0aac23;
    --oui-series-7: #9887ef;
    --oui-series-8: #eb6263;
  }

  .oui {
    min-width: 0;
    animation: oui-in 260ms ease-out both;
  }
  /* Fade only: a slide would move things on screen while the panel fills */
  @keyframes oui-in {
    from {
      opacity: 0;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .oui {
      animation: none;
    }
  }

  /* Layout */
  .panel-head h2 {
    margin: 0;
    font-size: var(--ha-font-size-2xl, 24px);
    font-weight: var(--ha-font-weight-bold, 600);
    line-height: 1.25;
  }
  .panel-head p {
    margin: 2px 0 0;
    color: var(--muted);
  }
  .panel-grid {
    margin-top: var(--gap);
    display: grid;
    gap: calc(var(--gap) * 1.5) var(--gap);
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
    align-items: start;
  }
  .panel-grid > .wide,
  .grid > .wide,
  .stack > .wide {
    grid-column: 1 / -1;
  }
  .section {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .section-grid {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  .section-grid > .wide,
  .section-grid > .section {
    grid-column: 1 / -1;
  }
  @container (max-width: 380px) {
    .section-grid {
      grid-template-columns: minmax(0, 1fr);
    }
  }
  .grid {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(auto-fit, minmax(min(100%, 150px), 1fr));
  }
  /* At most --cols columns, but never narrower than a readable tile */
  .grid.fixed {
    grid-template-columns: repeat(
      auto-fill,
      minmax(max(150px, calc((100% - (var(--cols) - 1) * 8px) / var(--cols))), 1fr)
    );
  }
  .grid > .wide {
    grid-column: auto;
  }
  .stack {
    display: flex;
    min-width: 0;
  }
  .stack > * {
    min-width: 0;
  }
  .muted {
    color: var(--muted);
  }

  /* Text */
  .callout {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px 16px;
    border-radius: var(--radius);
    border-left: 4px solid var(--info-color, #039be5);
    background: color-mix(in srgb, var(--info-color, #039be5) 12%, transparent);
  }
  .callout.success {
    border-color: var(--success-color, #43a047);
    background: color-mix(in srgb, var(--success-color, #43a047) 12%, transparent);
  }
  .callout.warning {
    border-color: var(--warning-color, #ffa600);
    background: color-mix(in srgb, var(--warning-color, #ffa600) 14%, transparent);
  }
  .callout.error {
    border-color: var(--error-color, #db4437);
    background: color-mix(in srgb, var(--error-color, #db4437) 12%, transparent);
  }
  .badges {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }

  /* Controls */
  .buttons,
  .form-buttons {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .btn {
    font: inherit;
    font-weight: 500;
    font-size: 14px;
    min-height: 40px;
    padding: 0 18px;
    border-radius: 20px;
    border: 1px solid transparent;
    cursor: pointer;
    transition:
      filter 120ms,
      transform 80ms;
  }
  .btn.primary {
    background: var(--primary-color);
    color: var(--text-primary-color, #fff);
  }
  .btn.secondary {
    background: transparent;
    color: var(--primary-color);
    border-color: var(--line);
  }
  .btn.tertiary {
    background: transparent;
    color: var(--primary-color);
    padding: 0 10px;
  }
  .btn.destructive.primary {
    background: var(--error-color, #db4437);
    color: #fff;
  }
  .btn.destructive:not(.primary) {
    color: var(--error-color, #db4437);
  }
  .btn.xs {
    min-height: 28px;
    padding: 0 10px;
    font-size: 12px;
  }
  .btn.small {
    min-height: 32px;
    padding: 0 14px;
    font-size: 13px;
  }
  .btn.large {
    min-height: 48px;
    padding: 0 24px;
    font-size: 16px;
  }
  .btn.icon-only {
    min-width: 40px;
    padding: 0;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    border-radius: 10px;
  }
  .btn.icon-only.circle {
    border-radius: 50%;
  }
  .buttons.column {
    flex-direction: column;
    align-items: stretch;
  }
  .btn:hover:not(:disabled) {
    filter: brightness(1.08);
  }
  .btn:active:not(:disabled) {
    transform: scale(0.98);
  }
  .btn:focus-visible,
  input:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .btn:disabled {
    opacity: 0.55;
    cursor: default;
  }
  .btn.busy {
    cursor: progress;
  }
  .toggle {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 12px;
    min-height: 40px;
  }
  .toggle input {
    appearance: none;
    width: 36px;
    height: 20px;
    border-radius: 10px;
    background: var(--switch-unchecked-track-color, color-mix(in srgb, var(--primary-text-color) 25%, transparent));
    position: relative;
    cursor: pointer;
    flex: none;
    transition: background 150ms;
  }
  .toggle input::after {
    content: "";
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--switch-unchecked-button-color, #fafafa);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    transition: transform 150ms;
  }
  .toggle input:checked {
    background: var(--switch-checked-track-color, var(--primary-color));
  }
  .toggle input:checked::after {
    transform: translateX(16px);
    background: var(--switch-checked-button-color, #fff);
  }
  .slider {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .slider-head {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
  }
  .slider-head output {
    font-variant-numeric: tabular-nums;
    font-weight: 500;
  }
  .slider-head small {
    margin-left: 2px;
    color: var(--muted);
  }
  /* Track and fill drawn from theme variables (light and dark), thumbs on top */
  .slider-track {
    position: relative;
    height: 28px;
    --thumb: 18px;
  }
  .slider-track::before,
  .slider-track::after {
    content: "";
    position: absolute;
    top: 50%;
    height: 4px;
    border-radius: 2px;
    transform: translateY(-50%);
  }
  .slider-track::before {
    left: 0;
    right: 0;
    background: var(--oui-track);
  }
  .slider-track::after {
    left: calc(var(--thumb) / 2 + (100% - var(--thumb)) * var(--from, 0));
    width: calc((100% - var(--thumb)) * (var(--to, 0) - var(--from, 0)));
    background: var(--primary-color);
  }
  .slider-track input {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    margin: 0;
    appearance: none;
    -webkit-appearance: none;
    background: transparent;
    pointer-events: none;
    z-index: 1;
  }
  .slider-track input::-webkit-slider-runnable-track {
    background: transparent;
    height: 100%;
  }
  .slider-track input::-moz-range-track {
    background: transparent;
  }
  .slider-track input::-webkit-slider-thumb {
    -webkit-appearance: none;
    pointer-events: auto;
    width: var(--thumb);
    height: var(--thumb);
    margin-top: 5px;
    border-radius: 50%;
    background: var(--primary-color);
    border: 2px solid var(--surface);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    cursor: pointer;
  }
  .slider-track input::-moz-range-thumb {
    pointer-events: auto;
    width: 14px;
    height: 14px;
    border-radius: 50%;
    background: var(--primary-color);
    border: 2px solid var(--surface);
    box-shadow: 0 1px 3px rgba(0, 0, 0, 0.3);
    cursor: pointer;
  }
  .slider-track input:focus-visible {
    outline: none;
  }
  .slider-track input:focus-visible::-webkit-slider-thumb {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .slider-track input:disabled::-webkit-slider-thumb {
    cursor: default;
    background: var(--disabled-text-color, #bdbdbd);
  }
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .field input,
  .field select,
  .field textarea,
  .editable input,
  .editable select {
    font: inherit;
    color: var(--primary-text-color);
    background: var(--input-fill-color, color-mix(in srgb, var(--primary-text-color) 5%, transparent));
    border: 0;
    border-bottom: 1px solid var(--input-idle-line-color, var(--line));
    border-radius: 4px 4px 0 0;
    padding: 12px;
    min-height: 44px;
  }
  .field .invalid {
    border-bottom-color: var(--error-color, #db4437);
  }
  .error-text {
    color: var(--error-color, #db4437);
    font-size: 12px;
  }
  .form {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .form-control {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .form-control .label {
    font-size: 14px;
    font-weight: 500;
  }
  .form-control .hint {
    font-size: 12px;
    color: var(--muted);
  }

  /* Data */
  .stat {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px 16px;
    border-radius: var(--radius);
    background: color-mix(in srgb, var(--primary-text-color) 4%, var(--surface));
  }
  .stat-label {
    font-size: 13px;
    color: var(--muted);
  }
  .stat-value {
    font-size: 26px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
  }
  .stat-value small {
    font-size: 14px;
    font-weight: 400;
    margin-left: 4px;
    color: var(--muted);
  }
  .stat.good .stat-value {
    color: var(--success-color, #43a047);
  }
  .stat.warn .stat-value {
    color: var(--warning-color, #ffa600);
  }
  .stat.bad .stat-value {
    color: var(--error-color, #db4437);
  }
  .chart-wrap,
  .table-wrap {
    border-radius: var(--radius);
    background: var(--surface);
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--line));
    padding: 12px;
    overflow-x: auto;
  }
  .chart {
    margin: 0;
  }
  /* Drawn at the measured width of its box (viewBox 1:1), so text keeps its pixel size */
  .chart svg {
    width: 100%;
    height: auto;
    display: block;
    overflow: visible;
  }
  .chart .axis {
    stroke: var(--muted);
    stroke-opacity: 0.5;
  }
  .chart .grid {
    stroke: var(--line);
    fill: none;
  }
  .chart .axis-title {
    fill: var(--muted);
    font-size: 12px;
  }
  .chart .area {
    fill-opacity: 0.14;
    stroke: none;
  }
  .chart .dot {
    stroke: var(--surface);
    stroke-width: 2;
  }
  .chart .hit {
    fill: transparent;
  }
  .chart .hit:hover {
    fill: color-mix(in srgb, var(--primary-text-color) 5%, transparent);
  }
  .chart .radar {
    fill-opacity: 0.14;
    stroke-width: 2;
  }
  .chart .slice.solid {
    stroke: var(--surface);
    stroke-width: 2;
  }
  .chart .track {
    fill: none;
    stroke: var(--oui-track);
  }
  .stacked-bar {
    display: flex;
    gap: 2px;
    height: 20px;
    border-radius: 4px;
    overflow: hidden;
  }
  .chart .tick {
    fill: var(--muted);
    font-size: 12px;
    font-variant-numeric: tabular-nums;
  }
  .chart .bar {
    transition:
      y 300ms ease,
      height 300ms ease;
  }
  .chart .line {
    fill: none;
    stroke-width: 2;
    stroke-linejoin: round;
    stroke-linecap: round;
  }
  .legend {
    display: flex;
    flex-wrap: wrap;
    gap: 4px 12px;
    font-size: 12px;
    color: var(--muted);
    margin-top: 6px;
  }
  .legend i {
    display: inline-block;
    width: 10px;
    height: 10px;
    border-radius: 2px;
    margin-right: 4px;
  }
  table {
    width: 100%;
    border-collapse: collapse;
    font-size: 14px;
  }
  th {
    text-align: left;
    font-weight: 500;
    color: var(--muted);
    border-bottom: 1px solid var(--line);
    padding: 6px 8px;
  }
  td {
    padding: 8px;
    border-bottom: 1px solid var(--line);
  }
  tr:last-child td {
    border-bottom: 0;
  }
  th.num,
  td.num {
    text-align: right;
    font-variant-numeric: tabular-nums;
  }
  .legend b {
    font-weight: 500;
    color: var(--primary-text-color);
  }

  /* Data placeholders: shown while a Query the component reads has no result yet */
  .data-pending {
    min-height: 22px;
    display: flex;
    align-items: center;
  }
  .data-pending span {
    display: block;
    width: 60%;
    height: 14px;
    border-radius: 7px;
    background: var(--sunk);
    animation: oui-pulse 1.2s ease-in-out infinite;
  }
  /* Skeletons take the height the real thing will have (measured with the default theme), so
     nothing below moves when a Query resolves */
  .data-pending[data-type="Stat"] span,
  .data-pending[data-type="OverviewCardBlock"] span {
    width: 100%;
    height: 78px;
    border-radius: var(--radius);
  }
  .data-pending[data-type$="Chart"] span,
  .data-pending[data-type="Grid"] span,
  .data-pending[data-type="EntityList"] span,
  .data-pending[data-type="ListBlock"] span {
    width: 100%;
    height: 244px;
    border-radius: var(--radius);
  }
  .data-pending[data-type="PieChart"] span,
  .data-pending[data-type="RadialChart"] span,
  .data-pending[data-type="ScatterChart"] span {
    height: 264px;
  }
  .data-pending[data-type="RadarChart"] span {
    height: 304px;
  }
  .data-pending[data-type="SingleStackedBarChart"] span {
    height: 72px;
  }
  /* A table of three rows, the most common size */
  .data-pending[data-type="Table"] span {
    width: 100%;
    height: 154px;
    border-radius: var(--radius);
  }
  .data-pending[data-type="Callout"] span,
  .data-pending[data-type="TextCallout"] span {
    width: 100%;
    height: 48px;
    border-radius: var(--radius);
  }
  .data-failed {
    font-size: 13px;
    color: var(--muted);
    padding: 8px 12px;
    border: 1px dashed var(--line);
    border-radius: var(--radius);
  }
  @keyframes oui-pulse {
    50% {
      opacity: 0.45;
    }
  }
  @media (prefers-reduced-motion: reduce) {
    .data-pending span {
      animation: none;
    }
  }

  /* Standard layout */
  .std-card {
    display: flex;
    min-width: 0;
    padding: 16px;
    border-radius: var(--radius);
    background: var(--surface);
    border: var(--ha-card-border-width, 1px) solid var(--ha-card-border-color, var(--line));
    box-shadow: var(--ha-card-box-shadow, none);
  }
  .std-card.sunk {
    background: var(--sunk);
    border-color: transparent;
    box-shadow: none;
  }
  .std-card.clear {
    background: transparent;
    border-color: transparent;
    box-shadow: none;
    padding: 0;
  }
  .std-card > *,
  .stack > .std-card {
    min-width: 0;
  }
  .stack[style*="row"] > .std-card {
    flex: 1 1 220px;
  }
  .card-header h3 {
    margin: 0;
    font-size: var(--ha-font-size-l, 18px);
    font-weight: 500;
    line-height: 1.3;
  }
  .card-header p {
    margin: 2px 0 0;
    color: var(--muted);
    font-size: 14px;
  }
  .tab-list {
    display: flex;
    gap: 4px;
    border-bottom: 1px solid var(--line);
    overflow-x: auto;
  }
  .tab {
    font: inherit;
    font-size: 14px;
    font-weight: 500;
    color: var(--muted);
    background: none;
    border: 0;
    border-bottom: 2px solid transparent;
    padding: 8px 12px;
    cursor: pointer;
    white-space: nowrap;
  }
  .tab.selected {
    color: var(--primary-color);
    border-bottom-color: var(--primary-color);
  }
  .tab:focus-visible,
  .accordion-item summary:focus-visible,
  .card-item:focus-visible,
  .chip-option:focus-visible,
  .option-card:focus-visible,
  .icon-btn:focus-visible,
  .link-btn:focus-visible {
    outline: 2px solid var(--primary-color);
    outline-offset: 2px;
  }
  .tab-panel {
    padding-top: 12px;
  }
  .tab-content {
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .accordion {
    border: 1px solid var(--line);
    border-radius: var(--radius);
    overflow: hidden;
  }
  .accordion-item + .accordion-item {
    border-top: 1px solid var(--line);
  }
  .accordion-item summary {
    cursor: pointer;
    padding: 12px 16px;
    font-weight: 500;
    list-style-position: inside;
  }
  .accordion-body {
    padding: 0 16px 16px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .steps {
    margin: 0;
    padding: 0;
    list-style: none;
    counter-reset: step;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }
  .step {
    counter-increment: step;
    display: grid;
    grid-template-columns: 28px 1fr;
    column-gap: 12px;
  }
  .step::before {
    content: counter(step);
    grid-row: span 2;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    display: grid;
    place-items: center;
    font-size: 13px;
    font-weight: 600;
    color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
  }
  .step span {
    color: var(--muted);
    font-size: 14px;
  }
  .carousel {
    position: relative;
  }
  .carousel-track {
    display: flex;
    gap: 12px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scrollbar-width: thin;
  }
  .carousel-slide {
    flex: 0 0 min(85%, 320px);
    scroll-snap-align: start;
    display: flex;
    flex-direction: column;
    gap: 8px;
    padding: 12px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
  }
  .carousel-nav {
    display: flex;
    justify-content: flex-end;
    gap: 4px;
    margin-top: 6px;
  }
  .icon-btn {
    font: inherit;
    font-size: 20px;
    line-height: 1;
    width: 32px;
    height: 32px;
    border-radius: 50%;
    border: 1px solid var(--line);
    background: transparent;
    color: var(--primary-text-color);
    cursor: pointer;
  }
  .separator {
    height: 1px;
    width: 100%;
    background: var(--line);
  }
  .separator.vertical {
    width: 1px;
    height: auto;
    min-height: 24px;
    align-self: stretch;
  }
  dialog.modal {
    border: 0;
    padding: 0;
    border-radius: var(--ha-dialog-border-radius, 24px);
    background: var(--mdc-theme-surface, var(--surface));
    color: var(--primary-text-color);
    width: min(92vw, 520px);
    max-height: 85vh;
    box-shadow: 0 12px 40px rgba(0, 0, 0, 0.35);
  }
  dialog.modal.sm {
    width: min(92vw, 380px);
  }
  dialog.modal.lg {
    width: min(94vw, 760px);
  }
  dialog.modal::backdrop {
    background: rgba(0, 0, 0, 0.45);
  }
  dialog.modal header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    padding: 16px 16px 8px 24px;
  }
  dialog.modal h3 {
    margin: 0;
    font-size: 20px;
    font-weight: 500;
  }
  .modal-body {
    padding: 8px 24px 24px;
    display: flex;
    flex-direction: column;
    gap: 12px;
  }

  /* Standard content */
  .text-content {
    margin: 0;
    line-height: 1.5;
  }
  .text-content.small,
  .text-content.small-heavy {
    font-size: 13px;
    color: var(--muted);
  }
  .text-content.small-heavy {
    font-weight: 600;
  }
  .text-content.large,
  .text-content.large-heavy {
    font-size: var(--ha-font-size-xl, 20px);
    line-height: 1.3;
  }
  .text-content.large-heavy {
    font-size: 28px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .markdown.card {
    border-radius: var(--radius);
  }
  .markdown.sunk {
    border-radius: var(--radius);
    background: var(--sunk);
  }
  .callout.neutral {
    border-color: var(--muted);
    background: var(--sunk);
  }
  .callout > span {
    font-size: 14px;
  }
  .image {
    margin: 0;
  }
  .image img,
  .gallery img {
    display: block;
    max-width: 100%;
    height: auto;
    border-radius: var(--radius);
    object-fit: cover;
  }
  .image img {
    max-height: 320px;
  }
  .carousel-slide img {
    max-height: 180px;
    object-fit: contain;
  }
  .img-missing {
    display: grid;
    place-items: center;
    min-height: 120px;
    padding: 12px;
    border-radius: var(--radius);
    background: var(--sunk);
    color: var(--muted);
    font-size: 13px;
    text-align: center;
  }
  .gallery {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  }
  .gallery figure {
    margin: 0;
  }
  .gallery img {
    width: 100%;
    aspect-ratio: 4 / 3;
  }
  .gallery figcaption {
    font-size: 12px;
    color: var(--muted);
    margin-top: 4px;
  }
  .code-block {
    border-radius: var(--radius);
    background: var(--sunk);
    overflow: hidden;
  }
  .code-head {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 12px;
    font-size: 12px;
    color: var(--muted);
    border-bottom: 1px solid var(--line);
  }
  .code-block pre {
    margin: 0;
    padding: 12px;
    overflow-x: auto;
    font-size: 13px;
    line-height: 1.5;
    font-family: var(--ha-font-family-code, ui-monospace, monospace);
  }
  .link-btn {
    font: inherit;
    font-size: 12px;
    color: var(--primary-color);
    background: none;
    border: 0;
    cursor: pointer;
    padding: 2px 4px;
  }
  .inline-header {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }
  .inline-header span {
    color: var(--muted);
    font-size: 14px;
  }
  .label {
    font-size: 14px;
    font-weight: 500;
  }
  ha-icon.icon {
    --mdc-icon-size: 20px;
    color: inherit;
    flex: none;
  }
  ha-icon.icon.big {
    --mdc-icon-size: 28px;
    color: var(--primary-color);
  }
  .tag-block {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .tag {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    width: fit-content;
    padding: 2px 10px;
    border-radius: 999px;
    font-size: 12px;
    font-weight: 500;
    line-height: 20px;
    color: var(--primary-text-color);
    background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
  }
  .tag.sm {
    padding: 0 8px;
    font-size: 11px;
  }
  .tag.lg {
    padding: 4px 12px;
    font-size: 14px;
  }
  .tag ha-icon.icon {
    --mdc-icon-size: 14px;
  }
  .tag.info {
    color: var(--info-color, #039be5);
    background: color-mix(in srgb, var(--info-color, #039be5) 14%, transparent);
  }
  .tag.success {
    color: var(--success-color, #43a047);
    background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
  }
  .tag.warning {
    color: var(--warning-color, #ffa600);
    background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent);
  }
  .tag.danger {
    color: var(--error-color, #db4437);
    background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
  }
  .entity-list {
    display: flex;
    flex-direction: column;
  }
  .entity-row {
    display: flex;
    justify-content: space-between;
    gap: 12px;
    padding: 8px 0;
    border-bottom: 1px solid var(--line);
    font-size: 14px;
  }
  .entity-row:last-child {
    border-bottom: 0;
  }
  .entity-row.head {
    font-weight: 600;
  }
  .entity-row .num {
    font-variant-numeric: tabular-nums;
  }
  .entity-list.small .entity-row {
    padding: 4px 0;
    font-size: 13px;
  }
  .list-block {
    margin: 0;
    padding: 0;
    list-style: none;
    display: flex;
    flex-direction: column;
  }
  .list-item {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 10px 0;
    border-bottom: 1px solid var(--line);
  }
  .list-item:last-child {
    border-bottom: 0;
  }
  .list-item .index {
    flex: none;
    width: 24px;
    height: 24px;
    display: grid;
    place-items: center;
    border-radius: 50%;
    font-size: 12px;
    font-weight: 600;
    background: var(--sunk);
  }
  .list-item .thumb,
  .icon-text .thumb {
    width: 40px;
    height: 40px;
    border-radius: 8px;
    object-fit: cover;
    flex: none;
  }
  .list-text {
    flex: 1;
    min-width: 0;
    display: flex;
    flex-direction: column;
  }
  .list-text span {
    color: var(--muted);
    font-size: 13px;
  }
  .list-block.small .list-item {
    padding: 6px 0;
  }
  .table-wrap.editable td {
    padding: 4px;
  }
  .editable input,
  .editable select {
    width: 100%;
    box-sizing: border-box;
    min-height: 36px;
    padding: 6px 8px;
  }
  .changes-bar {
    display: flex;
    align-items: center;
    justify-content: flex-end;
    gap: 8px;
    margin-top: 8px;
    font-size: 13px;
    color: var(--muted);
  }
  .changes-bar span {
    margin-right: auto;
  }

  /* Standard form controls */
  .field textarea {
    resize: vertical;
    min-height: 0;
  }
  .field.small select {
    min-height: 36px;
    padding: 6px 10px;
  }
  .date-range {
    flex-direction: row;
    align-items: center;
    flex-wrap: wrap;
  }
  .date-range input {
    flex: 1 1 140px;
  }
  .check-group {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  .check-group.card .check-item,
  .check-group.sunk .check-item {
    padding: 10px 12px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
  }
  .check-group.sunk .check-item {
    background: var(--sunk);
    border-color: transparent;
  }
  .check-item {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    padding: 6px 0;
    cursor: pointer;
  }
  .check-item input[type="checkbox"]:not([role="switch"]),
  .check-item input[type="radio"] {
    width: 18px;
    height: 18px;
    margin: 2px 0 0;
    accent-color: var(--primary-color);
    flex: none;
  }
  .check-group.switch .check-item {
    flex-direction: row-reverse;
    justify-content: space-between;
    align-items: center;
  }
  .check-group.switch input[role="switch"] {
    appearance: none;
    width: 36px;
    height: 20px;
    border-radius: 10px;
    background: var(--switch-unchecked-track-color, var(--oui-track));
    position: relative;
    cursor: pointer;
    flex: none;
    margin: 0;
    transition: background 150ms;
  }
  .check-group.switch input[role="switch"]::after {
    content: "";
    position: absolute;
    top: 2px;
    left: 2px;
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: var(--switch-unchecked-button-color, #fafafa);
    box-shadow: 0 1px 2px rgba(0, 0, 0, 0.3);
    transition: transform 150ms;
  }
  .check-group.switch input[role="switch"]:checked {
    background: var(--switch-checked-track-color, var(--primary-color));
  }
  .check-group.switch input[role="switch"]:checked::after {
    transform: translateX(16px);
    background: var(--switch-checked-button-color, #fff);
  }
  .check-text {
    display: flex;
    flex-direction: column;
  }
  .check-text strong {
    font-weight: 500;
    font-size: 14px;
  }
  .check-text span {
    font-size: 13px;
    color: var(--muted);
  }
  .chips {
    display: flex;
    flex-wrap: wrap;
    gap: 6px;
  }
  .chip-option {
    font: inherit;
    font-size: 13px;
    display: inline-flex;
    align-items: center;
    gap: 4px;
    min-height: 32px;
    padding: 0 12px;
    border-radius: 16px;
    border: 1px solid var(--line);
    background: transparent;
    color: var(--primary-text-color);
    cursor: pointer;
  }
  .chip-option.on {
    border-color: var(--primary-color);
    color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 12%, transparent);
  }
  .chip-option:disabled,
  .option-card:disabled {
    opacity: 0.5;
    cursor: default;
  }
  .option-cards {
    display: grid;
    gap: 8px;
    grid-template-columns: repeat(auto-fill, minmax(140px, 1fr));
  }
  .option-card {
    font: inherit;
    text-align: left;
    display: flex;
    flex-direction: column;
    gap: 4px;
    padding: 12px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: transparent;
    color: var(--primary-text-color);
    cursor: pointer;
  }
  .option-card span {
    font-size: 13px;
    color: var(--muted);
  }
  .option-card.on {
    border-color: var(--primary-color);
    box-shadow: inset 0 0 0 1px var(--primary-color);
  }

  /* Card building blocks */
  .cb-text {
    display: inline-flex;
    flex-direction: column;
    min-width: 0;
  }
  .cb-text.bold .value {
    font-weight: 600;
  }
  .cb-text.num .value {
    font-variant-numeric: tabular-nums;
  }
  .cb-text.xs {
    font-size: 12px;
  }
  .cb-text.sm {
    font-size: 13px;
  }
  .cb-text.lg {
    font-size: 18px;
  }
  .cb-text .subtext {
    font-size: 12px;
    color: var(--muted);
  }
  .cb-text .subtext.metric {
    color: var(--success-color, #43a047);
  }
  .icon-text {
    display: inline-flex;
    align-items: center;
    gap: 10px;
    min-width: 0;
  }
  .icon-text.vertical {
    flex-direction: column;
    align-items: flex-start;
  }
  .icon-text.bold .title {
    font-weight: 600;
  }
  .it-text {
    display: flex;
    flex-direction: column;
    min-width: 0;
  }
  .it-text .subtitle,
  .image-text-large .subtitle {
    font-size: 12px;
    color: var(--muted);
  }
  .icon-badge {
    display: grid;
    place-items: center;
    width: 36px;
    height: 36px;
    border-radius: 10px;
    flex: none;
    color: var(--primary-text-color);
    background: var(--sunk);
  }
  .icon-badge.xs,
  .icon-badge.s,
  .icon-badge.sm {
    width: 28px;
    height: 28px;
  }
  .icon-badge.l,
  .icon-badge.lg,
  .icon-badge.xl {
    width: 44px;
    height: 44px;
  }
  .icon-badge.info,
  .icon-badge.soft {
    color: var(--primary-color);
    background: color-mix(in srgb, var(--primary-color) 14%, transparent);
  }
  .icon-badge.success {
    color: var(--success-color, #43a047);
    background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
  }
  .icon-badge.warning {
    color: var(--warning-color, #ffa600);
    background: color-mix(in srgb, var(--warning-color, #ffa600) 16%, transparent);
  }
  .icon-badge.danger {
    color: var(--error-color, #db4437);
    background: color-mix(in srgb, var(--error-color, #db4437) 14%, transparent);
  }
  .icon-badge.filled,
  .icon-badge.inverted {
    color: var(--text-primary-color, #fff);
    background: var(--primary-color);
  }
  .image-text-large {
    display: flex;
    flex-direction: column;
    gap: 4px;
  }
  /* Contain, not cover: a model can point at any image, and a square icon must not be cropped */
  .image-text-large img {
    width: 100%;
    max-height: 160px;
    aspect-ratio: 16 / 9;
    object-fit: contain;
    background: var(--sunk);
    border-radius: 8px;
  }
  .image-text-large .title.bold {
    font-weight: 600;
  }
  .metric {
    display: inline-flex;
    align-items: baseline;
    flex-wrap: wrap;
    gap: 6px;
  }
  .metric .value {
    font-size: 20px;
    font-weight: 600;
    font-variant-numeric: tabular-nums;
  }
  .metric .subtext {
    font-size: 12px;
    color: var(--muted);
  }
  .metric .previous {
    color: var(--muted);
    font-size: 13px;
  }
  .trend {
    font-size: 12px;
    font-weight: 600;
  }
  .trend.up {
    color: var(--success-color, #43a047);
  }
  .trend.down {
    color: var(--error-color, #db4437);
  }
  .sr {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
  }
  .card-block.grid-row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  }
  .card-block.carousel-row {
    display: flex;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
  }
  .card-block.carousel-row > .card-item {
    flex: 0 0 min(80%, 240px);
    scroll-snap-align: start;
  }
  .card-item {
    display: flex;
    flex-direction: column;
    gap: 8px;
    min-width: 0;
    padding: 12px;
    border-radius: var(--radius);
    border: 1px solid var(--line);
    background: var(--surface);
    cursor: pointer;
    transition: border-color 120ms;
  }
  .card-item:hover {
    border-color: var(--primary-color);
  }
  .card-item[aria-disabled="true"] {
    cursor: default;
  }
  .snippet {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
  }
  .context-card {
    display: flex;
    flex-direction: column;
    gap: 6px;
    min-height: 100px;
    background-size: cover;
    background-position: center;
  }
  .context-card.gray {
    background-color: var(--sunk);
  }
  .context-card.has-bg {
    color: #fff;
    padding: 12px;
    margin: -12px;
    border-radius: var(--radius);
    justify-content: flex-end;
    text-shadow: 0 1px 3px rgba(0, 0, 0, 0.7);
  }
  .context-card .title {
    font-weight: 600;
  }
  .context-card .body {
    font-size: 14px;
  }
  .composite,
  .composite-body {
    display: flex;
    flex-direction: column;
    gap: 8px;
  }
  .composite-foot {
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 8px;
    margin-top: auto;
  }
  .visual-card {
    position: relative;
    display: flex;
    flex-direction: column;
    justify-content: flex-end;
    min-height: 140px;
    margin: -12px;
    padding: 12px;
    border-radius: var(--radius);
    background-color: var(--sunk);
    background-size: contain;
    background-repeat: no-repeat;
    background-position: center;
  }
  .visual-card[role="img"] .visual-body {
    align-self: flex-start;
    padding: 2px 8px;
    border-radius: 6px;
    color: #fff;
    background: rgba(0, 0, 0, 0.55);
  }
  .visual-tag {
    position: absolute;
    top: 10px;
    left: 10px;
  }
  .render-error {
    color: var(--error-color, #db4437);
    font-size: 13px;
  }
`, Pm = /^\s*(\$?[A-Za-z_]\w*)\s*=(?!=)\s*(.*)$/, Fm = /"(?:[^"\\]|\\.)*"?/g, Im = /\$?[A-Za-z_]\w*/g, Lm = /* @__PURE__ */ new Set([
	"true",
	"false",
	"null"
]);
function Rm(e, t) {
	let n = /* @__PURE__ */ new Map(), r = /* @__PURE__ */ new Set();
	for (let i of (e ?? "").split("\n")) {
		let e = Pm.exec(i);
		if (!e) continue;
		let [, a, o] = e, s = /^([A-Z]\w*)\s*\(/.exec(o);
		s && t(s[1]) && r.add(a);
		let c = /* @__PURE__ */ new Set(), l = o.replace(Fm, "\"\"");
		for (let e of l.matchAll(Im)) {
			let t = e.index, n = t + e[0].length, r = l[t - 1] ?? "", i = l.slice(0, t).trimEnd().slice(-1), a = l.slice(n).trimStart()[0] ?? "";
			/[\w.@$]/.test(r) || a !== "(" && (a !== ":" || i !== "{" && i !== ",") && (Lm.has(e[0]) || c.add(e[0]));
		}
		n.set(a, c);
	}
	return {
		reads: n,
		elements: r
	};
}
function zm(e, t, n) {
	let r = /* @__PURE__ */ new Set(), i = /* @__PURE__ */ new Set(), a = (t) => {
		if (!i.has(t)) {
			i.add(t);
			for (let i of e.reads.get(t) ?? []) n.has(i) ? r.add(i) : e.reads.has(i) && !e.elements.has(i) && a(i);
		}
	};
	return a(t), [...r];
}
// src/card/surface.ts
var Bm = /* @__PURE__ */ new Set(/* @__PURE__ */ "Panel.Section.Stack.Card.Tabs.TabItem.Accordion.AccordionItem.Carousel.Modal.Form.FormControl.Buttons.Button.IconButton.Input.TextArea.Select.Slider.Toggle.DatePicker.CheckBoxGroup.RadioGroup.SwitchGroup.Chips.OptionCards.EditableTable.Tile.Entities.Glance.Badges.Gauge.Thermostat.MediaPlayer.LightControl.History.SensorGraph.EntityButton.Weather.Area".split(".")), Vm = /* @__PURE__ */ new Set([
	"Grid",
	"Stack",
	"Buttons",
	"TagBlock",
	"ListBlock"
]);
function Hm(e, t, n, r) {
	let { view: i, form: a } = e;
	return Mf(t, n, i.store, i.evaluationContext, (e) => i.getFieldValue(a?.name, e), (e, t) => i.setFieldValue(a?.name, r, e, t));
}
function Um(e, t, n) {
	let r = e.form, i = Rd(n);
	return r && i.length && r.validator.registerField(t, i, () => e.view.getFieldValue(r.name, t)), {
		error: r ? r.validator.getFieldError(t) : void 0,
		validate: (e) => r && i.length ? r.validator.validateField(t, e, i) : !0
	};
}
var Wm = class extends Hp {
	constructor(...e) {
		super(...e), this.response = null, this.streaming = !1, this.dark = !1, this.tools = null, this.runtime = null, this.runtimeLibrary = null, this.out = null, this.stop = null, this.mounted = !1, this.forms = /* @__PURE__ */ new Map(), this.boundaries = /* @__PURE__ */ new Map(), this.failed = /* @__PURE__ */ new Set(), this.lastGood = /* @__PURE__ */ new Map(), this.writing = null, this.deps = {
			reads: /* @__PURE__ */ new Map(),
			elements: /* @__PURE__ */ new Set()
		}, this.depsFor = null, this.localState = /* @__PURE__ */ new Map();
	}
	static {
		this.properties = {
			library: { attribute: !1 },
			response: { attribute: !1 },
			streaming: { type: Boolean },
			hass: { attribute: !1 },
			dark: {
				type: Boolean,
				reflect: !0
			}
		};
	}
	static {
		this.styles = Nm;
	}
	isWriting(e) {
		let t = (e.componentId ?? e.statementId ?? "").split(".")[0];
		return this.writing !== null && t === this.writing;
	}
	get view() {
		return this.out?.view ?? null;
	}
	get tree() {
		return this.out?.tree ?? null;
	}
	ensureRuntime() {
		return this.runtime && this.runtimeLibrary === this.library || (this.teardown(), this.runtimeLibrary = this.library, this.runtime = jm({
			library: this.library,
			initialState: () => this.initialState,
			toolProvider: () => this.tools,
			callbacks: () => ({
				onAction: this.onAction,
				onError: this.onErrors,
				onStateUpdate: this.onStateUpdate,
				onParseResult: this.onParseResult
			})
		})), this.runtime;
	}
	teardown() {
		this.stop?.(), this.stop = null, this.runtime?.unmount(), this.runtime = null, this.mounted = !1, this.forms.clear(), this.lastGood.clear(), this.failed.clear(), this.localState.clear();
	}
	willUpdate(e) {
		if (this.library) {
			if (this.out = this.ensureRuntime().render(this.response, this.streaming), this.writing = null, this.out.view.isStreaming && this.response) {
				let e = this.response.slice(this.response.lastIndexOf("\n") + 1);
				this.writing = /^\s*(\$?\w+)\s*=/.exec(e)?.[1] ?? null;
			}
			this.response !== this.depsFor && (this.depsFor = this.response, this.deps = Rm(this.response, (e) => e in this.library.components));
		}
	}
	dataState(e, t) {
		if (!e || !this.out || Bm.has(t)) return "ready";
		let n = this.runtime?.getParseResult();
		if (!n) return "ready";
		let r = new Set(n.queryStatements.map((e) => e.statementId)), i = this.out.view.queryManager, a = i.getSnapshot(), o = zm(this.deps, e, r);
		if (o.some((e) => this.out.tree.queryErrors.some((t) => t.statementId === e))) return "failed";
		if (o.some((e) => i.getResult(e) === null || a.__openui_loading?.includes(e) && !a.__openui_refetching?.includes(e))) return "pending";
		if (this.out.view.isStreaming && !Vm.has(t)) {
			let t = new Set(n.meta.unresolved);
			if (t.size && zm(this.deps, e, t).length) return "pending";
		}
		return "ready";
	}
	updated() {
		let e = this.runtime;
		e && (this.mounted ? e.commit() : (this.mounted = !0, this.stop = e.subscribe(() => this.requestUpdate()), e.mount()));
	}
	connectedCallback() {
		super.connectedCallback(), !this.runtime && this.library && this.requestUpdate();
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.teardown();
	}
	formScope(e) {
		let t = this.forms.get(e);
		if (!t) {
			let n = {
				errors: {},
				validator: null
			};
			n.validator = Mm({
				get: () => n.errors,
				update: (e) => {
					let t = typeof e == "function" ? e(n.errors) : e;
					t !== n.errors && (n.errors = t, this.requestUpdate());
				}
			}), this.forms.set(e, n), t = n;
		}
		return {
			name: e,
			validator: t.validator
		};
	}
	boundary(e) {
		let t = this.boundaries.get(e);
		return t || this.boundaries.set(e, t = {}), t;
	}
	renderValue(e, t) {
		return e == null || e === !1 ? q : typeof e == "string" || typeof e == "number" || typeof e == "boolean" ? String(e) : Array.isArray(e) ? e.map((e) => this.renderValue(e, t)) : Al(e) ? this.renderElement(e, t) : q;
	}
	renderElement(e, t) {
		let n = this.library.components[e.typeName];
		if (!n?.component || !this.out) return q;
		let r = e.componentId ?? e.statementId ?? e.typeName, i = (e.componentId ?? e.statementId ?? "").split(".")[0], a = e === this.out.tree.root ? "ready" : this.dataState(i, e.typeName);
		if (a === "pending") return G`<div class="oui wide data-pending" data-type=${e.typeName} aria-busy="true"><span></span></div>`;
		if (a === "failed") return G`<div class="oui wide data-failed" data-type=${e.typeName} role="status">Couldn't load this data</div>`;
		let o = {
			props: e.props,
			node: e,
			surface: this,
			view: this.out.view,
			hass: this.hass,
			streaming: this.out.view.isStreaming,
			pending: this.writing !== null && i === this.writing,
			form: t,
			renderNode: (e) => this.renderValue(e, t),
			local: (e, t) => {
				let n = `${r}:${e}`;
				return [this.localState.has(n) ? this.localState.get(n) : t, (e) => {
					this.localState.set(n, e), this.requestUpdate();
				}];
			},
			inForm: (e, t) => {
				let n = this.formScope(e), r = o.form;
				o.form = n, o.renderNode = (e) => this.renderValue(e, n);
				try {
					return t();
				} finally {
					o.form = r, o.renderNode = (e) => this.renderValue(e, r);
				}
			}
		};
		try {
			let e = n.component(o);
			return this.failed.delete(r) && this.runtime?.setRenderError(this.boundary(r), null), this.lastGood.set(r, e), e;
		} catch (t) {
			return this.failed.add(r), this.runtime?.setRenderError(this.boundary(r), {
				component: e.typeName,
				error: t
			}), this.lastGood.get(r) ?? G`<div class="render-error">${e.typeName} could not render</div>`;
		}
	}
	render() {
		let e = this.out?.tree.root;
		return e ? this.renderValue(e, void 0) : q;
	}
};
customElements.get("openui-surface") || customElements.define("openui-surface", Wm);
// src/render/native-configs.ts
var Gm = (e) => String(e).split(".", 1)[0];
function Km(e, t) {
	let n = t?.states[e]?.attributes ?? {};
	switch (Gm(e)) {
		case "light": return n.supported_color_modes?.some((e) => e !== "onoff") === !1 ? [] : ["light-brightness"];
		case "climate":
		case "water_heater": return ["target-temperature"];
		case "media_player": return ["media-player-volume-slider"];
		case "cover": return ["cover-open-close"];
		case "fan": return n.percentage_step ? ["fan-speed"] : [];
		case "switch":
		case "input_boolean": return ["toggle"];
		case "lock": return ["lock-commands"];
		case "valve": return ["valve-open-close"];
		case "humidifier": return ["target-humidity"];
		case "scene":
		case "script":
		case "button":
		case "input_button": return ["button"];
		case "select":
		case "input_select": return ["select-options"];
		case "number":
		case "input_number": return ["numeric-input"];
		case "sensor": return Number.isFinite(Number.parseFloat(t?.states[e]?.state ?? "")) ? ["trend-graph"] : [];
		default: return [];
	}
}
function qm(e, t, n) {
	let r = n?.states[t]?.attributes ?? {};
	switch (e) {
		case "climate-hvac-modes": return {
			type: e,
			hvac_modes: r.hvac_modes ?? [],
			style: "icons"
		};
		case "climate-preset-modes": return {
			type: e,
			preset_modes: r.preset_modes ?? [],
			style: "dropdown"
		};
		case "climate-fan-modes": return {
			type: e,
			fan_modes: r.fan_modes ?? [],
			style: "dropdown"
		};
		case "media-player-playback": return {
			type: e,
			controls: [
				"media_previous_track",
				"media_play_pause",
				"media_next_track"
			]
		};
		case "vacuum-commands": return {
			type: e,
			commands: [
				"start_pause",
				"stop",
				"return_home"
			]
		};
		case "alarm-modes": return {
			type: e,
			modes: [
				"armed_home",
				"armed_away",
				"disarmed"
			]
		};
		case "select-options": return {
			type: e,
			options: r.options ?? []
		};
		case "media-player-source": return {
			type: e,
			sources: r.source_list ?? []
		};
		default: return { type: e };
	}
}
function Jm(e, t) {
	let n = e.features ?? Km(e.entity, t), r = {
		type: "tile",
		entity: e.entity,
		features_position: "bottom",
		vertical: !1
	};
	return e.name && (r.name = e.name), e.icon && (r.icon = e.icon), n.length && (r.features = n.map((n) => qm(n, e.entity, t))), r;
}
var Ym = (e, t) => t ? {
	...e,
	name: t
} : e, J = {
	entities: (e) => ({
		type: "entities",
		entities: e.entities,
		...e.title ? { title: e.title } : {}
	}),
	glance: (e) => ({
		type: "glance",
		entities: e.entities,
		...e.title ? { title: e.title } : {}
	}),
	badge: (e) => ({
		type: "entity",
		entity: e
	}),
	gauge: (e) => Ym({
		type: "gauge",
		entity: e.entity,
		...e.min == null ? {} : { min: e.min },
		...e.max == null ? {} : { max: e.max },
		needle: !1
	}, e.name),
	thermostat: (e) => Ym({
		type: "thermostat",
		entity: e.entity
	}, e.name),
	media: (e) => ({
		type: "media-control",
		entity: e.entity
	}),
	light: (e) => Ym({
		type: "light",
		entity: e.entity
	}, e.name),
	history: (e) => ({
		type: "history-graph",
		entities: e.entities,
		hours_to_show: e.hours ?? 24,
		...e.title ? { title: e.title } : {}
	}),
	sensor: (e) => Ym({
		type: "sensor",
		entity: e.entity,
		graph: "line",
		hours_to_show: e.hours ?? 24,
		detail: 1
	}, e.name),
	button: (e) => Ym({
		type: "button",
		entity: e.entity,
		show_state: ![
			"scene",
			"script",
			"button",
			"input_button"
		].includes(Gm(e.entity)),
		tap_action: { action: "toggle" },
		...e.icon ? { icon: e.icon } : {}
	}, e.name),
	weather: (e) => ({
		type: "weather-forecast",
		entity: e.entity,
		show_forecast: !0
	}),
	area: (e) => ({
		type: "area",
		area: e.area
	}),
	heading: (e, t = "title") => ({
		type: "heading",
		heading: e.text,
		heading_style: t,
		...e.icon ? { icon: e.icon } : {}
	}),
	markdown: (e) => ({
		type: "markdown",
		content: e.content,
		text_only: !0
	})
};
function Xm(e, t) {
	return t ? e.filter((e) => typeof e == "string").filter((e) => !t.states[e]) : [];
}
// src/render/util.ts
var Zm = /* @__PURE__ */ new Set([
	"Tile",
	"EntityButton",
	"Gauge",
	"Stat",
	"Area",
	"Section",
	"LightControl",
	"Thermostat",
	"Card"
]), Qm = (e) => Zm.has(e), Y = (e, t = "") => `oui ${Qm(e.node.typeName) ? "narrow" : "wide"} ${t}`.trim(), X = (e) => Array.isArray(e) ? e : e == null ? [] : [e], $m = (e) => X(e).filter((e) => typeof e == "string"), eh = (e) => X(e).map((e) => Number(e)), th = (e, t) => X(e).filter((e) => Al(e) && (!t || e.typeName === t)), Z = (e) => e == null || typeof e == "object" ? "" : String(e), nh = {
	none: 0,
	xs: 4,
	s: 8,
	m: 12,
	l: 16,
	xl: 24,
	"2xl": 32
}, rh = {
	start: "flex-start",
	center: "center",
	end: "flex-end",
	between: "space-between",
	around: "space-around",
	evenly: "space-evenly"
}, ih = {
	start: "flex-start",
	center: "center",
	end: "flex-end",
	stretch: "stretch",
	baseline: "baseline"
};
function ah(e, t) {
	let n = e.direction === "row" ? "row" : e.direction === "column" ? "column" : t.direction;
	return {
		"flex-direction": n,
		gap: `${nh[e.gap] ?? nh[t.gap]}px`,
		"align-items": ih[e.align] ?? (n === "row" ? "center" : "stretch"),
		"justify-content": rh[e.justify] ?? "flex-start",
		"flex-wrap": e.wrap ? "wrap" : "nowrap"
	};
}
// src/render/native.ts
function oh(e) {
	let t = Array.isArray(e.features) ? e.features.length : 0;
	switch (e.type) {
		case "tile": return 56 + 54 * t;
		case "media-control": return 167;
		case "thermostat":
		case "light": return 225;
		case "gauge": return 140;
		case "sensor": return 167;
		case "history-graph": return 200;
		case "weather-forecast": return 81;
		case "area": return 156;
		case "entities": return 67 + 50 * (Array.isArray(e.entities) ? e.entities.length : 1);
		default: return 56;
	}
}
function sh(e, t, n, r = {}) {
	let i = r.progressive ? !1 : e.pending || e.streaming && Xm(n, e.hass).length > 0;
	return G`<openui-ha-card
    class=${Y(e, `native ${r.extra ?? ""}`)}
    data-type=${e.node.typeName}
    kind=${r.kind ?? "card"}
    .config=${t}
    .hass=${e.hass}
    .pending=${i}
    style=${cm({ "--openui-skeleton-height": `${oh(t)}px` })}
  ></openui-ha-card>`;
}
// node_modules/lit-html/directives/class-map.js
var ch = Wp(class extends Gp {
	constructor(e) {
		if (super(e), e.type !== Up.ATTRIBUTE || e.name !== "class" || e.strings?.length > 2) throw Error("`classMap()` can only be used in the `class` attribute and must be the only part in the attribute.");
	}
	render(e) {
		return " " + Object.keys(e).filter((t) => e[t]).join(" ") + " ";
	}
	update(e, [t]) {
		if (this.st === void 0) {
			this.st = /* @__PURE__ */ new Set(), e.strings !== void 0 && (this.nt = new Set(e.strings.join(" ").split(/\s/).filter((e) => e !== "")));
			for (let e in t) t[e] && !this.nt?.has(e) && this.st.add(e);
			return this.render(t);
		}
		let n = e.element.classList;
		for (let e of this.st) e in t || (n.remove(e), this.st.delete(e));
		for (let e in t) {
			let r = !!t[e];
			r === this.st.has(e) || this.nt?.has(e) || (r ? (n.add(e), this.st.add(e)) : (n.remove(e), this.st.delete(e)));
		}
		return Tp;
	}
}), lh = (e) => {
	let t = e.props;
	return G`<p class=${Y(e, `text-content ${[
		"small",
		"large",
		"small-heavy",
		"large-heavy"
	].includes(t.size) ? t.size : "default"}`)}>${Z(t.text)}</p>`;
}, uh = (e) => {
	let t = e.props, n = t.variant === "card" || t.variant === "sunk" ? t.variant : "clear";
	return sh(e, J.markdown({ content: Z(t.textMarkdown) }), [], {
		progressive: !0,
		extra: `markdown ${n}`
	});
}, dh = {
	info: "info",
	warning: "warning",
	error: "error",
	danger: "error",
	success: "success",
	neutral: "neutral"
}, fh = /* @__PURE__ */ new WeakMap(), ph = (e) => {
	let t = e.props, n = t.visible !== void 0, r = Hm(e, "visible", t.visible, "callout");
	if (n && !r.value) return q;
	if (n && r.value && !e.streaming) {
		let t = e.node.componentId ?? e.node.statementId ?? "callout", n = fh.get(e.surface) ?? /* @__PURE__ */ new Set();
		fh.set(e.surface, n), n.has(t) || (n.add(t), window.setTimeout(() => {
			n.delete(t), r.setValue(!1);
		}, 3e3));
	}
	let i = dh[t.variant] ?? "info";
	return G`<div class=${Y(e, `callout ${i}`)} role=${i === "error" || i === "warning" ? "alert" : "status"}>
    ${t.title ? G`<strong>${Z(t.title)}</strong>` : q}
    ${t.description ? G`<span>${Z(t.description)}</span>` : q}
  </div>`;
}, mh = (e) => {
	let t = e.props;
	return G`<div class=${Y(e, `callout text-callout ${dh[t.variant] ?? "neutral"}`)}>
    ${t.title ? G`<strong>${Z(t.title)}</strong>` : q}
    ${t.description ? G`<span>${Z(t.description)}</span>` : q}
  </div>`;
}, hh = (e) => {
	let t = Z(e);
	return /^(https?:|data:image\/|\/)/i.test(t) ? t : "";
}, gh = (e, t, n = "", r = !1) => {
	if (r) return G`<div class=${`img-missing loading ${n}`} aria-busy="true"></div>`;
	let i = hh(e);
	return i ? G`<img class=${n} src=${i} alt=${Z(t)} loading="lazy" referrerpolicy="no-referrer" />` : G`<div class=${`img-missing ${n}`} role="img" aria-label=${Z(t)}>${Z(t)}</div>`;
}, _h = (e) => {
	let t = e.props;
	return G`<figure class=${Y(e, "image")}>${gh(t.src, t.alt, "", e.pending)}</figure>`;
}, vh = (e) => {
	let t = e.props;
	return G`<figure class=${Y(e, "image block")}>${gh(t.src, t.alt, "", e.pending)}</figure>`;
}, yh = (e) => {
	let t = X(e.props.images).filter((e) => !!e && typeof e == "object");
	return G`<div class=${Y(e, "gallery")}>
    ${t.map((t) => G`<figure>
        ${gh(t.src, t.alt, "", e.pending)} ${t.details ? G`<figcaption>${Z(t.details)}</figcaption>` : q}
      </figure>`)}
  </div>`;
}, bh = (e) => {
	let t = e.props, n = Z(t.codeString), [r, i] = e.local("copied", !1);
	return G`<div class=${Y(e, "code-block")}>
    <div class="code-head">
      <span>${Z(t.language)}</span>
      <button type="button" class="link-btn" @click=${async () => {
		try {
			await navigator.clipboard.writeText(n), i(!0), setTimeout(() => i(!1), 1500);
		} catch {}
	}}>${r ? "Copied" : "Copy"}</button>
    </div>
    <pre><code>${n}</code></pre>
  </div>`;
}, xh = (e) => {
	let t = e.props;
	return G`<div class=${Y(e, "inline-header")}>
    <strong>${Z(t.heading)}</strong>${t.description ? G`<span>${Z(t.description)}</span>` : q}
  </div>`;
}, Sh = (e) => G`<span class=${Y(e, "label")}>${Z(e.props.text)}</span>`, Ch = {
	user: "account",
	users: "account-group",
	settings: "cog",
	search: "magnify",
	mail: "email",
	"trash-2": "delete",
	trash: "delete",
	x: "close",
	"x-circle": "close-circle",
	"check-circle": "check-circle",
	"alert-triangle": "alert",
	"triangle-alert": "alert",
	"alert-circle": "alert-circle",
	info: "information",
	"map-pin": "map-marker",
	clock: "clock-outline",
	zap: "lightning-bolt",
	sun: "white-balance-sunny",
	moon: "weather-night",
	"cloud-rain": "weather-rainy",
	cloud: "weather-cloudy",
	wind: "weather-windy",
	droplet: "water",
	droplets: "water",
	tv: "television",
	film: "filmstrip",
	"shopping-cart": "cart",
	"dollar-sign": "currency-usd",
	"credit-card": "credit-card-outline",
	edit: "pencil",
	"edit-2": "pencil",
	"refresh-cw": "refresh",
	"rotate-cw": "rotate-right",
	"external-link": "open-in-new",
	"log-out": "logout",
	"log-in": "login",
	"bar-chart": "chart-bar",
	"bar-chart-2": "chart-bar",
	"line-chart": "chart-line",
	"pie-chart": "chart-pie",
	activity: "pulse",
	"trending-up": "trending-up",
	"trending-down": "trending-down",
	globe: "web",
	"message-circle": "message-outline",
	"message-square": "message-outline",
	image: "image-outline",
	file: "file-outline",
	"file-text": "file-document-outline",
	folder: "folder-outline",
	package: "package-variant",
	truck: "truck-outline",
	gift: "gift-outline",
	award: "trophy-outline",
	"thumbs-up": "thumb-up-outline",
	smile: "emoticon-happy-outline",
	sparkles: "creation",
	"lightbulb-off": "lightbulb-off-outline",
	plug: "power-plug",
	power: "power",
	thermometer: "thermometer",
	fan: "fan",
	"chevron-right": "chevron-right",
	"chevron-down": "chevron-down",
	"arrow-right": "arrow-right",
	"arrow-left": "arrow-left"
};
function wh(e) {
	let t = Z(e).trim().toLowerCase();
	return t ? t.includes(":") ? t : `mdi:${Ch[t] ?? t}` : "mdi:circle-small";
}
var Th = (e, t = "") => {
	let n = th(e, "Icon")[0];
	return n ? G`<ha-icon class=${`icon ${t}`} .icon=${wh(n.props.name)}></ha-icon>` : q;
}, Eh = (e) => G`<ha-icon class=${Y(e, "icon")} .icon=${wh(e.props.name)}></ha-icon>`, Dh = /* @__PURE__ */ new Set([
	"neutral",
	"info",
	"success",
	"warning",
	"danger"
]), Oh = (e, t = {}) => G`<span
    class=${ch({
	tag: !0,
	[Dh.has(String(t.variant)) ? String(t.variant) : "neutral"]: !0,
	[["sm", "lg"].includes(String(t.size)) ? String(t.size) : "md"]: !0
})}
    >${Th(t.icon)}${Z(e)}</span
  >`, kh = (e) => {
	let t = e.props;
	return G`<span class=${Y(e, "tag-wrap")}>${Oh(t.text, t)}</span>`;
}, Ah = (e) => {
	let t = e.props;
	return G`<div class=${Y(e, "tag-block")}>${$m(t.tags).map((e) => Oh(e, { size: t.size }))}</div>`;
}, jh = (e, t = !1) => {
	if (!e || typeof e != "object") return q;
	let n = e;
	return G`<div class=${ch({
		"entity-row": !0,
		head: t
	})}>
    <span>${Z(n.left)}</span><span class=${n.rightVariant === "number" ? "num" : ""}>${Z(n.right)}</span>
  </div>`;
}, Mh = (e) => {
	let t = e.props, n = t.size === "small";
	return G`<div class=${Y(e, `entity-list ${n ? "small" : ""}`)}>
    ${n ? q : jh(t.header, !0)} ${X(t.rows).map((e) => jh(e))} ${n ? q : jh(t.footer, !0)}
  </div>`;
}, Nh = (e) => {
	let t = e.props, n = t.variant === "image" ? "image" : "number", r = th(t.items, "ListItem");
	return G`<ol class=${Y(e, `list-block ${n} ${t.size === "small" ? "small" : ""}`)}>
    ${r.map((t, r) => Ph(e, t.props, r, n, e.pending || e.surface.isWriting(t)))}
  </ol>`;
};
function Ph(e, t, n, r, i) {
	return G`<li class="list-item">
    ${r === "image" && t.image && typeof t.image == "object" ? gh(t.image.src, t.image.alt, "thumb", i) : G`<span class="index">${n + 1}</span>`}
    <span class="list-text"><strong>${Z(t.title)}</strong>${t.subtitle ? G`<span>${Z(t.subtitle)}</span>` : q}</span>
    ${t.action || t.actionLabel ? G`<button type="button" class="btn secondary small" ?disabled=${e.streaming} @click=${() => void e.view.triggerAction(Z(t.title), e.form?.name, t.action)}>
          ${Z(t.actionLabel) || "Open"}
        </button>` : q}
  </li>`;
}
var Fh = {
	TextContent: lh,
	MarkDownRenderer: uh,
	Callout: ph,
	TextCallout: mh,
	Image: _h,
	ImageBlock: vh,
	ImageGallery: yh,
	CodeBlock: bh,
	InlineHeader: xh,
	Label: Sh,
	Icon: Eh,
	Tag: kh,
	TagBlock: Ah,
	EntityList: Mh,
	ListBlock: Nh,
	ListItem: (e) => G`<ol class=${Y(e, "list-block number")}>${Ph(e, e.props, 0, "number", e.pending)}</ol>`
}, Ih = /* @__PURE__ */ new Set([
	"xs",
	"sm",
	"md",
	"lg"
]), Lh = (e) => (t) => {
	let n = t.props;
	return G`<span class=${Y(t, `cb-text ${Ih.has(n.size) ? n.size : "md"} ${e ? "bold" : ""} ${n.variant === "number" ? "num" : ""}`)}>
      <span class="value">${Z(n.value)}</span>
      ${n.subtext ? G`<span class=${`subtext ${n.subtextVariant ?? "text"}`}>${Z(n.subtext)}</span>` : q}
    </span>`;
}, Rh = (e) => {
	let t = e.props, n = String(t.iconVariant ?? "neutral");
	return G`<span class=${Y(e, `icon-text ${t.layout === "vertical" ? "vertical" : ""} ${t.bold ? "bold" : ""}`)}>
    <span class=${`icon-badge ${n} ${String(t.iconSize ?? "m")}`}>${Th(t.icon)}</span>
    <span class="it-text"><span class="title">${Z(t.title)}</span>${t.subtitle ? G`<span class="subtitle">${Z(t.subtitle)}</span>` : q}</span>
  </span>`;
}, zh = (e, t = !1) => !t && /^(https?:|data:image\/|\/)/i.test(Z(e)) ? Z(e) : "", Bh = (e) => {
	let t = e.props, n = Math.min(Math.max(Number(t.imageSize) || 40, 16), 120);
	return G`<span class=${Y(e, `icon-text ${t.layout === "vertical" ? "vertical" : ""} ${t.bold ? "bold" : ""}`)}>
    ${zh(t.src, e.pending) ? G`<img class="thumb" src=${zh(t.src)} alt=${Z(t.alt)} style=${cm({
		width: `${n}px`,
		height: `${n}px`
	})} />` : q}
    <span class="it-text"><span class="title">${Z(t.title)}</span>${t.subtitle ? G`<span class="subtitle">${Z(t.subtitle)}</span>` : q}</span>
  </span>`;
}, Vh = (e) => {
	let t = e.props;
	return G`<span class=${Y(e, "image-text-large")}>
    ${zh(t.src, e.pending) ? G`<img src=${zh(t.src)} alt=${Z(t.alt)} />` : q}
    <span class="title ${t.bold ? "bold" : ""}">${Z(t.title)}</span>
    ${t.subtitle ? G`<span class="subtitle">${Z(t.subtitle)}</span>` : q}
  </span>`;
}, Hh = (e) => {
	if (!e || typeof e != "object") return q;
	let t = e, n = t.direction === "up";
	return G`<span class=${`trend ${n ? "up" : "down"}`}>
    <span aria-hidden="true">${n ? "▲" : "▼"}</span>${Z(t.value)}%<span class="sr">${n ? " up" : " down"}</span>
  </span>`;
}, Uh = (e) => {
	let t = e.props;
	return G`<span class=${Y(e, "metric")}>
    <span class="value">${Z(t.value)}</span>${Hh(t.trend)}${t.subtext ? G`<span class="subtext">${Z(t.subtext)}</span>` : q}
  </span>`;
}, Wh = (e) => {
	let t = e.props;
	return G`<span class=${Y(e, "metric")}>
    <span class="value">${Z(t.value)}</span>
    ${t.previousValue ? G`<s class="previous">${Z(t.previousValue)}</s>` : q}${Hh(t.trend)}
    ${t.subtext ? G`<span class="subtext">${Z(t.subtext)}</span>` : q}
  </span>`;
};
function Gh(e) {
	for (let t of X(e)) {
		if (typeof t == "string") return t;
		if (t && typeof t == "object" && "props" in t) {
			let e = t.props;
			for (let t of [
				"title",
				"value",
				"text"
			]) if (typeof e[t] == "string") return e[t];
		}
	}
}
function Kh(e, t) {
	let n = Object.fromEntries(Object.entries(t).filter(([, e]) => e !== void 0));
	if (e == null) return {
		type: jl.ContinueConversation,
		params: n
	};
	let r = e;
	if (Array.isArray(r.steps)) {
		if (!Object.keys(n).length) return r;
		let e = `Selected item: ${JSON.stringify(n)}`;
		return {
			...r,
			steps: r.steps.map((t) => {
				if (t.type !== ol.ToAssistant) return t;
				let n = t;
				return n.context == null ? {
					...n,
					context: e
				} : {
					...n,
					context: `${typeof n.context == "string" ? n.context : JSON.stringify(n.context)}\n${e}`
				};
			})
		};
	}
	let i = e;
	return {
		type: i.type ?? jl.ContinueConversation,
		params: {
			...i.params ?? {},
			...n
		}
	};
}
function qh(e, t, n, r) {
	let i = e.props, a = th(i.items, t), o = typeof i.gap == "number" ? `${i.gap}px` : typeof i.gap == "string" ? i.gap : "8px", s = i.layout === "carousel", c = (t, n) => {
		let a = Gh(t.props[r]);
		e.view.triggerAction(a ?? `Item ${n + 1}`, e.form?.name, Kh(i.action, {
			itemIndex: n,
			itemId: t.props.id,
			itemTitle: a
		}));
	};
	return G`<div class=${Y(e, `card-block ${s ? "carousel-row" : "grid-row"}`)} style=${cm({ gap: o })}>
    ${a.map((r, i) => G`<div
        role="button"
        tabindex=${e.streaming ? -1 : 0}
        aria-disabled=${e.streaming ? "true" : "false"}
        class=${`card-item ${t}`}
        @click=${() => !e.streaming && c(r, i)}
        @keydown=${(t) => {
		t.key !== "Enter" && t.key !== " " || t.target !== t.currentTarget || e.streaming || (t.preventDefault(), c(r, i));
	}}
      >
        ${n(r)}
      </div>`)}
  </div>`;
}
var Jh = (e) => qh(e, "SnippetCardItem", (t) => G`<span class="snippet">${e.renderNode(t.props.lhs)}${e.renderNode(t.props.rhs)}</span>`, "lhs"), Yh = (e) => qh(e, "OverviewCardItem", (t) => G`${e.renderNode(t.props.top)}${e.renderNode(t.props.bottom)}`, "top"), Xh = (e) => qh(e, "ContextCardItem", (t) => {
	let n = t.props, r = zh(n.bgImageSrc, e.pending || e.surface.isWriting(t));
	return G`<span class=${`context-card ${r ? "has-bg" : ""} ${n.bgColor === "gray" ? "gray" : ""}`} style=${cm(r ? { "background-image": `url("${r}")` } : {})}>
        <span class="title">${typeof n.title == "string" ? n.title : e.renderNode(n.title)}</span>
        ${n.body ? G`<span class="body">${Z(n.body)}</span>` : q}
      </span>`;
}, "title"), Zh = (e) => qh(e, "CompositeCardItem", (t) => {
	let n = t.props, r = n.footer && typeof n.footer == "object" ? n.footer : {};
	return G`<span class="composite">
        ${e.renderNode(n.header)}
        <span class="composite-body">${e.renderNode(n.body)}</span>
        ${r.price || r.button ? G`<span class="composite-foot" @click=${(e) => r.button && e.stopPropagation()}>
              ${e.renderNode(r.price)}${e.renderNode(r.button)}
            </span>` : q}
      </span>`;
}, "header"), Qh = (e) => qh(e, "VisualCardItem", (t) => {
	let n = t.props, r = zh(n.bgImageSrc, e.pending || e.surface.isWriting(t));
	return G`<span class="visual-card" role=${r ? "img" : q} aria-label=${Z(n.bgImageAlt) || q}
        style=${cm(r ? { "background-image": `url("${r}")` } : {})}>
        ${n.tag ? G`<span class="visual-tag">${e.renderNode(n.tag)}</span>` : q}
        <span class="visual-body">${e.renderNode(n.body)}</span>
      </span>`;
}, "body"), $h = (e, t) => (n) => e({
	...n,
	props: { items: [{
		...n.node,
		typeName: t
	}] }
}), eg = {
	Text: Lh(!1),
	BoldText: Lh(!0),
	IconText: Rh,
	ImageText: Bh,
	ImageTextLarge: Vh,
	MetricIndicatorInline: Uh,
	MetricIndicatorWithStrikethrough: Wh,
	SnippetCardBlock: Jh,
	SnippetCardItem: $h(Jh, "SnippetCardItem"),
	OverviewCardBlock: Yh,
	OverviewCardItem: $h(Yh, "OverviewCardItem"),
	ContextCardBlock: Xh,
	ContextCardItem: $h(Xh, "ContextCardItem"),
	CompositeCardBlock: Zh,
	CompositeCardItem: $h(Zh, "CompositeCardItem"),
	VisualCardBlock: Qh,
	VisualCardItem: $h(Qh, "VisualCardItem")
}, tg = (e, t) => {
	let n = e._$AN;
	if (n === void 0) return !1;
	for (let e of n) e._$AO?.(t, !1), tg(e, t);
	return !0;
}, ng = (e) => {
	let t, n;
	do {
		if ((t = e._$AM) === void 0) break;
		n = t._$AN, n.delete(e), e = t;
	} while (n?.size === 0);
}, rg = (e) => {
	for (let t; t = e._$AM; e = t) {
		let n = t._$AN;
		if (n === void 0) t._$AN = n = /* @__PURE__ */ new Set();
		else if (n.has(e)) break;
		n.add(e), og(t);
	}
};
function ig(e) {
	this._$AN === void 0 ? this._$AM = e : (ng(this), this._$AM = e, rg(this));
}
function ag(e, t = !1, n = 0) {
	let r = this._$AH, i = this._$AN;
	if (i !== void 0 && i.size !== 0) {
		if (t) {
			if (Array.isArray(r)) for (let e = n; e < r.length; e++) tg(r[e], !1), ng(r[e]);
			else r != null && (tg(r, !1), ng(r));
		} else tg(this, e);
	}
}
var og = (e) => {
	e.type == Up.CHILD && (e._$AP ??= ag, e._$AQ ??= ig);
}, sg = class extends Gp {
	constructor() {
		super(...arguments), this._$AN = void 0;
	}
	_$AT(e, t, n) {
		super._$AT(e, t, n), rg(this), this.isConnected = e._$AU;
	}
	_$AO(e, t = !0) {
		e !== this.isConnected && (this.isConnected = e, e ? this.reconnected?.() : this.disconnected?.()), t && (tg(this, e), ng(this));
	}
	setValue(e) {
		if (qp(this._$Ct)) this._$Ct._$AI(e, this);
		else {
			let t = [...this._$Ct._$AH];
			t[this._$Ci] = e, this._$Ct._$AI(t, this, 0);
		}
	}
	disconnected() {}
	reconnected() {}
}, cg = /* @__PURE__ */ new WeakMap(), lg = Wp(class extends sg {
	render(e) {
		return q;
	}
	update(e, [t]) {
		let n = t !== this.G;
		return n && this.rt(void 0), (n || this.lt !== this.ct) && (this.G = t, this.ht = e.options?.host, this.rt(this.ct = e.element)), q;
	}
	rt(e) {
		if (this.G !== void 0) {
			if (this.isConnected || (e = void 0), typeof this.G == "function") {
				let t = this.ht ?? globalThis, n = cg.get(t);
				n === void 0 && (n = /* @__PURE__ */ new WeakMap(), cg.set(t, n)), n.get(this.G) !== void 0 && this.G.call(this.ht, void 0), n.set(this.G, e), e !== void 0 && this.G.call(this.ht, e);
			} else this.G.value = e;
		}
	}
	get lt() {
		return typeof this.G == "function" ? cg.get(this.ht ?? globalThis)?.get(this.G) : this.G?.value;
	}
	disconnected() {
		this.lt === this.ct && this.rt(void 0);
	}
	reconnected() {
		this.rt(this.ct);
	}
}), ug = (e) => `var(--oui-series-${e % 8 + 1})`, dg = 360;
function fg(e) {
	dg = Math.round(Math.min(Math.max(e || 360, 200), 1600));
}
function pg(e, t = {}) {
	let n = e.filter(Number.isFinite);
	if (!n.length) return {
		min: 0,
		max: 1,
		ticks: [
			0,
			.5,
			1
		]
	};
	let r = Math.min(...n), i = Math.max(...n);
	if (t.zero ? (r = Math.min(r, 0), i = Math.max(i, 0)) : r > 0 && r < i * .4 && (r = 0), r === i) {
		let e = Math.abs(r) * .1 || 1;
		r -= e, i += e;
	}
	let a = (i - r) / 4, o = 10 ** Math.floor(Math.log10(a)), s = [
		1,
		2,
		2.5,
		5,
		10
	].map((e) => e * o).find((e) => e >= a) ?? 10 * o, c = Math.floor(r / s) * s, l = Math.ceil(i / s) * s, u = [];
	for (let e = c; e <= l + s / 2; e += s) u.push(Math.round(e / s) * s);
	return {
		min: c,
		max: l,
		ticks: u
	};
}
function Q(e) {
	let t = Math.abs(e);
	return t >= 1e6 ? `${mg(e / 1e6)}M` : t >= 1e4 ? `${mg(e / 1e3)}k` : t >= 100 ? String(Math.round(e)) : mg(e);
}
var mg = (e) => String(Math.round(e * 10) / 10), hg = (e, t, n) => `${e ? `${e}: ` : ""}${Q(t)}${n ? ` ${n}` : ""}`;
function gg(e, t) {
	return e.length < 2 ? q : G`<div class="legend">
    ${e.map((e, n) => G`<span><i style="background:${ug(n)}"></i>${e}${t ? G` <b>${t[n]}</b>` : q}</span>`)}
  </div>`;
}
function _g(e, t, n, r) {
	return G`<figure class="chart">
    <svg viewBox="0 0 ${dg} ${t}" role="img" aria-label=${e}>${n}</svg>
    ${r}
  </figure>`;
}
function vg(e, t, n, r) {
	let i = e.length;
	if (!i) return q;
	let a = Math.max(...e.map((e) => e.length), 1), o = Math.max(1, Math.floor(r / (Math.min(a, 10) * 7 + 8))), s = Math.max(1, Math.ceil(i / o)), c = Math.max(4, Math.floor(r / Math.ceil(i / s) / 7)), l = (e) => e.length > c ? `${e.slice(0, c - 1)}…` : e;
	return e.map((e, r) => r % s === 0 ? K`<text class="tick" x=${t(r)} y=${n} text-anchor="middle">${l(e)}<title>${e}</title></text>` : q);
}
function yg(e, t, n) {
	let r = Math.min(Math.max(Number(n.height) || 220, 140), 480), i = Math.max(e.length, ...t.map((e) => e.values.length), 1), a = n.variant === "stacked" && n.kind === "bar", o = a ? Array.from({ length: i }, (e, n) => t.reduce((e, t) => e + Math.max(t.values[n] ?? 0, 0), 0)) : [], { min: s, max: c, ticks: l } = pg(a ? o : t.flatMap((e) => e.values), { zero: n.kind !== "line" }), u = Math.max(...l.map((e) => Q(e).length)) * 7.2 + 10, d = {
		top: 10,
		right: 10,
		bottom: n.xLabel ? 40 : 24,
		left: u + (n.yLabel ? 16 : 0)
	}, f = dg - d.left - d.right, p = r - d.top - d.bottom, m = f / i, h = (e) => d.left + m * (e + .5), g = (e) => d.top + p * (1 - (e - s) / (c - s || 1)), _ = n.yLabel, ee = K`${l.map((e) => K`<line class=${e === 0 ? "axis" : "grid"} x1=${d.left} x2=${dg - d.right} y1=${g(e)} y2=${g(e)}></line>
      <text class="tick" x=${d.left - 6} y=${g(e) + 4} text-anchor="end">${Q(e)}</text>`)}
  ${n.yLabel ? K`<text class="axis-title" transform="translate(11 ${d.top + p / 2}) rotate(-90)" text-anchor="middle">${n.yLabel}</text>` : q}
  ${n.xLabel ? K`<text class="axis-title" x=${d.left + f / 2} y=${r - 4} text-anchor="middle">${n.xLabel}</text>` : q}
  ${vg(e, h, r - d.bottom + 16, f)}`, v;
	if (n.kind === "bar") {
		let n = m * .72, r = a ? n : Math.max(2, n / Math.max(t.length, 1) - 2), o = Array(i).fill(0);
		v = t.map((t, i) => t.values.map((s, c) => {
			if (!Number.isFinite(s)) return q;
			let l = a ? h(c) - n / 2 : h(c) - n / 2 + i * (r + 2), u = a ? o[c] : 0, d = a ? u + Math.max(s, 0) : s;
			a && (o[c] = d);
			let f = Math.min(g(u), g(d)), p = Math.max(Math.abs(g(d) - g(u)) - (a ? 2 : 0), .5);
			return K`<rect class="bar" x=${l} y=${f} width=${r} height=${p} rx="3" style="fill:${ug(i)}"><title>${t.name ? `${t.name} · ` : ""}${hg(e[c] ?? "", s, _)}</title></rect>`;
		}));
	} else {
		let r = (e) => {
			let t = e.map((e, t) => [h(t), g(e)]).filter(([, e]) => Number.isFinite(e));
			if (!t.length) return "";
			if (n.variant === "step") return t.map(([e, n], r) => r ? `H${(e + t[r - 1][0]) / 2}V${n}H${e}` : `M${e},${n}`).join("");
			if (n.variant === "natural" && t.length > 2) {
				let e = `M${t[0][0]},${t[0][1]}`;
				for (let n = 1; n < t.length; n++) {
					let [r, i] = t[n - 1], [a, o] = t[n], s = (a - r) / 3;
					e += `C${r + s},${i} ${a - s},${o} ${a},${o}`;
				}
				return e;
			}
			return t.map(([e, t], n) => `${n ? "L" : "M"}${e},${t}`).join("");
		};
		v = t.map((e, t) => {
			let i = r(e.values);
			if (!i) return q;
			let a = ug(t), o = e.values.length - 1;
			return K`${n.kind === "area" ? K`<path class="area" d=${`${i}L${h(o)},${g(Math.max(s, 0))}L${h(0)},${g(Math.max(s, 0))}Z`} style="fill:${a}"></path>` : q}<path class="line" d=${i} style="stroke:${a}"></path>
        ${e.values.length <= 24 ? e.values.map((e, t) => Number.isFinite(e) ? K`<circle class="dot" cx=${h(t)} cy=${g(e)} r="3.5" style="fill:${a}"></circle>` : q) : q}`;
		}), v = K`${v}${Array.from({ length: i }, (n, r) => K`<rect class="hit" x=${h(r) - m / 2} y=${d.top} width=${m} height=${p}><title>${e[r] ?? ""}
${t.map((e) => `${e.name}: ${Number.isFinite(e.values[r]) ? Q(e.values[r]) : "–"}${_ ? ` ${_}` : ""}`).join("\n")}</title></rect>`)}`;
	}
	return _g(`${n.kind} chart`, r, K`${ee}${v}`, gg(t.map((e) => e.name)));
}
function bg(e, t, n) {
	let r = Math.max(e.length, ...t.map((e) => e.values.length), 1), i = n.variant === "stacked", a = i || t.length < 2 ? 26 : 14 * t.length + 10, o = Array.from({ length: r }, (e, n) => t.reduce((e, t) => e + Math.max(t.values[n] ?? 0, 0), 0)), { min: s, max: c, ticks: l } = pg(i ? o : t.flatMap((e) => e.values), { zero: !0 }), u = Math.min(Math.max(...e.map((e) => e.length), 3) * 7.2 + 10, 130), d = {
		top: 6,
		right: 16,
		bottom: n.xLabel ? 38 : 22,
		left: u
	}, f = d.top + d.bottom + a * r, p = dg - d.left - d.right, m = (e) => d.left + p * ((e - s) / (c - s || 1)), h = Math.floor((u - 10) / 7.2);
	return _g("Horizontal bar chart", f, K`
    ${l.map((e) => K`<line class=${e === 0 ? "axis" : "grid"} x1=${m(e)} x2=${m(e)} y1=${d.top} y2=${f - d.bottom}></line>
      <text class="tick" x=${m(e)} y=${f - d.bottom + 14} text-anchor="middle">${Q(e)}</text>`)}
    ${n.xLabel ? K`<text class="axis-title" x=${d.left + p / 2} y=${f - 4} text-anchor="middle">${n.xLabel}</text>` : q}
    ${e.map((e, t) => K`<text class="tick" x=${d.left - 8} y=${d.top + a * t + a / 2 + 4} text-anchor="end">${e.length > h ? `${e.slice(0, h - 1)}…` : e}<title>${e}</title></text>`)}
    ${(() => {
		let o = Array(r).fill(0);
		return t.map((r, s) => r.values.map((c, l) => {
			if (!Number.isFinite(c)) return q;
			let u = i || t.length < 2 ? a - 8 : 12, f = d.top + a * l + (i || t.length < 2 ? 4 : 5 + s * 14), p = i ? o[l] : 0, h = i ? p + Math.max(c, 0) : c;
			return i && (o[l] = h), K`<rect class="bar" x=${Math.min(m(p), m(h))} y=${f} width=${Math.max(Math.abs(m(h) - m(p)) - (i ? 2 : 0), .5)} height=${u} rx="3" style="fill:${ug(s)}"><title>${r.name ? `${r.name} · ` : ""}${hg(e[l] ?? "", c, n.yLabel)}</title></rect>`;
		}));
	})()}`, gg(t.map((e) => e.name)));
}
function xg(e, t) {
	let n = dg / 2, r = Math.max(40, Math.min(100, (dg / 2 - 80) / 1.16)), i = Math.max(e.length, 3), { max: a, ticks: o } = pg(t.flatMap((e) => e.values), { zero: !0 }), s = (e, t) => {
		let o = -Math.PI / 2 + 2 * Math.PI * e / i, s = Math.max(t, 0) / (a || 1);
		return [n + Math.cos(o) * r * s, 140 + Math.sin(o) * r * s];
	}, c = (e) => Array.from({ length: i }, (t, n) => s(n, e * a).join(",")).join(" ");
	return _g("Radar chart", 280, K`
    ${o.slice(1).map((e) => K`<polygon class="grid" points=${c(e / (a || 1))}></polygon>`)}
    ${Array.from({ length: i }, (t, r) => {
		let [i, o] = s(r, a), [c, l] = s(r, a * 1.16);
		return K`<line class="grid" x1=${n} y1=${140} x2=${i} y2=${o}></line>
        <text class="tick" x=${c} y=${l + 4} text-anchor=${Math.abs(c - n) < 4 ? "middle" : c > n ? "start" : "end"}>${e[r] ?? ""}</text>`;
	})}
    ${t.map((t, n) => K`<polygon class="radar" points=${Array.from({ length: i }, (e, n) => s(n, t.values[n] ?? 0).join(",")).join(" ")} style="stroke:${ug(n)};fill:${ug(n)}"><title>${t.name}\n${e.map((e, n) => `${e}: ${Q(t.values[n] ?? 0)}`).join("\n")}</title></polygon>`)}`, gg(t.map((e) => e.name)));
}
var Sg = (e, t, n, r, i) => {
	let a = +(i - r > Math.PI);
	return `M${e + n * Math.cos(r)},${t + n * Math.sin(r)}A${n},${n} 0 ${a} 1 ${e + n * Math.cos(i)},${t + n * Math.sin(i)}`;
};
function Cg(e, t, n) {
	let r = n.appearance === "semiCircular", i = n.variant === "donut", a = r ? 160 : 240, o = dg / 2, s = r ? 140 : a / 2, c = r ? 120 : 105, l = t.map((e) => Number.isFinite(e) && e > 0 ? e : 0), u = l.reduce((e, t) => e + t, 0) || 1, d = r ? Math.PI : 2 * Math.PI, f = r ? Math.PI : -Math.PI / 2, p = l.map((t, n) => {
		let a = f, l = f + d * t / u;
		if (f = l, !t) return q;
		let p = Math.round(t / u * 100), m = `${e[n] ?? ""}: ${Q(t)} (${p}%)`;
		return i ? K`<path class="slice" d=${Sg(o, s, c * .8, a, Math.max(l - .02, a + .001))} style="stroke:${ug(n)};stroke-width:${c * .36}px;fill:none"><title>${m}</title></path>` : K`<path class="slice solid" d=${t === u && !r ? `M${o - c},${s}a${c},${c} 0 1 0 ${2 * c},0a${c},${c} 0 1 0 ${-2 * c},0` : `M${o},${s}L${o + c * Math.cos(a)},${s + c * Math.sin(a)}${Sg(o, s, c, a, l).replace(/^M[^A]+/, "")}Z`} style="fill:${ug(n)}"><title>${m}</title></path>`;
	}), m = l.map((e) => `${Math.round(e / u * 100)}%`);
	return _g(i ? "Donut chart" : "Pie chart", a, K`${p}`, gg(e, m));
}
function wg(e, t) {
	let n = dg / 2, r = Math.max(t.length, 1), i = Math.max(...t.filter(Number.isFinite), 1), a = Math.min(16, 90 / r);
	return _g("Radial chart", 240, K`${t.map((t, r) => {
		let o = 105 - r * (a + 4), s = -Math.PI / 2 + Math.max(.001, Math.max(t, 0) / i * 2 * Math.PI * .999);
		return K`<circle class="track" cx=${n} cy=${120} r=${o} style="stroke-width:${a}px"></circle>
      <path class="slice" d=${Sg(n, 120, o, -Math.PI / 2, s)} style="stroke:${ug(r)};stroke-width:${a}px;fill:none;stroke-linecap:round"><title>${e[r] ?? ""}: ${Q(t)}</title></path>`;
	})}`, gg(e, t.map(Q)));
}
function Tg(e, t) {
	let n = t.map((e) => Number.isFinite(e) && e > 0 ? e : 0), r = n.reduce((e, t) => e + t, 0) || 1;
	return G`<figure class="chart">
    <div class="stacked-bar" role="img" aria-label="Shares">
      ${n.map((t, n) => t ? G`<span style="flex:${t};background:${ug(n)}" title="${e[n] ?? ""}: ${Q(t)} (${Math.round(t / r * 100)}%)"></span>` : q)}
    </div>
    ${gg(e.length >= 2 ? e : [...e, ""].slice(0, 2), n.map((e) => `${Math.round(e / r * 100)}%`))}
  </figure>`;
}
function Eg(e, t) {
	let n = pg(e.flatMap((e) => e.points.map((e) => e.x))), r = pg(e.flatMap((e) => e.points.map((e) => e.y))), i = e.flatMap((e) => e.points.map((e) => e.z ?? 0)), a = Math.max(...i, 0), o = Math.max(...r.ticks.map((e) => Q(e).length)) * 7.2 + 10, s = {
		top: 10,
		right: 12,
		bottom: t.xLabel ? 40 : 24,
		left: o + (t.yLabel ? 16 : 0)
	}, c = dg - s.left - s.right, l = 240 - s.top - s.bottom, u = (e) => s.left + c * ((e - n.min) / (n.max - n.min || 1)), d = (e) => s.top + l * (1 - (e - r.min) / (r.max - r.min || 1));
	return _g("Scatter chart", 240, K`
    ${r.ticks.map((e) => K`<line class="grid" x1=${s.left} x2=${dg - s.right} y1=${d(e)} y2=${d(e)}></line>
      <text class="tick" x=${s.left - 6} y=${d(e) + 4} text-anchor="end">${Q(e)}</text>`)}
    ${n.ticks.map((e) => K`<text class="tick" x=${u(e)} y=${240 - s.bottom + 16} text-anchor="middle">${Q(e)}</text>`)}
    <line class="axis" x1=${s.left} x2=${dg - s.right} y1=${240 - s.bottom} y2=${240 - s.bottom}></line>
    ${t.yLabel ? K`<text class="axis-title" transform="translate(11 ${s.top + l / 2}) rotate(-90)" text-anchor="middle">${t.yLabel}</text>` : q}
    ${t.xLabel ? K`<text class="axis-title" x=${s.left + c / 2} y=${236} text-anchor="middle">${t.xLabel}</text>` : q}
    ${e.map((e, t) => e.points.map((n) => {
		let r = a > 0 && n.z != null ? 4 + 8 * Math.sqrt(Math.max(n.z, 0) / a) : 4.5;
		return K`<circle class="dot ring" cx=${u(n.x)} cy=${d(n.y)} r=${r} style="fill:${ug(t)}"><title>${e.name}: (${Q(n.x)}, ${Q(n.y)}${n.z == null ? "" : `, ${Q(n.z)}`})</title></circle>`;
	}))}`, gg(e.map((e) => e.name)));
}
// src/render/standard/data.ts
var Dg = (e) => {
	let t = th(e.props.columns, "Col").map((e) => ({
		label: Z(e.props.label),
		data: X(e.props.data),
		type: e.props.type
	})), n = Math.max(0, ...t.map((e) => e.data.length));
	return G`<div class=${Y(e, "table-wrap")}>
    <table>
      <thead>
        <tr>
          ${t.map((e) => G`<th class=${e.type === "number" ? "num" : ""} scope="col">${e.label}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${Array.from({ length: n }, (n, r) => G`<tr>
              ${t.map((t) => G`<td class=${t.type === "number" ? "num" : ""}>${e.renderNode(t.data[r])}</td>`)}
            </tr>`)}
      </tbody>
    </table>
  </div>`;
}, Og = () => q, kg = (e) => {
	let t = e.props, n = Z(t.name) || "table", r = X(t.columns).filter((e) => !!e && typeof e == "object").map((e, t) => ({
		type: String(e.type ?? "text"),
		key: String(e.key ?? `col${t}`),
		header: Z(e.header ?? e.key),
		options: e.options
	})), i = X(t.data).filter((e) => !!e && typeof e == "object").map((e) => ({
		id: String(e.id),
		values: X(e.values).map((e) => e ?? "")
	})), [a, o] = e.local("edits", {}), s = i.map((e) => ({
		id: e.id,
		values: a[e.id] ?? e.values
	})), c = i.reduce((e, t) => e + (a[t.id] ? a[t.id].filter((e, n) => String(e) !== String(t.values[n] ?? "")).length : 0), 0), l = (e, t, n) => {
		let r = [...s.find((t) => t.id === e).values];
		r[t] = n, o({
			...a,
			[e]: r
		});
	}, u = () => {
		let t = s.map((e) => Object.fromEntries([["id", e.id], ...r.map((t, n) => [t.key, e.values[n]])]));
		e.view.setFieldValue(e.form?.name, "EditableTable", n, t), e.view.triggerAction("Save Changes", n);
	}, d = (t, n, r) => {
		let i = t.values[r] ?? "", a = `${n.header} ${t.id}`;
		if (n.type === "select") return G`<select aria-label=${a} ?disabled=${e.streaming} @change=${(e) => l(t.id, r, e.target.value)}>
        ${X(n.options).map((e) => G`<option value=${e.value} ?selected=${String(i) === String(e.value)}>${e.label}</option>`)}
      </select>`;
		let o = n.type === "number" ? "number" : n.type === "date-single" ? "date" : n.type === "url" ? "url" : "text";
		return G`<input
      aria-label=${a}
      type=${o}
      .value=${String(i)}
      ?disabled=${e.streaming}
      @change=${(e) => {
			let n = e.target.value;
			l(t.id, r, o === "number" && n !== "" ? Number(n) : n);
		}}
    />`;
	};
	return G`<div class=${Y(e, "table-wrap editable")}>
    <table>
      <thead>
        <tr>
          ${r.map((e) => G`<th scope="col">${e.header}</th>`)}
        </tr>
      </thead>
      <tbody>
        ${s.map((e) => G`<tr>${r.map((t, n) => G`<td>${d(e, t, n)}</td>`)}</tr>`)}
      </tbody>
    </table>
    <div class=${ch({
		"changes-bar": !0,
		active: c > 0
	})}>
      <span>${c ? `${c} change${c === 1 ? "" : "s"}` : "No changes"}</span>
      <button type="button" class="btn secondary small" ?disabled=${!c} @click=${() => o({})}>Reset</button>
      <button type="button" class="btn primary small" ?disabled=${!c || e.streaming} @click=${u}>Save changes</button>
    </div>
  </div>`;
};
function Ag(e) {
	return th(e, "Series").map((e) => ({
		name: Z(e.props.category ?? e.props.name),
		values: X(e.props.values).map((e) => e == null ? NaN : Number(e))
	}));
}
var jg = (e) => X(e).map((e) => Z(e)), Mg = (e) => X(e).map((e) => e && typeof e == "object" && "props" in e ? Number(e.props.value) : Number(e)), Ng = /* @__PURE__ */ new WeakMap(), Pg = typeof ResizeObserver > "u" ? null : new ResizeObserver((e) => {
	for (let t of e) {
		let e = Ng.get(t.target), n = Math.round(t.contentRect.width);
		e && n > 0 && Math.abs(n - e.width) >= 2 && (e.width = n, e.set(n));
	}
}), Fg = (e, t) => {
	let [n, r] = e.local("chart-width", 0);
	fg(n);
	let i = t();
	return G`<div class=${Y(e, "chart-wrap")} data-type=${e.node.typeName} ${lg((e) => {
		if (!e || !Pg) return;
		let t = Ng.get(e);
		t ? (t.set = r, t.width && Math.abs(t.width - n) >= 2 && queueMicrotask(() => r(t.width))) : (Ng.set(e, {
			width: 0,
			set: r
		}), Pg.observe(e));
	})}>${i}</div>`;
}, Ig = (e) => (t) => {
	let n = t.props;
	return Fg(t, () => yg(jg(n.labels), Ag(n.series), {
		kind: e,
		variant: n.variant,
		xLabel: Z(n.xLabel) || void 0,
		yLabel: Z(n.yLabel) || void 0,
		height: n.height
	}));
}, Lg = (e) => {
	let t = e.props;
	return Fg(e, () => bg(jg(t.labels), Ag(t.series), {
		variant: t.variant,
		xLabel: Z(t.xLabel) || void 0,
		yLabel: Z(t.yLabel) || void 0
	}));
}, Rg = (e) => {
	let t = e.props;
	return Fg(e, () => xg(jg(t.labels), Ag(t.series)));
}, zg = (e) => {
	let t = e.props;
	return Fg(e, () => Cg(jg(t.labels), Mg(t.values), {
		variant: t.variant,
		appearance: t.appearance
	}));
}, Bg = (e) => {
	let t = e.props;
	return Fg(e, () => wg(jg(t.labels), Mg(t.values)));
}, Vg = (e) => {
	let t = e.props;
	return Fg(e, () => Tg(jg(t.labels), Mg(t.values)));
}, Hg = (e) => {
	let t = e.props, n = th(t.datasets, "ScatterSeries").map((e) => ({
		name: Z(e.props.name),
		points: th(e.props.points, "Point").map((e) => ({
			x: Number(e.props.x),
			y: Number(e.props.y),
			...e.props.z == null ? {} : { z: Number(e.props.z) }
		})).filter((e) => Number.isFinite(e.x) && Number.isFinite(e.y))
	}));
	return Fg(e, () => Eg(n, {
		xLabel: Z(t.xLabel) || void 0,
		yLabel: Z(t.yLabel) || void 0
	}));
}, Ug = () => q, Wg = {
	Table: Dg,
	Col: Og,
	EditableTable: kg,
	BarChart: Ig("bar"),
	LineChart: Ig("line"),
	AreaChart: Ig("area"),
	RadarChart: Rg,
	HorizontalBarChart: Lg,
	Series: Ug,
	PieChart: zg,
	RadialChart: Bg,
	SingleStackedBarChart: Vg,
	Slice: (e) => {
		let t = e.props;
		return G`<span class=${Y(e, "legend slice-item")}><span><i style="background:var(--oui-series-1)"></i>${Z(t.category)} <b>${Z(t.value)}</b></span></span>`;
	},
	ScatterChart: Hg,
	ScatterSeries: Ug,
	Point: Ug
}, Gg = (e) => e ? G`<span class="error-text">${e}</span>` : q, Kg = (e) => {
	let t = e.props;
	return e.inForm(String(t.name), () => G`<form class=${Y(e, "form")} @submit=${(e) => e.preventDefault()} novalidate>
      ${e.renderNode(t.fields)} ${t.buttons ? G`<div class="form-buttons">${e.renderNode(t.buttons)}</div>` : q}
    </form>`);
}, qg = (e) => {
	let t = e.props;
	return G`<div class=${Y(e, "form-control")} role="group" aria-label=${Z(t.label)}>
    <span class="label">${Z(t.label)}</span>
    ${e.renderNode(t.input)} ${t.hint ? G`<span class="hint">${Z(t.hint)}</span>` : q}
  </div>`;
}, Jg = (e) => {
	let t = e.props, n = Hm(e, t.name, t.value, "input"), r = Um(e, t.name, t.rules);
	return G`<div class=${Y(e, "field")}>
    <input
      class=${ch({ invalid: !!r.error })}
      name=${t.name}
      type=${[
		"email",
		"password",
		"number",
		"url"
	].includes(t.type) ? t.type : "text"}
      placeholder=${Z(t.placeholder)}
      .value=${n.value == null ? "" : String(n.value)}
      ?disabled=${e.streaming}
      aria-invalid=${r.error ? "true" : "false"}
      @input=${(e) => {
		let t = e.target.value;
		n.setValue(t), r.error && r.validate(t);
	}}
      @blur=${(e) => r.validate(e.target.value)}
    />
    ${Gg(r.error)}
  </div>`;
}, Yg = (e) => {
	let t = e.props, n = Hm(e, t.name, t.value, "textarea"), r = Um(e, t.name, t.rules);
	return G`<div class=${Y(e, "field")}>
    <textarea
      class=${ch({ invalid: !!r.error })}
      name=${t.name}
      rows=${Math.min(Math.max(Number(t.rows) || 3, 1), 20)}
      placeholder=${Z(t.placeholder)}
      .value=${n.value == null ? "" : String(n.value)}
      ?disabled=${e.streaming}
      aria-invalid=${r.error ? "true" : "false"}
      @input=${(e) => {
		let t = e.target.value;
		n.setValue(t), r.error && r.validate(t);
	}}
      @blur=${(e) => r.validate(e.target.value)}
    ></textarea>
    ${Gg(r.error)}
  </div>`;
}, Xg = (e) => {
	let t = e.props, n = Hm(e, t.name, t.value, "select"), r = Um(e, t.name, t.rules), i = th(t.items, "SelectItem"), a = n.value == null ? "" : String(n.value);
	return G`<div class=${Y(e, `field ${t.size === "small" ? "small" : ""}`)}>
    <select
      name=${t.name}
      aria-label=${Z(t.placeholder) || t.name}
      class=${ch({ invalid: !!r.error })}
      ?disabled=${e.streaming}
      @change=${(e) => {
		let t = e.target.value;
		n.setValue(t), r.validate(t);
	}}
    >
      <option value="" ?selected=${!a} disabled>${Z(t.placeholder) || "Choose..."}</option>
      ${i.map((e) => G`<option value=${Z(e.props.value)} ?selected=${a === Z(e.props.value)}>${Z(e.props.label)}</option>`)}
    </select>
    ${Gg(r.error)}
  </div>`;
}, Zg = () => q, Qg = (e) => {
	let t = e.props, n = Hm(e, t.name, t.value, "datepicker"), r = Um(e, t.name, t.rules), i = (e) => typeof e == "string" ? e.slice(0, 10) : e instanceof Date && !Number.isNaN(e.getTime()) ? e.toISOString().slice(0, 10) : "", a = (e) => {
		n.setValue(e), r.validate(e);
	};
	if (t.mode === "range") {
		let t = n.value && typeof n.value == "object" ? n.value : {};
		return G`<div class=${Y(e, "field date-range")}>
      <input type="date" aria-label="From" .value=${i(t.from)} ?disabled=${e.streaming}
        @change=${(e) => a({
			...t,
			from: e.target.value
		})} />
      <span aria-hidden="true">–</span>
      <input type="date" aria-label="To" .value=${i(t.to)} ?disabled=${e.streaming}
        @change=${(e) => a({
			...t,
			to: e.target.value
		})} />
      ${Gg(r.error)}
    </div>`;
	}
	return G`<div class=${Y(e, "field")}>
    <input type="date" name=${t.name} aria-label=${t.name} .value=${i(n.value)} ?disabled=${e.streaming}
      class=${ch({ invalid: !!r.error })}
      @change=${(e) => a(e.target.value)} />
    ${Gg(r.error)}
  </div>`;
}, $g = (e) => {
	let t = e.props, n = Hm(e, t.name, t.value, "slider"), r = Number.isFinite(Number(t.min)) ? Number(t.min) : 0, i = Number.isFinite(Number(t.max)) && Number(t.max) > r ? Number(t.max) : r + 100, a = Number(t.step) > 0 ? Number(t.step) : t.variant === "discrete" ? Math.max(1, (i - r) / 10) : 1, o = n.value ?? t.defaultValue, s = (Array.isArray(o) ? eh(o) : o == null ? [] : [Number(o)]).filter(Number.isFinite), c = s.length ? s.slice(0, 2) : [r], l = (e) => String((Math.min(Math.max(e, r), i) - r) / (i - r)), u = (e, t) => {
		let r = [...c];
		r[e] = t, r.length === 2 && r[0] > r[1] && r.reverse(), n.setValue(r);
	}, d = c.length === 2, f = d ? {
		"--from": l(c[0]),
		"--to": l(c[1])
	} : {
		"--from": "0",
		"--to": l(c[0])
	};
	return G`<div class=${Y(e, `slider ${d ? "range" : ""} ${t.variant === "discrete" ? "discrete" : ""}`)}>
    <span class="slider-head">
      <span>${Z(t.label) || t.name}</span>
      <output>${c.map((e) => String(Math.round(e * 100) / 100)).join(" – ")}</output>
    </span>
    <div class="slider-track" style=${cm(f)}>
      ${c.map((n, o) => G`<input
          type="range"
          name=${d ? `${t.name}-${o}` : t.name}
          aria-label=${`${Z(t.label) || t.name}${d ? o ? " (to)" : " (from)" : ""}`}
          min=${r}
          max=${i}
          step=${a}
          .value=${String(n)}
          ?disabled=${e.streaming}
          @input=${(e) => u(o, Number(e.target.value))}
        />`)}
    </div>
  </div>`;
};
function e_(e, t) {
	let n = e && typeof e == "object" ? e : {};
	return Object.fromEntries(t.map((e) => [String(e.props.name), n[e.props.name] ?? !!e.props.defaultChecked]));
}
function t_(e, t) {
	let n = e.props, r = th(n.items, t === "checkbox" ? "CheckBoxItem" : "SwitchItem"), i = Hm(e, n.name, n.value, t === "checkbox" ? "checkboxgroup" : "switchgroup"), a = Um(e, n.name, n.rules), o = e_(i.value, r);
	return G`<div class=${Y(e, `check-group ${t} ${t === "switch" && (n.variant === "card" || n.variant === "sunk") ? n.variant : "clear"}`)} role="group">
    ${r.map((n) => {
		let s = String(n.props.name);
		return G`<label class="check-item">
        <input
          type="checkbox"
          role=${t === "switch" ? "switch" : "checkbox"}
          name=${s}
          .checked=${o[s]}
          ?disabled=${e.streaming}
          @change=${(e) => {
			let t = {
				...e_(i.value, r),
				[s]: e.target.checked
			};
			i.setValue(t), a.validate(t);
		}}
        />
        <span class="check-text">
          ${n.props.label ? G`<strong>${Z(n.props.label)}</strong>` : q}
          ${n.props.description ? G`<span>${Z(n.props.description)}</span>` : q}
        </span>
      </label>`;
	})}
    ${Gg(a.error)}
  </div>`;
}
var n_ = (e) => t_(e, "checkbox"), r_ = (e) => t_(e, "switch"), i_ = (e) => {
	let t = e.props, n = th(t.items, "RadioItem"), r = Hm(e, t.name, t.value, "radiogroup"), i = Um(e, t.name, t.rules), a = r.value ?? t.defaultValue;
	return G`<div class=${Y(e, "check-group radio")} role="radiogroup">
    ${n.map((n) => G`<label class="check-item">
        <input
          type="radio"
          name=${`${e.node.componentId ?? t.name}`}
          value=${Z(n.props.value)}
          .checked=${a === n.props.value}
          ?disabled=${e.streaming}
          @change=${() => {
		r.setValue(String(n.props.value)), i.validate(String(n.props.value));
	}}
        />
        <span class="check-text">
          <strong>${Z(n.props.label)}</strong>
          ${n.props.description ? G`<span>${Z(n.props.description)}</span>` : q}
        </span>
      </label>`)}
    ${Gg(i.error)}
  </div>`;
};
function a_(e, t) {
	let n = e.props, r = n.type !== "single", i = Hm(e, n.name, void 0, t), a = Um(e, n.name, n.rules), o = n.defaultValue ?? (r ? [] : ""), s = i.value ?? o, c = new Set((Array.isArray(s) ? s : s ? [s] : []).map(String));
	return {
		multiple: r,
		chosen: c,
		toggle: (e) => {
			let t;
			if (r) {
				let n = new Set(c);
				n.has(e) ? n.delete(e) : n.add(e), t = [...n];
			} else t = c.has(e) ? "" : e;
			i.setValue(t), a.validate(r ? t.length ? t : void 0 : t || void 0);
		},
		error: a.error
	};
}
var o_ = (e) => {
	let t = a_(e, "Chips"), n = th(e.props.items, "ChipItem").filter((e) => e.props.value);
	return G`<div class=${Y(e, "chips")} role="group">
    ${n.map((n) => {
		let r = String(n.props.value), i = t.chosen.has(r);
		return G`<button
        type="button"
        class=${ch({
			"chip-option": !0,
			on: i
		})}
        aria-pressed=${i ? "true" : "false"}
        ?disabled=${e.streaming || !!n.props.disabled}
        @click=${() => t.toggle(r)}
      >
        ${Th(n.props.icon)}${Z(n.props.label)}
      </button>`;
	})}
    ${Gg(t.error)}
  </div>`;
}, s_ = (e) => {
	let t = a_(e, "OptionCards"), n = th(e.props.items, "OptionCard").filter((e) => e.props.value);
	return G`<div class=${Y(e, "option-cards")} role="group">
    ${n.map((n) => {
		let r = String(n.props.value), i = t.chosen.has(r), a = n.props.topContent;
		return G`<button
        type="button"
        class=${ch({
			"option-card": !0,
			on: i
		})}
        aria-pressed=${i ? "true" : "false"}
        ?disabled=${e.streaming || !!n.props.disabled}
        @click=${() => t.toggle(r)}
      >
        ${th(a, "Icon").length ? Th(a, "big") : a ? e.renderNode(a) : q}
        <strong>${Z(n.props.title)}</strong>
        ${n.props.subtitle ? G`<span>${Z(n.props.subtitle)}</span>` : q}
      </button>`;
	})}
    ${Gg(t.error)}
  </div>`;
};
function c_(e) {
	return !e?.steps || e.steps.some((e) => e.type === ol.ToAssistant || e.type === "custom_action" || e.type === ol.Run && e.refType === "mutation");
}
var l_ = /* @__PURE__ */ new WeakMap();
function u_(e, t, n, r) {
	let i = e.node.componentId ?? e.node.statementId ?? t;
	return {
		running: l_.get(e.surface)?.has(i) ?? !1,
		onClick: async () => {
			if (e.form && r && c_(n) && !e.form.validator.validateForm()) return;
			let a = l_.get(e.surface) ?? /* @__PURE__ */ new Set();
			l_.set(e.surface, a), a.add(i), e.surface.requestUpdate();
			try {
				await e.view.triggerAction(t, e.form?.name, n);
			} finally {
				a.delete(i), e.surface.requestUpdate();
			}
		}
	};
}
var d_ = {
	"extra-small": "xs",
	small: "small",
	medium: "",
	large: "large"
}, f_ = {
	Form: Kg,
	FormControl: qg,
	Input: Jg,
	TextArea: Yg,
	Select: Xg,
	SelectItem: Zg,
	DatePicker: Qg,
	Slider: $g,
	CheckBoxGroup: n_,
	CheckBoxItem: Zg,
	RadioGroup: i_,
	RadioItem: Zg,
	SwitchGroup: r_,
	SwitchItem: Zg,
	Chips: o_,
	ChipItem: Zg,
	OptionCards: s_,
	OptionCard: Zg,
	Button: (e) => {
		let t = e.props, n = t.variant === "secondary" || t.variant === "tertiary" ? t.variant : "primary", { running: r, onClick: i } = u_(e, Z(t.label), t.action, n === "primary");
		return G`<button
    type="button"
    class=${ch({
			btn: !0,
			[n]: !0,
			destructive: t.type === "destructive",
			[d_[t.size] ?? ""]: !!d_[t.size],
			busy: r
		})}
    ?disabled=${e.streaming || r}
    @click=${i}
  >
    ${Z(t.label)}
  </button>`;
	},
	Buttons: (e) => {
		let t = e.props;
		return G`<div class=${Y(e, `buttons ${t.direction === "column" ? "column" : ""}`)}>${e.renderNode(t.buttons)}</div>`;
	},
	IconButton: (e) => {
		let t = e.props, n = t.variant === "primary" || t.variant === "tertiary" ? t.variant : "secondary", r = Z(t.name), { running: i, onClick: a } = u_(e, r, t.action, n === "primary");
		return G`<button
    type="button"
    class=${ch({
			btn: !0,
			"icon-only": !0,
			[n]: !0,
			circle: t.shape === "circle",
			[d_[t.size] ?? ""]: !!d_[t.size]
		})}
    aria-label=${r}
    title=${r}
    ?disabled=${e.streaming || i}
    @click=${a}
  >
    ${Th(t.icon)}
  </button>`;
	}
}, p_ = {
	Stack: (e) => {
		let t = e.props;
		return G`<div class=${Y(e, "stack")} style=${cm(ah(t, {
			direction: "column",
			gap: "m"
		}))}>
    ${e.renderNode(t.children)}
  </div>`;
	},
	Card: (e) => {
		let t = e.props;
		return G`<div class=${Y(e, `std-card ${t.variant === "sunk" || t.variant === "clear" ? t.variant : "card"}`)} style=${cm(ah(t, {
			direction: "column",
			gap: "m"
		}))}>
    ${e.renderNode(t.children)}
  </div>`;
	},
	CardHeader: (e) => {
		let t = e.props;
		return G`<header class=${Y(e, "card-header")}>
    ${t.title ? G`<h3>${t.title}</h3>` : q} ${t.subtitle ? G`<p>${t.subtitle}</p>` : q}
  </header>`;
	},
	Tabs: (e) => {
		let t = th(e.props.items, "TabItem"), [n, r] = e.local("tab", null), i = t.find((e) => e.props.value === n) ?? t[0];
		return G`<div class=${Y(e, "tabs")}>
    <div class="tab-list" role="tablist" @keydown=${(e) => {
			let n = t.indexOf(i), a = e.key === "ArrowRight" ? n + 1 : e.key === "ArrowLeft" ? n - 1 : null;
			if (a === null || !t.length) return;
			let o = t[(a + t.length) % t.length];
			r(String(o.props.value));
			let s = e.currentTarget.querySelectorAll("[role=tab]");
			requestAnimationFrame(() => s[(a + t.length) % t.length]?.focus());
		}}>
      ${t.map((e) => {
			let t = e === i;
			return G`<button
          type="button"
          role="tab"
          class=${ch({
				tab: !0,
				selected: t
			})}
          aria-selected=${t ? "true" : "false"}
          tabindex=${t ? 0 : -1}
          @click=${() => r(String(e.props.value))}
        >
          ${Z(e.props.trigger)}
        </button>`;
		})}
    </div>
    <div class="tab-panel" role="tabpanel">${i ? e.renderNode(i) : q}</div>
  </div>`;
	},
	TabItem: (e) => G`<div class="tab-content">${e.renderNode(e.props.content)}</div>`,
	Accordion: (e) => G`<div class=${Y(e, "accordion")}>${e.renderNode(e.props.items)}</div>`,
	AccordionItem: (e) => {
		let t = e.props;
		return G`<details class="accordion-item">
    <summary>${Z(t.trigger)}</summary>
    <div class="accordion-body">${e.renderNode(t.content)}</div>
  </details>`;
	},
	Steps: (e) => G`<ol class=${Y(e, "steps")}>${e.renderNode(e.props.items)}</ol>`,
	StepsItem: (e) => {
		let t = e.props;
		return G`<li class="step"><strong>${Z(t.title)}</strong><span>${Z(t.details)}</span></li>`;
	},
	Carousel: (e) => {
		let t = X(e.props.children), n, r = (e) => n?.scrollBy({
			left: e * n.clientWidth * .8,
			behavior: "smooth"
		});
		return G`<div class=${Y(e, "carousel")}>
    <div class="carousel-track" ${lg((e) => n = e)}>
      ${t.map((t) => G`<div class="carousel-slide">${e.renderNode(t)}</div>`)}
    </div>
    ${t.length > 1 ? G`<div class="carousel-nav">
          <button type="button" class="icon-btn" aria-label="Previous" @click=${() => r(-1)}>‹</button>
          <button type="button" class="icon-btn" aria-label="Next" @click=${() => r(1)}>›</button>
        </div>` : q}
  </div>`;
	},
	Separator: (e) => {
		let t = e.props, n = t.orientation === "vertical";
		return G`<div
    class=${Y(e, n ? "separator vertical" : "separator")}
    role=${t.decorative === !1 ? "separator" : "none"}
    aria-orientation=${n ? "vertical" : "horizontal"}
  ></div>`;
	},
	Modal: (e) => {
		let t = e.props, n = Hm(e, "open", t.open, "modal"), r = !!n.value;
		return G`<dialog
    class=${`modal ${t.size === "sm" || t.size === "lg" ? t.size : "md"}`}
    aria-label=${Z(t.title)}
    ${lg((e) => {
			let t = e;
			t && typeof t.showModal == "function" && (r && !t.open && t.showModal(), !r && t.open && t.close());
		})}
    @close=${() => r && n.setValue(!1)}
    @cancel=${() => n.setValue(!1)}
  >
    <header>
      <h3>${Z(t.title)}</h3>
      <button type="button" class="icon-btn" aria-label="Close" @click=${() => n.setValue(!1)}>×</button>
    </header>
    <div class="modal-body">${r ? e.renderNode(t.children) : q}</div>
  </dialog>`;
	}
}, m_ = {
	Panel: (e) => {
		let t = e.props;
		return G`<section class="panel oui">
    <header class="panel-head">
      <h2>${t.title}</h2>
      ${t.subtitle ? G`<p>${t.subtitle}</p>` : q}
    </header>
    <div class="panel-grid">${e.renderNode(t.children)}</div>
  </section>`;
	},
	Section: (e) => {
		let t = e.props;
		return G`<section class=${Y(e, "section")}>
    <openui-ha-card
      class="section-head"
      .config=${J.heading({
			text: t.title,
			icon: t.icon ?? void 0
		})}
      .hass=${e.hass}
    ></openui-ha-card>
    <div class="section-grid">${e.renderNode(t.children)}</div>
  </section>`;
	},
	Grid: (e) => {
		let t = e.props, n = Math.min(Math.max(Math.round(Number(t.columns) || 0), 0), 4), r = n ? { "--cols": String(n) } : {};
		return G`<div class=${Y(e, n ? "grid fixed" : "grid")} style=${cm(r)}>
    ${e.renderNode(t.children)}
  </div>`;
	},
	Heading: (e) => {
		let t = e.props;
		return G`<div class=${Y(e, "heading")}>
    <openui-ha-card .config=${J.heading({
			text: t.text,
			icon: t.icon ?? void 0
		})} .hass=${e.hass}></openui-ha-card>
    ${t.subtitle ? G`<p class="muted">${t.subtitle}</p>` : q}
  </div>`;
	},
	Stat: (e) => {
		let t = e.props, n = t.value, r = typeof n == "number" ? Number.isInteger(n) ? n : Math.round(n * 10) / 10 : n ?? "–";
		return G`<div class=${Y(e, `stat ${t.tone ?? "neutral"}`)}>
    <span class="stat-label">${t.label}</span>
    <span class="stat-value">${typeof r == "object" ? e.renderNode(r) : r}${t.unit ? G`<small>${t.unit}</small>` : q}</span>
  </div>`;
	},
	Toggle: (e) => {
		let t = e.props, n = Hm(e, t.name, t.value, "switch"), r = !!n.value;
		return G`<label class=${Y(e, "toggle")}>
    <span>${t.label}</span>
    <input
      type="checkbox"
      role="switch"
      name=${t.name}
      .checked=${r}
      ?disabled=${e.streaming}
      @change=${(e) => n.setValue(e.target.checked)}
    />
  </label>`;
	},
	Tile: (e) => {
		let t = e.props;
		return sh(e, Jm(t, e.hass), [t.entity]);
	},
	Entities: (e) => {
		let t = e.props;
		return sh(e, J.entities({
			entities: $m(t.entities),
			title: t.title
		}), $m(t.entities));
	},
	Glance: (e) => {
		let t = e.props;
		return sh(e, J.glance({
			entities: $m(t.entities),
			title: t.title
		}), $m(t.entities));
	},
	Badges: (e) => {
		let t = $m(e.props.entities);
		return G`<div class=${Y(e, "badges")}>
    ${t.map((t) => G`<openui-ha-card
        kind="badge"
        .config=${J.badge(t)}
        .hass=${e.hass}
        .pending=${e.streaming && Xm([t], e.hass).length > 0}
      ></openui-ha-card>`)}
  </div>`;
	},
	Gauge: (e) => sh(e, J.gauge(e.props), [e.props.entity]),
	Thermostat: (e) => sh(e, J.thermostat(e.props), [e.props.entity]),
	MediaPlayer: (e) => sh(e, J.media(e.props), [e.props.entity]),
	LightControl: (e) => sh(e, J.light(e.props), [e.props.entity]),
	History: (e) => {
		let t = e.props, n = $m(t.entities);
		return sh(e, J.history({
			entities: n,
			hours: t.hours ?? void 0,
			title: t.title
		}), n);
	},
	SensorGraph: (e) => sh(e, J.sensor(e.props), [e.props.entity]),
	EntityButton: (e) => sh(e, J.button(e.props), [e.props.entity]),
	Weather: (e) => sh(e, J.weather(e.props), [e.props.entity]),
	Area: (e) => {
		let t = e.props, n = e.pending || e.streaming && (e.hass?.areas ? !e.hass.areas[t.area] : !1);
		return G`<openui-ha-card
    class=${Y(e, "native")}
    data-type="Area"
    .config=${J.area(t)}
    .hass=${e.hass}
    .pending=${n}
  ></openui-ha-card>`;
	}
}, h_ = {
	...p_,
	...Fh,
	...Wg,
	...f_,
	...eg,
	...m_
}, g_ = I({
	text: j(),
	size: R([
		"small",
		"default",
		"large",
		"small-heavy",
		"large-heavy"
	]).optional()
}), __ = I({
	textMarkdown: j(),
	variant: R([
		"clear",
		"card",
		"sunk"
	]).optional()
}), v_ = I({
	title: j().optional(),
	subtitle: j().optional()
}), y_ = I({
	variant: R([
		"info",
		"warning",
		"error",
		"success",
		"neutral"
	]),
	title: j(),
	description: j(),
	visible: Dc(P().optional())
}), b_ = I({
	variant: R([
		"neutral",
		"info",
		"warning",
		"success",
		"danger"
	]).optional(),
	title: j().optional(),
	description: j().optional()
}), x_ = I({
	language: j(),
	codeString: j()
}), S_ = I({
	alt: j(),
	src: j().optional()
}), C_ = I({
	src: j(),
	alt: j().optional()
}), w_ = I({ images: F(I({
	src: j(),
	alt: j().optional(),
	details: j().optional()
})) }), T_ = I({
	orientation: R(["horizontal", "vertical"]).optional(),
	decorative: P().optional()
}), E_ = I({
	category: j(),
	values: F(N().nullable())
}), D_ = I({
	labels: F(j()),
	series: F(E_),
	variant: R(["grouped", "stacked"]).optional(),
	xLabel: j().optional(),
	yLabel: j().optional()
}), O_ = I({
	labels: F(j()),
	series: F(E_)
}), k_ = I({
	labels: F(j()),
	values: F(N()),
	variant: R(["pie", "donut"]).optional(),
	appearance: R(["circular", "semiCircular"]).optional()
}), A_ = I({
	labels: F(j()),
	values: F(N())
}), j_ = I({
	labels: F(j()),
	values: F(N())
}), M_ = I({
	x: N(),
	y: N(),
	z: N().optional()
}), N_ = I({
	name: j(),
	points: F(M_)
}), P_ = I({
	datasets: F(N_),
	xLabel: j().optional(),
	yLabel: j().optional()
}), F_ = I({
	labels: F(j()),
	series: F(E_),
	variant: R([
		"linear",
		"natural",
		"step"
	]).optional(),
	xLabel: j().optional(),
	yLabel: j().optional(),
	height: N().optional()
}), I_ = I({
	labels: F(j()),
	series: F(E_),
	variant: R(["grouped", "stacked"]).optional(),
	xLabel: j().optional(),
	yLabel: j().optional(),
	height: N().optional()
}), L_ = I({
	labels: F(j()),
	series: F(E_),
	variant: R([
		"linear",
		"natural",
		"step"
	]).optional(),
	xLabel: j().optional(),
	yLabel: j().optional(),
	height: N().optional()
}), R_ = I({
	label: j(),
	data: Bs(),
	type: R([
		"string",
		"number",
		"action"
	]).optional()
}), z_ = I({ columns: F(R_) }), B_ = I({
	tags: F(j()),
	size: R([
		"sm",
		"md",
		"lg"
	]).optional()
}), V_ = I({
	label: j(),
	action: dl().optional(),
	variant: R([
		"primary",
		"secondary",
		"tertiary"
	]).optional(),
	type: R(["normal", "destructive"]).optional(),
	size: R([
		"extra-small",
		"small",
		"medium",
		"large"
	]).optional()
}), H_ = I({
	buttons: F(V_),
	direction: R(["row", "column"]).optional()
}), U_ = I({
	name: j(),
	placeholder: j().optional(),
	type: R([
		"text",
		"email",
		"password",
		"number",
		"url"
	]).optional(),
	rules: I({
		required: P().optional(),
		email: P().optional(),
		url: P().optional(),
		numeric: P().optional(),
		min: N().optional(),
		max: N().optional(),
		minLength: N().optional(),
		maxLength: N().optional(),
		pattern: j().optional()
	}).optional(),
	value: Dc(j().optional())
}), W_ = I({
	name: j(),
	placeholder: j().optional(),
	rows: N().optional(),
	rules: I({
		required: P().optional(),
		email: P().optional(),
		url: P().optional(),
		numeric: P().optional(),
		min: N().optional(),
		max: N().optional(),
		minLength: N().optional(),
		maxLength: N().optional(),
		pattern: j().optional()
	}).optional(),
	value: Dc(j().optional())
}), G_ = I({
	value: j(),
	label: j()
}), K_ = I({
	name: j(),
	items: F(G_),
	placeholder: j().optional(),
	rules: I({
		required: P().optional(),
		email: P().optional(),
		url: P().optional(),
		numeric: P().optional(),
		min: N().optional(),
		max: N().optional(),
		minLength: N().optional(),
		maxLength: N().optional(),
		pattern: j().optional()
	}).optional(),
	value: Dc(j().optional()),
	size: R([
		"small",
		"medium",
		"large"
	]).optional()
}), q_ = I({
	name: j(),
	mode: R(["single", "range"]).optional(),
	rules: I({
		required: P().optional(),
		email: P().optional(),
		url: P().optional(),
		numeric: P().optional(),
		min: N().optional(),
		max: N().optional(),
		minLength: N().optional(),
		maxLength: N().optional(),
		pattern: j().optional()
	}).optional(),
	value: Dc(Hs().optional())
}), J_ = I({
	name: j(),
	variant: R(["continuous", "discrete"]),
	min: N(),
	max: N(),
	step: N().optional(),
	defaultValue: F(N()).optional(),
	label: j().optional(),
	rules: I({
		required: P().optional(),
		email: P().optional(),
		url: P().optional(),
		numeric: P().optional(),
		min: N().optional(),
		max: N().optional(),
		minLength: N().optional(),
		maxLength: N().optional(),
		pattern: j().optional()
	}).optional(),
	value: Dc(F(N()).optional())
}), Y_ = I({
	label: j(),
	description: j(),
	name: j(),
	defaultChecked: P().optional()
}), X_ = I({
	name: j(),
	items: F(Y_),
	rules: I({
		required: P().optional(),
		email: P().optional(),
		url: P().optional(),
		numeric: P().optional(),
		min: N().optional(),
		max: N().optional(),
		minLength: N().optional(),
		maxLength: N().optional(),
		pattern: j().optional()
	}).optional(),
	value: Dc(Zs(j(), P()).optional())
}), Z_ = I({
	label: j(),
	description: j(),
	value: j()
}), Q_ = I({
	name: j(),
	items: F(Z_),
	defaultValue: j().optional(),
	rules: I({
		required: P().optional(),
		email: P().optional(),
		url: P().optional(),
		numeric: P().optional(),
		min: N().optional(),
		max: N().optional(),
		minLength: N().optional(),
		maxLength: N().optional(),
		pattern: j().optional()
	}).optional(),
	value: Dc(j().optional())
}), $_ = I({
	name: j().describe("lucide-react icon name in kebab-case (e.g. 'circle-check', 'rocket')."),
	category: j().optional().describe("Optional icon category (e.g. 'finance', 'charts', 'security', 'travel', 'people', 'time') used to pick a topical fallback icon when `name` doesn't resolve.")
}), e1 = I({
	value: j(),
	label: j(),
	icon: $_.optional(),
	disabled: P().optional()
}), t1 = I({
	name: j(),
	type: R(["single", "multiple"]).default("multiple"),
	items: F(e1).default([]),
	rules: I({
		required: P().optional(),
		email: P().optional(),
		url: P().optional(),
		numeric: P().optional(),
		min: N().optional(),
		max: N().optional(),
		minLength: N().optional(),
		maxLength: N().optional(),
		pattern: j().optional()
	}).optional(),
	defaultValue: L([j(), F(j())]).optional()
}), n1 = I({
	value: j(),
	title: j(),
	subtitle: j().optional(),
	topContent: L([$_, S_]).optional(),
	disabled: P().optional()
}), r1 = I({
	name: j(),
	type: R(["single", "multiple"]).default("single"),
	items: F(n1).default([]),
	rules: I({
		required: P().optional(),
		email: P().optional(),
		url: P().optional(),
		numeric: P().optional(),
		min: N().optional(),
		max: N().optional(),
		minLength: N().optional(),
		maxLength: N().optional(),
		pattern: j().optional()
	}).optional(),
	defaultValue: L([j(), F(j())]).optional()
}), i1 = I({
	label: j(),
	input: L([
		U_,
		W_,
		K_,
		q_,
		J_,
		X_,
		Q_,
		t1,
		r1
	]),
	hint: j().optional()
}), a1 = I({
	name: j(),
	buttons: H_,
	fields: F(i1).default([])
}), o1 = I({
	name: j(),
	icon: $_,
	action: dl().optional(),
	variant: R([
		"primary",
		"secondary",
		"tertiary"
	]).optional(),
	size: R([
		"extra-small",
		"small",
		"medium",
		"large"
	]).optional(),
	shape: R(["square", "circle"]).optional()
}), s1 = I({
	title: j(),
	details: j()
}), c1 = I({ items: F(s1) }), l1 = I({
	heading: j(),
	description: j().optional()
}), u1 = I({
	rows: F(I({
		left: j(),
		right: j(),
		rightVariant: R(["text", "number"]).default("text")
	})).default([]),
	size: R(["small", "default"]).default("default"),
	header: I({
		left: j(),
		right: j(),
		rightVariant: R(["text", "number"]).default("text")
	}).optional(),
	footer: I({
		left: j(),
		right: j(),
		rightVariant: R(["text", "number"]).default("text")
	}).optional()
}), d1 = I({
	name: j().default(""),
	columns: F(I({
		type: R([
			"text",
			"number",
			"date-single",
			"select",
			"url"
		]),
		key: j().default("default"),
		header: j().default(""),
		width: N().optional(),
		options: F(I({
			value: j(),
			label: j()
		})).optional()
	})).default([]),
	data: F(I({
		id: j(),
		values: F(L([j(), N()]))
	})).default([])
}), f1 = I({
	icon: $_,
	iconVariant: R([
		"neutral",
		"info",
		"success",
		"warning",
		"danger",
		"inverted",
		"filled",
		"soft"
	]).default("neutral"),
	iconSize: R([
		"xs",
		"s",
		"m",
		"l",
		"xl",
		"sm",
		"md",
		"lg"
	]).default("m"),
	title: j(),
	subtitle: j().optional(),
	bold: P().default(!1),
	layout: R(["horizontal", "vertical"]).default("horizontal")
}), p1 = I({
	src: j(),
	alt: j().optional(),
	title: j(),
	subtitle: j().optional(),
	bold: P().default(!1),
	layout: R(["horizontal", "vertical"]).default("horizontal"),
	imageSize: N().optional()
}), m1 = I({
	variant: R(["text", "number"]).default("text"),
	value: j(),
	subtext: j().optional(),
	subtextVariant: R([
		"text",
		"number",
		"metric"
	]).default("text"),
	size: R([
		"xs",
		"sm",
		"md",
		"lg"
	]).default("sm")
}), h1 = I({
	variant: R(["text", "number"]).default("text"),
	value: j(),
	subtext: j().optional(),
	subtextVariant: R([
		"text",
		"number",
		"metric"
	]).default("text"),
	size: R([
		"xs",
		"sm",
		"md",
		"lg"
	]).default("sm")
}), g1 = I({
	id: j().optional(),
	lhs: L([f1, p1]),
	rhs: L([m1, h1]).optional()
}), _1 = I({
	items: F(g1).min(2),
	layout: R(["grid"]).default("grid"),
	responsive: P().default(!0),
	action: dl().optional(),
	gap: L([N(), j()]).optional()
}), v1 = I({
	value: j(),
	subtext: j().optional(),
	trend: I({
		direction: R(["up", "down"]),
		value: N()
	}).optional()
}), y1 = I({
	id: j().optional(),
	top: L([
		f1,
		p1,
		m1
	]),
	bottom: v1.optional()
}), b1 = I({
	items: F(y1).min(2),
	layout: R(["grid", "carousel"]).default("grid"),
	responsive: P().default(!0),
	action: dl().optional(),
	gap: L([N(), j()]).optional()
}), x1 = I({
	text: j(),
	icon: $_.optional(),
	size: R([
		"sm",
		"md",
		"lg"
	]).optional(),
	variant: R([
		"neutral",
		"info",
		"success",
		"warning",
		"danger"
	]).optional()
}), S1 = I({
	id: j().optional(),
	title: L([j(), x1]),
	body: j().optional(),
	bgColor: R(["gray"]).optional(),
	bgImageSrc: j().optional(),
	bgImageAlt: j().optional()
}), C1 = I({
	items: F(S1).min(2),
	layout: R(["grid", "carousel"]).default("grid"),
	responsive: P().default(!0),
	action: dl().optional(),
	gap: L([N(), j()]).optional()
}), w1 = I({
	src: j(),
	alt: j().optional(),
	title: j(),
	subtitle: j().optional(),
	bold: P().default(!1)
}), T1 = I({
	title: j(),
	subtitle: j().optional(),
	image: I({
		src: j(),
		alt: j()
	}).optional(),
	actionLabel: j().optional(),
	action: dl().optional()
}), E1 = I({
	items: F(T1),
	variant: R(["number", "image"]).optional(),
	size: R(["default", "small"]).optional()
}), D1 = I({
	value: j(),
	subtext: j().optional(),
	previousValue: j().optional(),
	trend: I({
		direction: R(["up", "down"]),
		value: N()
	}).optional()
}), O1 = I({
	id: j().optional(),
	header: L([
		f1,
		p1,
		w1,
		m1,
		S_
	]).optional(),
	body: F(L([
		m1,
		h1,
		v1,
		f1,
		S_,
		F_,
		I_,
		L_,
		E1,
		B_,
		u1
	])).default([]),
	footer: I({
		price: L([h1, D1]).optional(),
		button: V_.optional()
	}).optional()
}), k1 = I({
	items: F(O1).min(2),
	layout: R(["grid", "carousel"]).default("grid"),
	responsive: P().default(!0),
	action: dl().optional(),
	gap: L([N(), j()]).optional()
}), A1 = I({
	body: h1,
	id: j().optional(),
	bgImageSrc: j().optional(),
	tag: x1.optional(),
	bgImageAlt: j().optional()
}), j1 = I({
	items: F(A1).min(2),
	layout: R(["grid", "carousel"]).default("grid"),
	responsive: P().default(!0),
	action: dl().optional(),
	gap: L([N(), j()]).optional()
}), M1 = I({
	value: j(),
	trigger: j(),
	content: F(L([
		g_,
		__,
		v_,
		y_,
		b_,
		x_,
		S_,
		C_,
		w_,
		T_,
		D_,
		O_,
		k_,
		A_,
		j_,
		P_,
		F_,
		I_,
		L_,
		z_,
		B_,
		a1,
		H_,
		o1,
		c1,
		l1,
		u1,
		d1,
		_1,
		b1,
		C1,
		k1,
		j1
	]))
}), N1 = I({ items: F(M1) }), P1 = I({
	children: F(F(L([
		g_,
		__,
		v_,
		y_,
		b_,
		x_,
		S_,
		C_,
		w_,
		T_,
		D_,
		O_,
		k_,
		A_,
		j_,
		P_,
		F_,
		I_,
		L_,
		z_,
		B_,
		a1,
		H_,
		o1,
		c1,
		l1,
		u1,
		d1,
		_1,
		b1,
		C1,
		k1,
		j1
	]))),
	variant: R(["card", "sunk"]).optional()
}), F1 = I({
	children: F(Bs()),
	direction: R(["row", "column"]).optional(),
	gap: R([
		"none",
		"xs",
		"s",
		"m",
		"l",
		"xl",
		"2xl"
	]).optional(),
	align: R([
		"start",
		"center",
		"end",
		"stretch",
		"baseline"
	]).optional(),
	justify: R([
		"start",
		"center",
		"end",
		"between",
		"around",
		"evenly"
	]).optional(),
	wrap: P().optional()
}), I1 = I({
	children: F(L([
		g_,
		__,
		v_,
		y_,
		b_,
		x_,
		S_,
		C_,
		w_,
		T_,
		D_,
		O_,
		k_,
		A_,
		j_,
		P_,
		F_,
		I_,
		L_,
		z_,
		B_,
		a1,
		H_,
		o1,
		c1,
		l1,
		u1,
		d1,
		_1,
		b1,
		C1,
		k1,
		j1,
		N1,
		P1,
		F1
	])),
	variant: R([
		"card",
		"sunk",
		"clear"
	]).optional(),
	direction: R(["row", "column"]).optional(),
	gap: R([
		"none",
		"xs",
		"s",
		"m",
		"l",
		"xl",
		"2xl"
	]).optional(),
	align: R([
		"start",
		"center",
		"end",
		"stretch",
		"baseline"
	]).optional(),
	justify: R([
		"start",
		"center",
		"end",
		"between",
		"around",
		"evenly"
	]).optional(),
	wrap: P().optional()
}), L1 = I({
	category: j(),
	value: N()
}), R1 = I({ text: j() }), z1 = I({
	label: j().optional(),
	description: j().optional(),
	name: j(),
	defaultChecked: P().optional()
}), B1 = I({
	name: j(),
	items: F(z1),
	variant: R([
		"clear",
		"card",
		"sunk"
	]).optional(),
	value: Dc(Zs(j(), P()).optional())
}), V1 = I({
	value: j(),
	trigger: j(),
	content: F(L([
		g_,
		__,
		v_,
		y_,
		b_,
		x_,
		S_,
		C_,
		w_,
		T_,
		D_,
		O_,
		k_,
		A_,
		j_,
		P_,
		F_,
		I_,
		L_,
		z_,
		B_,
		a1,
		H_,
		o1,
		c1,
		l1,
		u1,
		d1,
		_1,
		b1,
		C1,
		k1,
		j1
	]))
}), H1 = I({ items: F(V1) }), U1 = I({
	title: j(),
	open: Dc(P().optional()),
	children: F(L([
		g_,
		__,
		v_,
		y_,
		b_,
		x_,
		S_,
		C_,
		w_,
		T_,
		D_,
		O_,
		k_,
		A_,
		j_,
		P_,
		F_,
		I_,
		L_,
		z_,
		B_,
		a1,
		H_,
		o1,
		c1,
		l1,
		u1,
		d1,
		_1,
		b1,
		C1,
		k1,
		j1
	])),
	size: R([
		"sm",
		"md",
		"lg"
	]).optional()
}), W1 = [
	{
		name: "Card",
		props: I1,
		description: "Styled container. variant: \"card\" (default, elevated) | \"sunk\" (recessed) | \"clear\" (transparent). Always full width. Accepts all Stack flex params (default: direction \"column\"). Cards flex to share space in row/wrap layouts."
	},
	{
		name: "CardHeader",
		props: v_,
		description: "Header with optional title and subtitle"
	},
	{
		name: "TextContent",
		props: g_,
		description: "Text block. Supports markdown. Optional size: \"small\" | \"default\" | \"large\" | \"small-heavy\" | \"large-heavy\"."
	},
	{
		name: "MarkDownRenderer",
		props: __,
		description: "Renders markdown text with optional container variant"
	},
	{
		name: "Callout",
		props: y_,
		description: "Callout banner. Optional visible is a reactive $boolean — auto-dismisses after 3s by setting $visible to false."
	},
	{
		name: "TextCallout",
		props: b_,
		description: "Text callout with variant, title, and description"
	},
	{
		name: "Image",
		props: S_,
		description: "Image with alt text and optional URL"
	},
	{
		name: "ImageBlock",
		props: C_,
		description: "Image block with loading state"
	},
	{
		name: "ImageGallery",
		props: w_,
		description: "Gallery grid of images with modal preview"
	},
	{
		name: "CodeBlock",
		props: x_,
		description: "Syntax-highlighted code block"
	},
	{
		name: "InlineHeader",
		props: l1,
		description: "Compact section heading with an optional one-line description, for use inside cards."
	},
	{
		name: "Table",
		props: z_,
		description: "Data table — column-oriented. Each Col holds its own data array."
	},
	{
		name: "Col",
		props: R_,
		description: "Column definition — holds label + data array"
	},
	{
		name: "EditableTable",
		props: d1,
		description: "Spreadsheet-like table whose cells the user can edit inline (text, number, url, date, select columns); edits are saved back as a form field"
	},
	{
		name: "BarChart",
		props: I_,
		description: "Vertical bars; use for comparing values across categories with one or more series"
	},
	{
		name: "LineChart",
		props: L_,
		description: "Lines over categories; use for trends and continuous data over time"
	},
	{
		name: "AreaChart",
		props: F_,
		description: "Filled area under lines; use for cumulative totals or volume trends over time"
	},
	{
		name: "RadarChart",
		props: O_,
		description: "Spider/web chart; use for comparing multiple variables across one or more entities"
	},
	{
		name: "HorizontalBarChart",
		props: D_,
		description: "Horizontal bars; prefer when category labels are long or for ranked lists"
	},
	{
		name: "Series",
		props: E_,
		description: "One data series; use null for a missing value"
	},
	{
		name: "PieChart",
		props: k_,
		description: "Circular slices; use plucked arrays: PieChart(data.categories, data.values)"
	},
	{
		name: "RadialChart",
		props: A_,
		description: "Radial bars; use plucked arrays: RadialChart(data.categories, data.values)"
	},
	{
		name: "SingleStackedBarChart",
		props: j_,
		description: "Single horizontal stacked bar; use plucked arrays: SingleStackedBarChart(data.categories, data.values)"
	},
	{
		name: "Slice",
		props: L1,
		description: "One slice with label and numeric value"
	},
	{
		name: "ScatterChart",
		props: P_,
		description: "X/Y scatter plot; use for correlations, distributions, and clustering"
	},
	{
		name: "ScatterSeries",
		props: N_,
		description: "Named dataset"
	},
	{
		name: "Point",
		props: M_,
		description: "Data point with numeric coordinates"
	},
	{
		name: "Form",
		props: a1,
		description: "Form container with fields and explicit action buttons"
	},
	{
		name: "FormControl",
		props: i1,
		description: "Field with label, input component, and optional hint text"
	},
	{
		name: "Label",
		props: R1,
		description: "Text label"
	},
	{
		name: "Input",
		props: U_,
		description: ""
	},
	{
		name: "TextArea",
		props: W_,
		description: ""
	},
	{
		name: "Select",
		props: K_,
		description: ""
	},
	{
		name: "SelectItem",
		props: G_,
		description: "Option for Select"
	},
	{
		name: "DatePicker",
		props: q_,
		description: ""
	},
	{
		name: "Slider",
		props: J_,
		description: "Numeric slider input; supports continuous and discrete (stepped) variants"
	},
	{
		name: "CheckBoxGroup",
		props: X_,
		description: ""
	},
	{
		name: "CheckBoxItem",
		props: Y_,
		description: ""
	},
	{
		name: "RadioGroup",
		props: Q_,
		description: ""
	},
	{
		name: "RadioItem",
		props: Z_,
		description: ""
	},
	{
		name: "SwitchGroup",
		props: B1,
		description: "Group of switch toggles"
	},
	{
		name: "SwitchItem",
		props: z1,
		description: "Individual switch toggle"
	},
	{
		name: "ChipItem",
		props: e1,
		description: "A single selectable chip inside a Chips group, with a value, label and optional icon."
	},
	{
		name: "Chips",
		props: t1,
		description: "A form field of compact selectable chips for choosing one or many short options; the selection is stored under `name`."
	},
	{
		name: "OptionCard",
		props: n1,
		description: "A single selectable card inside an OptionCards group, with a value, title, optional subtitle and an optional Icon or Image on top."
	},
	{
		name: "OptionCards",
		props: r1,
		description: "A form field of selectable cards (title, optional subtitle, optional icon or image) laid out in a responsive grid for choosing one or many options; the selection is stored under `name`."
	},
	{
		name: "Button",
		props: V_,
		description: "Clickable button"
	},
	{
		name: "Buttons",
		props: H_,
		description: "Group of Button components. direction: \"row\" (default) | \"column\"."
	},
	{
		name: "IconButton",
		props: o1,
		description: "Icon-only button. name is the accessible label and the action label; icon is an Icon; action fires on click."
	},
	{
		name: "Stack",
		props: F1,
		description: "Flex container. direction: \"row\"|\"column\" (default \"column\"). gap: \"none\"|\"xs\"|\"s\"|\"m\"|\"l\"|\"xl\"|\"2xl\" (default \"m\"). align: \"start\"|\"center\"|\"end\"|\"stretch\"|\"baseline\". justify: \"start\"|\"center\"|\"end\"|\"between\"|\"around\"|\"evenly\"."
	},
	{
		name: "Tabs",
		props: N1,
		description: "Tabbed container"
	},
	{
		name: "TabItem",
		props: M1,
		description: "value is unique id, trigger is tab label, content is array of components"
	},
	{
		name: "Accordion",
		props: H1,
		description: "Collapsible sections"
	},
	{
		name: "AccordionItem",
		props: V1,
		description: "value is unique id, trigger is section title"
	},
	{
		name: "Steps",
		props: c1,
		description: "Step-by-step guide"
	},
	{
		name: "StepsItem",
		props: s1,
		description: "title and details text for one step"
	},
	{
		name: "Carousel",
		props: P1,
		description: "Horizontal scrollable carousel"
	},
	{
		name: "Separator",
		props: T_,
		description: "Visual divider between content sections"
	},
	{
		name: "TagBlock",
		props: B_,
		description: "tags is an array of strings; optional size sm | md | lg"
	},
	{
		name: "Tag",
		props: x1,
		description: "Styled tag/badge with optional Icon and variant"
	},
	{
		name: "Icon",
		props: $_,
		description: "A lucide icon by kebab-case name (e.g. 'circle-check'). Optional category picks a topical fallback when the name doesn't resolve."
	},
	{
		name: "EntityList",
		props: u1,
		description: "Two-column key/value rows (left label, right value). size 'default' supports optional header and footer rows; rightVariant 'number' uses tabular numbers."
	},
	{
		name: "ListBlock",
		props: E1,
		description: "A list of items with number or image indicators. Each item can optionally have an action. size small renders a compact list."
	},
	{
		name: "ListItem",
		props: T1,
		description: "Item in a ListBlock — displays a title with an optional subtitle and image. When action is provided, the item becomes clickable."
	},
	{
		name: "Text",
		props: m1,
		description: "Plain text line with optional subtext. variant 'number' uses tabular number styling; subtextVariant 'metric' colors a leading +/- subtext green/red."
	},
	{
		name: "BoldText",
		props: h1,
		description: "Emphasized (bold) text line with optional subtext. variant 'number' uses tabular number styling; subtextVariant 'metric' colors a leading +/- subtext green/red."
	},
	{
		name: "IconText",
		props: f1,
		description: "An icon badge with a title and optional subtitle, laid out horizontally or vertically. iconVariant sets the badge color."
	},
	{
		name: "ImageText",
		props: p1,
		description: "A small square image (thumbnail/avatar) with a title and optional subtitle. src must be a real image URL."
	},
	{
		name: "ImageTextLarge",
		props: w1,
		description: "A full-width banner image above a bold title and optional subtitle. src must be a real image URL."
	},
	{
		name: "MetricIndicatorInline",
		props: v1,
		description: "Headline metric value with an optional +/- percentage trend and subtext, all on one line."
	},
	{
		name: "MetricIndicatorWithStrikethrough",
		props: D1,
		description: "Headline metric value with an optional struck-through previousValue, a +/- percentage trend, and subtext below."
	},
	{
		name: "SnippetCardItem",
		props: g1,
		description: "One row-style snippet card: a label on the left (IconText or ImageText) and an optional value on the right (Text or BoldText)."
	},
	{
		name: "SnippetCardBlock",
		props: _1,
		description: "A responsive grid of compact label/value cards (2 per row) for showing several short facts side by side; optionally clickable with a shared action."
	},
	{
		name: "OverviewCardItem",
		props: y1,
		description: "One overview card: a heading slot at the top (IconText, ImageText or Text) and an optional MetricIndicatorInline at the bottom."
	},
	{
		name: "OverviewCardBlock",
		props: b1,
		description: "A grid or horizontal carousel of compact overview cards, each with a heading (icon/image/text) on top and an inline metric below; optionally clickable with a shared action."
	},
	{
		name: "ContextCardItem",
		props: S1,
		description: "A single card inside a ContextCardBlock: a title (plain string or Tag), an optional markdown body, and an optional gray tint or background image."
	},
	{
		name: "ContextCardBlock",
		props: C1,
		description: "A grid or carousel of compact tinted context cards (title or tag plus a short bold body); an optional action makes every card clickable."
	},
	{
		name: "CompositeCardItem",
		props: O1,
		description: "A single card inside a CompositeCardBlock: an optional header (icon/image/text), a stack of body elements (text, metrics, charts, lists, tags), and an optional price/button footer."
	},
	{
		name: "CompositeCardBlock",
		props: k1,
		description: "A two-per-row grid or carousel of rich cards, each with an optional header, stacked body content (text, metrics, charts, lists, tags) and a price/button footer; an optional action makes every card clickable."
	},
	{
		name: "VisualCardItem",
		props: A1,
		description: "A single photo-first card inside a VisualCardBlock: a BoldText body panel, an optional Tag, and a background image (bgImageSrc must be a real URL; bgImageAlt is its alt text)."
	},
	{
		name: "VisualCardBlock",
		props: j1,
		description: "A grid or carousel of photo-first cards: a full-bleed background image with a tag on top and a bold text panel at the bottom; an optional action makes every card clickable."
	},
	{
		name: "Modal",
		props: U1,
		description: "Modal dialog. open is a reactive $boolean binding — set to true to open, X/Escape/backdrop auto-closes. Put Form with buttons inside children."
	}
], G1 = [
	{
		name: "Layout",
		components: [
			"Stack",
			"Tabs",
			"TabItem",
			"Accordion",
			"AccordionItem",
			"Steps",
			"StepsItem",
			"Carousel",
			"Separator",
			"Modal"
		],
		notes: [
			"- For grid-like layouts, use Stack with direction \"row\" and wrap set to true.",
			"- Prefer justify \"start\" (or omit justify) with wrap=true for stable columns instead of uneven gutters.",
			"- Use nested Stacks when you need explicit rows/sections.",
			"- Show/hide sections: $editId != \"\" ? Card([editForm]) : null",
			"- Modal: Modal(\"Title\", $showModal, [content]) — $showModal is boolean, X/Escape auto-closes. Put Form with its own buttons inside children.",
			"- Use Tabs for alternative views (chart types, data sections) — no $variable needed",
			"- Shared filter across Tabs: same $days binding in Query args works across all TabItems"
		]
	},
	{
		name: "Content",
		components: [
			"Card",
			"CardHeader",
			"TextContent",
			"MarkDownRenderer",
			"Callout",
			"TextCallout",
			"Image",
			"ImageBlock",
			"ImageGallery",
			"CodeBlock",
			"InlineHeader"
		],
		notes: [
			"- InlineHeader is a compact heading + description pair for labelling a block (lighter than CardHeader).",
			"- Use Cards to group related KPIs or sections. Stack with direction \"row\" for side-by-side layouts.",
			"- Success toast: Callout(\"success\", \"Saved\", \"Done.\", $showSuccess) — use @Set($showSuccess, true) in save action, auto-dismisses after 3s. For errors: result.status == \"error\" ? Callout(\"error\", \"Failed\", result.error) : null",
			"- KPI card: Card([TextContent(\"Label\", \"small\"), TextContent(\"\" + @Count(@Filter(data.rows, \"field\", \"==\", \"value\")), \"large-heavy\")])"
		]
	},
	{
		name: "Tables",
		components: [
			"Table",
			"Col",
			"EditableTable"
		],
		notes: [
			"- EditableTable lets the user edit cells inline. Give it a unique name, columns of { type, key, header } with type one of text | number | date-single | select | url (select also needs options: [{ value, label }]).",
			"- data is an array of { id, values } rows where values are ordered positionally to match columns. Edited data is submitted when the user clicks Save Changes.",
			"- Table is COLUMN-oriented: Table([Col(\"Label\", dataArray), Col(\"Count\", countArray, \"number\")]). Use array pluck for data: data.rows.fieldName",
			"- Col data can be component arrays for styled cells: Col(\"Status\", @Each(data.rows, \"item\", Tag(item.status, null, \"sm\", item.status == \"open\" ? \"success\" : \"danger\")))",
			"- Row actions: Col(\"Actions\", @Each(data.rows, \"t\", Button(\"Edit\", Action([@Set($showEdit, true), @Set($editId, t.id)]))))",
			"- Sortable: sorted = @Sort(data.rows, $sortField, \"desc\"). Bind $sortField to Select. Use sorted.fieldName for Col data",
			"- Searchable: filtered = @Filter(data.rows, \"title\", \"contains\", $search). Bind $search to Input",
			"- Chain sort + filter: filtered = @Filter(...) then sorted = @Sort(filtered, ...) — use sorted for both Table and Charts",
			"- Empty state: @Count(data.rows) > 0 ? Table([...]) : TextContent(\"No data yet\")"
		]
	},
	{
		name: "Charts (2D)",
		components: [
			"BarChart",
			"LineChart",
			"AreaChart",
			"RadarChart",
			"HorizontalBarChart",
			"Series"
		],
		notes: [
			"- Charts accept column arrays: LineChart(labels, [Series(\"Name\", values)]). Use array pluck: LineChart(data.rows.day, [Series(\"Views\", data.rows.views)])",
			"- Use Cards to wrap charts with CardHeader for titled sections",
			"- Chart + Table from same source: use @Sort or @Filter result for both LineChart and Table Col data",
			"- Multiple chart views: use Tabs — Tabs([TabItem(\"line\", \"Line\", [LineChart(...)]), TabItem(\"bar\", \"Bar\", [BarChart(...)])])"
		]
	},
	{
		name: "Charts (1D)",
		components: [
			"PieChart",
			"RadialChart",
			"SingleStackedBarChart",
			"Slice"
		],
		notes: [
			"- PieChart and BarChart need NUMBERS, not objects. For list data, use @Count(@Filter(...)) to aggregate:",
			"- PieChart from list: `PieChart([\"Low\", \"Med\", \"High\"], [@Count(@Filter(data.rows, \"priority\", \"==\", \"low\")), @Count(@Filter(data.rows, \"priority\", \"==\", \"medium\")), @Count(@Filter(data.rows, \"priority\", \"==\", \"high\"))], \"donut\")`",
			"- KPI from count: `TextContent(\"\" + @Count(@Filter(data.rows, \"status\", \"==\", \"open\")), \"large-heavy\")`"
		]
	},
	{
		name: "Charts (Scatter)",
		components: [
			"ScatterChart",
			"ScatterSeries",
			"Point"
		]
	},
	{
		name: "Forms",
		components: [
			"Form",
			"FormControl",
			"Label",
			"Input",
			"TextArea",
			"Select",
			"SelectItem",
			"DatePicker",
			"Slider",
			"CheckBoxGroup",
			"CheckBoxItem",
			"RadioGroup",
			"RadioItem",
			"SwitchGroup",
			"SwitchItem",
			"Chips",
			"ChipItem",
			"OptionCards",
			"OptionCard"
		],
		notes: [
			"- Chips: compact single/multiple selection pills. Use ChipItem references for each option.",
			"- OptionCards: larger selectable cards with title, subtitle and an optional Icon or Image on top. Use OptionCard references for each option.",
			"- For Form fields, define EACH FormControl as its own reference — do NOT inline all controls in one array. This allows progressive field-by-field streaming.",
			"- NEVER nest Form inside Form — each Form should be a standalone container.",
			"- Form requires explicit buttons. Always pass a Buttons(...) reference as the third Form argument.",
			"- rules is an optional object: {required: true, email: true, minLength: 8, maxLength: 100}",
			"- Available rules: required, email, min, max, minLength, maxLength, pattern, url, numeric",
			"- The renderer shows error messages automatically — do NOT generate error text in the UI",
			"- Conditional fields: $country == \"US\" ? stateField : $country == \"UK\" ? postcodeField : addressField",
			"- Edit form in Modal: Modal(\"Edit\", $showEdit, [Form(\"edit\", Buttons([saveBtn, cancelBtn]), [fields...])]). Save button should include @Set($showEdit, false) to close modal."
		]
	},
	{
		name: "Buttons",
		components: [
			"Button",
			"Buttons",
			"IconButton"
		],
		notes: ["- Icon renders a lucide icon by kebab-case name; it is also used as the icon of IconButton, IconText and OptionCard.", "- Toggle in @Each: @Each(rows, \"t\", Button(t.status == \"open\" ? \"Close\" : \"Reopen\", Action([...])))"]
	},
	{
		name: "Data Display",
		components: [
			"TagBlock",
			"Tag",
			"Icon",
			"EntityList",
			"ListBlock",
			"ListItem"
		],
		notes: [
			"- Color-mapped Tag: Tag(value, null, \"sm\", value == \"high\" ? \"danger\" : value == \"medium\" ? \"warning\" : \"neutral\")",
			"- EntityList is a compact two-column list of { left, right } rows (e.g. name / value). size='default' also supports a header and footer row; size='small' does not.",
			"- ListBlock is a numbered or image list of ListItem references. An action on ListItem is optional."
		]
	},
	{
		name: "Cards",
		components: [
			"SnippetCardBlock",
			"SnippetCardItem",
			"OverviewCardBlock",
			"OverviewCardItem",
			"ContextCardBlock",
			"ContextCardItem",
			"CompositeCardBlock",
			"CompositeCardItem",
			"VisualCardBlock",
			"VisualCardItem",
			"Text",
			"BoldText",
			"IconText",
			"ImageText",
			"ImageTextLarge",
			"MetricIndicatorInline",
			"MetricIndicatorWithStrikethrough"
		],
		notes: [
			"- Card blocks lay out 2+ items in a responsive grid (or carousel where supported). Every item in a block must have the same structure.",
			"- SnippetCardItem: small card with lhs (IconText | ImageText) and optional rhs (Text | BoldText) — good for key/value facts.",
			"- OverviewCardItem: small card with top (IconText | ImageText | Text) and optional bottom MetricIndicatorInline — good for KPIs.",
			"- ContextCardItem: medium card with a title (string or Tag), body text and optional background image — good for summaries.",
			"- CompositeCardItem: rich card with header, body array (Text, BoldText, MetricIndicatorInline, IconText, Image, charts, ListBlock, TagBlock, EntityList) and footer (price + Button) — good for products/offers.",
			"- VisualCardItem: image-first card with a BoldText body and optional Tag.",
			"- Text / BoldText / IconText / ImageText / ImageTextLarge / MetricIndicator* are the inline building blocks used INSIDE card items; do not place them directly in the root Card."
		]
	}
], K1 = j().describe("Entity id, e.g. light.kitchen_lights"), q1 = F(Bs()), J1 = [
	"light-brightness",
	"light-color-temp",
	"light-color-favorites",
	"target-temperature",
	"climate-hvac-modes",
	"climate-preset-modes",
	"climate-fan-modes",
	"target-humidity",
	"media-player-volume-slider",
	"media-player-playback",
	"media-player-source",
	"cover-open-close",
	"cover-position",
	"fan-speed",
	"fan-oscillate",
	"toggle",
	"lock-commands",
	"vacuum-commands",
	"valve-open-close",
	"button",
	"select-options",
	"numeric-input",
	"trend-graph",
	"bar-gauge",
	"alarm-modes"
], $ = (e, t, n) => ({
	name: e,
	props: t,
	description: n
}), Y1 = [
	$("Panel", I({
		title: j(),
		children: q1,
		subtitle: j().optional()
	}), "The root of every answer: a titled dashboard panel. Children flow in a responsive grid."),
	$("Section", I({
		title: j(),
		children: q1,
		icon: j().optional()
	}), "A titled group (native HA heading) with its children in a grid. icon is an mdi: name."),
	$("Grid", I({
		children: q1,
		columns: N().optional()
	}), "Children side by side in equal columns (1-4); wraps on narrow screens."),
	$("Heading", I({
		text: j(),
		subtitle: j().optional(),
		icon: j().optional()
	}), "A native Home Assistant heading."),
	$("Stat", I({
		label: j(),
		value: Bs(),
		unit: j().optional(),
		tone: R([
			"neutral",
			"good",
			"warn",
			"bad"
		]).optional()
	}), "A big number with a label, for values computed from queries."),
	$("Toggle", I({
		name: j(),
		label: j(),
		value: Dc(P().optional())
	}), "An on/off switch. Bind value to a $variable to use it in expressions or mutations."),
	$("Tile", I({
		entity: K1,
		name: j().optional(),
		features: F(R(J1)).optional(),
		icon: j().optional()
	}), "Native HA tile for one entity: live state, tap to toggle, and controls. features picks the controls under it; leave it out for a good default per domain (brightness for lights, target temperature for climate, volume for media players, open/close for covers), or [] for none."),
	$("Entities", I({
		entities: F(K1),
		title: j().optional()
	}), "Native entities card: one row per entity with its toggle, slider or state."),
	$("Glance", I({
		entities: F(K1),
		title: j().optional()
	}), "Native glance card: a compact row of entity icons and states."),
	$("Badges", I({ entities: F(K1) }), "Native entity badges in a row: tiny state pills for a quick summary."),
	$("Gauge", I({
		entity: K1,
		name: j().optional(),
		min: N().optional(),
		max: N().optional()
	}), "Native gauge for one numeric sensor."),
	$("Thermostat", I({
		entity: K1,
		name: j().optional()
	}), "Native thermostat dial for a climate or water_heater entity."),
	$("MediaPlayer", I({ entity: K1 }), "Native media control card: artwork, title, play/pause, next, volume."),
	$("LightControl", I({
		entity: K1,
		name: j().optional()
	}), "Native light card with a large brightness dial."),
	$("History", I({
		entities: F(K1),
		hours: N().optional(),
		title: j().optional()
	}), "Native history graph of entity states over the last hours (default 24)."),
	$("SensorGraph", I({
		entity: K1,
		hours: N().optional(),
		name: j().optional()
	}), "Native sensor card: current value with a line graph."),
	$("EntityButton", I({
		entity: K1,
		name: j().optional(),
		icon: j().optional()
	}), "Native big button for one entity: tap toggles it, runs a scene or script."),
	$("Weather", I({ entity: K1 }), "Native weather forecast card."),
	$("Area", I({ area: j().describe("Area id, e.g. living_room") }), "Native area card: a room summary with its sensors and quick toggles.")
], X1 = "Panel", Z1 = [{
	name: "Home Assistant layout",
	components: [
		"Panel",
		"Section",
		"Grid",
		"Heading",
		"Stat",
		"Toggle"
	],
	notes: ["Panel is the root. Use Section to group devices by room or purpose."]
}, {
	name: "Home Assistant entity cards (live, tap to control)",
	components: [
		"Tile",
		"Entities",
		"Glance",
		"Badges",
		"Gauge",
		"Thermostat",
		"MediaPlayer",
		"LightControl",
		"History",
		"SensorGraph",
		"EntityButton",
		"Weather",
		"Area"
	],
	notes: ["These are Home Assistant's own cards: they show live state and control the device themselves.", "Prefer Tile for most devices. Use only entity ids from the home list."]
}], Q1 = [
	z({
		name: "Percent",
		description: "part / total as a percentage, rounded to decimals (default 0). 0 when total is 0.",
		params: I({
			part: N(),
			total: N(),
			decimals: N().optional()
		}),
		returns: N(),
		fn: ({ part: e, total: t, decimals: n }) => {
			if (!t) return 0;
			let r = 10 ** (n ?? 0);
			return Math.round(e / t * 100 * r) / r;
		}
	}),
	z({
		name: "BrightnessPct",
		description: "A light's brightness attribute (0-255) as a percentage (0-100).",
		params: I({ brightness: N() }),
		returns: N(),
		fn: ({ brightness: e }) => Math.round(Math.max(0, Math.min(255, e)) / 255 * 100)
	}),
	z({
		name: "Readable",
		description: "A state value made readable: \"heat_cool\" -> \"Heat cool\".",
		params: I({ value: j() }),
		returns: j(),
		fn: ({ value: e }) => {
			let t = String(e).replace(/_/g, " ").trim();
			return t && t[0].toUpperCase() + t.slice(1);
		}
	})
], $1 = [
	Zc({
		name: "MoreInfo",
		description: "Open Home Assistant's own detail dialog for an entity.",
		params: I({ entity: j() })
	}),
	Zc({
		name: "Navigate",
		description: "Go to another Home Assistant page, e.g. /config/devices or /lovelace/0.",
		params: I({ path: j() })
	}),
	Zc({
		name: "Notify",
		description: "Show a short toast message at the bottom of the screen.",
		params: I({ message: j() })
	})
], e0 = "home-assistant", t0 = [...Y1, ...W1];
function n0(e) {
	return Df({
		id: e0,
		root: X1,
		components: t0.map((t) => Sf({
			name: t.name,
			props: t.props,
			description: t.description,
			component: e(t.name)
		})),
		componentGroups: [...Z1, ...G1],
		functions: Q1,
		actions: $1
	});
}
// src/library/index.ts
var r0 = n0((e) => {
	let t = h_[e];
	if (!t) throw Error(`No renderer for ${e}`);
	return t;
}), i0 = (e) => e.split(".", 1)[0], a0 = (e) => e == null ? "" : String(e);
function o0(e, t) {
	let n = e.entities?.[t];
	return n ? n.area_id ? n.area_id : n.device_id ? e.devices?.[n.device_id]?.area_id ?? null : null : null;
}
function s0(e, t) {
	return t ? e.areas?.[t]?.name ?? t : "";
}
function c0(e, t) {
	let n = o0(e, t.entity_id), r = Number.parseFloat(t.state);
	return {
		entity_id: t.entity_id,
		name: a0(t.attributes.friendly_name) || t.entity_id,
		state: t.state,
		domain: i0(t.entity_id),
		area: s0(e, n),
		area_id: n ?? "",
		unit: a0(t.attributes.unit_of_measurement),
		value: Number.isFinite(r) ? r : 0
	};
}
var l0 = (e) => a0(e).toLowerCase().replace(/[\s-]+/g, "_");
function u0(e, t, n, r) {
	let i = [...e].sort((e, t) => e.t - t.t), a = [], o = [], s = 0, c = null;
	for (let e = 1; e <= r; e++) {
		let l = t + (n - t) * e / r;
		for (; s < i.length && i[s].t <= l;) c = i[s++].v;
		a.push(l), o.push(c ?? i[0]?.v ?? 0);
	}
	return {
		times: a,
		values: o
	};
}
function d0(e) {
	let t = () => {
		let t = e();
		if (!t) throw Error("Home Assistant is not connected yet");
		return t;
	};
	return {
		async ha_states(e) {
			let n = t(), r = l0(e.domain), i = l0(e.area), a = a0(e.search).toLowerCase(), o = a0(e.state);
			return { rows: Object.values(n.states).filter((e) => !r || i0(e.entity_id) === r).filter((e) => !o || e.state === o).map((e) => c0(n, e)).filter((e) => !i || l0(e.area_id) === i || l0(e.area) === i).filter((e) => !a || e.entity_id.includes(a) || e.name.toLowerCase().includes(a)).sort((e, t) => e.name.localeCompare(t.name)) };
		},
		async ha_state(e) {
			let n = t(), r = a0(e.entity_id), i = n.states[r];
			if (!i) throw Error(`Unknown entity ${r}`);
			return {
				...c0(n, i),
				attributes: i.attributes,
				last_changed: i.last_changed
			};
		},
		async ha_history(e) {
			let n = t(), r = a0(e.entity_id), i = Math.min(Math.max(Number(e.hours) || 24, 1), 168), a = Math.min(Math.max(Math.round(Number(e.points) || 12), 2), 96), o = Date.now(), s = o - i * 36e5, c = ((await n.callWS({
				type: "history/history_during_period",
				start_time: new Date(s).toISOString(),
				end_time: new Date(o).toISOString(),
				entity_ids: [r],
				minimal_response: !0,
				no_attributes: !0,
				significant_changes_only: !1
			}))[r] ?? []).map((e) => ({
				t: e.lu * 1e3,
				v: Number.parseFloat(e.s)
			})).filter((e) => Number.isFinite(e.v)), l = Number.parseFloat(n.states[r]?.state ?? "");
			!c.length && Number.isFinite(l) && c.push({
				t: s,
				v: l
			});
			let { times: u, values: d } = u0(c, s, o, a), f = (e) => new Date(e).toLocaleTimeString(n.language || void 0, {
				hour: "2-digit",
				minute: "2-digit"
			}), p = d.reduce((e, t) => e + t, 0);
			return {
				labels: u.map(f),
				values: d.map((e) => Math.round(e * 100) / 100),
				min: d.length ? Math.min(...d) : 0,
				max: d.length ? Math.max(...d) : 0,
				avg: d.length ? Math.round(p / d.length * 100) / 100 : 0
			};
		},
		async ha_call_service(e) {
			let n = t(), r = a0(e.domain), i = a0(e.service);
			if (!r || !i) throw Error("ha_call_service needs domain and service");
			let a = e.data && typeof e.data == "object" ? e.data : {}, o = e.entity_id == null ? void 0 : { entity_id: e.entity_id };
			return await n.callService(r, i, a, o), { ok: !0 };
		}
	};
}
// src/card/native-card.ts
var f0 = null;
function p0() {
	if (!f0) {
		if (!window.loadCardHelpers) return Promise.reject(/* @__PURE__ */ Error("Home Assistant card helpers are not available"));
		f0 = window.loadCardHelpers();
	}
	return f0;
}
var m0 = class extends Hp {
	constructor(...e) {
		super(...e), this.config = null, this.kind = "card", this.pending = !1, this.element = null, this.type = null, this.key = "", this.error = "", this.generation = 0;
	}
	static {
		this.properties = {
			config: { attribute: !1 },
			hass: { attribute: !1 },
			kind: { type: String },
			pending: {
				type: Boolean,
				reflect: !0
			}
		};
	}
	static {
		this.styles = zf`
    :host {
      display: block;
      min-width: 0;
    }
    :host([kind="badge"]) {
      display: inline-block;
    }
    .skeleton {
      height: var(--openui-skeleton-height, 56px);
      border-radius: var(--ha-card-border-radius, 12px);
      background: var(--secondary-background-color, rgba(127, 127, 127, 0.12));
      opacity: 0.6;
      animation: pulse 1.2s ease-in-out infinite;
    }
    .error {
      padding: 12px 16px;
      border-radius: var(--ha-card-border-radius, 12px);
      color: var(--error-color);
      border: 1px solid var(--error-color);
      font-size: 14px;
    }
    @keyframes pulse {
      50% {
        opacity: 0.3;
      }
    }
  `;
	}
	willUpdate(e) {
		if (e.has("config") || e.has("pending")) {
			let e = this.pending || !this.config ? "" : JSON.stringify(this.config);
			e !== this.key && (this.key = e, this.error = "", this.reconfigure() || (this.element = null, e && this.create(e, this.config)));
		}
		e.has("hass") && this.element && this.hass && (this.element.hass = this.hass);
	}
	reconfigure() {
		let e = this.element;
		if (!this.key || !e?.setConfig || this.kind !== "card" || this.type !== this.config?.type) return !1;
		try {
			return e.setConfig(this.config), !0;
		} catch {
			return !1;
		}
	}
	async create(e, t) {
		let n = ++this.generation;
		try {
			let r = await p0();
			if (n !== this.generation || e !== this.key) return;
			let i = this.kind === "badge" && r.createBadgeElement ? r.createBadgeElement(t) : r.createCardElement(t);
			this.hass && (i.hass = this.hass), this.element = i, this.type = t.type;
		} catch (e) {
			if (n !== this.generation) return;
			this.error = e instanceof Error ? e.message : String(e);
		}
		this.requestUpdate();
	}
	get card() {
		return this.element;
	}
	render() {
		return this.error ? G`<div class="error">${this.error}</div>` : this.element ? this.element : this.kind === "badge" ? q : G`<div class="skeleton"></div>`;
	}
};
customElements.get("openui-ha-card") || customElements.define("openui-ha-card", m0);
// src/card/transport.ts
function h0(e, t, n) {
	let r = null, i = !1, a = () => {
		i = !0, r?.().catch(() => {}), r = null;
	}, o = {
		type: "openui/generate",
		prompt: t.prompt ?? ""
	};
	return t.program && (o.program = t.program), t.replay && (o.replay = t.replay), t.speed && (o.speed = t.speed), e.connection.subscribeMessage((e) => {
		i || (e.type === "delta" ? n.onDelta(e.text) : e.type === "done" ? (a(), n.onDone()) : e.type === "error" && (a(), n.onError(e.message)));
	}, o).then((e) => {
		i ? e().catch(() => {}) : r = e;
	}).catch((e) => {
		i = !0;
		let t = e?.code === "unknown_command" ? "The OpenUI integration is not set up. Add it in Settings > Devices & services, or use a program from the card config." : e?.message ?? String(e);
		n.onError(t);
	}), () => {
		i || a();
	};
}
function g0(e, t = 18) {
	let n = [];
	for (let r = 0; r < e.length; r += t) n.push(e.slice(r, r + t));
	return n;
}
function _0(e, t, n = 1, r = 18) {
	let i = g0(e, r), a = 0, o = null, s = 35 / Math.max(n, .05), c = () => {
		a >= i.length ? (o = null, t.onDone()) : (t.onDelta(i[a++]), o = setTimeout(c, s));
	};
	return o = setTimeout(c, 0), () => {
		o && clearTimeout(o), o = null;
	};
}
function v0(e) {
	let t = e.lastIndexOf("\n");
	return t < 0 ? "" : e.slice(0, t + 1);
}
// src/card/openui-card.ts
var y0 = /* @__PURE__ */ new Set(["ha_states", "ha_state"]);
function b0(e) {
	let t = NaN;
	try {
		t = Number(new URLSearchParams(location.search).get("openui_speed") ?? NaN);
	} catch {}
	return Math.min(Math.max(Number.isFinite(t) && t > 0 ? t : e ?? 1, .05), 50);
}
var x0 = (e) => !!(e.suggestions?.length || Object.keys(e.followups ?? {}).length);
function S0(e, t, n) {
	e.dispatchEvent(new CustomEvent(t, {
		detail: n,
		bubbles: !0,
		composed: !0
	}));
}
var C0 = class extends Hp {
	constructor(...e) {
		super(...e), this._response = "", this._streaming = !1, this._error = "", this._errors = [], this._showCode = !1, this._info = null, this._edit = !0, this._asked = "", this._note = "", this.cancel = null, this.tools = d0(() => this._hass), this.message = 0, this.refreshTimer = null, this.started = !1, this.onAction = (e) => {
			let t = e.params ?? {};
			switch (e.type) {
				case "continue_conversation": {
					let n = e.humanFriendlyMessage, r = t.context;
					r !== void 0 && (n += `\n\nContext: ${JSON.stringify(r)}`), e.formState && Object.keys(e.formState).length && (n += `\n\nForm values: ${JSON.stringify(e.formState)}`), this._config.followups?.[e.humanFriendlyMessage] ? this.ask(e.humanFriendlyMessage, !0) : this.ask(n, !0);
					return;
				}
				case "open_url":
					t.url && window.open(String(t.url), "_blank", "noopener");
					return;
				case "MoreInfo":
					S0(this, "hass-more-info", { entityId: t.entity });
					return;
				case "Navigate":
					history.pushState(null, "", String(t.path)), S0(window, "location-changed", { replace: !1 });
					return;
				case "Notify":
					S0(this, "hass-notification", { message: String(t.message ?? "") });
					return;
			}
		}, this.onErrors = (e) => {
			this._errors = e;
		}, this.onStateUpdate = (e) => {
			this.state = e, this._streaming || this.save();
		};
	}
	static {
		this.properties = {
			_config: { state: !0 },
			_response: { state: !0 },
			_streaming: { state: !0 },
			_error: { state: !0 },
			_errors: { state: !0 },
			_showCode: { state: !0 },
			_info: { state: !0 },
			_edit: { state: !0 },
			_asked: { state: !0 },
			_note: { state: !0 }
		};
	}
	static getStubConfig() {
		return {
			title: "Ask your home",
			suggestions: [
				"Movie night in the living room",
				"How warm is the house?",
				"Turn everything off for bedtime"
			]
		};
	}
	static getConfigForm() {
		return {
			schema: [
				{
					name: "title",
					selector: { text: {} }
				},
				{
					name: "replay",
					selector: { text: {} }
				},
				{
					name: "show_code",
					selector: { boolean: {} }
				}
			],
			computeLabel: (e) => ({
				title: "Title",
				replay: "Replay on load (saved program name)",
				show_code: "Show the OpenUI Lang"
			})[e.name]
		};
	}
	setConfig(e) {
		if (!e) throw Error("Invalid configuration");
		if (e.suggestions && !Array.isArray(e.suggestions)) throw Error("suggestions must be a list");
		this._config = e, this._showCode = !!e.show_code, this._hass && this.start();
	}
	set hass(e) {
		let t = this._hass;
		this._hass = e, this.surface && (this.surface.hass = e), t && t.states !== e.states && this.refreshLiveQueries(t, e), t || this.start();
	}
	get hass() {
		return this._hass;
	}
	getCardSize() {
		return 8;
	}
	getGridOptions() {
		return {
			columns: "full",
			rows: "auto"
		};
	}
	get surface() {
		return this.renderRoot?.querySelector?.("openui-surface") ?? null;
	}
	get storageKey() {
		return `openui-card:v1:${location.pathname}:${this._config?.title ?? ""}`;
	}
	async start() {
		if (this.started || !this._config) return;
		this.started = !0;
		let e = this._config;
		if (e.program) this.play({
			local: e.program,
			prompt: e.prompt ?? ""
		});
		else if (e.replay) this.play({
			replay: e.replay,
			prompt: e.prompt ?? ""
		});
		else if (e.persist !== !1) try {
			let e = JSON.parse(localStorage.getItem(this.storageKey) ?? "null");
			e?.program && (this.state = e.state ?? void 0, this.restored = this.state, this._response = e.program, this._asked = e.asked ?? "");
		} catch {}
		try {
			this._info = await this._hass.callWS({ type: "openui/info" });
		} catch {
			this._info = {
				live: !1,
				replays: []
			};
		}
	}
	disconnectedCallback() {
		super.disconnectedCallback(), this.cancel?.(), this.cancel = null, this._streaming = !1;
	}
	save() {
		if (!(this._config?.persist === !1 || this._config?.replay || this._config?.program)) try {
			localStorage.setItem(this.storageKey, JSON.stringify({
				program: this._response,
				state: this.state,
				asked: this._asked
			}));
		} catch {}
	}
	play(e) {
		this.cancel?.();
		let t = e.base ?? "", n = "";
		this._error = "", this._note = "", this._asked = e.prompt, this._streaming = !0, t || (this.state = void 0, this.restored = void 0, this._response = "", this.message++);
		let r = (e) => {
			this._response = t ? jf(t, e ? n : v0(n)) : n;
		}, i = {
			onDelta: (e) => {
				n += e, r(!1);
			},
			onDone: () => {
				r(!0), this._streaming = !1, this.cancel = null, this.save();
			},
			onError: (e) => {
				this._error = e, n ? r(!0) : t && (this._response = t), this._streaming = !1, this.cancel = null;
			}
		}, a = b0(this._config.speed);
		e.local == null ? this._hass ? this.cancel = h0(this._hass, {
			prompt: e.prompt,
			replay: e.replay,
			program: t || void 0,
			speed: a
		}, i) : i.onError("Home Assistant is not connected yet") : this.cancel = _0(e.local, i, a);
	}
	ask(e, t) {
		let n = e.trim();
		if (!n) return;
		let r = (t ?? this._edit) && this._response.trim() ? this._response : "", i = this._config.followups?.[n];
		if (i) return this.play({
			replay: i,
			prompt: n,
			base: r
		});
		if (this._info && !this._info.live) {
			let e = this._config.offline_replays?.[n];
			if (e) return this.play({
				replay: e,
				prompt: n
			});
			this._note = "Live answers need an OpenUI Gateway key (Settings > Devices & services > OpenUI > Configure). Until then, the suggestions play saved answers.";
		} else this.play({
			prompt: n,
			base: r
		});
	}
	stop() {
		this.cancel?.(), this.cancel = null, this._streaming = !1;
	}
	clear() {
		this.stop(), this._response = "", this._asked = "", this._error = "", this.state = void 0, this.restored = void 0, this.message++;
		try {
			localStorage.removeItem(this.storageKey);
		} catch {}
	}
	replayAgain() {
		let e = this._config;
		e.program ? this.play({
			local: e.program,
			prompt: e.prompt ?? ""
		}) : e.replay && this.play({
			replay: e.replay,
			prompt: e.prompt ?? ""
		});
	}
	refreshLiveQueries(e, t) {
		if (this.refreshTimer || !this.surface?.runtime) return;
		let n = !1;
		for (let r in t.states) if (e.states[r] !== t.states[r]) {
			n = !0;
			break;
		}
		n && (this.refreshTimer = setTimeout(() => {
			this.refreshTimer = null;
			let e = this.surface?.runtime, t = this.surface?.view;
			if (!e || !t || this._streaming) return;
			let n = (e.getParseResult()?.queryStatements ?? []).filter((e) => e.toolAST?.k === "Str" && y0.has(e.toolAST.v)).map((e) => e.statementId);
			n.length && t.queryManager.invalidate(n);
		}, 400));
	}
	updated(e) {
		if (e.has("_response") && this._showCode) {
			let e = this.renderRoot.querySelector(".code pre");
			e && this._streaming && (e.scrollTop = e.scrollHeight);
		}
	}
	submit(e) {
		e.preventDefault();
		let t = this.renderRoot.querySelector("input.ask-input");
		t && (this.ask(t.value), t.value = "");
	}
	status() {
		return this._streaming ? G`<span class="pill streaming">Streaming</span>` : this._config.replay || this._config.program ? G`<span class="pill">Replay</span>` : this._info?.live ? G`<span class="pill live" title=${this._info.model ?? ""}>Live</span>` : this._info ? G`<span class="pill">Replays only</span>` : q;
	}
	icon(e) {
		return G`<span class="icon" aria-hidden="true">${$p(e)}</span>`;
	}
	render() {
		if (!this._config) return q;
		let e = this._config, t = !!this._response.trim(), n = this._errors.filter((e) => e.severity !== "warning");
		return G`<ha-card>
      <div class="head">
        <div class="title">${this.icon(rm)}<span>${e.title ?? "OpenUI"}</span>${this.status()}</div>
        <div class="tools">
          ${e.replay || e.program ? G`<button class="icon-btn" title="Play again" aria-label="Play again" @click=${this.replayAgain}>
                ${this.icon(tm)}
              </button>` : q}
          <button
            class="icon-btn ${this._showCode ? "on" : ""}"
            title="Show the OpenUI Lang"
            aria-label="Show the OpenUI Lang"
            aria-pressed=${this._showCode}
            @click=${() => this._showCode = !this._showCode}
          >
            ${this.icon(em)}
          </button>
          ${t && !e.replay && !e.program ? G`<button class="icon-btn" title="Clear" aria-label="Clear" @click=${this.clear}>${this.icon(am)}</button>` : q}
        </div>
      </div>
      <form class="ask" @submit=${this.submit}>
        <input
          class="ask-input"
          type="text"
          placeholder=${t && this._edit ? "Change this panel..." : "Ask your home..."}
          aria-label="Ask your home"
          autocomplete="off"
        />
        ${this._streaming ? G`<button type="button" class="send" aria-label="Stop" @click=${this.stop}>${this.icon(im)}</button>` : G`<button type="submit" class="send" aria-label="Send">${this.icon(nm)}</button>`}
      </form>
      <div class="below-ask ${x0(e) ? "reserved" : ""}">
        ${t ? G`<label class="edit-toggle">
              <input type="checkbox" .checked=${this._edit} @change=${(e) => this._edit = e.target.checked} />
              Change this panel
            </label>` : q}
        ${!t || this._edit === !1 ? (e.suggestions ?? []).map((e) => G`<button class="suggestion" ?disabled=${this._streaming} @click=${() => this.ask(e, !1)}>${e}</button>`) : q}
        ${t && this._edit ? Object.keys(e.followups ?? {}).map((e) => G`<button class="suggestion" ?disabled=${this._streaming} @click=${() => this.ask(e, !0)}>${e}</button>`) : q}
        ${this._asked ? G`<span class="asked">${this._asked.split("\n")[0]}</span>` : q}
      </div>
      ${this._error ? G`<div class="error" role="alert">${this._error}</div>` : q}
      ${this._note ? G`<div class="note" role="status">${this._note}</div>` : q}
      <div class="body ${this._showCode ? "with-code" : ""}">
        ${Xp(this.message, G`<openui-surface
            .library=${r0}
            .response=${this._response || null}
            .streaming=${this._streaming}
            .hass=${this._hass}
            .dark=${!!this._hass?.themes?.darkMode}
            .tools=${this.tools}
            .initialState=${this.restored}
            .onAction=${this.onAction}
            .onErrors=${this.onErrors}
            .onStateUpdate=${this.onStateUpdate}
          ></openui-surface>`)}
        ${this._showCode ? G`<div class="code"><pre>${this._response}${this._streaming ? G`<span class="caret"></span>` : q}</pre></div>` : q}
      </div>
      ${n.length && !this._streaming ? G`<details class="issues">
            <summary>${n.length} ${n.length === 1 ? "issue" : "issues"} in the answer</summary>
            <ul>
              ${n.map((e) => G`<li><code>${e.code}</code> ${e.statementId ?? ""} ${e.message}</li>`)}
            </ul>
          </details>` : q}
    </ha-card>`;
	}
	static {
		this.styles = zf`
    ha-card {
      padding: 16px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .head {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
    }
    .title {
      display: flex;
      align-items: center;
      gap: 8px;
      font-size: var(--ha-font-size-l, 18px);
      font-weight: 500;
    }
    .title .icon {
      color: var(--primary-color);
    }
    .icon {
      display: inline-flex;
      width: 20px;
      height: 20px;
    }
    .icon svg {
      width: 100%;
      height: 100%;
    }
    .pill {
      font-size: 12px;
      font-weight: 500;
      padding: 2px 10px;
      border-radius: 999px;
      color: var(--secondary-text-color);
      background: color-mix(in srgb, var(--primary-text-color) 8%, transparent);
    }
    .pill.live {
      color: var(--success-color, #43a047);
      background: color-mix(in srgb, var(--success-color, #43a047) 14%, transparent);
    }
    .pill.streaming {
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 14%, transparent);
      animation: breathe 1.4s ease-in-out infinite;
    }
    @keyframes breathe {
      50% {
        opacity: 0.55;
      }
    }
    .tools {
      display: flex;
      gap: 4px;
    }
    .icon-btn {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      border: 0;
      background: transparent;
      color: var(--secondary-text-color);
      cursor: pointer;
    }
    .icon-btn:hover,
    .icon-btn.on {
      color: var(--primary-color);
      background: color-mix(in srgb, var(--primary-color) 10%, transparent);
    }
    .ask {
      display: flex;
      gap: 8px;
    }
    .ask-input {
      flex: 1;
      min-width: 0;
      font: inherit;
      font-size: 16px;
      color: var(--primary-text-color);
      background: var(--input-fill-color, color-mix(in srgb, var(--primary-text-color) 5%, transparent));
      border: 1px solid var(--divider-color);
      border-radius: 24px;
      padding: 0 18px;
      min-height: 48px;
    }
    .ask-input:focus-visible,
    button:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .send {
      width: 48px;
      height: 48px;
      flex: none;
      border-radius: 50%;
      border: 0;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: var(--primary-color);
      color: var(--text-primary-color, #fff);
    }
    .below-ask {
      display: flex;
      flex-wrap: wrap;
      gap: 8px;
      align-items: center;
      min-height: 0;
    }
    .below-ask:empty:not(.reserved) {
      display: none;
    }
    /* Chips come and go while answers stream: keep their row's height so the panel never jumps */
    .below-ask.reserved {
      min-height: 32px;
    }
    .suggestion {
      font: inherit;
      font-size: 13px;
      padding: 6px 14px;
      border-radius: 999px;
      border: 1px solid var(--divider-color);
      background: transparent;
      color: var(--primary-text-color);
      cursor: pointer;
    }
    .suggestion:hover:not(:disabled) {
      border-color: var(--primary-color);
      color: var(--primary-color);
    }
    .suggestion:disabled {
      opacity: 0.5;
      cursor: default;
    }
    .edit-toggle {
      display: inline-flex;
      gap: 6px;
      align-items: center;
      font-size: 13px;
      color: var(--secondary-text-color);
    }
    .edit-toggle input {
      accent-color: var(--primary-color);
    }
    .asked {
      font-size: 13px;
      color: var(--secondary-text-color);
      margin-left: auto;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      max-width: 50%;
    }
    .error {
      padding: 10px 14px;
      border-radius: var(--ha-card-border-radius, 12px);
      color: var(--error-color);
      background: color-mix(in srgb, var(--error-color, #db4437) 10%, transparent);
      white-space: pre-wrap;
    }
    .note {
      padding: 10px 14px;
      border-radius: var(--ha-card-border-radius, 12px);
      font-size: 14px;
      color: var(--primary-text-color);
      background: color-mix(in srgb, var(--info-color, #039be5) 10%, transparent);
    }
    .body.with-code {
      display: grid;
      grid-template-columns: minmax(0, 1fr) minmax(0, 380px);
      gap: 16px;
      align-items: start;
    }
    @media (max-width: 900px) {
      .note {
      padding: 10px 14px;
      border-radius: var(--ha-card-border-radius, 12px);
      font-size: 14px;
      color: var(--primary-text-color);
      background: color-mix(in srgb, var(--info-color, #039be5) 10%, transparent);
    }
    .body.with-code {
        grid-template-columns: minmax(0, 1fr);
      }
    }
    .code pre {
      margin: 0;
      max-height: 640px;
      overflow: auto;
      padding: 12px;
      font-size: 12px;
      line-height: 1.5;
      white-space: pre-wrap;
      word-break: break-word;
      border-radius: var(--ha-card-border-radius, 12px);
      background: var(--code-editor-background-color, color-mix(in srgb, var(--primary-text-color) 6%, transparent));
      font-family: var(--ha-font-family-code, monospace);
    }
    .caret {
      display: inline-block;
      width: 7px;
      height: 14px;
      vertical-align: text-bottom;
      background: var(--primary-color);
      animation: breathe 0.9s steps(2) infinite;
    }
    .issues {
      font-size: 13px;
      color: var(--secondary-text-color);
    }
    .issues code {
      color: var(--warning-color, #ffa600);
    }
  `;
	}
};
customElements.get("openui-card") || customElements.define("openui-card", C0), window.customCards = window.customCards || [], window.customCards.some((e) => e.type === "openui-card") || window.customCards.push({
	type: "openui-card",
	name: "OpenUI",
	description: "Ask your home in plain words; a live panel of native cards and controls builds up as the answer streams.",
	preview: !1,
	documentationURL: "https://github.com/Sarcastic-Soul/openui-home-assistant"
});
export { C0 as OpenUICard, Wm as OpenUISurface, r0 as haLibrary };
