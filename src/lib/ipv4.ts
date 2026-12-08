export const PREFIX_MIN = 8
export const PREFIX_MAX = 30

export const numberFormat = new Intl.NumberFormat('pt-BR')

export const BIT_WEIGHTS = [128, 64, 32, 16, 8, 4, 2, 1] as const

export function clampPrefix(prefix: number): number {
  if (!Number.isFinite(prefix)) return 24
  return Math.min(32, Math.max(0, Math.trunc(prefix)))
}

/** Lê um texto "a.b.c.d" e devolve os quatro octetos, ou null se for inválido. */
export function parseIpv4(input: string): number[] | null {
  const text = input.trim()
  if (text.length === 0) return null
  const parts = text.split('.')
  if (parts.length !== 4) return null

  const octets: number[] = []
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null
    const value = Number(part)
    if (value < 0 || value > 255) return null
    octets.push(value)
  }
  return octets
}

/** Junta quatro octetos em um inteiro sem sinal de 32 bits. */
export function partsToInt(parts: number[]): number {
  return (((parts[0] << 24) >>> 0) | (parts[1] << 16) | (parts[2] << 8) | parts[3]) >>> 0
}

export function intToParts(value: number): number[] {
  return [(value >>> 24) & 255, (value >>> 16) & 255, (value >>> 8) & 255, value & 255]
}

export function intToIp(value: number): string {
  return intToParts(value).join('.')
}

/** Máscara /p como inteiro de 32 bits (sem sinal). */
export function maskFromPrefix(prefix: number): number {
  const p = clampPrefix(prefix)
  if (p === 0) return 0
  return (0xffffffff << (32 - p)) >>> 0
}

export function maskText(prefix: number): string {
  return intToIp(maskFromPrefix(prefix))
}

export function networkAddress(ip: number, prefix: number): number {
  return (ip & maskFromPrefix(prefix)) >>> 0
}

export function broadcastAddress(ip: number, prefix: number): number {
  const hostMask = (~maskFromPrefix(prefix) >>> 0) >>> 0
  return (networkAddress(ip, prefix) | hostMask) >>> 0
}

/** Quantidade de hosts utilizáveis: 2^(32-p) - 2. */
export function usableHosts(prefix: number): number {
  const p = clampPrefix(prefix)
  if (p === 32) return 1
  if (p === 31) return 2
  return 2 ** (32 - p) - 2
}

export function totalAddresses(prefix: number): number {
  return 2 ** (32 - clampPrefix(prefix))
}

export function hostRange(ip: number, prefix: number): { first: number; last: number } {
  const p = clampPrefix(prefix)
  if (p >= 31) {
    return { first: networkAddress(ip, p), last: broadcastAddress(ip, p) }
  }
  return {
    first: networkAddress(ip, p) + 1,
    last: broadcastAddress(ip, p) - 1,
  }
}

export type AddressClass = {
  letra: 'A' | 'B' | 'C' | 'D' | 'E' | '—'
  descricao: string
}

export function addressClass(firstOctet: number): AddressClass {
  if (firstOctet === 0) return { letra: '—', descricao: 'Endereço reservado (0.x.x.x)' }
  if (firstOctet === 127) return { letra: 'A', descricao: 'Loopback (127.x.x.x)' }
  if (firstOctet <= 126) return { letra: 'A', descricao: 'Classe A (1 a 126)' }
  if (firstOctet <= 191) return { letra: 'B', descricao: 'Classe B (128 a 191)' }
  if (firstOctet <= 223) return { letra: 'C', descricao: 'Classe C (192 a 223)' }
  if (firstOctet <= 239) return { letra: 'D', descricao: 'Multicast (224 a 239)' }
  return { letra: 'E', descricao: 'Experimental (240 a 255)' }
}

export function isPrivateAddress(ip: number): boolean {
  const a = (ip >>> 24) & 255
  const b = (ip >>> 16) & 255
  return a === 10 || (a === 172 && b >= 16 && b <= 31) || (a === 192 && b === 168)
}

export function octetToBinary(octet: number): string {
  return (Math.max(0, Math.min(255, Math.trunc(octet))) & 255).toString(2).padStart(8, '0')
}

export function bitsToOctet(bits: boolean[]): number {
  return bits.reduce((total, on, index) => (on ? total + BIT_WEIGHTS[index] : total), 0)
}

/** Quantos bits do último octeto pertencem à máscara (parte de rede). */
export function networkBitsInLastOctet(prefix: number): number {
  return Math.min(8, Math.max(0, clampPrefix(prefix) - 24))
}

export function sameSubnet(
  aIp: number,
  aPrefix: number,
  bIp: number,
  bPrefix: number,
): boolean {
  if (clampPrefix(aPrefix) !== clampPrefix(bPrefix)) return false
  return networkAddress(aIp, aPrefix) === networkAddress(bIp, bPrefix)
}

export function hostNote(prefix: number): string | null {
  const p = clampPrefix(prefix)
  if (p === 31) return 'Prefixo /31: enlace ponto a ponto (RFC 3021) — os dois endereços do bloco são hosts.'
  if (p === 32) return 'Prefixo /32: um único host, sem rede nem broadcast.'
  return null
}
