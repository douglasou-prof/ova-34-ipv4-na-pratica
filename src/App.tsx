import { useMemo, useState } from 'react'
import {
  CheckCircle2,
  Circle,
  Lock,
  Network,
  Sparkles,
  Trophy,
} from 'lucide-react'
import { Layout } from './components/Layout'
import { AddressCard } from './components/AddressCard'
import { CalculationPanel } from './components/CalculationPanel'
import { HostsChallenge } from './components/HostsChallenge'
import { BinaryLab } from './components/BinaryLab'
import { PingLab } from './components/PingLab'
import {
  Card,
  Feedback,
  PrimaryButton,
  Progress,
  RestartButton,
  ScorePill,
  SectionTitle,
} from './components/ui'
import { ovaConfig } from './ova.config'

const TOTAL_SCORE = 50

const QUIZ = [
  {
    pergunta: 'Um host 192.168.1.130/26 pertence a qual rede?',
    opcoes: ['192.168.1.0/26', '192.168.1.64/26', '192.168.1.128/26', '192.168.1.192/26'],
    correta: 2,
    explicacao:
      '130 E 255.255.255.192 = 192.168.1.128. Essa rede /26 vai de .128 (rede) até .191 (broadcast).',
  },
  {
    pergunta: 'Qual é a máscara decimal do prefixo /27?',
    opcoes: ['255.255.255.0', '255.255.255.128', '255.255.255.192', '255.255.255.224'],
    correta: 3,
    explicacao: '/27 tem 27 bits 1 seguidos de 5 zeros: 11111111.11111111.11111111.11100000 = 255.255.255.224.',
  },
  {
    pergunta: 'Quantos hosts utilizáveis cabem em uma rede /29?',
    opcoes: ['4', '6', '8', '14'],
    correta: 1,
    explicacao: '2^(32 − 29) = 8 endereços; descontando rede e broadcast, sobram 6 hosts utilizáveis.',
  },
]

const DEFAULT_OCTETS = ['192', '168', '0', '10']

export default function App() {
  const [octets, setOctets] = useState<string[]>(DEFAULT_OCTETS)
  const [prefix, setPrefix] = useState(26)
  const [resetKey, setResetKey] = useState(0)
  const [hostsSolved, setHostsSolved] = useState(false)
  const [hasPinged, setHasPinged] = useState(false)
  const [quizAnswers, setQuizAnswers] = useState<(number | null)[]>([null, null, null])
  const [quizChecked, setQuizChecked] = useState(false)

  const parsedOctets = useMemo(() => {
    const clean = octets.map((octet) => octet.trim())
    if (clean.some((octet) => !/^\d{1,3}$/.test(octet))) return null
    const numbers = clean.map(Number)
    if (numbers.some((number) => number > 255)) return null
    return numbers
  }, [octets])

  const acertos = useMemo(
    () => QUIZ.reduce((total, question, index) => (quizAnswers[index] === question.correta ? total + 1 : total), 0),
    [quizAnswers],
  )

  const score = (hostsSolved ? 10 : 0) + (hasPinged ? 10 : 0) + (quizChecked ? acertos * 10 : 0)
  const quizComplete = quizAnswers.every((answer) => answer !== null)

  const handleOctetChange = (index: number, value: string) => {
    const clean = value.replace(/[^\d]/g, '').slice(0, 3)
    setOctets((previous) => previous.map((octet, position) => (position === index ? clean : octet)))
  }

  const randomizeAddress = () => {
    const bases = [
      [192, 168],
      [10, 0],
      [172, 16],
      [198, 51],
    ]
    const base = bases[Math.floor(Math.random() * bases.length)]
    const third = Math.floor(Math.random() * 256)
    const fourth = Math.floor(Math.random() * 254) + 1
    const prefixes = [16, 24, 25, 26, 27, 28, 30]
    setOctets([String(base[0]), String(base[1]), String(third), String(fourth)])
    setPrefix(prefixes[Math.floor(Math.random() * prefixes.length)])
  }

  const escolherResposta = (questionIndex: number, optionIndex: number) => {
    if (quizChecked) return
    setQuizAnswers((previous) => previous.map((answer, index) => (index === questionIndex ? optionIndex : answer)))
  }

  const reiniciar = () => {
    setOctets(DEFAULT_OCTETS)
    setPrefix(26)
    setHostsSolved(false)
    setHasPinged(false)
    setQuizAnswers([null, null, null])
    setQuizChecked(false)
    setResetKey((value) => value + 1)
  }

  return (
    <Layout>
      <div className="mb-5 grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
        <div>
          <span className="chip bg-brand-100 text-brand-700">
            <Network size={13} aria-hidden="true" /> Laboratório interativo · IPv4
          </span>
          <h2 className="mt-2 text-2xl font-black text-slate-900 sm:text-3xl">{ovaConfig.tituloCurto}</h2>
          <p className="mt-1 max-w-2xl text-sm text-slate-600">{ovaConfig.subtitulo}</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ScorePill score={score} total={TOTAL_SCORE} />
          <RestartButton onClick={reiniciar} />
        </div>
      </div>

      <Card className="mb-4">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[11px] font-extrabold uppercase tracking-wide text-slate-500">Missão</span>
            <MissionStep done={hostsSolved} label="Desafio de hosts" points={10} />
            <MissionStep done={hasPinged} label="Ping executado" points={10} />
            <MissionStep done={quizChecked} label={quizChecked ? `Quiz (${acertos}/3)` : 'Quiz'} points={30} />
          </div>
          <div className="sm:w-64">
            <Progress value={score} max={TOTAL_SCORE} label="Pontuação da missão" />
          </div>
        </div>
      </Card>

      <div className="grid gap-4 lg:grid-cols-[1.25fr_1fr]">
        <div className="min-w-0 space-y-4">
          <AddressCard
            octets={octets}
            prefix={prefix}
            onOctetChange={handleOctetChange}
            onPrefixChange={setPrefix}
            onRandomize={randomizeAddress}
          />
          <CalculationPanel octets={parsedOctets} prefix={prefix} />
        </div>

        <div className="min-w-0 space-y-4">
          <HostsChallenge onSolved={() => setHostsSolved(true)} resetKey={resetKey} />
          <BinaryLab suggestedOctet={parsedOctets ? parsedOctets[3] : null} resetKey={resetKey} />
        </div>
      </div>

      <div className="mt-4">
        <PingLab onPing={() => setHasPinged(true)} resetKey={resetKey} />
      </div>

      <Card className="mt-4">
        <SectionTitle
          icon={<Trophy size={18} />}
          title="6. Quiz de fixação"
          hint="Liberado depois do primeiro ping — 10 pontos por acerto"
        />

        {!hasPinged ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-7 text-center">
            <Lock size={22} className="mx-auto text-slate-400" aria-hidden="true" />
            <p className="mt-2 text-sm font-extrabold text-slate-700">Faça o primeiro ping para liberar as perguntas.</p>
            <p className="mt-1 text-xs text-slate-500">Use o simulador de rede logo acima e clique em “Ping”.</p>
          </div>
        ) : (
          <>
            <div className="grid gap-3 lg:grid-cols-3">
              {QUIZ.map((question, questionIndex) => (
                <fieldset
                  key={question.pergunta}
                  className="min-w-0 rounded-2xl border border-slate-200 bg-slate-50/70 p-3"
                >
                  <legend className="px-1 text-sm font-extrabold leading-snug text-slate-800">
                    {questionIndex + 1}. {question.pergunta}
                  </legend>
                  <div className="mt-2 grid gap-1.5">
                    {question.opcoes.map((option, optionIndex) => {
                      const marked = quizAnswers[questionIndex] === optionIndex
                      const correct = question.correta === optionIndex
                      const style = quizChecked
                        ? correct
                          ? 'border-emerald-300 bg-emerald-50 text-emerald-800'
                          : marked
                            ? 'border-rose-300 bg-rose-50 text-rose-800'
                            : 'border-slate-200 bg-white text-slate-500'
                        : marked
                          ? 'border-brand-400 bg-brand-50 text-brand-800'
                          : 'border-slate-200 bg-white text-slate-700 hover:border-brand-200 hover:bg-brand-50/60'
                      return (
                        <button
                          key={option}
                          type="button"
                          onClick={() => escolherResposta(questionIndex, optionIndex)}
                          aria-pressed={marked}
                          disabled={quizChecked}
                          className={`rounded-lg border px-3 py-2 text-left text-xs font-bold transition disabled:cursor-default ${style}`}
                        >
                          {option}
                          {quizChecked && correct ? ' ✓' : quizChecked && marked ? ' ✗' : ''}
                        </button>
                      )
                    })}
                  </div>
                  {quizChecked ? (
                    <p className="mt-2 text-[11px] leading-relaxed text-slate-500">{question.explicacao}</p>
                  ) : null}
                </fieldset>
              ))}
            </div>

            <div className="mt-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              {!quizChecked ? (
                <PrimaryButton onClick={() => setQuizChecked(true)} disabled={!quizComplete} className="w-full sm:w-auto">
                  <CheckCircle2 size={16} aria-hidden="true" /> Conferir respostas
                </PrimaryButton>
              ) : (
                <div className="min-w-0 flex-1">
                  <Feedback
                    status={acertos === QUIZ.length ? 'correct' : acertos >= 2 ? 'info' : 'wrong'}
                    title={`${acertos} de ${QUIZ.length} acertos — +${acertos * 10} pontos`}
                  >
                    {acertos === QUIZ.length
                      ? 'Perfeito! Você dominou máscara, rede e quantidade de hosts.'
                      : acertos >= 2
                        ? 'Boa! Reveja as explicações das questões marcadas e tente de novo no reinício.'
                        : 'Vale revisar o painel de cálculos e a fórmula 2^(32 − prefixo) − 2 antes de tentar de novo.'}
                    {score === TOTAL_SCORE ? ' Pontuação máxima da missão: 50/50!' : ''}
                  </Feedback>
                </div>
              )}
              {quizChecked ? <RestartButton onClick={reiniciar} /> : null}
            </div>

            {score === TOTAL_SCORE ? (
              <div className="mt-3 flex items-center gap-2 rounded-xl bg-amber-50 px-3 py-2 text-sm font-extrabold text-amber-800">
                <Sparkles size={16} aria-hidden="true" /> Laboratório concluído com 50/50 pontos!
              </div>
            ) : null}
          </>
        )}
      </Card>
    </Layout>
  )
}

function MissionStep({ done, label, points }: { done: boolean; label: string; points: number }) {
  return (
    <span className={`chip ${done ? 'bg-emerald-50 text-emerald-700' : 'bg-slate-100 text-slate-500'}`}>
      {done ? <CheckCircle2 size={13} aria-hidden="true" /> : <Circle size={13} aria-hidden="true" />}
      {label} · +{points}
    </span>
  )
}
