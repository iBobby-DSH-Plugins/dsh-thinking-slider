import React, {useState} from 'react'
import {Button, IconAgentsOutlineRegular, Modal} from '@deepseek-ai/dsh-client-ui-primitives'
import {register} from './seat.js'

export const inject = ['slots', 'sessions', 'locale', 'remote', 'remote.session', 'remote.models', 'remote.subagents']

interface TeamProps {
  sessionId: string
  locked: boolean
  useSession(read: (snapshot: {subagent: unknown}) => boolean): boolean
  useSessions(read: (snapshot: {byId: Record<string, {origin: string}>}) => boolean): boolean
  useProjection(name: 'agentTeam'): {enabled: boolean} | undefined
  useProjection(name: 'modelSelection'): {lastUsed: unknown} | undefined
  saveTeam?: (enabled: boolean) => Promise<{ok: true} | {ok: false; error: {message: string}}>
  translate(key: string, args?: Record<string, string>): string
  report(message: string | null): void
  confirming: boolean
  confirmDisable(value: boolean): void
}

function TeamButton(props: TeamProps) {
  const {sessionId, useProjection, saveTeam, translate: t, confirming, confirmDisable} = props
  const child = props.useSession(s => s.subagent !== null)
  const listedChild = props.useSessions(s => s.byId[sessionId]?.origin === 'subagent')
  const team = useProjection('agentTeam')
  const model = useProjection('modelSelection')
  const [saving, setSaving] = useState(false)
  const [failure, setFailure] = useState('')
  if (child || listedChild || !team || !saveTeam) return null
  const disabled = props.locked || saving || !model
  const label = t('command.title')
  async function save(enabled: boolean) {
    if (disabled || !saveTeam) return
    props.report(null)
    setFailure('')
    setSaving(true)
    try {
      const result = await saveTeam(enabled)
      if (!result.ok) throw new Error(result.error.message)
      confirmDisable(false)
    } catch (error) {
      const message = t('mode.failed', {message: error instanceof Error ? error.message : String(error)})
      if (confirming) setFailure(message)
      else props.report(message)
    } finally { setSaving(false) }
  }
  const cancel = () => { if (!saving) { setFailure(''); confirmDisable(false) } }
  return <>
    <button type="button" className="tsl-team" aria-label={label} aria-pressed={team.enabled}
      title={label + ' · ' + t(team.enabled ? 'mode.on' : 'mode.off')} disabled={disabled}
      onClick={() => team.enabled && model?.lastUsed != null ? confirmDisable(true) : void save(!team.enabled)}>
      <IconAgentsOutlineRegular size={18} aria-hidden="true" />
    </button>
    {confirming && <Modal open tone="warning" title={t('disable.title')} closeLabel={t('disable.close')} onClose={cancel}
      footer={<>
        <Button variant="outline" disabled={saving} data-modal-autofocus onClick={cancel}>{t('disable.cancel')}</Button>
        <Button variant="primary" disabled={disabled} onClick={() => void save(false)}>{t('disable.confirm')}</Button>
      </>}>
      <p>{t('disable.description')}</p><p>{t('disable.warning')}</p>
      {failure && <p role="alert">{failure}</p>}
    </Modal>}
  </>
}

export function apply(ctx: Parameters<typeof register>[0]) {
  register(ctx, TeamButton)
}
