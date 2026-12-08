import { useEffect, useState } from 'react'
import { Binary, CheckCircle2, Dices, Eraser } from 'lucide-react'
import { Card, Feedback, GhostButton, PrimaryButton, SectionTitle } from './ui'
import { BIT_WEIGHTS, bitsToOctet } from '../lib/ipv4'

const EMPTY_BITS = [false, false, false, false, false, false, false, false]

type Props = {
  suggestedOctet: number | null
  resetKey: number
}

type Result = 'idle' | 'correct' | 'wrong'

export function BinaryLab({ suggestedOctet, resetKey }: Props) {
  const [target, setTarget] = useState(172)
  const [bits, setBits] = useState<boolean[]>(EMPTY_BITS)
  const [result, setResult] = useState<Result>('idle')
  const [checked, setChecked] = useState(false)

  useEffect(() => {
    setTarget(172)
    setBits(EMPTY_BITS)
    setResult('idle')
    setChecked(false)
  }, [resetKey])

  const value = bitsToOctet(bits)
  const binary = bits.map((on) => (on ? '1' : '0')).join('')
  const parcelas = bits
    .reduce<number[]>((weights, on, index) => {
      if (on) weights.push(BIT_WEIGHTS[index])
      return weights
    }, [])
    .join(' + ')

  const toggle = (index: number) => {
    setBits((previous) => previous.map((on, position) => (position === index ? !on : on)))
    setChecked(false)
    setResult('idle')
  }

  const conferir = () => {
    setChecked(true)
    setResult(value === target ? 'correct' : 'wrong')
  }

  const limpar = () => {
    setBits(EMPTY_BITS)
    setChecked(false)
    setResult('idle')
  }

  const novoOcteto = () => {
    let next = Math.floor(Math.random() * 254) + 1
    if (next === target) next = next === 254 ? 1 : next + 1
    setTarget(next)
    setBits(EMPTY_BITS)
    setChecked(false)
    setResult('idle')
  }

  const usarOctetoDoIp = () => {
    if (suggestedOctet === null) return
    setTarget(suggestedOctet)
    setBits(EMPTY_BITS)
    setChecked(false)
    setResult('idle')
  }

  return (
    <Card>
      <SectionTitle
        icon={<Binary size={18} />}
        title="4. Octeto em binário"
        hint="Ligue os 8 interruptores e confira o decimal"
      />

      <div className="flex items-center justify-between gap-3 rounded-2xl bg-slate-900 px-4 py-3 text-white">
        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-slate-400">Monte o octeto</p>
          <p className="font-mono text-3xl font-black leading-tight text-amber-300">{target}</p>
        </div>
        <p className="text-right font-mono text-[11px] leading-tight text-slate-400">
          bits 7 a 0
          <br />
          pesos 128 a 1
        </p>
      </div>

      <div className="mt-3 grid grid-cols-8 gap-1">
        {bits.map((on, index) => (
          <button
            key={index}
            type="button"
            onClick={() => toggle(index)}
            aria-pressed={on}
            aria-label={`Bit ${7 - index}, valor ${BIT_WEIGHTS[index]}, ${on ? 'ligado' : 'desligado'}`}
            className={`flex min-w-0 flex-col items-center gap-1 rounded-xl border py-1.5 transition active:scale-95 ${
              on
                ? 'border-brand-600 bg-brand-600 text-white shadow-lift'
                : 'border-slate-200 bg-white text-slate-500 hover:border-brand-300 hover:bg-brand-50'
            }`}
          >
            <span className="font-mono text-sm font-black">{on ? '1' : '0'}</span>
            <span className={`text-[9px] font-bold ${on ? 'text-white/80' : 'text-slate-400'}`}>
              {BIT_WEIGHTS[index]}
            </span>
          </button>
        ))}
      </div>

      <div className="mt-3 flex items-center justify-between gap-2 rounded-xl bg-slate-50 px-3 py-2">
        <p className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Seu octeto</p>
        <p className="font-mono text-lg font-black text-slate-900">
          {value} <span className="text-[11px] font-bold text-slate-400">= {binary}</span>
        </p>
      </div>

      <div className="mt-3 flex flex-wrap gap-2">
        <PrimaryButton onClick={conferir} className="!px-3 !py-2 !text-xs">
          <CheckCircle2 size={14} aria-hidden="true" /> Conferir
        </PrimaryButton>
        <GhostButton onClick={limpar} className="!px-3 !py-2 !text-xs">
          <Eraser size={14} aria-hidden="true" /> Limpar
        </GhostButton>
        <GhostButton onClick={novoOcteto} className="!px-3 !py-2 !text-xs">
          <Dices size={14} aria-hidden="true" /> Novo octeto
        </GhostButton>
        {suggestedOctet !== null ? (
          <GhostButton onClick={usarOctetoDoIp} className="!px-3 !py-2 !text-xs">
            Usar {suggestedOctet} do IP
          </GhostButton>
        ) : null}
      </div>

      {checked ? (
        <div className="mt-3">
          {result === 'correct' ? (
            <Feedback status="correct" title="Conversão perfeita!">
              {binary} = {target}.{' '}
              {parcelas
                ? `Some os pesos dos bits ligados: ${parcelas} = ${target}.`
                : 'Nenhum bit precisa ficar ligado: o octeto 0 é 00000000.'}
            </Feedback>
          ) : (
            <Feedback status="wrong" title="Confira os pesos">
              Seu octeto vale {value} e o alvo é {target}. {value < target ? `Faltam ${target - value}.` : `Sobram ${value - target}.`}{' '}
              Lembre que os pesos são 128, 64, 32, 16, 8, 4, 2 e 1, da esquerda para a direita.
            </Feedback>
          )}
        </div>
      ) : null}

      <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
        Cada bit vale uma potência de 2. O bit mais à esquerda vale 128 e o mais à direita vale 1 — o mesmo valor
        posicional usado nos cálculos de rede.
      </p>
    </Card>
  )
}
