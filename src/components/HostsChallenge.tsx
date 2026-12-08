import { useEffect, useState, type FormEvent } from 'react'
import { CheckCircle2, Dices, Trophy } from 'lucide-react'
import { Card, Feedback, GhostButton, Hint, PrimaryButton, SectionTitle } from './ui'
import { maskText, numberFormat, usableHosts } from '../lib/ipv4'

const OPTIONS = [25, 26, 27, 28, 29, 30]

type Props = {
  onSolved: () => void
  resetKey: number
}

type Result = 'idle' | 'correct' | 'wrong'

export function HostsChallenge({ onSolved, resetKey }: Props) {
  const [challengePrefix, setChallengePrefix] = useState(27)
  const [answer, setAnswer] = useState('')
  const [result, setResult] = useState<Result>('idle')
  const [solved, setSolved] = useState(false)
  const [attempts, setAttempts] = useState(0)

  useEffect(() => {
    setChallengePrefix(27)
    setAnswer('')
    setResult('idle')
    setSolved(false)
    setAttempts(0)
  }, [resetKey])

  const hosts = usableHosts(challengePrefix)
  const total = 2 ** (32 - challengePrefix)

  const submit = (event: FormEvent) => {
    event.preventDefault()
    if (!answer.trim() || result === 'correct') return
    const value = Number(answer)
    setAttempts((previous) => previous + 1)
    if (value === hosts) {
      setResult('correct')
      if (!solved) {
        setSolved(true)
        onSolved()
      }
    } else {
      setResult('wrong')
    }
  }

  const newChallenge = () => {
    const options = OPTIONS.filter((item) => item !== challengePrefix)
    setChallengePrefix(options[Math.floor(Math.random() * options.length)])
    setAnswer('')
    setResult('idle')
  }

  return (
    <Card>
      <SectionTitle
        icon={<Trophy size={18} />}
        title="3. Quantos hosts cabem?"
        hint="Responda certo e ganhe 10 pontos"
      />

      <div className="rounded-2xl bg-gradient-to-br from-brand-600 to-fuchsia-600 p-4 text-white shadow-lift">
        <div className="flex items-start justify-between gap-2">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-white/75">Desafio rápido</p>
          <span className="chip bg-white/15 text-white">
            {solved ? <CheckCircle2 size={12} aria-hidden="true" /> : null}
            {solved ? 'Concluído' : 'Vale 10 pontos'}
          </span>
        </div>
        <p className="mt-2 text-sm font-semibold text-white/90">Uma sub-rede com prefixo</p>
        <p className="font-mono text-4xl font-black leading-tight">/{challengePrefix}</p>
        <p className="mt-1 text-sm font-semibold text-white/90">tem quantos hosts utilizáveis?</p>
        <p className="mt-2 font-mono text-[11px] text-white/70">
          máscara {maskText(challengePrefix)}
        </p>
      </div>

      <form onSubmit={submit} className="mt-3 grid grid-cols-[1fr_auto] gap-2">
        <div className="min-w-0">
          <label htmlFor="desafio-hosts" className="sr-only">
            Quantidade de hosts utilizáveis
          </label>
          <input
            id="desafio-hosts"
            type="text"
            inputMode="numeric"
            autoComplete="off"
            maxLength={8}
            value={answer}
            onChange={(event) => {
              setAnswer(event.target.value.replace(/[^\d]/g, ''))
              if (result === 'wrong') setResult('idle')
            }}
            disabled={result === 'correct'}
            placeholder="Ex.: 62"
            aria-label="Quantidade de hosts utilizáveis na rede do desafio"
            className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 font-mono text-base font-bold text-slate-900 shadow-sm focus:border-brand-400 disabled:bg-emerald-50"
          />
        </div>
        <PrimaryButton type="submit" disabled={!answer.trim() || result === 'correct'} className="!px-3">
          <CheckCircle2 size={16} aria-hidden="true" /> Conferir
        </PrimaryButton>
      </form>

      {result === 'correct' ? (
        <div className="mt-3">
          <Feedback status="correct" title="Resposta certa!">
            Em /{challengePrefix} são 2<sup>{32 - challengePrefix}</sup> = {numberFormat.format(total)} endereços.
            Tirando o endereço de rede e o de broadcast, ficam{' '}
            <strong>{numberFormat.format(hosts)} hosts utilizáveis</strong>.
          </Feedback>
        </div>
      ) : result === 'wrong' ? (
        <div className="mt-3">
          <Feedback status="wrong" title="Ainda não">
            Você respondeu {numberFormat.format(Number(answer) || 0)}. Conte 2<sup>{32 - challengePrefix}</sup> ={' '}
            {numberFormat.format(total)} endereços e desconte 2 (rede e broadcast). Tente de novo!
          </Feedback>
        </div>
      ) : null}

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <GhostButton onClick={newChallenge} className="!px-3 !py-2 !text-xs">
          <Dices size={14} aria-hidden="true" /> Outro desafio
        </GhostButton>
        {attempts > 1 && result !== 'correct' ? (
          <span className="text-[11px] font-semibold text-slate-500">{attempts} tentativas</span>
        ) : null}
      </div>

      <div className="mt-3">
        <Hint>
          Fórmula: <strong>2^(32 − prefixo) − 2</strong>. O &quot;− 2&quot; existe porque o primeiro endereço é a rede e
          o último é o broadcast.
        </Hint>
      </div>
    </Card>
  )
}
