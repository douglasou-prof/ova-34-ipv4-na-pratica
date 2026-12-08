import { useMemo } from 'react'
import { Calculator, ShieldCheck } from 'lucide-react'
import { Card, Hint, SectionTitle, StatBox } from './ui'
import {
  addressClass,
  BIT_WEIGHTS,
  broadcastAddress,
  hostNote,
  hostRange,
  intToIp,
  isPrivateAddress,
  maskFromPrefix,
  maskText,
  networkAddress,
  networkBitsInLastOctet,
  numberFormat,
  octetToBinary,
  partsToInt,
  totalAddresses,
  usableHosts,
} from '../lib/ipv4'

type Props = {
  octets: number[] | null
  prefix: number
}

const ipValue = (ip: string) => (
  <span className="break-all font-mono text-[13px] leading-tight sm:text-base">{ip}</span>
)

export function CalculationPanel({ octets, prefix }: Props) {
  const data = useMemo(() => {
    if (!octets) return null
    const ip = partsToInt(octets)
    const network = networkAddress(ip, prefix)
    const broadcast = broadcastAddress(ip, prefix)
    const range = hostRange(ip, prefix)
    const hosts = usableHosts(prefix)
    const total = totalAddresses(prefix)
    const cls = addressClass(octets[0])
    const lastOctet = octets[3]
    const binary = octetToBinary(lastOctet)
    const networkBits = networkBitsInLastOctet(prefix)
    const maskLastOctet = octetToBinary(maskFromPrefix(prefix) & 255)

    return {
      network,
      broadcast,
      first: range.first,
      last: range.last,
      hosts,
      total,
      cls,
      lastOctet,
      binary,
      networkBits,
      maskLastOctet,
      privateIp: isPrivateAddress(ip),
    }
  }, [octets, prefix])

  return (
    <Card>
      <SectionTitle
        icon={<Calculator size={18} />}
        title="2. Painel de cálculos"
        hint="Tudo é recalculado em tempo real, bit a bit"
      />

      {!data ? (
        <p className="rounded-xl border border-dashed border-slate-300 bg-slate-50 px-3 py-6 text-center text-sm font-semibold text-slate-500">
          Preencha os quatro octetos (0 a 255) para ver rede, broadcast e hosts.
        </p>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <span className="break-all font-mono text-xl font-black text-slate-900">
              {intToIp(data.network)}/{prefix}
            </span>
            <span className="chip bg-brand-100 text-brand-700">Classe {data.cls.letra}</span>
            <span className="chip bg-slate-100 text-slate-600">{data.cls.descricao}</span>
            {data.privateIp ? (
              <span className="chip bg-emerald-50 text-emerald-700">
                <ShieldCheck size={12} aria-hidden="true" /> Faixa privada
              </span>
            ) : null}
          </div>

          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
            <StatBox label="Endereço de rede" value={ipValue(intToIp(data.network))} />
            <StatBox label="Broadcast" value={ipValue(intToIp(data.broadcast))} />
            <StatBox label="Primeiro host" value={ipValue(intToIp(data.first))} tone="good" />
            <StatBox label="Último host" value={ipValue(intToIp(data.last))} tone="good" />
            <StatBox label="Hosts utilizáveis" value={numberFormat.format(data.hosts)} tone="warn" />
            <StatBox
              label="Máscara"
              value={<span className="break-all font-mono text-[13px] leading-tight sm:text-base">{maskText(prefix)}</span>}
            />
          </div>

          <p className="mt-3 rounded-xl bg-slate-50 px-3 py-2 text-xs leading-relaxed text-slate-600">
            <span className="font-bold text-slate-800">Conta rápida:</span> 2
            <sup>{32 - prefix}</sup> = {numberFormat.format(data.total)} endereços no bloco; descontando o endereço de
            rede e o broadcast, sobram <span className="font-bold text-slate-800">{numberFormat.format(data.hosts)} hosts</span>{' '}
            utilizáveis.
          </p>

          <div className="mt-4 rounded-2xl border border-slate-200 bg-slate-50 p-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">
                Último octeto em binário
              </p>
              <p className="font-mono text-xs font-bold text-slate-600">
                {data.lastOctet} = <span className="text-sm font-black text-slate-900">{data.binary}</span>
              </p>
            </div>

            <div className="mt-2 grid grid-cols-8 gap-1">
              {data.binary.split('').map((bit, index) => {
                const isNetwork = index < data.networkBits
                return (
                  <div key={index} className="flex min-w-0 flex-col items-center gap-0.5">
                    <span
                      className={`w-full rounded-md py-1 text-center font-mono text-sm font-black ${
                        isNetwork
                          ? 'bg-brand-600 text-white shadow-sm'
                          : 'border border-slate-200 bg-white text-slate-700'
                      }`}
                    >
                      {bit}
                    </span>
                    <span className="text-[9px] font-bold text-slate-400">{BIT_WEIGHTS[index]}</span>
                  </div>
                )
              })}
            </div>

            <div className="mt-1 grid grid-cols-8 gap-1" aria-hidden="true">
              {data.maskLastOctet.split('').map((bit, index) => (
                <span
                  key={index}
                  className={`text-center font-mono text-[10px] font-bold ${
                    bit === '1' ? 'text-brand-600' : 'text-slate-400'
                  }`}
                >
                  {bit}
                </span>
              ))}
            </div>
            <p className="text-center text-[9px] font-bold uppercase tracking-wide text-slate-400">
              máscara no último octeto
            </p>

            <div className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-[10px] font-bold">
              <span className="inline-flex items-center gap-1 text-brand-700">
                <span className="h-2.5 w-2.5 rounded bg-brand-600" aria-hidden="true" /> Rede (máscara 1)
              </span>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <span className="h-2.5 w-2.5 rounded border border-slate-300 bg-white" aria-hidden="true" /> Host (máscara 0)
              </span>
            </div>

            <p className="mt-1 text-[11px] leading-relaxed text-slate-500">
              {data.networkBits === 0
                ? 'Com este prefixo, os 8 bits do último octeto identificam hosts.'
                : data.networkBits === 8
                  ? 'Os 8 bits do último octeto identificam a rede.'
                  : `Os primeiros ${data.networkBits} bits do último octeto identificam a rede; os ${8 - data.networkBits} restantes identificam hosts.`}
            </p>
          </div>

          <div className="mt-3">
            <Hint>
              {hostNote(prefix) ?? (
                <>
                  Em /31 (RFC 3021) o bloco vira um enlace ponto a ponto com 2 hosts e, em /32, há um único host — sem
                  endereço de rede e broadcast. O seletor principal vai até /30; o simulador de ping aceita /31 e /32.
                </>
              )}
            </Hint>
          </div>
        </>
      )}
    </Card>
  )
}
