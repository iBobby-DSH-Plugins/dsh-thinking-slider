import {TextSearchIndex} from '@deepseek-ai/dsh-util-text-search'
import React, {useLayoutEffect, useMemo, useRef, useState} from 'react'
import {IconCheckOutlineRegular, IconCloseFillRegular, Input, MenuGroup, observeStickyMenuGroups} from '@deepseek-ai/dsh-client-ui-primitives'

interface Reasoning {
  efforts: {id: string; name?: string}[]
  defaultEffort?: string
}
interface Model { id: string; name?: string; description?: string; reasoning?: Reasoning }
interface Group { id: string; name: string; models: readonly Model[] }
interface Props {
  groups: Group[]
  current: {provider: string; model: string} | null
  busy: boolean
  choose: (group: Group, model: Model) => void
  t: (key: string) => string
}

export function visibleEfforts(provider: string, reasoning?: Reasoning) {
  const levels = reasoning?.efforts ?? []
  if (!['deepseek-account', 'deepseek-official'].includes(provider)) return levels
  return levels.filter(level => level.id !== 'off' || reasoning?.defaultEffort === 'off')
}

function rank(group: Group) {
  return group.id === 'deepseek-account' ? 0 : group.id === 'deepseek-official' ? 1 : 2
}

export function ModelPane({groups, current, busy, choose, t}: Props) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(-1)
  const viewport = useRef<HTMLDivElement>(null)
  const search = useRef<HTMLInputElement>(null)
  const id = React.useId()
  const searchable = groups.reduce((n, group) => n + group.models.length, 0) > 4
  const filter = searchable ? query.trim().toLowerCase() : ''
  const indexes = useMemo(() => [...groups].sort((a,b) => rank(a) - rank(b)).map(group => ({
    group, index: new TextSearchIndex(group.models, model => ({
      fuzzy: [model.name, model.id], substring: [model.description],
    })),
  })), [groups])
  const matches = useMemo(() => indexes.map(({group, index}) => ({
    ...group, models: index.search(filter),
  })).filter(group => group.models.length), [indexes, filter])
  const rows = matches.flatMap(group => group.models.map(model => ({group, model})))
  const selected = rows.findIndex(({group, model}) => current?.provider === group.id && current.model === model.id)
  const highlighted = active >= 0 && active < rows.length ? active : rows.length ? Math.max(0, selected) : -1

  useLayoutEffect(() => {
    if (searchable && !window.matchMedia('(pointer: coarse)').matches) search.current?.focus()
    const target = viewport.current?.querySelector<HTMLButtonElement>('[aria-checked=true]')
      ?? viewport.current?.querySelector('button')
    if (!searchable) target?.focus()
    target?.scrollIntoView({block: 'nearest'})
  }, [searchable])
  useLayoutEffect(() => {
    if (viewport.current) return observeStickyMenuGroups(viewport.current)
  }, [matches])
  function update(value: string) {
    setQuery(value)
    setActive(-1)
    if (viewport.current) viewport.current.scrollTop = 0
  }
  function navigate(event: React.KeyboardEvent) {
    if (busy || event.nativeEvent.isComposing || !rows.length) return
    if ((event.key === 'Enter' || (event.key === 'Tab' && !event.shiftKey)) && event.target === search.current) {
      const row = rows[highlighted]
      if (row) { event.preventDefault(); choose(row.group, row.model) }
      return
    }
    if (!['ArrowDown','ArrowUp'].includes(event.key)) return
    event.preventDefault()
    const direction = event.key === 'ArrowDown' ? 1 : -1
    const next = highlighted < 0 ? (direction > 0 ? 0 : rows.length - 1)
      : (highlighted + direction + rows.length) % rows.length
    setActive(next)
    const button = viewport.current?.querySelectorAll('button')[next]
    if (searchable) search.current?.focus()
    else button?.focus()
    button?.scrollIntoView({block:'nearest'})
  }

  let index = 0
  return <div className="tsl-picker" onKeyDown={navigate}>
    {searchable && <div className="tsl-searchRow">
      <Input ref={search} className="tsl-search" type="text" role="searchbox"
        aria-label={t('search.placeholder')} placeholder={t('search.placeholder')}
        aria-controls={id} aria-activedescendant={highlighted < 0 ? undefined : id + '-' + highlighted}
        value={query} readOnly={busy} onChange={e => update(e.target.value)} />
      {query && <button type="button" className="tsl-clear" aria-label={t('search.clear')}
        onClick={() => {update(''); search.current?.focus()}}><IconCloseFillRegular size={14}/></button>}
    </div>}
    <div ref={viewport} id={id} className="tsl-list scrollable" role="menu" aria-label={t('menu.model')}>
      {matches.map(group => <MenuGroup key={group.id} label={group.id === 'deepseek-account' ? t('provider.account') : group.name}>
        {group.models.map(model => {
          const at = index++
          const levels = visibleEfforts(group.id, model.reasoning)
          return <button key={model.id} id={id + '-' + at} type="button" role="menuitemradio"
            aria-checked={selected === at} tabIndex={searchable ? -1 : 0}
            className="tsl-item" disabled={busy} data-highlighted={highlighted === at ? '' : undefined}
            onFocus={() => setActive(at)} onMouseMove={() => setActive(at)}
            title={levels.length ? '推理等级：' + levels.map(level => level.name ?? level.id).join(' · ') : '这个模型没有推理等级'}
            onClick={() => choose(group, model)}>
            <span className="tsl-itemText">{model.name ?? model.id}</span>
            <span className="tsl-ramp" aria-hidden="true">{levels.map(level =>
              <i key={level.id} className="tsl-rampDot" />)}</span>
            <span className="tsl-check" aria-hidden="true">{selected === at && <IconCheckOutlineRegular size={14}/>}</span>
          </button>
        })}
      </MenuGroup>)}
    </div>
    {!rows.length && <div className="tsl-empty" role="status">{t(groups.length ? 'search.empty' : 'empty.models')}</div>}
  </div>
}
