export type OvaConfig = {
  numero: number
  slug: string
  titulo: string
  tituloCurto: string
  subtitulo: string
  disciplina: string
  disciplinasVinculadas: string[]
  descricao: string
  objetivos: string[]
  publico: string
  categoria: string
  autor: {
    nome: string
    cargo: string
    instituicao: string
    campus: string
  }
  ano: number
  licencaConteudo: string
  licencaCodigo: string
  repoUrl: string
}

export const ovaConfig: OvaConfig = {
  numero: 34,
  slug: "ova-34-ipv4-na-pratica",
  titulo: "Laboratório IPv4 — Máscara, Rede e Ping",
  tituloCurto: "Laboratório IPv4",
  subtitulo: "Calcule rede e broadcast, descubra quantos hosts cabem e veja dois PCs se comunicarem.",
  disciplina: "Redes de Computadores",
  disciplinasVinculadas: ["Redes de Computadores", "Arquitetura de Computadores"],
  descricao:
    "Laboratório com montagem de endereço IPv4 e máscara, cálculo de endereço de rede, broadcast e faixa de hosts, conversão de octetos para binário e simulação de ping entre dois computadores para decidir se estão na mesma sub-rede.",
  objetivos: [
    "Converter octetos entre decimal e binário.",
    "Calcular endereço de rede, broadcast e quantidade de hosts a partir de um prefixo CIDR.",
    "Decidir se dois hosts pertencem à mesma sub-rede.",
    "Interpretar o resultado de um ping com base na máscara configurada.",
  ],
  publico: 'Estudantes dos cursos de informática',
  categoria: 'Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)',
  autor: {
    nome: "Douglas Barbosa Sousa",
    cargo: "Docente EBTT",
    instituicao: "Instituto Federal do Paraná (IFPR)",
    campus: "Campus Assis Chateaubriand",
  },
  ano: 2026,
  licencaConteudo: 'Creative Commons CC BY-NC-SA 4.0',
  licencaCodigo: 'MIT',
  repoUrl: "https://github.com/douglasou-prof/ova-34-ipv4-na-pratica",
}
