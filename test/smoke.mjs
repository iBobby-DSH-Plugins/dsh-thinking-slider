// Headless behavioural test for dsh-thinking-slider's client half.
//
// The real web bundle is not on disk, so this harness supplies a miniature
// React runtime (hooks with stable per-render slots, class components, refs,
// portals) and drives the seat the way a user does: click the trigger, drag the
// track, press arrow keys, open the model pane.
//
// It also proves the stability contract: a throwing directory must degrade to
// the boundary fallback instead of throwing out of the component, because the
// slot renderer retires an entry whose render throws.
//
// Run: node test/smoke.mjs   (from the package root)
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const here = path.dirname(fileURLToPath(import.meta.url))
/** Walk up from this file until the package's client bundle is found. */
const pluginDir = (() => {
  let dir = here
  for (let step = 0; step < 4; step += 1) {
    if (fs.existsSync(path.join(dir, 'lib', 'client.js'))) return dir
    dir = path.dirname(dir)
  }
  return process.cwd()
})()

const checks = []
const check = (name, ok, extra = '') => {
  checks.push({ name, ok })
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${extra !== '' ? `  (${extra})` : ''}`)
}

// ---------------------------------------------------------------------------
// Miniature React
// ---------------------------------------------------------------------------
let hookSlots = []
let hookCursor = 0

/** React compares a dependency array with Object.is; absent deps always recompute. */
const sameDeps = (previous, next) => {
  if (previous === undefined || next === undefined) return false
  if (previous.length !== next.length) return false
  return previous.every((value, index) => Object.is(value, next[index]))
}

const React = {
  Fragment: Symbol('Fragment'),
  Component: class Component {
    constructor(props) {
      this.props = props
      this.state = {}
    }
    setState(next) {
      this.state = { ...this.state, ...(typeof next === 'function' ? next(this.state) : next) }
    }
  },
  createElement: (type, props, ...children) => ({ type, props: { ...props, children: children.length > 1 ? children : children[0] } }),
  useState(initial) {
    const at = hookCursor++
    if (!(at in hookSlots)) hookSlots[at] = typeof initial === 'function' ? initial() : initial
    const set = (value) => {
      const next = typeof value === 'function' ? value(hookSlots[at]) : value
      // React bails out of an identical state write; without that, a callback
      // ref that re-runs on every pass would spin the harness forever.
      if (Object.is(hookSlots[at], next)) return
      hookSlots[at] = next
      stateDirty = true
    }
    return [hookSlots[at], set]
  },
  useId() {return 'picker'},
  useRef(initial) {
    const at = hookCursor++
    if (!(at in hookSlots)) hookSlots[at] = { current: initial }
    return hookSlots[at]
  },
  useMemo(factory, deps) {
    const at = hookCursor++
    const slot = hookSlots[at]
    if (slot === undefined || !sameDeps(slot.deps, deps)) hookSlots[at] = { value: factory(), deps }
    return hookSlots[at].value
  },
  useCallback(fn, deps) {
    const at = hookCursor++
    const slot = hookSlots[at]
    if (slot === undefined || !sameDeps(slot.deps, deps)) hookSlots[at] = { value: fn, deps }
    return hookSlots[at].value
  },
  // Run effects and dependency cleanup between renders.
  useEffect(effect, deps) {
    const at = hookCursor++
    const slot = effectSlots[at]
    if (slot !== undefined && sameDeps(slot.deps, deps)) return
    pendingEffects.push({ at, effect, deps, previous: slot })
  },
  useLayoutEffect() { hookCursor++ },
  useSyncExternalStore(_subscribe, getSnapshot) { return getSnapshot() },
  memo: (component) => component,
}

const jsx = (type, props, key) => ({ type, props: props ?? {}, key })
const jsxs = jsx

/** Effect bookkeeping: React compares deps against the previous render. */
let effectSlots = []
let pendingEffects = []
/** Set when a state write must trigger another render pass. */
let stateDirty = false
/** Host-element identity across renders, emulating reconciliation. */
const nodeCache = new Map()
let liveNodes = new Set()

const flushEffects = () => {
  const queue = pendingEffects
  pendingEffects = []
  for (const entry of queue) {
    entry.previous?.cleanup?.()
    const cleanup = entry.effect()
    effectSlots[entry.at] = { deps: entry.deps, cleanup: typeof cleanup === 'function' ? cleanup : undefined }
  }
}

/** Unmount everything the last pass did not represent, as React would. */
const pruneUnmounted = () => {
  for (const [path, element] of [...nodeCache]) {
    if (liveNodes.has(path)) continue
    if (typeof element.ref === 'function') element.ref(null)
    nodeCache.delete(path)
  }
  liveNodes = new Set()
}

/**
 * Drop the current mount and everything it left running.
 *
 * Clearing instances alone orphans their animation frames, because their effect
 * cleanups never run; those loops would then be counted against later
 * assertions. Use this instead of clearing the caches by hand.
 */
const resetRender = () => {
  classInstances.clear()
  nodeCache.clear()
  liveNodes = new Set()
  hookSlots = []
  effectSlots = []
  pendingEffects = []
  rafQueue.length = 0
  rafLive.clear()
}

// ---------------------------------------------------------------------------
// Host globals
// ---------------------------------------------------------------------------
const listeners = { window: {}, document: {} }
const addListener = (bag) => (name, fn) => { (bag[name] ??= new Set()).add(fn) }
const removeListener = (bag) => (name, fn) => { bag[name]?.delete(fn) }

/** Attributes on the harness <body>, which carries the colour-scheme flag. */
const bodyAttributes = new Set()
/** Attribute watchers, so a theme flip reaches the plugin as it would live. */
const bodyWatchers = new Set()

globalThis.MutationObserver = class {
  constructor(callback) { this.callback = callback }
  observe() { bodyWatchers.add(this.callback) }
  disconnect() { bodyWatchers.delete(this.callback) }
}

/** Flip the harness colour scheme and notify watchers, as the theme does. */
const setDarkTheme = (dark) => {
  if (dark) bodyAttributes.add('data-ds-dark-theme')
  else bodyAttributes.delete('data-ds-dark-theme')
  for (const callback of [...bodyWatchers]) callback()
}

const pluginStyles = []
globalThis.document = {
  querySelector: selector => pluginStyles.find(tag => selector === `style[data-plugin-css="${tag.dataset.pluginCss}"]`) ?? null,
  createElement: () => ({ dataset: {}, textContent: '', style: {}, appendChild() {} }),
  head: { appendChild(tag) { pluginStyles.push(tag) } },
  body: { hasAttribute: (name) => bodyAttributes.has(name) },
  addEventListener: addListener(listeners.document),
  removeEventListener: removeListener(listeners.document),
}
globalThis.window = {
  __ModuleLoader__: { load: (registration) => { loadedId = registration.id; factoryRef = registration.factory } },
  devicePixelRatio: 1,
  innerWidth: 1280,
  innerHeight: 800,
  matchMedia: () => ({ matches: false }),
  requestAnimationFrame: () => 0,
  cancelAnimationFrame: () => {},
  addEventListener: addListener(listeners.window),
  removeEventListener: removeListener(listeners.window),
}
globalThis.matchMedia = globalThis.window.matchMedia
globalThis.ResizeObserver = undefined
/**
 * Count live animation loops: a loop holds exactly one outstanding frame, so a
 * mode switch that failed to tear the previous renderer down would leave two.
 */
let rafSeq = 0
const rafLive = new Set()
/** Frames waiting to run; `pumpFrames` executes them so `draw` really runs. */
const rafQueue = []
const rafStub = (fn) => {
  const id = ++rafSeq
  rafLive.add(id)
  rafQueue.push({ id, fn })
  return id
}
const cafStub = (id) => {
  rafLive.delete(id)
  const at = rafQueue.findIndex((entry) => entry.id === id)
  if (at >= 0) rafQueue.splice(at, 1)
}
/** Run pending animation frames, as the browser eventually would. */
const pumpFrames = (count = 2) => {
  for (let n = 0; n < count; n += 1) {
    for (const { id, fn } of rafQueue.splice(0)) {
      rafLive.delete(id)
      fn(1000 + n * 16.7)
    }
  }
}
globalThis.requestAnimationFrame = rafStub
globalThis.cancelAnimationFrame = cafStub
globalThis.window.requestAnimationFrame = rafStub
globalThis.window.cancelAnimationFrame = cafStub
/**
 * Slow timers (1–3 s) the plugin arms, captured only while `captureSlowTimers` is
 * set, so a test can fire the seat's waiting hint without sleeping. Short timers
 * (the harness's own `setTimeout(0)`) and the 4 s optimistic fallback pass through.
 */
const slowTimers = new Map()
let captureSlowTimers = false
let slowTimerSeq = 0
const realSetTimeout = globalThis.setTimeout
const realClearTimeout = globalThis.clearTimeout
globalThis.setTimeout = (fn, ms, ...rest) => {
  if (captureSlowTimers && ms >= 1000 && ms < 3000) {
    const id = { slow: ++slowTimerSeq }
    slowTimers.set(id, fn)
    return id
  }
  return realSetTimeout(fn, ms, ...rest)
}
globalThis.clearTimeout = (id) => {
  if (id !== null && typeof id === 'object' && id.slow !== undefined) { slowTimers.delete(id); return }
  realClearTimeout(id)
}
/** Fire every captured slow timer, as the two seconds passing would. */
const fireSlowTimers = () => { for (const [id, fn] of [...slowTimers]) { slowTimers.delete(id); fn() } }
/** The plugin persists its mode client-locally; give it a real store to hit. */
const storage = new Map()
globalThis.localStorage = {
  getItem: (key) => (storage.has(key) ? storage.get(key) : null),
  setItem: (key, value) => { storage.set(key, String(value)) },
  removeItem: (key) => { storage.delete(key) },
  clear: () => { storage.clear() },
}

let loadedId
let factoryRef

const require_ = (id) => {
  if (id === "@deepseek-ai/dsh-client-ui-primitives") return {SegmentedControl:"segmented-control", MenuGroup:"section", Input:"input", IconCheckOutlineRegular:"svg", IconCloseFillRegular:"svg", IconChevronDownOutlineRegular:"svg", IconAgentsOutlineRegular:"svg", Modal:"modal", Button:"button", MenuSurface:"menu-surface", IconDataOutlineRegular:"svg", IconChevronRightOutlineRegular:"svg"}
  if (id === 'react') return React
  if (id === 'react/jsx-runtime') return { jsx, jsxs }
  if (id === 'react-dom') return { createPortal: (children) => children }
  throw new Error(`unexpected require(${id})`)
}

new Function('window', 'document', fs.readFileSync(path.join(pluginDir, 'lib', 'client.js'), 'utf8'))(globalThis.window, globalThis.document)
const mod = factoryRef(require_)
const installedStyle = pluginStyles[0]
const currentCss = installedStyle.textContent
check('fresh load installs the model search styles', currentCss.includes('.tsl-searchRow .tsl-search'))
installedStyle.textContent = '.tsl-groupRow { display:flex }'
factoryRef(require_)
check('hot reload refreshes the original stylesheet without duplication',
  pluginStyles.length === 1 && installedStyle.textContent === currentCss)

check('loader id', loadedId === 'dsh-thinking-slider', String(loadedId))
check('exports apply + inject', typeof mod.apply === 'function' && Array.isArray(mod.inject), (mod.inject ?? []).join(','))
// Proven against real cordis by _tools/cordis-inject-proof.mjs: ctx.modelDirectories
// is a traceable proxy whose `.ctx` is rebound to THIS plugin, and directoryFor()
// reads `this.ctx.remote.session` through it.
check('declares the remote.session service the model directory reaches through us',
  mod.inject.includes('remote') && mod.inject.includes('remote.session'),
  mod.inject.join(', '))

// ---------------------------------------------------------------------------
// Fake composition
// ---------------------------------------------------------------------------
const registrations = []
const entryErrorListeners = new Set()
/** Priorities already claimed by earlier generations (a leaked registration). */
const claimed = new Set()
let duplicateStrikes = 0
/** Keys the plugin asked the slot registry to wait for. */
const injectedKeys = []

/** Cell key per SlotCore: single cells by priority, list cells by id. */
const cellOf = (options) =>
  options.name === 'conversation.input.model' ? `p:${String(options.priority)}` : `key:${String(options.key)}`

/** Slot declarations the harness serves, mirroring declaration lifecycles. */
const declaredSlots = new Set(['conversation.input.model', 'plugins.bundle.config'])
/** Pending `slots.inject` waits, by slot key. */
const injectWaits = new Map()

/** Declare a slot and notify waiters, as a parent entry's children table does. */
const declareSlot = (key) => {
  declaredSlots.add(key)
  for (const wait of [...(injectWaits.get(key) ?? [])]) wait.run()
}

/** Collapse a slot's declaration: the inject effects it installed are disposed. */
const collapseSlot = (key) => {
  declaredSlots.delete(key)
  for (const wait of [...(injectWaits.get(key) ?? [])]) wait.dispose()
}

const slots = {
  /**
   * Faithful SlotService.inject: runs synchronously when the declaration already
   * exists, otherwise waits for it, and runs again for every later declaration
   * lifetime (the previous one having been disposed first).
   */
  inject(key, callback) {
    injectedKeys.push(key)
    const wait = { active: null, stopped: false }
    wait.dispose = () => {
      if (wait.stopped) return
      wait.stopped = true
      wait.active?.()
      wait.active = null
    }
    wait.run = () => {
      if (wait.stopped) return
      wait.active?.()
      wait.active = null
      if (!declaredSlots.has(key)) return
      const dispose = callback()
      wait.active = typeof dispose === 'function' ? dispose : null
    }
    if (!injectWaits.has(key)) injectWaits.set(key, new Set())
    injectWaits.get(key).add(wait)
    wait.run()
    return () => {
      injectWaits.get(key)?.delete(wait)
      wait.dispose()
    }
  },
  register(options, component) {
    // SlotCore throws this when a parent entry's children table has not declared
    // the slot yet — the load-order race this plugin must never walk into.
    if (!declaredSlots.has(options.name)) {
      throw new Error(`slot "${options.name}" is not declared (a parent entry's children table must declare it)`)
    }
    // Mirror SlotCore: `single` refuses a taken priority, `keyed` a taken key.
    const cell = cellOf(options)
    if (claimed.has(cell)) {
      duplicateStrikes += 1
      throw new Error(`single slot "${options.name}" already has a registration at priority ${String(options.priority)} —register at a different priority to shadow it (lowest renders)`)
    }
    claimed.add(cell)
    const registration = { options, component }
    registrations.push(registration)
    return () => { claimed.delete(cell) }
  },
  onEntryError(fn) {
    entryErrorListeners.add(fn)
    return () => entryErrorListeners.delete(fn)
  },
}

/** Registrations of one slot name, in registration order. */
const regsOf = (name) => registrations.filter((entry) => entry.options.name === name)
const seatRegs = () => regsOf('conversation.input.model')
const rowRegs = () => regsOf('plugins.bundle.config')

const catalogue = [
  {
    id: 'tokenrhythm',
    name: 'tokenrhythm',
    models: [
      {
        id: 'glm-5.3',
        name: 'glm-5.3',
        reasoning: {
          defaultEffort: 'high',
          efforts: [
            { id: 'off', name: 'Off' },
            { id: 'low', name: 'Low' },
            { id: 'high', name: 'High' },
            { id: 'max', name: 'Max' },
          ],
        },
      },
      { id: 'plain-model', name: 'plain-model' },
    ],
  },
  { id: 'teds', name: 'teds', models: [{ id: 'deepseek-v4-pro', name: 'deepseek-v4-pro', reasoning: { efforts: [{ id: 'off', name: 'Off' }] } }] },
]

const snapshot = {
  status: 'ready',
  error: null,
  groups: catalogue,
  failures: [],
  current: { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'high' },
  pending: null,
  retainedEffort: undefined,
}

const calls = []
/** Every selection ever made — tests reset `calls`, the invariant must not. */
const allCalls = []
/** Set while a test wants the host to hold a selection in flight, as a slow host would. */
let holdSelect = false
/** Resolvers of held selections; a test releases them to let the host answer. */
const heldSelects = []
/** Whether a released selection echoes through the store at once (the projection frame). */
let echoSelection = true
const directory = {
  store: { subscribe: () => () => {}, getSnapshot: () => snapshot },
  load: async () => ({ groups: catalogue }),
  select: async (selection) => {
    calls.push(selection)
    allCalls.push(selection)
    // Mirror the host: the selection is `pending` from submission until it settles.
    snapshot.pending = selection
    snapshot.status = 'selecting'
    if (holdSelect) await new Promise((resolve) => { heldSelects.push(resolve) })
    // The host echoes an accepted selection back through the store; that echo is
    // what reconciles the seat's optimistic level.
    if (echoSelection) snapshot.current = { ...selection }
    snapshot.pending = null
    snapshot.status = 'ready'
    return { ok: true }
  },
}

/** The plugin's own derived scope, so a hot reload can be replayed. */
const makeScope = () => ({
  slots,
  sessions: { subagentAddress: () => undefined },
  modelDirectories: { directoryFor: () => directory },
  effect(fn) {
    return fn()
  },
})

let teardown = null
const loadPlugin = () => {
  teardown = null
  mod.apply({
    // `slots` sits on the plugin context; `inject` hands back the derived scope.
    slots,
    inject: (_deps, callback) => { teardown = callback(makeScope()) },
  })
}

loadPlugin()

check('waits for the composer seat and the plugin settings row',
  injectedKeys.includes('conversation.input.model') && injectedKeys.includes('plugins.bundle.config'),
  injectedKeys.join(', '))
check('registers exactly one seat', seatRegs().length === 1, String(seatRegs().length))
check('registers one settings row', rowRegs().length === 1, String(rowRegs().length))

check('does not extend global settings', !injectedKeys.some(key => key.startsWith('settings.')))
const modeRowReg = () => rowRegs().find((entry) => entry.options.key === 'dsh-thinking-slider')
const reg = seatRegs()[0]
check('shadows at priority -1', reg.options.priority === -1, String(reg.options.priority))

const face = reg.options.inject('session-1')
check('inject face shape', ['available', 'directory', 'load', 'select'].every((k) => k in face), Object.keys(face).join(','))

// ---------------------------------------------------------------------------
// DSH 0.2.2 owns reasoning-level declaration: Settings → Models edits
// `reasoningEfforts` per model and validates it against the protocol's allowed
// levels (Gemini accepts only minimal/low/medium/high). A plugin that writes that
// config itself both duplicates the field and can write a level the protocol
// rejects, so this plugin must not touch it again.
{
  const source = fs.readFileSync(path.join(pluginDir, 'lib', 'client.js'), 'utf8')
  for (const gone of ['configForms', 'fillProviderLevels', 'reasoningEfforts:']) {
    check(`the plugin no longer writes model config (${gone})`, !source.includes(gone))
  }
  check('the card no longer offers a level-fill button', !source.includes('tsl-fillApply'))
}

// ---------------------------------------------------------------------------
// Registration timing.
//
// `conversation.input.model` is declared by ui-conversation's composer bar, not
// by this plugin, so BOTH apply() orders are legal. A profile that applies this
// plugin first used to hit an eager register() and die with
// `slot "conversation.input.model" is not declared`, losing the seat entirely.
// ---------------------------------------------------------------------------
{
  // Drop earlier generations' waits so these counts are exact.
  injectWaits.clear()
  collapseSlot('conversation.input.model')
  const before = seatRegs().length
  const diagnosticsBefore = (globalThis.__dshThinkingSlider?.diagnostics ?? []).length
  loadPlugin()
  const raised = (globalThis.__dshThinkingSlider?.diagnostics ?? []).slice(diagnosticsBefore)
  check('apply registers nothing while the seat slot is undeclared',
    seatRegs().length === before, `registration attempts added=${seatRegs().length - before}`)
  check('apply raises no "not declared" error',
    !raised.some((entry) => /not declared/i.test(JSON.stringify(entry))),
    JSON.stringify(raised).slice(0, 160))

  declareSlot('conversation.input.model')
  check('the seat mounts once the declaration arrives',
    seatRegs().length === before + 1, `added=${seatRegs().length - before}`)
}

// ---------------------------------------------------------------------------
// Render harness
// ---------------------------------------------------------------------------
const TRACK_RECT = { left: 100, top: 400, right: 420, bottom: 430, width: 320, height: 30 }
/** Errors a class boundary absorbed during the current render pass. */
const boundaryCatches = []
/** Class instances survive across renders, as React's do. */
const classInstances = new Map()
const elementOf = (type, props, path) => {
  let element = nodeCache.get(path)
  if (element === undefined || element.type !== type) {
    element = { type, path, bound: 0, clears: 0 }
    element.getBoundingClientRect = () => {
      const className = String(element.props?.className ?? '')
      if (className.includes('tsl-trackWrap')) return TRACK_RECT
      return { left: 0, top: 0, right: 320, bottom: 600, width: 320, height: 600 }
    }
    nodeCache.set(path, element)
  }
  element.props = props
  element.ref = props.ref
  liveNodes.add(path)
  if (props.ref !== null && typeof props.ref === 'object') props.ref.current = element
  else if (typeof props.ref === 'function') props.ref(element)
  return element
}

const expand = (node, path = 'r') => {
  if (node === null || node === undefined || typeof node !== 'object') return node
  if (Array.isArray(node)) return node.map((child, index) => expand(child, `${path}.${index}`))
  const { type, props = {} } = node
  if (type === undefined) return node
  if (typeof type === 'function') {
    if (typeof type.prototype?.render === 'function') {
      // React keeps a class instance alive across renders at the same position;
      // state (crucially an error boundary's) must survive, or a retry cannot be
      // distinguished from a fresh mount.
      let instance = classInstances.get(type)
      if (instance === undefined) {
        instance = new type(props)
        classInstances.set(type, instance)
      }
      instance.props = props
      if (instance.state === undefined) instance.state = {}
      try {
        const rendered = expand(instance.render(), `${path}:${type.name}`)
        instance.componentDidUpdate?.()
        return rendered
      } catch (error) {
        if (typeof type.getDerivedStateFromError !== 'function') throw error
        boundaryCatches.push(error)
        instance.state = { ...instance.state, ...type.getDerivedStateFromError(error) }
        const fallback = expand(instance.render(), `${path}:${type.name}`)
        instance.componentDidCatch?.(error, { componentStack: '' })
        return fallback
      }
    }
    return expand(type(props), path)
  }
  if (type === React.Fragment) return expand(props.children, path)
  return elementOf(type, { ...props, children: expand(props.children, `${path}/${String(type)}`) }, path)
}

/**
 * One render pass, repeated while a commit-phase state write (a callback ref)
 * asks for another —that is how React reacts to `ref={setNode}`.
 */
const renderSeat = (props = {}) => {
  let tree = null
  for (let pass = 0; pass < 8; pass += 1) {
    hookCursor = 0
    stateDirty = false
    tree = expand(reg.component({ ...face, modelText: key => key, locked: false, ...props }))
    flushEffects()
    pumpFrames(2)
    pruneUnmounted()
    if (!stateDirty) break
  }
  return tree
}

const collect = (node, out = []) => {
  if (node === null || node === undefined || typeof node === 'boolean') return out
  if (Array.isArray(node)) { for (const child of node) collect(child, out); return out }
  if (typeof node === 'object' && node.props !== undefined) {
    out.push(node)
    collect(node.props.children, out)
  }
  return out
}

const byClass = (nodes, className) =>
  nodes.filter((n) => String(n.props?.className ?? '').split(' ').includes(className))

/**
 * Guard the jsx(el, props, key) call shape: passing a children array as the
 * third argument silently renders nothing in React (it lands in `key`).
 */
const misArityLeaf = (nodes) => nodes.filter((n) => n.key !== undefined && typeof n.key !== 'string' && typeof n.key !== 'number')

const textOf = (node) => {
  if (node === null || node === undefined) return ''
  if (typeof node === 'string' || typeof node === 'number') return String(node)
  if (Array.isArray(node)) return node.map(textOf).join('')
  if (typeof node === 'object' && node.props !== undefined) return textOf(node.props.children)
  return ''
}

const goGroup = {id:"dsh-opencode-go", name:"Go", models:[{id:"example-go", reasoning:{efforts:catalogue[0].models[0].reasoning.efforts}}]}
// An unspecified default is distinct from the first concrete effort.
{
  snapshot.groups = [goGroup]
  snapshot.current = {provider:'dsh-opencode-go', model:'example-go'}
  const level = () => textOf(byClass(collect(renderSeat()), 'tsl-triggerLevel')[0])
  check('provider default appears before selection', level() === 'effort.providerDefault')
  byClass(collect(renderSeat()), 'tsl-trigger')[0].props.onClick()
  const key = async key => {
    byClass(collect(renderSeat()), 'tsl-trackWrap')[0].props.onKeyDown({key, preventDefault(){}})
    await new Promise(resolve => setTimeout(resolve, 0))
  }
  await key('End')
  check('explicit max works after the default', level() === 'Max')
  await key('Home')
  check('provider default removes the override', !('reasoningEffort' in calls.at(-1)))
  resetRender()
  check('provider default survives reopening', level() === 'effort.providerDefault')
  snapshot.groups = catalogue
  snapshot.current = {provider:'tokenrhythm',model:'glm-5.3',reasoningEffort:'high'}
  calls.length = 0
  resetRender()
}

// --- closed state -----------------------------------------------------------
let view = collect(renderSeat())
let trigger = byClass(view, 'tsl-trigger')[0]
check('renders the composer trigger', trigger !== undefined)
check('trigger reads "model 路 level"', textOf(trigger).includes('glm-5.3') && textOf(trigger).includes('High'), JSON.stringify(textOf(trigger)))
check('trigger is enabled', trigger?.props.disabled === false)
check('no slider rail while closed', byClass(view, 'tsl-trackWrap').length === 0)

// --- open the card ----------------------------------------------------------
trigger.props.onClick()
view = collect(renderSeat())
const card = byClass(view, 'tsl-card')[0]
check('clicking the trigger opens the card', card !== undefined)
check('card is a labelled group', card?.props.role === 'group')
check("no effort heading or reset", !byClass(view,"tsl-level").length && !byClass(view,"tsl-reset").length)
check('card shows the model row', textOf(byClass(view, 'tsl-modelRow')[0]) === 'glm-5.3', textOf(byClass(view, 'tsl-modelRow')[0]))

const rail = byClass(view, 'tsl-trackWrap')[0]
check('slider exposes a11y state', rail?.props.role === 'slider' && rail?.props['aria-valuemax'] === 3 && rail?.props['aria-valuenow'] === 2,
  `role=${rail?.props.role} max=${rail?.props['aria-valuemax']} now=${rail?.props['aria-valuenow']}`)
check('one tick per level', byClass(view, 'tsl-tick').length === 4, String(byClass(view, 'tsl-tick').length))
check('one scale label per level', byClass(view, 'tsl-scaleItem').length === 4)

const fill = byClass(view, 'tsl-fill')[0]
check('fill ends exactly under the knob centre (single geometry)',
  fill?.props.style?.width === byClass(view, 'tsl-thumb')[0]?.props.style?.left,
  `fill=${fill?.props.style?.width} thumb=${byClass(view, 'tsl-thumb')[0]?.props.style?.left}`)
check('the active tick sits under the knob (shared geometry)',
  byClass(view, 'tsl-tick')[2]?.props.style?.left === byClass(view, 'tsl-thumb')[0]?.props.style?.left,
  `tick[2]=${byClass(view, 'tsl-tick')[2]?.props.style?.left} thumb=${byClass(view, 'tsl-thumb')[0]?.props.style?.left}`)

// --- drag to the far right --------------------------------------------------
rail.props.onPointerDown({ preventDefault() {}, currentTarget: { setPointerCapture() {} }, clientX: 419, pointerId: 1 })
rail.props.onPointerUp({ clientX: 419 })
await new Promise((resolve) => setTimeout(resolve, 0))
check('dragging to the end commits Max', calls.at(-1)?.reasoningEffort === 'max', JSON.stringify(calls.at(-1) ?? null))

// --- keyboard ---------------------------------------------------------------
calls.length = 0
rail.props.onKeyDown({ key: 'ArrowLeft', preventDefault() {} })
await new Promise((resolve) => setTimeout(resolve, 0))
check('ArrowLeft commits the previous level', calls.at(-1)?.reasoningEffort === 'low', JSON.stringify(calls.at(-1) ?? null))
// The app re-renders after a commit; that render is what reconciles the
// optimistic level against the echoed one.
collect(renderSeat())

// --- a commit shows the new level before the host answers ------------------
{
  snapshot.current = { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'off' }
  resetRender()
  // The gate must be installed BEFORE the commit, so this really is a host that
  // has not answered yet.
  const never = async () => new Promise(() => {})
  let slowView = collect(renderSeat({ select: never }))
  byClass(slowView, 'tsl-trigger')[0].props.onClick()
  slowView = collect(renderSeat({ select: never }))
  const slowRail = byClass(slowView, 'tsl-trackWrap')[0]
  slowRail.props.onPointerDown({ preventDefault() {}, currentTarget: { setPointerCapture() {} }, clientX: 419, pointerId: 1 })
  slowRail.props.onPointerUp({ clientX: 419 })
  await new Promise((resolve) => setTimeout(resolve, 0))
  slowView = collect(renderSeat({ select: never }))
  check('a commit shows the new level without waiting for the host',
    textOf(byClass(slowView, "tsl-triggerLevel")[0]) === 'Max',
    `level=${textOf(byClass(slowView, "tsl-triggerLevel")[0])}`)
}

// Re-open the card for the checks below, which read the rail's look and geometry.
snapshot.current = { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'high' }
resetRender()
collect(renderSeat())
byClass(collect(renderSeat()), 'tsl-trigger')[0].props.onClick()
collect(renderSeat())

snapshot.current = { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'max' }
let maxView = collect(renderSeat())
snapshot.current = { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'off' }
let offView = collect(renderSeat())
const offFill = byClass(offView, 'tsl-fill')[0]
check('off rail is dimmed rather than glowing', offFill?.props.style?.opacity === 0.45, String(offFill?.props.style?.opacity))
check('off knob still sits flush at the left cap', offFill?.props.style?.width === byClass(offView, 'tsl-thumb')[0]?.props.style?.left,
  `fill=${offFill?.props.style?.width} thumb=${byClass(offView, 'tsl-thumb')[0]?.props.style?.left}`)
const maxFill = byClass(maxView, 'tsl-fill')[0]
check('max knob sits flush at the right cap', maxFill?.props.style?.width === byClass(maxView, 'tsl-thumb')[0]?.props.style?.left,
  `fill=${maxFill?.props.style?.width} thumb=${byClass(maxView, 'tsl-thumb')[0]?.props.style?.left}`)

// --- model pane -------------------------------------------------------------
snapshot.current = { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'high' }
view = collect(renderSeat())
byClass(view, 'tsl-modelRow')[0].props.onClick()
view = collect(renderSeat())
const items = byClass(view, 'tsl-item')
check('all providers are visible', view.filter(n => n.type === 'section').length === 2 && items.length === 3)
check('small catalogs omit search', !view.some(n => n.props.role === 'searchbox'))
check('every model reserves a check slot', byClass(view,'tsl-check').length === items.length)
check('only current model checked', items.map(n => n.props['aria-checked']).join() === 'true,false,false')
check('one dot per effort', items.map(n => byClass(collect(n),'tsl-rampDot').length).join() === '4,0,1')
check('dots precede check', items.every(n => n.props.children.at(-2).props.className === 'tsl-ramp' && n.props.children.at(-1).props.className === 'tsl-check'))
check('tooltip lists levels', items[0].props.title.includes('Off') && items[0].props.title.includes('Max'))
snapshot.groups = [...catalogue, { id: 'deepseek-official', name: 'DeepSeek API', models: [
  { id: 'example', name: 'Example', reasoning: { defaultEffort: 'high', efforts: [{id:'off'}, {id:'high'}] } },
  { id: 'second', name: 'Second' },
]}]
view = collect(renderSeat())
const search = view.find(n => n.props.role === 'searchbox')
check('search appears above four models', !!search)
check('official provider first, dots match available slider stops', byClass(collect(byClass(view,'tsl-item')[0]),'tsl-rampDot').length === 1)
search.props.onChange({target:{value:'exmp'}})
view = collect(renderSeat())
check('DSH fuzzy search narrows the list', byClass(view,'tsl-item').length === 1 && textOf(byClass(view,'tsl-item')[0]).includes('Example'))
search.props.onChange({target:{value:''}})
snapshot.groups = catalogue
view = collect(renderSeat())
calls.length = 0
byClass(view,'tsl-item')[2].props.onClick()
await new Promise((resolve) => setTimeout(resolve, 0))
check('picking a model selects that provider/model', calls.at(-1)?.provider === 'teds' && calls.at(-1)?.model === 'deepseek-v4-pro', JSON.stringify(calls.at(-1) ?? null))
check('picking a model carries its default level', 'reasoningEffort' in (calls.at(-1) ?? {}) === false, JSON.stringify(calls.at(-1) ?? null))

// --- in-flight feedback waits, then the target state lands in one render ---------
//
// A selection normally lands within a frame or two. Drawing the pending state
// for that long — the trigger's "…", the picker losing its highlight, the rail
// dimming — reads as a flash, not feedback; and the pane handoff used to paint the
// re-enabled picker, or the old model inside the new pane, on the way. The seat
// now keeps its pre-click look for the waiting delay and lands the accepted model
// and the effort pane in one render.
{
  snapshot.current = { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'high' }
  resetRender()
  byClass(collect(renderSeat()), 'tsl-trigger')[0].props.onClick()
  byClass(collect(renderSeat()), 'tsl-modelRow')[0].props.onClick()
  view = collect(renderSeat())
  check('a disabled picker row keeps its highlight (no :enabled gate)',
    !currentCss.includes('[data-highlighted]:enabled') && currentCss.includes('.tsl-item[data-highlighted],'))

  // Hold the pick in flight, as a slow host would.
  holdSelect = true
  captureSlowTimers = true
  calls.length = 0
  byClass(view, 'tsl-item')[2].props.onClick()
  await new Promise((resolve) => setTimeout(resolve, 0))
  view = collect(renderSeat())
  check('the held pick is in flight', snapshot.pending?.model === 'deepseek-v4-pro', JSON.stringify(snapshot.pending))
  check('the picker stays put while the host is silent',
    byClass(view, 'tsl-item').length === 3 && byClass(view, 'tsl-modelRow').length === 0)
  check('the trigger keeps the real level, not "…", before the delay',
    textOf(byClass(view, 'tsl-triggerLevel')[0]) === 'High', textOf(byClass(view, 'tsl-triggerLevel')[0]))
  check('picker rows block at once (no double submit)', byClass(view, 'tsl-item').every((n) => n.props.disabled === true))
  check('the trigger announces busy to assistive tech at once', byClass(view, 'tsl-trigger')[0].props['aria-busy'] === true)

  // Two seconds pass: now the seat admits it is waiting.
  fireSlowTimers()
  view = collect(renderSeat())
  check('after the delay the trigger shows it is waiting',
    textOf(byClass(view, 'tsl-triggerLevel')[0]) === '…', textOf(byClass(view, 'tsl-triggerLevel')[0]))

  // The host answers: the effort pane and the accepted model land together.
  holdSelect = false
  captureSlowTimers = false
  for (const release of heldSelects.splice(0)) release()
  await new Promise((resolve) => setTimeout(resolve, 0))
  view = collect(renderSeat())
  check('a settled pick lands on the effort pane with the new model in one render',
    byClass(view, 'tsl-item').length === 0 && textOf(byClass(view, 'tsl-modelRow')[0]) === 'deepseek-v4-pro',
    `items=${byClass(view, 'tsl-item').length} row=${textOf(byClass(view, 'tsl-modelRow')[0])}`)
  check('the trigger names the new model', textOf(byClass(view, 'tsl-trigger')[0]).includes('deepseek-v4-pro'), textOf(byClass(view, 'tsl-trigger')[0]))
  check('the waiting hint resolves to the provider default', textOf(byClass(view, 'tsl-triggerLevel')[0]) === 'effort.providerDefault', textOf(byClass(view, 'tsl-triggerLevel')[0]))
}

// The projection frame can land after the RPC. The accepted selection stands in
// for the store until it does, so the new pane never shows the old model.
{
  snapshot.current = { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'high' }
  resetRender()
  byClass(collect(renderSeat()), 'tsl-trigger')[0].props.onClick()
  byClass(collect(renderSeat()), 'tsl-modelRow')[0].props.onClick()
  view = collect(renderSeat())
  holdSelect = true
  echoSelection = false          // the RPC resolves; the projection frame is late
  byClass(view, 'tsl-item')[2].props.onClick()
  await new Promise((resolve) => setTimeout(resolve, 0))
  for (const release of heldSelects.splice(0)) release()
  await new Promise((resolve) => setTimeout(resolve, 0))
  view = collect(renderSeat())
  check('a late projection echo does not show the old model in the new pane',
    textOf(byClass(view, 'tsl-modelRow')[0]) === 'deepseek-v4-pro' && snapshot.current.model === 'glm-5.3',
    `row=${textOf(byClass(view, 'tsl-modelRow')[0])} store=${snapshot.current.model}`)
  // The echo lands: the store supersedes the stand-in.
  snapshot.current = { provider: 'teds', model: 'deepseek-v4-pro' }
  view = collect(renderSeat())
  check('the projection echo supersedes the stand-in', textOf(byClass(view, 'tsl-modelRow')[0]) === 'deepseek-v4-pro')
  echoSelection = true
  holdSelect = false
}

// The rail too: a held commit ignores drags at once but dims only after the delay.
{
  snapshot.current = { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'high' }
  resetRender()
  const teamProps = {
    useSession: (read) => read({ subagent: null }),
    useSessions: (read) => read({ byId: {} }),
    useProjection: (key) => key === 'agentTeam' ? { enabled: false } : { lastUsed: null },
    translate: (key, args) => args?.message ?? key,
    saveTeam: async () => ({ ok: true }),
  }
  byClass(collect(renderSeat(teamProps)), 'tsl-trigger')[0].props.onClick()
  view = collect(renderSeat(teamProps))
  const railOf = (nodes) => byClass(nodes, 'tsl-trackWrap')[0]
  holdSelect = true
  captureSlowTimers = true
  railOf(view).props.onPointerDown({ preventDefault() {}, currentTarget: { setPointerCapture() {} }, clientX: 419, pointerId: 1 })
  railOf(view).props.onPointerUp({ clientX: 419 })
  await new Promise((resolve) => setTimeout(resolve, 0))
  view = collect(renderSeat(teamProps))
  check('a held commit shows the chosen level at once (the target, not an intermediate state)',
    textOf(byClass(view, 'tsl-triggerLevel')[0]) === 'Max', textOf(byClass(view, 'tsl-triggerLevel')[0]))
  check('the rail ignores drags at once but does not dim before the delay',
    railOf(view).props['aria-disabled'] === true && railOf(view).props['data-inert'] === false,
    `aria=${railOf(view).props['aria-disabled']} data-inert=${railOf(view).props['data-inert']}`)
  check('the model row and team toggle stay enabled before the delay',
    byClass(view, 'tsl-modelRow')[0].props.disabled === false && byClass(view, 'tsl-team')[0]?.props.disabled === false,
    `row=${byClass(view, 'tsl-modelRow')[0].props.disabled} team=${byClass(view, 'tsl-team')[0]?.props.disabled}`)
  fireSlowTimers()
  view = collect(renderSeat(teamProps))
  check('after the delay the rail dims', railOf(view).props['data-inert'] === true, String(railOf(view).props['data-inert']))
  holdSelect = false
  captureSlowTimers = false
  for (const release of heldSelects.splice(0)) release()
  await new Promise((resolve) => setTimeout(resolve, 0))
}
// --- a model with no reasoning levels ---------------------------------------
snapshot.current = { provider: 'tokenrhythm', model: 'plain-model' }
const plain = collect(renderSeat())
const plainRail = byClass(plain, 'tsl-trackWrap')[0]
check('no-effort model renders no rail after opening', plainRail === undefined)
if (plainRail !== undefined) {
  // Should a rail ever appear here, drive it: the invariant below then reports
  // the level this model would be asked for, which the host refuses.
  plainRail.props.onPointerDown({ preventDefault() {}, currentTarget: { setPointerCapture() {} }, clientX: 419, pointerId: 1 })
  plainRail.props.onPointerUp({ clientX: 419 })
  await new Promise((resolve) => setTimeout(resolve, 0))
}
const plainTrigger = byClass(collect(renderSeat()), 'tsl-trigger')[0]
check('no-effort trigger omits the level segment', !textOf(plainTrigger).includes('路'), JSON.stringify(textOf(plainTrigger)))

// --- stability: a throwing directory must not escape the component ----------
snapshot.current = { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'high' }
const originalGroups = snapshot.groups
snapshot.groups = null
let threw = null
let fallbackView = null
try {
  fallbackView = collect(renderSeat())
} catch (error) {
  threw = error
}
check('a broken snapshot does not throw out of the seat', threw === null, threw === null ? '' : String(threw))
snapshot.groups = originalGroups

// A directory whose getSnapshot throws is caught by the boundary.
const explodingDirectory = { store: { subscribe: () => () => {}, getSnapshot: () => { throw new Error('boom') } }, load: async () => {}, select: async () => ({ ok: true }) }
const explodingFace = { available: true, directory: explodingDirectory.store, load: () => {}, select: explodingDirectory.select }
let boundaryError = null
let boundaryView = null
boundaryCatches.length = 0
const originalError = console.error
console.error = () => {}
try {
  boundaryView = collect(renderSeat(explodingFace))
} catch (error) {
  boundaryError = error
} finally {
  console.error = originalError
}
check('a throwing directory is caught by the seat boundary', boundaryError === null, boundaryError === null ? '' : String(boundaryError))
check('the boundary actually absorbed the crash', boundaryCatches.length === 1, String(boundaryCatches.length))
check('the boundary renders a fallback instead of nothing', byClass(boundaryView ?? [], 'tsl-fallback').length === 1)

// ---------------------------------------------------------------------------
// Rail modes: official hands the composer back, energy binds its own renderer
// ---------------------------------------------------------------------------
{
  const row = modeRowReg()
  const modeView = collect(expand(row.component({})))
  const selector = modeView.find(node => node.type === 'segmented-control').props
  check('the native settings control offers every mode',
    selector.options.map(option => option.value).join(',') === 'official,plain,particle,energy')
  check('the active mode is linked to its hint', modeView.some(node =>
    node.props.role === 'tabpanel' && node.props.id === selector.id + '-' + selector.value + '-panel'))
  check('the settings row defaults to plain', selector.value === 'plain')

  // The directory must be fetched once per session, not once per render: the
  // slot entry rebuilds `load` every pass, so an effect keyed on it re-fetches
  // on every composer re-render — a network round-trip per reasoning-level change.
  {
    snapshot.current = { provider: 'tokenrhythm', model: 'glm-5.3', reasoningEffort: 'high' }
    resetRender()
    let loads = 0
    // A FRESH function each render, because that is what the slot entry hands
    // down: reusing one reference would hide the bug this asserts against.
    const makeLoad = () => () => { loads += 1 }
    collect(renderSeat({ load: makeLoad() }))
    const afterFirst = loads
    for (let pass = 0; pass < 5; pass += 1) collect(renderSeat({ load: makeLoad() }))
    check('the model directory loads once, not on every render',
      afterFirst === 1 && loads === afterFirst, `first=${afterFirst} afterSixRenders=${loads}`)

    // A fresh session must load again.
    const otherDirectory = { subscribe: () => () => {}, getSnapshot: () => snapshot }
    const beforeSessionChange = loads
    collect(renderSeat({ load: makeLoad(), directory: otherDirectory }))
    check('a different session loads its own directory',
      loads === beforeSessionChange + 1, `before=${beforeSessionChange} after=${loads}`)
    resetRender()
  }

  const originalSetItem = globalThis.localStorage.setItem
  globalThis.localStorage.setItem = () => { throw new Error('storage unavailable') }
  selector.onChange('particle')
  check('storage failure is visible', collect(expand(row.component({}))).some(n => n.props.role === 'alert'))
  globalThis.localStorage.setItem = originalSetItem
  selector.onChange('plain')
  check('success clears storage failure', !collect(expand(row.component({}))).some(n => n.props.role === 'alert'))

  // Switching to 官方 must give the composer back to the shipped selector.
  const claimedBefore = claimed.has('p:-1')
  selector.onChange('official')
  check('choosing 官方 releases the composer seat', seatRegs().at(-1) !== undefined && !claimed.has('p:-1'),
    `claimed -1 before=${String(claimedBefore)} after=${String(claimed.has('p:-1'))}`)
  check('choosing 官方 persists the mode', storage.get('dsh-thinking-slider:mode') === 'official',
    String(storage.get('dsh-thinking-slider:mode')))

  // And switching back must reclaim it. Asserted as "a registration happened
  // and the shadowing priority is held again": earlier tests leave leaked
  // generations subscribed, so an exact count is not meaningful here.
  const seatsBefore = seatRegs().length
  selector.onChange('particle')
  check('switching back reclaims the composer seat',
    seatRegs().length > seatsBefore && claimed.has('p:-1'),
    `before=${seatsBefore} after=${seatRegs().length} holds -1=${String(claimed.has('p:-1'))}`)
}

// A re-declaration must not resurrect the seat while the mode is `official`.
{
  const modeRow = modeRowReg()
  collect(expand(modeRow.component({}))).find(node => node.type === 'segmented-control').props.onChange('official')
  const afterOfficial = seatRegs().length
  collapseSlot('conversation.input.model')
  declareSlot('conversation.input.model')
  check('official mode does not mount on a fresh declaration',
    seatRegs().length === afterOfficial, `added=${seatRegs().length - afterOfficial}`)

  // Back to particle: the live declaration must mount again.
  collect(expand(modeRowReg().component({}))).find(node => node.type === 'segmented-control').props.onChange('particle')
  check('returning to particle mounts on the live declaration',
    seatRegs().length === afterOfficial + 1 && claimed.has('p:-1'),
    `added=${seatRegs().length - afterOfficial} holds -1=${String(claimed.has('p:-1'))}`)
}


// The failure the user actually hit: a TRANSIENT render error must not park the
// fallback in the composer forever.
{
  let failNext = true
  const flakyDirectory = {
    store: {
      subscribe: () => () => {},
      getSnapshot: () => {
        if (failNext) { failNext = false; throw new Error('catalog reloading') }
        return snapshot
      },
    },
    load: async () => ({ groups: catalogue }),
    select: async () => ({ ok: true }),
  }
  const flakyFace = { available: true, directory: flakyDirectory.store, load: () => {}, select: flakyDirectory.select }
  const quiet = console.error
  console.error = () => {}
  classInstances.clear()                        // isolate this scenario
  boundaryCatches.length = 0
  const first = collect(renderSeat(flakyFace))
  check('a transient failure shows the fallback', byClass(first, 'tsl-fallback').length === 1)

  const retry = byClass(first, 'tsl-fallbackRetry')[0]
  check('the fallback offers a 閲嶈瘯 control', retry !== undefined)
  check('the fallback is not a dead end (it keeps an auto-retry timer)',
    [...classInstances.values()].some((instance) => instance.timer !== null && instance.timer !== undefined))
  retry?.props.onClick()
  const second = collect(renderSeat(flakyFace))
  console.error = quiet

  check('the seat recovers after a retry (boundary is not sticky)', byClass(second, 'tsl-fallback').length === 0,
    `fallback=${byClass(second, 'tsl-fallback').length}`)
  check('the recovered seat renders the trigger again', byClass(second, 'tsl-trigger').length === 1)
}

check('a seat-render crash is published to the diagnostic channel', (() => {
  const diagnostics = globalThis.__dshThinkingSlider?.diagnostics ?? []
  return diagnostics.some((entry) => entry.phase === 'seat-render')
})(), (globalThis.__dshThinkingSlider?.diagnostics ?? []).map((d) => d.phase).join(','))

// ---------------------------------------------------------------------------
// Stability: the failures that made the seat vanish in the real app
// ---------------------------------------------------------------------------
check('a hot reload disposes the previous registration', (() => {
  const before = seatRegs().length
  teardown?.()
  loadPlugin()
  return seatRegs().length === before + 1
})(), `registrations=${seatRegs().length}, duplicate strikes=${duplicateStrikes}`)

// A predecessor that never ran its disposer (the real leak) must not be fatal.
check('a leaked registration is stepped over, not fatal', (() => {
  const before = seatRegs().length
  loadPlugin()                       // no teardown: simulates the leaked generation
  const latest = seatRegs().at(-1)
  return seatRegs().length === before + 1 && duplicateStrikes >= 1 && latest.options.priority < -1
})(), `priority=${seatRegs().at(-1)?.options.priority}, duplicate strikes=${duplicateStrikes}`)

// The newest generation must still be the one rendered (lowest priority wins).
check('the newest generation holds the lowest priority', (() => {
  const priorities = seatRegs().map((r) => r.options.priority)
  return priorities.at(-1) === Math.min(...priorities)
})(), seatRegs().map((r) => r.options.priority).join(' > '))

// A throwing directory must degrade, never retire the entry.
check('a throwing directory degrades the face instead of throwing', (() => {
  const exploding = {
    inject: (_deps, callback) => callback({
      slots,
      sessions: { subagentAddress: () => undefined },
      modelDirectories: { directoryFor: () => { throw new Error('session resolved no scope') } },
      effect: (fn) => fn(),
    }),
  }
  const errors = seatRegs().length
  mod.apply(exploding)
  const newest = seatRegs().at(-1)
  let face = null
  try {
    face = newest.options.inject('session-x')
  } catch {
    return false
  }
  void errors
  return face !== null && face.available === false && typeof face.select === 'function'
})())

// An abdicated entry must be put back so the seat returns by itself.
// Isolate one live generation so the assertion is exact.
entryErrorListeners.clear()
loadPlugin()
check('an abdicated seat re-registers itself', (() => {
  const before = seatRegs().length
  for (const listener of entryErrorListeners) {
    listener('conversation.input.model', seatRegs().at(-1), new Error('render blew up'), { abdicated: true })
  }
  return seatRegs().length === before + 1
})(), `registrations=${seatRegs().length}, listeners=${entryErrorListeners.size}`)

check('an abdication of a different seat is ignored', (() => {
  const before = seatRegs().length
  for (const listener of entryErrorListeners) {
    listener('some.other.slot', seatRegs().at(-1), new Error('x'), { abdicated: true })
  }
  return seatRegs().length === before
})())


check('a non-abdicating crash report does not churn the seat', (() => {
  const before = seatRegs().length
  for (const listener of entryErrorListeners) {
    listener('conversation.input.model', seatRegs().at(-1), new Error('chain declined'), { abdicated: false })
  }
  return seatRegs().length === before
})())

check('diagnostics are published for DevTools', Array.isArray(globalThis.__dshThinkingSlider?.diagnostics) && globalThis.__dshThinkingSlider.diagnostics.length >= 1,
  String(globalThis.__dshThinkingSlider?.diagnostics?.length ?? 0))

check('apply never throws even on a broken composition', (() => {
  try {
    mod.apply({ inject: () => { throw new Error('no services at all') } })
    return true
  } catch {
    return false
  }
})())

// ---------------------------------------------------------------------------
// Invariant: never ask the host for a level the model does not report.
//
// The Host validates an explicit effort against the model's supported levels and
// throws UNSUPPORTED_REASONING_EFFORT ("... does not support reasoning effort
// ...") instead of clamping. A fallback that invents levels for a model that
// declares none therefore turns every pick into a visible error, which is why
// DSH reports no selectable levels at all for such a model.
// ---------------------------------------------------------------------------
{
  const effortsFor = (provider, modelId) => {
    const route = [...catalogue,goGroup].find((entry) => entry.id === provider)
    const model = route?.models?.find((entry) => entry.id === modelId)
    return model?.reasoning?.efforts
  }
  const offenders = allCalls.filter((call) => {
    if (call.reasoningEffort === undefined) return false
    const efforts = effortsFor(call.provider, call.model)
    if (!Array.isArray(efforts)) return true
    return !efforts.some((level) => level?.id === call.reasoningEffort)
  })
  check('every requested level is one the model actually reports',
    offenders.length === 0, JSON.stringify(offenders.slice(0, 2)))
  check('the invariant actually observed level requests',
    allCalls.some((call) => call.reasoningEffort !== undefined), String(allCalls.length))
}

// Exercise the real SVG toggle and confirmation through the registered seat.
{
  resetRender()
  const writes = []
  let enabled = false
  let lastUsed = null
  let reject = false
  const props = {
    useSession: read => read({ subagent: null }),
    useSessions: read => read({ byId: {} }),
    useProjection: key => key === 'agentTeam' ? { enabled } : { lastUsed },
    translate: (key, args) => args?.message ?? key,
    saveTeam: async value => {
      writes.push(value)
      if (reject) return { ok: false, error: { message: 'save denied' } }
      enabled = value
      return { ok: true }
    },
  }
  const ui = extra => collect(renderSeat({ ...props, ...extra }))
  const team = extra => byClass(ui(extra), 'tsl-team')[0]
  byClass(ui(), 'tsl-trigger')[0].props.onClick()
  check('menu uses the DSH model material', ui().some(n => n.type === 'menu-surface' && n.props['data-model-menu'] === ''))
  check('addressed subagent has no toggle', !team({useSession: () => true}))
  check('listed subagent has no toggle', !team({useSessions: () => true}))
  check('missing projection has no toggle', !team({useProjection: () => undefined}))
  check('session lock blocks the toggle', team({locked: true}).props.disabled)
  team().props.onClick()
  await Promise.resolve()
  check('enabled reflects the host projection', team().props['aria-pressed'] && writes.length === 1)
  lastUsed = {}
  team().props.onClick()
  const dialog = ui().find(n => n.type === 'modal')
  check('an active conversation asks before disabling', dialog && writes.length === 1)
  dialog.props.onClose()
  check('cancel preserves collaboration', team().props['aria-pressed'] && writes.length === 1)
  lastUsed = null
  reject = true
  team().props.onClick()
  await Promise.resolve()
  check('failed write reports the error and preserves the saved state', team().props['aria-pressed'] && textOf(byClass(ui(), 'tsl-failure')[0]) === 'save denied')
  reject = false
  team().props.onClick()
  await Promise.resolve()
  check('unused session can disable immediately', team().props['aria-pressed'] === false)
}

const failed = checks.filter((c) => !c.ok)
console.log(failed.length === 0 ? `\nALL ${checks.length} CHECKS PASSED` : `\n${failed.length}/${checks.length} CHECK(S) FAILED`)
process.exit(failed.length === 0 ? 0 : 1)
