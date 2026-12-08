import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { Monitor, Radio, Router, Wifi } from 'lucide-react'
import { Card, Feedback, Hint, PrimaryButton, SectionTitle } from './ui'
import {
  broadcastAddress,
  hostNote,
  hostRange,
  intToIp,
  maskText,
  networkAddress,
  parseIpv4,
  partsToInt,
  sameSubnet,
} from '../lib/ipv4'

const PREFIXES = Array.from({ length: 32 - 8 + 1 }, (_, index) => 8 + index)
const LATENCIES = ['0,412', '0,389', '0,401']

type Endpoint = { ip: string; prefix: number }

type NetInfo = {
  ip: string
  prefix: number
  network: string
  networkInt: number
  broadcast: string
  first: string
  last: string
  mask: string
}

type Tone = 'head' | 'ok' | 'err' | 'dim'

type PingResult = {
  same: boolean
  a: NetInfo
  b: NetInfo
  lines: { text: string; tone: Tone }[]
}

const DEFAULT_A: Endpoint = { ip: '192.168.0.10', prefix: 26 }
const DEFAULT_B: Endpoint = { ip: '192.168.0.40', prefix: 26 }

function describe(endpoint: Endpoint): NetInfo | null {
  const parts = parseIpv4(endpoint.ip)
  if (!parts) return null
  const ipInt = partsToInt(parts)
  const range = hostRange(ipInt, endpoint.prefix)
  return {
    ip: intToIp(ipInt),
    prefix: endpoint.prefix,
    network: intToIp(networkAddress(ipInt, endpoint.prefix)),
    networkInt: networkAddress(ipInt, endpoint.prefix),
    broadcast: intToIp(broadcastAddress(ipInt, endpoint.prefix)),
    first: intToIp(range.first),
    last: intToIp(range.last),
    mask: maskText(endpoint.prefix),
  }
}

const toneClass: Record<Tone, string> = {
  head: 'text-sky-300',
  ok: 'text-emerald-300',
  err: 'text-rose-300',
  dim: 'text-slate-400',
}

type PcPanelProps = {
  id: 'a' | 'b'
  label: string
  endpoint: Endpoint
  info: NetInfo | null
  tone: 'brand' | 'fuchsia'
  onChange: (patch: Partial<Endpoint>) => void
}

function PcPanel({ id, label, endpoint, info, tone, onChange }: PcPanelProps) {
  const colors =
    tone === 'brand'
      ? 'border-brand-200 bg-brand-50/70 text-brand-700'
      : 'border-fuchsia-200 bg-fuchsia-50/70 text-fuchsia-700'

  return (
    <div className={`min-w-0 rounded-2xl border p-3 ${colors}`}>
      <div className="flex items-center gap-2">
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/80 shadow-sm">
          <Monitor size={18} aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-extrabold text-slate-900">{label}</p>
          <p className="text-[10px] font-bold uppercase tracking-wide text-slate-500">Host da rede local</p>
        </div>
        <span className="ml-auto chip bg-white/80 text-slate-600">
          <Wifi size={12} aria-hidden="true" /> NIC
        </span>
      </div>

      <div className="mt-3 grid grid-cols-[1fr_auto] items-end gap-2">
        <div className="min-w-0">
          <label
            htmlFor={`pc-${id}-ip`}
            className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500"
          >
            Endereço IPv4
          </label>
          <input
            id={`pc-${id}-ip`}
            type="text"
            inputMode="decimal"
            autoComplete="off"
            value={endpoint.ip}
            onChange={(event) => onChange({ ip: event.target.value })}
            aria-label={`Endereço IPv4 do ${label}`}
            className="mt-1 w-full min-w-0 rounded-xl border border-slate-300 bg-white px-2.5 py-2 font-mono text-sm font-bold text-slate-900 shadow-sm focus:border-brand-400"
          />
        </div>
        <div>
          <label
            htmlFor={`pc-${id}-prefix`}
            className="block text-[10px] font-extrabold uppercase tracking-wide text-slate-500"
          >
            Prefixo
          </label>
          <select
            id={`pc-${id}-prefix`}
            value={endpoint.prefix}
            onChange={(event) => onChange({ prefix: Number(event.target.value) })}
            aria-label={`Prefixo CIDR do ${label}`}
            className="mt-1 rounded-xl border border-slate-300 bg-white px-2 py-2 font-mono text-sm font-bold text-slate-900 shadow-sm focus:border-brand-400"
          >
            {PREFIXES.map((item) => (
              <option key={item} value={item}>
                /{item}
              </option>
            ))}
          </select>
        </div>
      </div>

      <p className="mt-2 break-words text-[11px] font-semibold leading-snug text-slate-600">
        {info ? (
          <>
            Rede calculada: <span className="font-mono font-black text-slate-800">{info.network}/{info.prefix}</span>
            <br />
            Máscara: <span className="font-mono">{info.mask}</span>
          </>
        ) : (
          <span className="font-bold text-rose-600">Endereço inválido — use quatro octetos de 0 a 255.</span>
        )}
      </p>
    </div>
  )
}

type Props = {
  onPing: () => void
  resetKey: number
}

export function PingLab({ onPing, resetKey }: Props) {
  const [a, setA] = useState<Endpoint>(DEFAULT_A)
  const [b, setB] = useState<Endpoint>(DEFAULT_B)
  const [result, setResult] = useState<PingResult | null>(null)
  const [error, setError] = useState('')
  const [pinging, setPinging] = useState(false)
  const timer = useRef<number | null>(null)

  const infoA = useMemo(() => describe(a), [a])
  const infoB = useMemo(() => describe(b), [b])

  useEffect(() => {
    return () => {
      if (timer.current !== null) window.clearTimeout(timer.current)
    }
  }, [])

  useEffect(() => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current)
      timer.current = null
    }
    setA(DEFAULT_A)
    setB(DEFAULT_B)
    setResult(null)
    setError('')
    setPinging(false)
  }, [resetKey])

  const changeA = (patch: Partial<Endpoint>) => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current)
      timer.current = null
      setPinging(false)
    }
    setA((previous) => ({ ...previous, ...patch }))
    setResult(null)
    setError('')
  }

  const changeB = (patch: Partial<Endpoint>) => {
    if (timer.current !== null) {
      window.clearTimeout(timer.current)
      timer.current = null
      setPinging(false)
    }
    setB((previous) => ({ ...previous, ...patch }))
    setResult(null)
    setError('')
  }

  const ping = (event?: FormEvent) => {
    event?.preventDefault()
    if (pinging) return

    const partsA = parseIpv4(a.ip)
    const partsB = parseIpv4(b.ip)
    if (!partsA || !partsB) {
      setError(
        !partsA && !partsB
          ? 'Confira os dois IPs: cada um precisa ter quatro octetos entre 0 e 255.'
          : `Confira o IP do PC ${!partsA ? 'A' : 'B'}: ele precisa ter quatro octetos entre 0 e 255.`,
      )
      setResult(null)
      return
    }

    setError('')
    setResult(null)
    setPinging(true)
    onPing()

    timer.current = window.setTimeout(() => {
      const aIp = partsToInt(partsA)
      const bIp = partsToInt(partsB)
      const same = sameSubnet(aIp, a.prefix, bIp, b.prefix)
      const aInfo = describe(a)!
      const bInfo = describe(b)!
      const lines: PingResult['lines'] = [
        { text: `PING ${bInfo.ip} (${bInfo.ip}) 56(84) bytes de dados.`, tone: 'head' },
      ]

      for (let seq = 1; seq <= 3; seq += 1) {
        lines.push(
          same
            ? {
                text: `64 bytes de ${bInfo.ip}: icmp_seq=${seq} TTL=64 tempo=${LATENCIES[seq - 1]} ms`,
                tone: 'ok',
              }
            : {
                text: `De ${aInfo.ip} icmp_seq=${seq} Destino inalcançável — redes diferentes`,
                tone: 'err',
              },
        )
      }

      lines.push({ text: '', tone: 'dim' })
      lines.push({ text: `--- estatísticas do ping para ${bInfo.ip} ---`, tone: 'dim' })
      lines.push({
        text: same
          ? '3 pacotes transmitidos, 3 recebidos, 0% de perda de pacotes'
          : '3 pacotes transmitidos, 0 recebidos, 100% de perda de pacotes',
        tone: same ? 'ok' : 'err',
      })

      setResult({ same, a: aInfo, b: bInfo, lines })
      setPinging(false)
      timer.current = null
    }, 650)
  }

  const useExample = (ip: string) => {
    changeB({ ip, prefix: 26 })
  }

  const prefixMismatch = a.prefix !== b.prefix
  const note = hostNote(a.prefix) ?? hostNote(b.prefix)

  return (
    <Card>
      <SectionTitle
        icon={<Router size={18} />}
        title="5. Simulação de rede — o ping vai passar?"
        hint="Configure os dois PCs e teste a comunicação na mesma sub-rede"
      />

      <div className="grid gap-3 md:grid-cols-2">
        <PcPanel id="a" label="PC A" endpoint={a} info={infoA} tone="brand" onChange={changeA} />
        <PcPanel id="b" label="PC B" endpoint={b} info={infoB} tone="fuchsia" onChange={changeB} />
      </div>

      <div className="mt-3 flex flex-wrap items-center gap-2">
        <span className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Teste rápido:</span>
        <button
          type="button"
          onClick={() => useExample('192.168.0.40')}
          className="rounded-lg bg-emerald-50 px-2.5 py-1 text-[11px] font-bold text-emerald-700 transition hover:bg-emerald-100"
        >
          Mesma rede · PC B 192.168.0.40/26
        </button>
        <button
          type="button"
          onClick={() => useExample('192.168.0.70')}
          className="rounded-lg bg-rose-50 px-2.5 py-1 text-[11px] font-bold text-rose-700 transition hover:bg-rose-100"
        >
          Outra rede · PC B 192.168.0.70/26
        </button>
      </div>

      <form onSubmit={ping} className="mt-3 flex flex-col gap-2 sm:flex-row sm:items-center">
        <PrimaryButton type="submit" disabled={pinging} className="w-full sm:w-auto">
          <Radio size={16} className={pinging ? 'animate-pulse' : ''} aria-hidden="true" />
          {pinging ? 'Enviando ICMP…' : 'Ping'}
        </PrimaryButton>
        <p className="text-xs font-semibold text-slate-500">
          O PC A tenta alcançar o PC B. O resultado depende da máscara dos dois.
        </p>
      </form>

      {error ? (
        <div className="mt-3">
          <Feedback status="wrong" title="Endereço inválido">
            {error}
          </Feedback>
        </div>
      ) : null}

      <div className="mt-3 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950 shadow-inner">
        <div className="flex items-center gap-1.5 border-b border-slate-800 px-3 py-2">
          <span className="h-2.5 w-2.5 rounded-full bg-rose-400" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-amber-300" aria-hidden="true" />
          <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" aria-hidden="true" />
          <span className="ml-2 font-mono text-[10px] font-bold uppercase tracking-wide text-slate-400">
            terminal — pc-a
          </span>
        </div>
        <div
          className="min-h-[10rem] p-3 font-mono text-[11px] leading-relaxed sm:text-xs"
          role="log"
          aria-live="polite"
          aria-label="Saída do ping entre o PC A e o PC B"
        >
          {pinging ? (
            <p className="text-amber-300">
              Enviando pacotes ICMP…
              <span className="animate-pulse" aria-hidden="true">
                █
              </span>
            </p>
          ) : result ? (
            result.lines.map((line, index) =>
              line.text === '' ? (
                <p key={index} className="h-3" aria-hidden="true" />
              ) : (
                <p key={index} className={`break-words ${toneClass[line.tone]}`}>
                  {line.text}
                </p>
              ),
            )
          ) : (
            <p className="text-slate-500">$ ping {b.ip || '...'} — clique em “Ping” para testar a comunicação.</p>
          )}
        </div>
      </div>

      {result ? (
        <div className="mt-3 space-y-3">
          <div className="grid gap-2 sm:grid-cols-2">
            <div className="min-w-0 rounded-xl border border-brand-200 bg-brand-50 p-3">
              <p className="text-xs font-extrabold text-brand-900">
                PC A · {result.a.ip}/{result.a.prefix}
              </p>
              <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-brand-800">
                {result.a.ip} E {result.a.mask} = {result.a.network}
              </p>
            </div>
            <div className="min-w-0 rounded-xl border border-fuchsia-200 bg-fuchsia-50 p-3">
              <p className="text-xs font-extrabold text-fuchsia-900">
                PC B · {result.b.ip}/{result.b.prefix}
              </p>
              <p className="mt-1 break-all font-mono text-[11px] leading-relaxed text-fuchsia-800">
                {result.b.ip} E {result.b.mask} = {result.b.network}
              </p>
            </div>
          </div>

          <Feedback
            status={result.same ? 'correct' : 'wrong'}
            title={result.same ? 'Mesma sub-rede — o ping funciona!' : 'Redes diferentes — destino inalcançável'}
          >
            {result.same ? (
              <>
                Aplicando a máscara {result.a.mask} aos dois endereços, os bits de rede são iguais:{' '}
                <strong className="font-mono">
                  {result.a.network}/{result.a.prefix}
                </strong>
                . O PC A entrega o pacote ICMP direto ao PC B na rede local, sem passar por roteador.
              </>
            ) : (
              <>
                A máscara do PC A ({result.a.mask}) produz a rede{' '}
                <strong className="font-mono">
                  {result.a.network}/{result.a.prefix}
                </strong>
                ; a do PC B ({result.b.mask}) produz{' '}
                <strong className="font-mono">
                  {result.b.network}/{result.b.prefix}
                </strong>
                . Como os bits de rede não coincidem, o destino está fora da rede local e o ICMP não chega. Seria
                preciso um roteador (gateway) ligando as sub-redes.
              </>
            )}
            {prefixMismatch ? (
              <>
                {' '}
                Repare também que as máscaras são diferentes: cada PC delimita a própria rede de um jeito.
              </>
            ) : null}
          </Feedback>

          <div className="grid gap-2 text-[11px] sm:grid-cols-2">
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-slate-600">
              <span className="font-bold text-slate-800">Faixa do PC A:</span>{' '}
              <span className="font-mono">
                {result.a.first} a {result.a.last}
              </span>{' '}
              · broadcast {result.a.broadcast}
            </p>
            <p className="rounded-lg bg-slate-50 px-3 py-2 text-slate-600">
              <span className="font-bold text-slate-800">Faixa do PC B:</span>{' '}
              <span className="font-mono">
                {result.b.first} a {result.b.last}
              </span>{' '}
              · broadcast {result.b.broadcast}
            </p>
          </div>
        </div>
      ) : null}

      {note ? (
        <div className="mt-3">
          <Hint>{note}</Hint>
        </div>
      ) : null}
    </Card>
  )
}
