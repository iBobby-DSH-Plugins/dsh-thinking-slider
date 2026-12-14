window.__ModuleLoader__.load({
	id: "dsh-thinking-slider",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		// \0rolldown/runtime.js
		var __create = Object.create;
		var __defProp = Object.defineProperty;
		var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
		var __getOwnPropNames = Object.getOwnPropertyNames;
		var __getProtoOf = Object.getPrototypeOf;
		var __hasOwnProp = Object.prototype.hasOwnProperty;
		var __copyProps = (to, from, except, desc) => {
			if (from && typeof from === "object" || typeof from === "function") for (var keys = __getOwnPropNames(from), i = 0, n = keys.length, key; i < n; i++) {
				key = keys[i];
				if (!__hasOwnProp.call(to, key) && key !== except) __defProp(to, key, {
					get: ((k) => from[k]).bind(null, key),
					enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable
				});
			}
			return to;
		};
		var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(isNodeMode || !mod || !mod.__esModule || !__hasOwnProp.call(mod, "default") ? __defProp(target, "default", {
			value: mod,
			enumerable: true
		}) : target, mod));
		let react = require("react");
		react = __toESM(react, 1);
		let _deepseek_ai_dsh_client_ui_primitives = require("@deepseek-ai/dsh-client-ui-primitives");
		let react_jsx_runtime = require("react/jsx-runtime");
		let react_dom = require("react-dom");
		// src/seat.js
		const LOG = "[dsh-thinking-slider]";
		/** Selectable rail modes, in settings order. */
		const MODES = [
			"official",
			"plain",
			"particle",
			"energy"
		];
		const MODE_LABELS = {
			plain: "简洁",
			official: "官方",
			particle: "粒子",
			energy: "能量充能"
		};
		const MODE_HINTS = {
			plain: "跟随当前主题的推理滑块",
			official: "完全交还 DSH 官方模型选择器",
			particle: "轨道内漂浮粒子",
			energy: "沿轨道流动的主题高光"
		};
		const MODE_KEY = "dsh-thinking-slider:mode";
		const DEFAULT_MODE = "plain";
		const readMode = () => {
			try {
				const stored = globalThis.localStorage?.getItem(MODE_KEY);
				return MODES.includes(stored) ? stored : DEFAULT_MODE;
			} catch {
				return DEFAULT_MODE;
			}
		};
		let currentMode = readMode();
		const modeListeners = /* @__PURE__ */ new Set();
		/** Current rail mode. */
		const getMode = () => currentMode;
		/** Subscribe to mode changes (for `useSyncExternalStore`). */
		const subscribeMode = (listener) => {
			modeListeners.add(listener);
			return () => modeListeners.delete(listener);
		};
		/** Switch the rail mode and persist it. */
		const setMode = (next) => {
			if (!MODES.includes(next) || next === currentMode) return;
			currentMode = next;
			try {
				globalThis.localStorage?.setItem(MODE_KEY, next);
			} catch {}
			for (const listener of [...modeListeners]) listener();
		};
		/** React hook over the mode store. */
		const useMode = () => react.useSyncExternalStore(subscribeMode, getMode, getMode);
		const CSS = `
.tsl-root{display:flex;align-items:center;min-width:0}
.tsl-trigger{display:flex;align-items:center;gap:4px;height:28px;max-width:min(360px,45cqw);min-width:0;padding:0 6px 0 8px;border:0;border-radius:var(--dsw-radius-sm,6px);background:0 0;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;font-weight:400;line-height:20px;cursor:pointer;outline:none}
.tsl-trigger:hover:not(:disabled){background:var(--dsw-alias-interactive-bg-hover)}
.tsl-trigger:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary))}
.tsl-trigger:disabled{color:var(--dsw-alias-label-dimmed);cursor:default}
.tsl-triggerModel{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;min-width:0}
.tsl-triggerDot{flex:none;color:var(--dsw-alias-label-caption);opacity:.7}
.tsl-triggerLevel{flex:none;max-width:112px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--dsw-alias-label-caption)}
.tsl-triggerChevron{flex:none;color:var(--dsw-alias-label-caption);transition:transform .12s ease}
.tsl-triggerChevronOpen{transform:rotate(180deg)}

.tsl-card{position:fixed;z-index:1100;box-sizing:border-box;--tsl-knob:30px;width:min(320px,100vw - 24px);padding:12px 16px 14px;color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent);--dsw-elevation-stroke-color:var(--dsw-alias-border-l1)}
.tsl-bar{display:flex;align-items:center;justify-content:space-between;gap:8px;margin:0 -4px 8px}
.tsl-team{display:grid;place-items:center;flex:none;cursor:pointer;width:30px;height:30px;border:0;border-radius:var(--dsw-radius-sm);background:transparent;color:var(--dsw-alias-label-caption)}
.tsl-team:hover{background:var(--dsw-alias-interactive-bg-hover)}
.tsl-team[aria-pressed=true]{color:var(--dsw-alias-brand-primary);background:color-mix(in srgb,currentColor 16%,transparent)}
.tsl-team:disabled{opacity:.5;cursor:default}
.tsl-triggerModel,.tsl-triggerLevel,.tsl-triggerDot{display:var(--dsh-composer-model-text-display,block)}
.tsl-icon{display:var(--dsh-composer-model-icon-display,none)}
.tsl-track{position:relative;width:100%;height:22px;border-radius:999px;background:color-mix(in srgb,var(--dsw-alias-label-primary) 15%,transparent);overflow:visible}
.tsl-fill{background:var(--dsw-alias-brand-primary)}
.tsl-ticks{color:var(--dsw-alias-label-primary)}
.tsl-scaleItem[data-active=true]{color:var(--dsw-alias-brand-primary)}
.tsl-rampDot{background:var(--dsw-alias-brand-primary)}
.tsl-seg{display:flex;background:var(--dsw-alias-interactive-bg-hover);border-radius:999px;padding:2px}
@media(prefers-reduced-motion:no-preference){
.tsl-fill[data-mode]:not([data-mode=plain])::before{content:"";position:absolute;inset:0;color:var(--dsw-alias-bg-layer-1);opacity:.5;background:radial-gradient(circle,currentColor 1px,transparent 1.5px) 0 0/12px 9px;animation:tsl-flow 1.5s linear infinite}
.tsl-fill[data-mode=energy]::before{background:linear-gradient(100deg,transparent,currentColor,transparent) 0 0/48px 100%;animation-duration:.85s}
@keyframes tsl-flow{to{background-position:48px 0}}
}
.tsl-head{display:flex;align-items:center;justify-content:center;position:relative;min-height:26px;margin-bottom:2px}
.tsl-level{font-size:17px;line-height:26px;font-weight:500;letter-spacing:.02em;transition:color .18s ease}
.tsl-back{position:absolute;right:-2px;top:0;display:flex;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:999px;background:0 0;color:var(--dsw-alias-label-caption);cursor:pointer;opacity:.85}
.tsl-back:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-primary)}
.tsl-modelRow{display:flex;align-items:center;justify-content:flex-start;gap:4px;min-width:0;flex:1;text-align:left;margin:0;padding:5px 4px;border:0;border-radius:8px;background:0 0;color:var(--dsw-alias-label-secondary);font:inherit;font-size:13px;line-height:20px;cursor:pointer}
.tsl-modelRow:hover{background:var(--dsw-alias-interactive-bg-hover)}
.tsl-modelRow:disabled{cursor:default;color:var(--dsw-alias-label-dimmed)}
.tsl-modelName{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:230px}
.tsl-trackWrap{position:relative;height:30px;display:flex;align-items:center;outline:none;cursor:pointer;touch-action:none}
.tsl-trackWrap[data-inert=true]{cursor:default;opacity:.55}
.tsl-fill{overflow:hidden;position:absolute;left:0;top:0;bottom:0;border-radius:999px 0 0 999px;transition:width .18s ease}
.tsl-ticks{position:absolute;inset:0;pointer-events:none}
.tsl-tick{position:absolute;top:50%;width:4px;height:4px;margin:-2px 0 0 -2px;border-radius:999px;background:currentColor;opacity:.55}
.tsl-thumb{position:absolute;top:50%;width:var(--tsl-knob);height:var(--tsl-knob);margin:calc(var(--tsl-knob) / -2) 0 0 calc(var(--tsl-knob) / -2);border-radius:50%;background:var(--dsw-alias-bg-layer-1);outline:1px solid var(--dsw-alias-border-l1);pointer-events:none;transition:left .18s ease,box-shadow .2s ease;box-shadow:var(--dsw-elevation-prominent)}
/* Keep the thumb distinct from the unfilled track, even on a dark menu. */
.tsl-card :is(.tsl-track,.tsl-thumb,.tsl-fill){corner-shape:round}
body[data-ds-dark-theme] .tsl-fill{background:color-mix(in srgb,var(--dsw-alias-brand-primary) 82%,var(--dsw-alias-bg-layer-1))}
body[data-ds-dark-theme] .tsl-thumb{background:var(--dsw-alias-label-primary);box-shadow:0 1px 4px var(--dsw-alias-bg-base)}
.tsl-trackWrap:focus-visible .tsl-thumb{outline:2px solid var(--dsw-alias-brand-primary);outline-offset:2px}
.tsl-scale{position:relative;height:16px;margin-top:6px;font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary)}
.tsl-scaleItem{position:absolute;top:0;white-space:nowrap;transform:translateX(-50%);transition:color .18s ease}
.tsl-scaleItem[data-active=true]{font-weight:500}
.tsl-empty{margin-top:10px;font-size:12px;line-height:18px;text-align:center;color:var(--dsw-alias-label-caption);display:flex;flex-direction:column;align-items:center;gap:8px}
.tsl-list{max-height:min(320px,50vh);overflow:auto;margin:0 -6px;padding:0 6px;--dsh-scrollbar-thumb:var(--dsw-alias-scrollbar-bg-l2);--dsh-scrollbar-thumb-hover:var(--dsw-alias-scrollbar-hover-l2)}
.tsl-group{margin:2px 0 2px}
.tsl-groupRow{display:flex;align-items:center;justify-content:space-between;gap:6px;width:100%;padding:5px 8px;border:0;border-radius:6px;background:0 0;color:var(--dsw-alias-label-caption);font:inherit;font-size:11px;line-height:16px;letter-spacing:.04em;text-transform:uppercase;cursor:pointer;text-align:left}
.tsl-groupRow:hover{background:var(--dsw-alias-interactive-bg-hover);color:var(--dsw-alias-label-secondary)}
.tsl-groupRow:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary))}
.tsl-groupRow[data-open=true]{color:var(--dsw-alias-label-secondary)}
.tsl-groupRow[data-current=true]{color:var(--dsw-alias-brand-primary)}
.tsl-groupName{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tsl-groupChevron{flex:none;opacity:.65;transition:transform .12s ease}
.tsl-groupRow[data-open=true] .tsl-groupChevron{transform:rotate(180deg)}
.tsl-item{display:flex;align-items:center;gap:8px;width:100%;padding:7px 8px;border:0;border-radius:8px;background:0 0;color:inherit;font:inherit;font-size:13px;text-align:left;cursor:pointer}
.tsl-item:hover{background:var(--dsw-alias-interactive-bg-hover)}
.tsl-item[data-active=true]{background:var(--dsw-alias-interactive-bg-hover)}
.tsl-itemText{flex:1 1 auto;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.tsl-itemMeta{flex:none;display:inline-flex;align-items:center;font-size:11px;color:var(--dsw-alias-label-caption)}
.tsl-ramp{display:inline-flex;align-items:center;gap:3px}
.tsl-rampDot{display:block;width:5px;height:5px;border-radius:999px}
.tsl-rampNone{color:var(--dsw-alias-label-dimmed)}
.tsl-check{flex:none;width:14px;height:14px}
.tsl-failure{margin:4px 0;padding:6px 8px;border-radius:8px;font-size:12px;line-height:18px;background:var(--dsw-alias-interactive-bg-hover-danger);color:var(--dsw-alias-state-error-primary)}
.tsl-fallback{display:inline-flex;align-items:center;gap:6px;height:28px;padding:0 8px;border-radius:var(--dsw-radius-sm,6px);background:var(--dsw-alias-interactive-bg-hover);font-size:13px;color:var(--dsw-alias-label-secondary)}
.tsl-fallbackBadge{font-size:11px;color:var(--dsw-alias-state-warn-primary)}
.tsl-fallbackRetry{border:0;padding:0;background:0 0;color:inherit;font:inherit;font-size:11px;text-decoration:underline;cursor:pointer;opacity:.85}
.tsl-fallbackRetry:hover{opacity:1}
.tsl-setting{display:flex;align-items:center;gap:12px;padding:12px 0;min-width:0}
.tsl-settingText{display:flex;flex-direction:column;gap:2px;min-width:0;flex:1 1 auto}
.tsl-settingTitle{font-size:13px;line-height:20px;color:var(--dsw-alias-label-primary)}
.tsl-settingHint{font-size:12px;line-height:16px;color:var(--dsw-alias-label-secondary)}
.tsl-segChoice{border:0;background:0 0;color:var(--dsw-alias-label-secondary);font:inherit;font-size:12px;line-height:18px;padding:3px 10px;border-radius:999px;cursor:pointer;white-space:nowrap}
.tsl-segChoice:hover:not([data-active=true]){background:var(--dsw-alias-interactive-bg-hover)}
.tsl-segChoice[data-active=true]{background:var(--dsw-alias-interactive-bg-active,var(--dsw-alias-bg-layer-1));color:var(--dsw-alias-label-primary);box-shadow:var(--dsw-elevation-prominent)}
.tsl-segChoice:focus-visible{box-shadow:0 0 0 2px var(--dsw-focus-ring-color,var(--dsw-alias-brand-primary))}
`;
		const TAG_ID = "dsh-thinking-slider/styles.css";
		const installStyles = () => {
			if (typeof document === "undefined") return;
			if (document.querySelector(`style[data-plugin-css=${JSON.stringify(TAG_ID)}]`) !== null) return;
			const tag = document.createElement("style");
			tag.dataset.plugin = "dsh-thinking-slider";
			tag.dataset.pluginCss = TAG_ID;
			tag.textContent = CSS;
			document.head.appendChild(tag);
		};
		installStyles();
		const clamp01 = (value) => value < 0 ? 0 : value > 1 ? 1 : value;
		const RETRY_BASE_MS = 1200;
		const RETRY_CAP_MS = 1e4;
		var SeatBoundary = class extends react.Component {
			constructor(props) {
				super(props);
				this.state = {
					error: null,
					attempt: 0
				};
				this.timer = null;
				this.clearTimer = () => {
					if (this.timer !== null) {
						clearTimeout(this.timer);
						this.timer = null;
					}
				};
				this.retry = () => {
					this.clearTimer();
					this.setState((state) => ({
						error: null,
						attempt: state.attempt + 1
					}));
				};
			}
			static getDerivedStateFromError(error) {
				return { error };
			}
			componentDidCatch(error, info) {
				record("seat-render", error);
				console.error(`${LOG} seat render failed; showing the fallback and retrying`, error, info);
				this.clearTimer();
				const delay = Math.min(RETRY_CAP_MS, RETRY_BASE_MS * (this.state.attempt + 1));
				this.timer = setTimeout(this.retry, delay);
			}
			componentDidUpdate() {
				if (this.state.error === null && this.state.attempt > 0) this.setState({ attempt: 0 });
			}
			componentWillUnmount() {
				this.clearTimer();
			}
			render() {
				if (this.state.error === null) return (0, react_jsx_runtime.jsx)(Seat, {
					...this.props.face,
					key: `attempt-${this.state.attempt}`
				});
				return (0, react_jsx_runtime.jsxs)("div", {
					className: "tsl-fallback",
					title: String(this.state.error?.message ?? this.state.error),
					children: [
						(0, react_jsx_runtime.jsx)("span", { children: "模型" }),
						(0, react_jsx_runtime.jsx)("span", {
							className: "tsl-fallbackBadge",
							children: "推理等级不可用"
						}),
						(0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "tsl-fallbackRetry",
							onClick: () => this.retry(),
							children: "重试"
						})
					]
				});
			}
		};
		const CHECK_PATH = "M2.5 8.2 6 11.5 13.5 4";
		/**
		* The one geometry both the fill and the knob use.
		*
		* The knob is a full-height circle, so a stop's position is its CENTRE,
		* inset by half a knob at each end: the first stop sits flush against the
		* left cap and the last flush against the right cap. The fill is given this
		* same expression as its `width`, which is what keeps the coloured rail
		* ending exactly under the knob — two different formulas (a percentage
		* inset versus a pixel inset) drift apart and leave a bare notch of track
		* showing beside the knob.
		*
		* `--tsl-knob` is the single source of the size: the stylesheet sizes the
		* knob and rail from it, and this function places everything by it.
		*
		* @param index - stop index.
		* @param count - number of stops.
		* @returns a CSS length usable as `left`, `width`, or a scale-label anchor.
		*/
		function centerOf(index, count) {
			return `calc(var(--tsl-knob) / 2 + (100% - var(--tsl-knob)) * ${count <= 1 ? 1 : index / (count - 1)})`;
		}
		function Seat(props) {
			const { locked, available, directory, load, select } = props;
			const state = react.useSyncExternalStore((subscribe) => directory.subscribe(subscribe), () => directory.getSnapshot());
			const [open, setOpen] = react.useState(false);
			const [pane, setPane] = react.useState("effort");
			/**
			* Which provider's models are showing in the model pane, or null.
			*
			* One provider at a time (accordion): every provider starts collapsed, so the
			* pane opens as a short list of route names instead of every model of every
			* route at once.
			*/
			const [openGroup, setOpenGroup] = react.useState(null);
			const [preview, setPreview] = react.useState(null);
			const [notice, setNotice] = react.useState(null);
			const [placement, setPlacement] = react.useState(null);
			const rootRef = react.useRef(null);
			const trackRef = react.useRef(null);
			const cardRef = react.useRef(null);
			const [confirming, confirmDisable] = react.useState(false);
			const mode = useMode();
			/**
			* Load the model directory once per session, not once per render.
			*
			* `load` arrives from the slot entry, which rebuilds it on every render, so
			* depending on it directly made this effect fire on each pass and re-fetch
			* the directory every time the composer re-rendered — invisible in-process,
			* a visible stall on every reasoning-level change where the store is remote.
			* `directory` is the stable per-session identity, so it is the honest
			* dependency; the ref keeps the newest closure without re-triggering.
			*/
			const loadRef = react.useRef(load);
			loadRef.current = load;
			react.useEffect(() => {
				if (available === true) loadRef.current();
			}, [available, directory]);
			const groups = Array.isArray(state?.groups) ? state.groups : [];
			const failures = Array.isArray(state?.failures) ? state.failures : [];
			const current = state?.current ?? null;
			const currentModel = react.useMemo(() => {
				if (current === null) return void 0;
				for (const group of groups) {
					if (group?.id !== current.provider) continue;
					const hit = (Array.isArray(group.models) ? group.models : []).find((model) => model?.id === current.model);
					if (hit !== void 0) return hit;
				}
			}, [groups, current]);
			const reasoning = currentModel?.reasoning;
			const efforts = react.useMemo(() => {
				const levels = reasoning?.efforts ?? [];
				if (!["deepseek-account", "deepseek-official"].includes(current?.provider)) return levels;
				return levels.filter((level) => level.id !== "off" || reasoning.defaultEffort === "off");
			}, [reasoning, current?.provider]);
			const supported = efforts.length > 0;
			const activeEffort = current?.reasoningEffort ?? currentModel?.reasoning?.defaultEffort ?? null;
			/**
			* The level the user just committed, shown before the store round-trip
			* lands. Serving the level straight from `activeEffort` means the rail sits
			* on the OLD level until the host answers, which reads as a stall where the
			* store is remote (`dsh web`) even though it is imperceptible in-process.
			*/
			const [optimistic, setOptimistic] = react.useState(null);
			react.useEffect(() => {
				if (optimistic === null) return void 0;
				if (optimistic === activeEffort) {
					setOptimistic(null);
					return;
				}
				const timer = setTimeout(() => setOptimistic(null), 4e3);
				return () => clearTimeout(timer);
			}, [optimistic, activeEffort]);
			const shownEffort = preview ?? optimistic ?? activeEffort;
			react.useEffect(() => {
				setOptimistic(null);
				setPreview(null);
			}, [current?.provider, current?.model]);
			const busy = state?.pending !== null && state?.pending !== void 0;
			const inert = busy || locked === true || available !== true || current === null || !supported;
			const index = Math.max(0, efforts.findIndex((level) => level.id === shownEffort));
			const isOff = shownEffort === "off";
			const activeLabel = !supported ? state?.retainedEffort ?? "推理等级" : efforts[index]?.name ?? String(shownEffort);
			const modelLabel = currentModel?.name ?? (current === null ? "模型" : `${current.provider}/${current.model}`);
			const commit = react.useCallback(async (effort) => {
				if (current === null || effort === activeEffort || effort === optimistic) return;
				setOptimistic(effort);
				try {
					const result = await select({
						provider: current.provider,
						model: current.model,
						...effort === null || effort === void 0 ? {} : { reasoningEffort: effort }
					});
					if (result !== void 0 && result !== null && result.ok === false) {
						setOptimistic(null);
						setNotice(`${result.error?.code ?? "error"}: ${result.error?.message ?? "选择失败"}`);
					} else setNotice(null);
				} catch (error) {
					console.error(LOG, "selection failed", error);
					setOptimistic(null);
					setNotice(String(error?.message ?? error));
				}
			}, [
				activeEffort,
				current,
				optimistic,
				select
			]);
			const effortAt = react.useCallback((clientX) => {
				const node = trackRef.current;
				if (node === null || node === void 0 || efforts.length === 0) return void 0;
				const rect = node.getBoundingClientRect();
				if (rect.width <= 0) return void 0;
				const half = (node.querySelector?.(".tsl-thumb")?.offsetWidth ?? 30) / 2;
				const scaled = (clientX - rect.left - half) / Math.max(1, rect.width - 2 * half);
				const index = Math.round(clamp01(scaled) * (efforts.length - 1));
				return efforts[index]?.id;
			}, [efforts]);
			const endDrag = react.useCallback((event) => {
				const next = effortAt(event.clientX);
				setPreview(null);
				if (next !== void 0) commit(next);
			}, [commit, effortAt]);
			const onKeyDown = (event) => {
				if (inert) return;
				const move = (delta) => {
					const from = index < 0 ? 0 : index;
					const next = efforts[Math.min(efforts.length - 1, Math.max(0, from + delta))];
					if (next !== void 0) commit(next.id);
				};
				if (event.key === "ArrowRight" || event.key === "ArrowUp") {
					event.preventDefault();
					move(1);
				} else if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
					event.preventDefault();
					move(-1);
				} else if (event.key === "Home") {
					event.preventDefault();
					if (efforts[0]) commit(efforts[0].id);
				} else if (event.key === "End") {
					event.preventDefault();
					const last = efforts[efforts.length - 1];
					if (last) commit(last.id);
				} else if (event.key === "Escape") {
					event.preventDefault();
					setOpen(false);
				}
			};
			react.useLayoutEffect(() => {
				if (!open) {
					setPlacement(null);
					return;
				}
				const place = () => {
					const trigger = rootRef.current?.getBoundingClientRect();
					const card = cardRef.current?.getBoundingClientRect();
					if (trigger === void 0 || card === void 0) return;
					const margin = 12;
					const gap = 10;
					const width = card.width || 320;
					const left = Math.min(Math.max(margin, trigger.right - width), Math.max(margin, window.innerWidth - width - margin));
					const bottom = Math.min(Math.max(margin, window.innerHeight - trigger.top + gap), Math.max(margin, window.innerHeight - card.height - margin));
					setPlacement({
						left: Math.round(left),
						bottom: Math.round(bottom)
					});
				};
				place();
				const observer = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(place);
				if (cardRef.current) observer?.observe(cardRef.current);
				window.addEventListener("resize", place);
				return () => {
					observer?.disconnect();
					window.removeEventListener("resize", place);
				};
			}, [open, pane]);
			react.useEffect(() => {
				if (!open || confirming) return void 0;
				const onPointerDown = (event) => {
					const target = event.target;
					if (rootRef.current?.contains(target) === true) return;
					if (cardRef.current?.contains(target) === true) return;
					setOpen(false);
				};
				document.addEventListener("pointerdown", onPointerDown, true);
				const escape = (event) => {
					if (event.key !== "Escape") return;
					event.preventDefault();
					event.stopPropagation();
					if (pane === "model") setPane("effort");
					else {
						setOpen(false);
						rootRef.current?.focus();
					}
				};
				document.addEventListener("keydown", escape, true);
				return () => {
					document.removeEventListener("pointerdown", onPointerDown, true);
					document.removeEventListener("keydown", escape, true);
				};
			}, [
				open,
				confirming,
				pane
			]);
			const chooseModel = (group, model) => {
				setNotice(null);
				const effort = model?.reasoning?.defaultEffort;
				if (!(current !== null && current.provider === group.id && current.model === model.id)) select({
					provider: group.id,
					model: model.id,
					...effort === void 0 ? {} : { reasoningEffort: effort }
				}).then((result) => {
					if (result !== void 0 && result !== null && result.ok === false) setNotice(`${result.error?.code ?? "error"}: ${result.error?.message ?? "选择失败"}`);
					else setPane("effort");
				}).catch((error) => {
					console.error(LOG, "model selection failed", error);
					setNotice(String(error?.message ?? error));
				});
				else setPane("effort");
			};
			const triggerChevron = (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronDownOutlineRegular, {
				className: `tsl-triggerChevron${open ? " tsl-triggerChevronOpen" : ""}`,
				size: 12,
				"aria-hidden": true
			});
			const trigger = (0, react_jsx_runtime.jsxs)("button", {
				ref: rootRef,
				type: "button",
				className: "tsl-trigger",
				disabled: locked === true || available !== true,
				"aria-label": "选择模型 " + modelLabel,
				"aria-expanded": open,
				title: supported ? `${modelLabel} · ${activeLabel}` : modelLabel,
				onClick: () => {
					setNotice(null);
					setPane("effort");
					setOpen((value) => !value);
				},
				children: [
					(0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconDataOutlineRegular, {
						size: 16,
						className: "tsl-icon"
					}),
					(0, react_jsx_runtime.jsx)("span", {
						className: "tsl-triggerModel",
						children: modelLabel
					}),
					supported ? (0, react_jsx_runtime.jsx)("span", {
						className: "tsl-triggerDot",
						children: "·"
					}) : null,
					supported ? (0, react_jsx_runtime.jsx)("span", {
						className: "tsl-triggerLevel",
						children: busy ? "…" : activeLabel
					}) : null,
					triggerChevron
				]
			});
			if (!open) return (0, react_jsx_runtime.jsx)("div", {
				className: "tsl-root",
				children: trigger
			});
			const scale = (0, react_jsx_runtime.jsx)("div", {
				className: "tsl-scale",
				children: efforts.map((level, at) => (0, react_jsx_runtime.jsx)("span", {
					className: "tsl-scaleItem",
					"data-active": at === index,
					style: { left: centerOf(at, efforts.length) },
					children: level?.name ?? level?.id
				}, level?.id ?? at))
			});
			const track = (0, react_jsx_runtime.jsxs)("div", {
				ref: trackRef,
				className: "tsl-trackWrap",
				role: "slider",
				tabIndex: inert ? -1 : 0,
				"aria-label": "推理强度",
				"aria-valuemin": 0,
				"aria-valuemax": Math.max(0, efforts.length - 1),
				"aria-valuenow": Math.max(0, index),
				"aria-valuetext": activeLabel,
				"aria-disabled": inert,
				"data-inert": inert,
				onPointerDown: (event) => {
					if (inert) return;
					event.preventDefault();
					event.currentTarget.focus?.({ preventScroll: true });
					try {
						event.currentTarget.setPointerCapture(event.pointerId);
					} catch {}
					const next = effortAt(event.clientX);
					setPreview(next ?? null);
				},
				onPointerMove: (event) => {
					if (inert || event.buttons !== 1) return;
					const next = effortAt(event.clientX);
					setPreview(next ?? null);
				},
				onPointerUp: (event) => {
					if (inert) return;
					endDrag(event);
				},
				onPointerCancel: () => setPreview(null),
				onKeyDown,
				children: [(0, react_jsx_runtime.jsxs)("div", {
					className: "tsl-track",
					children: [
						(0, react_jsx_runtime.jsx)("div", {
							className: "tsl-fill",
							"data-mode": mode,
							style: {
								width: centerOf(Math.max(0, index), Math.max(1, efforts.length)),
								opacity: isOff ? .45 : 1
							}
						}),
						(0, react_jsx_runtime.jsx)("div", {
							className: "tsl-ticks",
							children: efforts.map((level, at) => (0, react_jsx_runtime.jsx)("span", {
								className: "tsl-tick",
								style: { left: centerOf(at, efforts.length) }
							}, `tick-${level?.id ?? at}`))
						}),
						(0, react_jsx_runtime.jsx)("div", {
							className: "tsl-thumb",
							style: { left: centerOf(Math.max(0, index), Math.max(1, efforts.length)) }
						})
					]
				})]
			});
			const effortPane = (0, react_jsx_runtime.jsxs)("div", { children: [
				(0, react_jsx_runtime.jsxs)("div", {
					className: "tsl-bar",
					children: [(0, react_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "tsl-modelRow",
						disabled: locked || busy,
						onClick: () => setPane("model"),
						children: [(0, react_jsx_runtime.jsx)("span", {
							className: "tsl-modelName",
							children: modelLabel
						}), (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.IconChevronRightOutlineRegular, {
							size: 14,
							"aria-hidden": true
						})]
					}), props.saveTeam && (0, react_jsx_runtime.jsx)(props.TeamButton, {
						...props,
						locked: locked || busy,
						confirming,
						confirmDisable,
						report: setNotice
					})]
				}),
				supported ? track : null,
				supported ? scale : null,
				notice !== null ? (0, react_jsx_runtime.jsx)("div", {
					className: "tsl-failure",
					role: "alert",
					children: notice
				}) : null
			] });
			const modelPane = (0, react_jsx_runtime.jsxs)("div", { children: [
				(0, react_jsx_runtime.jsxs)("div", {
					className: "tsl-head",
					children: [(0, react_jsx_runtime.jsx)("button", {
						type: "button",
						className: "tsl-back",
						style: {
							left: -2,
							right: "auto"
						},
						title: "返回推理强度",
						"aria-label": "返回推理强度",
						onClick: () => setPane("effort"),
						children: (0, react_jsx_runtime.jsx)("svg", {
							width: 14,
							height: 14,
							viewBox: "0 0 16 16",
							fill: "none",
							"aria-hidden": true,
							children: (0, react_jsx_runtime.jsx)("path", {
								d: "M10 3.5 5.5 8 10 12.5",
								stroke: "currentColor",
								strokeWidth: 1.5,
								strokeLinecap: "round",
								strokeLinejoin: "round"
							})
						})
					}), (0, react_jsx_runtime.jsx)("span", {
						className: "tsl-level",
						style: { fontSize: 15 },
						children: "选择模型"
					})]
				}),
				(0, react_jsx_runtime.jsx)("div", { style: { height: 10 } }),
				(0, react_jsx_runtime.jsxs)("div", {
					className: "tsl-list",
					role: "listbox",
					children: [
						groups.length === 0 ? (0, react_jsx_runtime.jsx)("div", {
							className: "tsl-empty",
							children: "正在加载模型目录…"
						}) : null,
						...groups.map((group) => {
							const models = Array.isArray(group?.models) ? group.models : [];
							const id = group?.id;
							const expanded = openGroup !== null && openGroup === id;
							const holdsCurrent = current !== null && current.provider === id;
							return (0, react_jsx_runtime.jsxs)("div", {
								className: "tsl-group",
								children: [(0, react_jsx_runtime.jsxs)("button", {
									type: "button",
									className: "tsl-groupRow",
									"aria-expanded": expanded,
									"data-open": expanded,
									"data-current": holdsCurrent,
									title: `${group?.name ?? id} · ${models.length} 个模型，点击${expanded ? "收起" : "展开"}`,
									onClick: () => setOpenGroup(expanded ? null : id),
									children: [(0, react_jsx_runtime.jsx)("span", {
										className: "tsl-groupName",
										children: group?.name ?? id
									}), (0, react_jsx_runtime.jsx)("svg", {
										className: "tsl-groupChevron",
										width: 12,
										height: 12,
										viewBox: "0 0 16 16",
										fill: "none",
										"aria-hidden": true,
										children: (0, react_jsx_runtime.jsx)("path", {
											d: "M4 6.5 8 10.5 12 6.5",
											stroke: "currentColor",
											strokeWidth: 1.5,
											strokeLinecap: "round",
											strokeLinejoin: "round"
										})
									})]
								}, `group-${id}`), ...expanded ? models.map((model) => {
									const selected = current !== null && current.provider === group.id && current.model === model?.id;
									const levels = Array.isArray(model?.reasoning?.efforts) ? model.reasoning.efforts : [];
									const names = levels.map((level) => level?.name ?? level?.id).join(" · ");
									return (0, react_jsx_runtime.jsxs)("button", {
										type: "button",
										role: "option",
										disabled: locked || busy,
										"aria-selected": selected,
										className: "tsl-item",
										"data-active": selected,
										title: levels.length > 0 ? `推理等级：${names}` : "这个模型没有推理等级",
										onClick: () => chooseModel(group, model),
										children: [
											(0, react_jsx_runtime.jsx)("span", {
												className: "tsl-itemText",
												children: model?.name ?? model?.id
											}),
											(0, react_jsx_runtime.jsx)("span", {
												className: "tsl-itemMeta",
												"aria-hidden": true,
												children: levels.length > 0 ? (0, react_jsx_runtime.jsx)("span", {
													className: "tsl-ramp",
													children: levels.map((level, at) => (0, react_jsx_runtime.jsx)("i", { className: "tsl-rampDot" }, `dot-${level?.id ?? at}`))
												}) : (0, react_jsx_runtime.jsx)("span", {
													className: "tsl-rampNone",
													children: "—"
												})
											}),
											selected ? (0, react_jsx_runtime.jsx)("svg", {
												className: "tsl-check",
												viewBox: "0 0 16 16",
												fill: "none",
												"aria-hidden": true,
												children: (0, react_jsx_runtime.jsx)("path", {
													d: CHECK_PATH,
													stroke: "currentColor",
													strokeWidth: 1.8,
													strokeLinecap: "round",
													strokeLinejoin: "round"
												})
											}) : null
										]
									}, `${group.id}/${model?.id}`);
								}) : []]
							}, group?.id);
						}),
						...failures.map((failure) => (0, react_jsx_runtime.jsx)("div", {
							className: "tsl-failure",
							children: `${failure?.name ?? failure?.id}: ${failure?.message ?? "加载失败"}`
						}, `failure/${failure?.id}`)),
						notice !== null ? (0, react_jsx_runtime.jsx)("div", {
							className: "tsl-failure",
							children: notice
						}) : null
					]
				})
			] });
			const card = (0, react_jsx_runtime.jsx)(_deepseek_ai_dsh_client_ui_primitives.MenuSurface, {
				"data-model-menu": "",
				ref: cardRef,
				className: "tsl-card",
				role: "group",
				"aria-label": "模型与推理强度",
				style: placement === null ? {
					left: 0,
					bottom: 0,
					visibility: "hidden"
				} : placement,
				children: pane === "model" ? modelPane : effortPane
			});
			const portal = typeof document === "undefined" ? card : (0, react_dom.createPortal)(card, document.body);
			return (0, react_jsx_runtime.jsxs)("div", {
				className: "tsl-root",
				children: [trigger, portal]
			});
		}
		/**
		* Services this plugin needs.
		*
		* `remote` and `remote.session` are not used directly — they are required
		* because `ctx.modelDirectories` hands back a cordis *traceable* proxy whose
		* `.ctx` is rebound to the ACCESSING context. `directoryFor()` then reads
		* `this.ctx.remote.session` against this plugin's context, so the dependency
		* must be declared here or cordis throws
		* `cannot get property "remote.session" without inject`. The shipped
		* ui-model-selection plugin declares the same pair for the same reason.
		*/
		/** The composer seat this plugin shadows. */
		const SLOT = "conversation.input.model";
		/** Register just below the shipped selector: the lowest priority renders. */
		const BASE_PRIORITY = -1;
		/**
		* Priority slots this plugin will retreat through before giving up.
		*
		* The Host hot-reloads a client bundle whenever its file changes, and a
		* `single` slot REFUSES a second registration at an occupied priority. A
		* generation whose predecessor was not disposed therefore cannot register
		* at all, `apply()` fails, and the seat silently reverts to the shipped
		* selector until a full page reload — the "it loaded, then it vanished"
		* failure. Retreating to a lower priority always still shadows the shipped
		* seat (lowest renders), so a leaked generation is inert instead of fatal.
		*/
		const MAX_GENERATIONS = 24;
		/** Abdication recoveries allowed per plugin load, so a hard crash cannot spin. */
		const MAX_RECOVERIES = 3;
		/** Diagnostics retained for DevTools inspection. */
		const diagnostics = [];
		const record = (phase, error) => {
			const entry = {
				at: (/* @__PURE__ */ new Date()).toISOString(),
				phase,
				message: String(error?.message ?? error),
				stack: typeof error?.stack === "string" ? error.stack.split("\n").slice(0, 6).join("\n") : void 0
			};
			diagnostics.push(entry);
			if (diagnostics.length > 20) diagnostics.shift();
			console.error(`${LOG} ${phase} failed`, error);
			publishDiagnostics();
			showNotice(entry);
			return entry;
		};
		/** Expose the log where a DevTools one-liner can read it. */
		const publishDiagnostics = () => {
			try {
				globalThis.__dshThinkingSlider = {
					diagnostics,
					plugin: "dsh-thinking-slider"
				};
			} catch {}
		};
		/** One visible, dismissible notice per page load: an invisible failure is unfixable. */
		let noticeShown = false;
		const showNotice = (entry) => {
			if (noticeShown || typeof document === "undefined" || document.body === null) return;
			noticeShown = true;
			try {
				const box = document.createElement("div");
				box.setAttribute("data-plugin", "dsh-thinking-slider");
				box.style.cssText = [
					"position:fixed",
					"right:16px",
					"bottom:16px",
					"z-index:2147483000",
					"max-width:420px",
					"padding:10px 12px",
					"border-radius:10px",
					"background:var(--dsw-alias-bg-layer-1)",
					"color:var(--dsw-alias-state-error-primary)",
					"font:12px/18px ui-monospace,monospace",
					"box-shadow:var(--dsw-elevation-prominent)",
					"white-space:pre-wrap"
				].join(";");
				box.textContent = `dsh-thinking-slider ${entry.phase} 失败：\n${entry.message}\n\n每页只弹第一条错误；其余（含更早的）都在 __dshThinkingSlider.diagnostics 里，
Console 里跑 copy(JSON.stringify(__dshThinkingSlider, null, 2)) 即可取到。
（截图给我即可定位；点此关闭）`;
				box.addEventListener("click", () => box.remove());
				document.body.appendChild(box);
			} catch {}
		};
		/**
		* The Settings → General row that picks the rail mode.
		*
		* Reads the module-level mode store directly, so it needs neither a Host
		* Config namespace nor a slot store: `settings.general.item` renders every
		* registration unconditionally.
		*/
		function ModeRow() {
			const mode = useMode();
			return (0, react_jsx_runtime.jsxs)("div", {
				className: "tsl-setting",
				children: [(0, react_jsx_runtime.jsxs)("div", {
					className: "tsl-settingText",
					children: [(0, react_jsx_runtime.jsx)("span", {
						className: "tsl-settingTitle",
						children: "推理滑块"
					}), (0, react_jsx_runtime.jsx)("span", {
						className: "tsl-settingHint",
						children: MODE_HINTS[mode] ?? MODE_HINTS.particle
					})]
				}), (0, react_jsx_runtime.jsx)("div", {
					className: "tsl-seg",
					role: "radiogroup",
					"aria-label": "推理滑块模式",
					children: MODES.map((id) => (0, react_jsx_runtime.jsx)("button", {
						type: "button",
						role: "radio",
						"aria-checked": mode === id,
						"data-active": mode === id,
						className: "tsl-segChoice",
						title: MODE_HINTS[id],
						onClick: () => setMode(id),
						children: MODE_LABELS[id]
					}, id))
				})]
			});
		}
		function register(ctx, teamButton) {
			try {
				try {
					ctx.slots.inject("settings.general.item", () => ctx.slots.register({
						name: "settings.general.item",
						id: "thinking-slider-mode",
						order: 12
					}, ModeRow));
				} catch (error) {
					record("settings-row", error);
				}
				ctx.inject([
					"slots",
					"modelDirectories",
					"remote.agentTeams"
				], (scope) => {
					const slots = scope.slots;
					const sessions = scope.sessions;
					const models = scope.modelDirectories;
					let recoveries = 0;
					let handle = null;
					let stopped = false;
					/**
					* Whether the seat's slot currently has a live declaration.
					*
					* `conversation.input.model` is declared by ui-conversation's composer
					* bar, NOT by this plugin, and the two plugins' `apply()` order is not
					* guaranteed. Registering while it is undeclared throws
					* `slot "..." is not declared`, so registration is gated on this flag
					* rather than merely on the mode: a profile that applies this plugin
					* first must not be able to reach `register()` at all.
					*/
					let declared = false;
					/**
					* The per-session face handed to the seat.
					*
					* This runs OUTSIDE the seat's React error boundary, so a throw here
					* retires the slot entry outright — the seat would disappear with no
					* fallback at all. The directory genuinely throws for a session whose
					* scope or binding is not resolvable yet, so degrade instead.
					*/
					const face = (sessionId) => {
						try {
							const directory = models.directoryFor(sessionId);
							const address = sessions.subagentAddress(sessionId);
							const available = address === void 0 || address.mode === "continuable";
							return {
								available,
								sessionId,
								TeamButton: teamButton,
								translate: ctx.locale?.bind("agent-team"),
								saveTeam: scope.remote?.agentTeams && ((enabled) => scope.remote.agentTeams.setEnabled(sessionId, enabled)),
								directory: directory.store,
								load: () => {
									if (available) directory.load().catch(() => {});
								},
								select: (selection) => available ? directory.select(selection) : Promise.resolve(void 0)
							};
						} catch (error) {
							record("inject", error);
							return {
								available: false,
								directory: void 0,
								load: () => {},
								select: () => Promise.resolve(void 0)
							};
						}
					};
					/**
					* Claim the lowest free priority at or below the base.
					*
					* The walk restarts from the base on every call — deliberately NOT a
					* shared counter. Disposing our own registration frees its priority, so
					* a counter would march the seat down one step per remount (mode
					* switches, hot reloads) and eventually exhaust the budget, at which
					* point the seat would silently vanish. Only a priority still held by a
					* genuinely leaked predecessor makes the walk step down.
					*/
					const register = () => {
						for (let attempt = 0; attempt < MAX_GENERATIONS; attempt += 1) try {
							handle = slots.register({
								name: SLOT,
								priority: BASE_PRIORITY - attempt,
								inject: face
							}, (props) => (0, react_jsx_runtime.jsx)(SeatBoundary, { face: props }));
							return handle;
						} catch (error) {
							if (!/already has a registration/.test(String(error?.message ?? ""))) {
								record("register", error);
								throw error;
							}
						}
						record("register", /* @__PURE__ */ new Error(`no free priority after ${MAX_GENERATIONS} attempts`));
						return null;
					};
					const mountSeat = () => {
						if (stopped || handle !== null || !declared) return handle;
						if (getMode() === "official") return null;
						handle = register();
						return handle;
					};
					const unmountSeat = () => {
						if (handle === null) return;
						try {
							handle();
						} catch {}
						handle = null;
					};
					/** Put the seat back after the renderer retired it for a crash. */
					const recover = (error) => {
						record("entry-error", error);
						if (stopped || recoveries >= MAX_RECOVERIES) return;
						recoveries += 1;
						unmountSeat();
						mountSeat();
					};
					const stopErrors = typeof slots.onEntryError === "function" ? slots.onEntryError((key, _entry, error, info) => {
						if (key !== SLOT || info?.abdicated !== true) return;
						if (getMode() === "official") return;
						recover(error);
					}) : void 0;
					/**
					* Mount or unmount the seat to match the current mode.
					*
					* `official` hands the composer back to the shipped selector by simply
					* not registering: an absent entry lets the lower-priority shipped one
					* render, which is why no placeholder is needed. Re-registering after
					* a mode switch reuses the freed base priority.
					*/
					const syncMode = () => {
						if (stopped) return;
						if (getMode() === "official") unmountSeat();
						else mountSeat();
					};
					const stopMode = subscribeMode(syncMode);
					/**
					* The one path that can turn registration on.
					*
					* SlotService.inject runs its callback synchronously when the
					* declaration already exists, and again for every later declaration
					* lifetime (collapse disposes it first). Both the first arrival and a
					* re-declaration therefore land here, and both respect the mode.
					*/
					const stopInject = slots.inject(SLOT, () => {
						declared = true;
						syncMode();
						return () => {
							declared = false;
							unmountSeat();
						};
					});
					return () => {
						stopped = true;
						try {
							stopMode();
						} catch {}
						try {
							stopInject?.();
						} catch {}
						try {
							stopErrors?.();
						} catch {}
						try {
							handle?.();
						} catch {}
						handle = null;
					};
				});
			} catch (error) {
				record("apply", error);
			}
		}
		// src/client.tsx
		const inject = [
			"slots",
			"sessions",
			"locale",
			"remote",
			"remote.session",
			"remote.models",
			"remote.subagents"
		];
		function TeamButton(props) {
			const { sessionId, useProjection, saveTeam, translate: t, confirming, confirmDisable } = props;
			const child = props.useSession((s) => s.subagent !== null);
			const listedChild = props.useSessions((s) => s.byId[sessionId]?.origin === "subagent");
			const team = useProjection("agentTeam");
			const model = useProjection("modelSelection");
			const [saving, setSaving] = (0, react.useState)(false);
			const [failure, setFailure] = (0, react.useState)("");
			if (child || listedChild || !team || !saveTeam) return null;
			const disabled = props.locked || saving || !model;
			const label = t("command.title");
			async function save(enabled) {
				if (disabled || !saveTeam) return;
				props.report(null);
				setFailure("");
				setSaving(true);
				try {
					const result = await saveTeam(enabled);
					if (!result.ok) throw new Error(result.error.message);
					confirmDisable(false);
				} catch (error) {
					const message = t("mode.failed", { message: error instanceof Error ? error.message : String(error) });
					if (confirming) setFailure(message);
					else props.report(message);
				} finally {
					setSaving(false);
				}
			}
			const cancel = () => {
				if (!saving) {
					setFailure("");
					confirmDisable(false);
				}
			};
			return /* @__PURE__ */ react.default.createElement(react.default.Fragment, null, /* @__PURE__ */ react.default.createElement("button", {
				type: "button",
				className: "tsl-team",
				"aria-label": label,
				"aria-pressed": team.enabled,
				title: label + " · " + t(team.enabled ? "mode.on" : "mode.off"),
				disabled,
				onClick: () => team.enabled && model?.lastUsed != null ? confirmDisable(true) : void save(!team.enabled)
			}, /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.IconAgentsOutlineRegular, {
				size: 18,
				"aria-hidden": "true"
			})), confirming && /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.Modal, {
				open: true,
				tone: "warning",
				title: t("disable.title"),
				closeLabel: t("disable.close"),
				onClose: cancel,
				footer: /* @__PURE__ */ react.default.createElement(react.default.Fragment, null, /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "outline",
					disabled: saving,
					"data-modal-autofocus": true,
					onClick: cancel
				}, t("disable.cancel")), /* @__PURE__ */ react.default.createElement(_deepseek_ai_dsh_client_ui_primitives.Button, {
					variant: "primary",
					disabled,
					onClick: () => void save(false)
				}, t("disable.confirm")))
			}, /* @__PURE__ */ react.default.createElement("p", null, t("disable.description")), /* @__PURE__ */ react.default.createElement("p", null, t("disable.warning")), failure && /* @__PURE__ */ react.default.createElement("p", { role: "alert" }, failure)));
		}
		function apply(ctx) {
			register(ctx, TeamButton);
		}
		exports.apply = apply;
		exports.inject = inject;
		return module.exports;
	}
});

//# sourceMappingURL=client.js.map