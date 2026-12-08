# Laboratório IPv4 — Máscara, Rede e Ping

**OVA 34 — Redes de Computadores**  
Cursos de Informática — Instituto Federal do Paraná (IFPR)

[![Publicado na Vercel](https://img.shields.io/badge/Vercel-vers%C3%A3o%20publicada-000000?logo=vercel)](https://ova-34-ipv4-na-pratica.vercel.app)
[![Licença MIT](https://img.shields.io/badge/c%C3%B3digo-MIT-blue)](LICENSE)
[![Conteúdo CC BY-NC-SA 4.0](https://img.shields.io/badge/conte%C3%BAdo-CC%20BY--NC--SA%204.0-green)](https://creativecommons.org/licenses/by-nc-sa/4.0/deed.pt-br)

## Resumo

Laboratório com montagem de endereço IPv4 e máscara, cálculo de endereço de rede, broadcast e faixa de hosts, conversão de octetos para binário e simulação de ping entre dois computadores para decidir se estão na mesma sub-rede.

O objeto é uma micro-aplicação web 100% client-side: toda a lógica roda no navegador, sem
backend, banco de dados ou APIs pagas. Basta abrir a URL publicada para usar em laboratório
ou no celular.

- **Versão publicada:** https://ova-34-ipv4-na-pratica.vercel.app
- **Repositório:** https://github.com/douglasou-prof/ova-34-ipv4-na-pratica
- **Público-alvo:** Estudantes dos cursos de informática
- **Dificuldade sugerida:** Avançada
- **Tempo estimado de atividade:** 25 a 40 minutos

## Objetivos de aprendizagem

- Converter octetos entre decimal e binário.
- Calcular endereço de rede, broadcast e quantidade de hosts a partir de um prefixo CIDR.
- Decidir se dois hosts pertencem à mesma sub-rede.
- Interpretar o resultado de um ping com base na máscara configurada.

## Disciplina e conteúdos abordados

- **Disciplina principal:** Redes de Computadores
- **Disciplinas vinculadas:** Redes de Computadores · Arquitetura de Computadores
- **Conteúdos:** Endereçamento IPv4, máscara de sub-rede, CIDR, endereço de rede e broadcast, hosts válidos, ping.

## Como usar em sala de aula

### Para o professor

Projete o laboratório e peça que cada dupla resolva um cenário diferente. Depois discuta por que dois computadores na mesma sala podem não se enxergar por causa da máscara.

Sugestão de mediação: apresente o problema sem revelar a solução, registre no quadro as
estratégias propostas pela turma e use o feedback da ferramenta como evidência da
aprendizagem. A interface é responsiva e funciona em computadores do laboratório e em
smartphones, sem instalação.

### Para o aluno

Monte o IP e a máscara, confira os cálculos de rede e broadcast, responda às perguntas e clique em Ping para testar a comunicação entre os dois PCs.

O botão **Reiniciar desafio** permite recomeçar a qualquer momento, sem perder o acesso à
ferramenta. O link **Sobre o OVA**, no cabeçalho, apresenta os créditos, os objetivos e a
licença.

## Tecnologias utilizadas

- React 19 + TypeScript
- Vite
- Tailwind CSS
- Lucide React (ícones)
- 100% client-side: nenhum dado é enviado a servidores

## Como rodar localmente

Pré-requisito: Node.js 20 ou superior.

```bash
npm install
npm run dev
```

O servidor de desenvolvimento abre em `http://localhost:5173`.

Para gerar a versão de produção:

```bash
npm run build
npm run preview
```

## Publicação

O projeto é publicado na Vercel e vinculado a este repositório: cada `push` na branch
`main` gera um novo deploy automático.

## Acessibilidade e responsividade

- Textos alternativos e rótulos ARIA nos controles interativos.
- Navegação por teclado nos elementos acionáveis.
- Contraste adequado e respeito à preferência `prefers-reduced-motion`.
- Layout adaptável de 320 px a monitores de laboratório.

## Créditos e autoria

- **Autor:** Douglas Barbosa Sousa — Docente EBTT, Instituto Federal do Paraná (IFPR) — Campus Assis Chateaubriand
- **Ano de publicação:** 2026
- **Categoria:** Produção Didático-Tecnológica / Objeto Virtual de Aprendizagem (OVA)
- **Contexto:** Produção didático-tecnológica individual

## Licença

- **Conteúdo didático:** Creative Commons CC BY-NC-SA 4.0
- **Código-fonte:** MIT (ver arquivo [LICENSE](LICENSE))

Uso educacional livre, com atribuição ao autor e à instituição. É vedado o uso comercial
do conteúdo sem autorização.
