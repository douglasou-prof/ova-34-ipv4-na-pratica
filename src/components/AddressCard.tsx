import { Dices, Hash, Network } from 'lucide-react'
import { GhostButton, Hint, SectionTitle } from './ui'
import { Card } from './ui'
import {
  intToIp,
  intToParts,
  maskFromPrefix,
  maskText,
  octetToBinary,
  parseIpv4,
  partsToInt,
  PREFIX_MAX,
  PREFIX_MIN,
} from '../lib/ipv4'

const PREFIXES = Array.from({ length: PREFIX_MAX - PREFIX_MIN + 1 }, (_, index) => PREFIX_MIN + index)
const QUICK_PREFIXES = [16, 24, 25, 26, 27, 30]

type Props = {
  octets: string[]
  prefix: number
  onOctetChange: (index: number, value: string) => void
  onPrefixChange: (prefix: number) => void
  onRandomize: () => void
}

export function AddressCard({ octets, prefix, onOctetChange, onPrefixChange, onRandomize }: Props) {
  const parsed = parseIpv4(octets.join('.'))
  const hasInvalid = octets.some((octet) => {
    const clean = octet.trim()
    return clean.length > 0 && (!/^\d{1,3}$/.test(clean) || Number(clean) > 255)
  })
  const isEmpty = octets.some((octet) => octet.trim().length === 0)
  const maskParts = intToParts(maskFromPrefix(prefix))

  return (
    <Card>
      <SectionTitle
        icon={<Network size={18} />}
        title="1. Monte o endereço"
        hint="Digite os quatro octetos e escolha o prefixo CIDR"
      />

      <div className="grid grid-cols-4 gap-2">
        {octets.map((value, index) => {
          const clean = value.trim()
          const invalid = clean.length > 0 && (!/^\d{1,3}$/.test(clean) || Number(clean) > 255)
          return (
            <div key={index} className="min-w-0">
              <label
                htmlFor={`octeto-${index}`}
                className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500"
              >
                Octeto {index + 1}
              </label>
              <input
                id={`octeto-${index}`}
                type="text"
                inputMode="numeric"
                autoComplete="off"
                maxLength={3}
                value={value}
                onChange={(event) => onOctetChange(index, event.target.value)}
                aria-label={`Octeto ${index + 1} do endereço IP, de 0 a 255`}
                aria-invalid={invalid}
                className={`mt-1 w-full min-w-0 rounded-xl border bg-white px-1 py-2 text-center font-mono text-lg font-black text-slate-900 shadow-sm transition focus:border-brand-400 ${
                  invalid ? 'border-rose-400 bg-rose-50' : 'border-slate-300'
                }`}
              />
            </div>
          )
        })}
      </div>

      {hasInvalid ? (
        <p role="alert" className="mt-2 text-xs font-bold text-rose-600">
          Cada octeto deve ser um número inteiro de 0 a 255.
        </p>
      ) : isEmpty ? (
        <p className="mt-2 text-xs font-semibold text-slate-500">Preencha os quatro octetos para ver os cálculos.</p>
      ) : null}

      <div className="mt-4 grid gap-3 sm:grid-cols-[12rem_1fr] sm:items-end">
        <div>
          <label htmlFor="prefixo-cidr" className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500">
            Prefixo CIDR
          </label>
          <select
            id="prefixo-cidr"
            value={prefix}
            onChange={(event) => onPrefixChange(Number(event.target.value))}
            aria-label="Prefixo CIDR de 8 a 30"
            className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2.5 text-sm font-bold text-slate-800 shadow-sm focus:border-brand-400"
          >
            {PREFIXES.map((item) => (
              <option key={item} value={item}>
                /{item} · {maskText(item)}
              </option>
            ))}
          </select>
          <div className="mt-2 flex flex-wrap gap-1.5">
            {QUICK_PREFIXES.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => onPrefixChange(item)}
                aria-pressed={prefix === item}
                aria-label={`Usar prefixo /${item}`}
                className={`rounded-lg px-2 py-1 font-mono text-[11px] font-bold transition ${
                  prefix === item
                    ? 'bg-brand-600 text-white shadow-lift'
                    : 'bg-slate-100 text-slate-600 hover:bg-brand-50 hover:text-brand-700'
                }`}
              >
                /{item}
              </button>
            ))}
          </div>
        </div>

        <div>
          <p className="text-[10px] font-extrabold uppercase tracking-wide text-slate-500">Máscara em decimal</p>
          <div className="mt-1 grid grid-cols-4 gap-1" aria-label={`Máscara de sub-rede ${maskText(prefix)}`}>
            {maskParts.map((part, index) => (
              <span
                key={index}
                className="min-w-0 rounded-lg bg-slate-100 py-2 text-center font-mono text-sm font-black text-slate-800"
              >
                {part}
              </span>
            ))}
          </div>
          <p className="mt-1 text-[11px] font-semibold text-slate-500">
            {prefix} bits de rede e {32 - prefix} bits de host.
          </p>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-1 rounded-xl border border-brand-100 bg-brand-50 px-3 py-2 sm:flex-row sm:items-center sm:justify-between">
        <p className="break-all font-mono text-lg font-black text-brand-900">
          {parsed ? `${intToIp(partsToInt(parsed))}/${prefix}` : '—'}
        </p>
        <p className="break-all font-mono text-[10px] tracking-tight text-brand-700/80">
          {parsed ? parsed.map(octetToBinary).join('.') : 'binário indisponível'}
        </p>
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <GhostButton onClick={onRandomize} className="!px-3 !py-2 !text-xs">
          <Dices size={14} aria-hidden="true" /> Sortear endereço
        </GhostButton>
        <span className="chip bg-slate-100 text-slate-600">
          <Hash size={12} aria-hidden="true" /> 32 bits · 4 octetos
        </span>
      </div>

      <div className="mt-3">
        <Hint>
          O prefixo indica quantos bits identificam a rede. O restante identifica os hosts — por isso a máscara
          &quot;termina&quot; no meio do último octeto quando o prefixo não é múltiplo de 8.
        </Hint>
      </div>
    </Card>
  )
}
