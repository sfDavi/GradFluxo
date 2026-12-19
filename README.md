<div align="center">

<img src=".github/assets/banner.png" alt="GradFluxo: sua grade curricular como um fluxograma interativo" width="100%" />

<br />

**Saiba em segundos o que você já cursou, o que pode cursar agora e quanto falta para se formar.**

[![Acessar o GradFluxo](https://img.shields.io/badge/Abrir_o_app-grad--fluxo.vercel.app-024ad8?style=for-the-badge)](https://grad-fluxo.vercel.app/)

![React](https://img.shields.io/badge/React_19-20232a?logo=react&logoColor=61dafb)
![TypeScript](https://img.shields.io/badge/TypeScript_5.9-3178c6?logo=typescript&logoColor=white)
![Vite](https://img.shields.io/badge/Vite_7-646cff?logo=vite&logoColor=white)
![Sem backend](https://img.shields.io/badge/backend-nenhum-047857)
![Licença MIT](https://img.shields.io/badge/licen%C3%A7a-MIT-6d28d9)

</div>

---

## Por que o GradFluxo existe

PDF da matriz curricular numa aba, histórico na outra, e a mesma dúvida de sempre: *o que eu posso cursar no próximo semestre e quanto falta para formar?*

O GradFluxo responde isso com um fluxograma interativo da sua grade. Cada disciplina é um cartão, cada pré-requisito é uma linha, e cada clique mostra na hora o que foi liberado e quanto da carga horária já foi cumprida. Tudo roda no navegador, sem conta, sem servidor e sem enviar seus dados a ninguém.

<div align="center">
  <img src=".github/assets/fluxograma.png" alt="Fluxograma de Ciência da Computação com a cadeia de pré-requisitos de uma disciplina destacada" width="100%" />
  <sub>Passe o mouse sobre uma disciplina e toda a cadeia de pré-requisitos, diretos e indiretos, se acende.</sub>
</div>

<br />

<div align="center">
  <img src=".github/assets/progresso.png" alt="Painel de progresso com a carga horária cumprida em horas e porcentagem, por núcleo e em atividades complementares" width="100%" />
  <sub>Embaixo do fluxograma, o progresso em horas e em porcentagem: no total, em cada núcleo e nas atividades complementares.</sub>
</div>

## O que dá para fazer

| Funcionalidade | Como funciona |
|---|---|
| **Marcar o que já cursou** | Um clique numa disciplina disponível conta ela como cursada. Clicar de novo desmarca, e tudo que dependia dela é desmarcado em cascata, com um botão **Desfazer** logo em seguida. |
| **Destacar disciplinas** | Clique com o botão direito para destacar uma disciplina com um contorno magenta. Serve para as que você está cursando agora ou para qualquer outra que queira acompanhar. O destaque não entra na conta de horas. |
| **Enxergar dependências** | Linhas ligam cada disciplina aos seus pré-requisitos. No hover, a cadeia inteira é destacada e o resto esmaece. |
| **Marcar um semestre inteiro** | O botão no topo de cada coluna marca de uma vez todas as disciplinas disponíveis daquele período. |
| **Planejar optativas e Núcleo Livre** | Arraste disciplinas optativas e de Núcleo Livre para o semestre em que pretende cursá-las. O rearranjo fica salvo. |
| **Acompanhar o progresso** | Barra geral de carga horária e barras por núcleo (Comum, Específico, Livre, Optativo), além de um controle para as **atividades complementares**, que entram no total para o progresso chegar de fato a 100%. |
| **Buscar e filtrar** | Busca por nome ou código (atalho <kbd>Ctrl</kbd>+<kbd>K</kbd>, sem diferenciar acentos) e filtros combináveis por núcleo e por status. |
| **Ver detalhes** | O botão **i** abre um painel com carga horária, semestre recomendado, pré-requisitos, o que a disciplina desbloqueia e a ementa, quando disponível. |
| **Levar seu progresso junto** | O progresso já fica salvo no navegador. **Salvar** baixa um arquivo `.json` como cópia de segurança, e **Importar** abre esse arquivo em outro computador. |
| **Tema claro e escuro** | Com cores medidas para contraste WCAG AA nos dois temas. |
| **Celular** | Em telas pequenas o fluxograma vira uma lista de semestres em acordeão. |

### O código de cores

| Cor | Status | Significado |
|---|---|---|
| Verde | **Cursada** | Você já concluiu a disciplina. |
| Azul | **Cursável** | Todos os pré-requisitos estão cumpridos. Pode cursar. |
| Cinza | **Não cursável** | Ainda falta algum pré-requisito. |
| Contorno magenta tracejado | **Cursando ou marcada** | Destacada por você com o botão direito, seja por estar cursando agora ou por qualquer outro motivo. |

<div align="center">
  <img src=".github/assets/fluxograma-escuro.png" alt="Fluxograma no tema escuro com o painel de progresso por núcleo e atividades complementares" width="100%" />
  <sub>Tema escuro, com o progresso geral, por núcleo e das atividades complementares.</sub>
</div>

## Cursos disponíveis

O catálogo atual cobre cursos da área de computação da Universidade Federal de Goiás (UFG). Alguns têm mais de uma grade em vigor, e a tela inicial agrupa as grades de um mesmo curso pelo ano, para ninguém abrir a errada.

| Curso | Grade | Arquivo |
|---|---|---|
| Bacharelado em Ciência da Computação | CICOMP-BI-4 (2024) | `bcc-24.json` |
| Bacharelado em Ciência da Computação | CICOMP-BI-3 (2017) | `bcc-17.json` |
| Bacharelado em Engenharia de Software | ENGSO-BN-3 (2024) | `bes-ufg-24.json` |
| Bacharelado em Engenharia de Software | ENGSO-BN-2 (2017) | `bes-ufg-17.json` |
| Bacharelado em Inteligência Artificial | INTART-BI-1 (2020) | `ia-20.json` |
| Bacharelado em Sistemas de Informação | SIINF-BN-2 | `si-17.json` |

<div align="center">
  <img src=".github/assets/landing.png" alt="Tela inicial com os cursos agrupados por grade" width="100%" />
</div>

> [!TIP]
> **Seu curso não está aqui?** Adicionar um curso é a contribuição mais valiosa que você pode fazer, e não exige escrever código. Veja [como adicionar um curso](#adicionando-um-curso).

## Rodando localmente

**Você vai precisar de:** [Node.js](https://nodejs.org/) **20.19 ou superior** (ou 22.12+), exigência do Vite 7, e npm.

```bash
git clone https://github.com/sfDavi/GradFluxo.git
cd GradFluxo
npm install
npm run dev
```

Pronto: abra **http://localhost:5173** no navegador. O Vite recarrega a página sozinho a cada alteração salva.

| Comando | O que faz |
|---|---|
| `npm run dev` | Sobe o servidor de desenvolvimento com recarga automática. |
| `npm run build` | Checa os tipos com `tsc` e gera o build de produção em `dist/`. |
| `npm run preview` | Serve o build de produção localmente, em http://localhost:4173. |
| `npm run lint` | Roda o ESLint em todo o projeto. |

> [!NOTE]
> O build de produção é um site estático (HTML, CSS, JS e os JSON dos cursos). Ele pode ser hospedado em qualquer serviço de arquivos estáticos. A versão pública roda na Vercel.

## Adicionando um curso

Cada curso é um único arquivo JSON. Não é preciso mexer em nenhum componente.

1. Crie o arquivo em `public/cursos/`, por exemplo `public/cursos/ec-24.json`.
2. Adicione o nome do arquivo à lista em `public/cursos/index.json`. A ordem dessa lista é a ordem em que os cursos aparecem na tela inicial.
3. Rode `npm run dev` e confira o fluxograma: as linhas devem ligar as disciplinas certas e as horas por núcleo devem fechar.

### Formato do arquivo

```json
{
  "codigoCurso": "ENGCOMP-BI-1 2024",
  "nomeCurso": "Bacharelado em Engenharia de Computação",
  "numeroSemestres": 10,
  "cargaHorariaTotal": 3600,
  "cargaHorariaNucleoComum": 1200,
  "cargaHorariaNucleoEspecifico": 1800,
  "cargaHorariaNucleoLivre": 128,
  "cargaHorariaNucleoOptativo": 256,
  "disciplinas": [
    {
      "codigoDisciplina": "INF0446",
      "nomeDisciplina": "Introdução à Programação",
      "semestre": 1,
      "cargaHoraria": 128,
      "nucleo": "comum",
      "prerequisitos": []
    },
    {
      "codigoDisciplina": "INF0447",
      "nomeDisciplina": "Algoritmos e Estruturas de Dados 1",
      "semestre": 2,
      "cargaHoraria": 64,
      "nucleo": "comum",
      "prerequisitos": ["INF0446"],
      "ementa": "Texto opcional exibido no painel de detalhes."
    }
  ]
}
```

<details>
<summary><b>Referência de cada campo</b></summary>

<br />

**Curso**

| Campo | Tipo | Descrição |
|---|---|---|
| `codigoCurso` | texto | Identificador único da grade. Se terminar com um espaço e um ano de quatro dígitos (`"CICOMP-BI-4 2024"`), a tela inicial mostra o ano em destaque e agrupa as grades do mesmo curso. |
| `nomeCurso` | texto | Nome exibido. Grades com o mesmo nome são agrupadas num único cartão. |
| `numeroSemestres` | número | Duração recomendada do curso. |
| `cargaHorariaTotal` | número | Carga horária total exigida para formar, em horas. |
| `cargaHorariaNucleoComum` | número | Horas exigidas no Núcleo Comum. |
| `cargaHorariaNucleoEspecifico` | número | Horas exigidas no Núcleo Específico. |
| `cargaHorariaNucleoLivre` | número | Horas exigidas no Núcleo Livre. |
| `cargaHorariaNucleoOptativo` | número | Horas exigidas em disciplinas optativas. |
| `disciplinas` | lista | As disciplinas da grade, descritas abaixo. |

**Disciplina**

| Campo | Tipo | Descrição |
|---|---|---|
| `codigoDisciplina` | texto | Código oficial, único dentro do curso. É ele que os pré-requisitos referenciam. |
| `nomeDisciplina` | texto | Nome exibido no cartão. |
| `semestre` | número | Semestre recomendado, que define a coluna. |
| `cargaHoraria` | número | Carga horária da disciplina, em horas. |
| `nucleo` | texto | Um de `"comum"`, `"especifico"`, `"livre"` ou `"optativo"`. Disciplinas `livre` e `optativo` podem ser arrastadas entre semestres. |
| `prerequisitos` | lista de textos | Códigos das disciplinas exigidas antes. Use `[]` quando não houver. |
| `ementa` | texto, opcional | Ementa mostrada no painel de detalhes. |

</details>

> [!IMPORTANT]
> **Atividades complementares não são cadastradas como disciplina.** O app calcula essas horas sozinho: é o que sobra de `cargaHorariaTotal` depois de somar os quatro núcleos. Por isso os quatro campos de núcleo precisam bater com a soma real das disciplinas de cada núcleo.

> [!WARNING]
> **Não altere o `codigoCurso` de uma grade que já está publicada.** O progresso de cada estudante é salvo no navegador usando esse código como chave. Se ele mudar, todo mundo perde o que marcou naquela grade.

## Como funciona por dentro

O GradFluxo é uma SPA em React sem backend e sem roteador. A fonte de verdade dos cursos são arquivos JSON estáticos, e a fonte de verdade do progresso é o `localStorage` do navegador.

```mermaid
flowchart LR
    JSON["public/cursos/*.json"] -->|fetch| Load["loadCursos"]
    Load --> Sel["CourseSelection<br/>tela inicial"]
    Sel -->|escolhe a grade| Flow["FlowchartView<br/>fluxograma"]
    Flow <--> State["useCursoState<br/>cursadas, cursando,<br/>plano, complementares"]
    State <-->|lê e grava| LS[("localStorage")]
    State --> Status["calcularStatus"]
    Status --> Flow
```

### Estrutura

```
GradFluxo/
├── public/
│   └── cursos/                  Catálogo: um JSON por grade, listados em index.json
├── src/
│   ├── main.tsx                 Ponto de entrada (carrega a fonte Manrope e os estilos)
│   ├── App.tsx                  Alterna entre a tela inicial e o fluxograma
│   ├── App.css · index.css      Estilos dos componentes e tokens de design dos dois temas
│   ├── types/                   Tipos Curso, Disciplina, Nucleo e Status
│   ├── utils/
│   │   ├── loadCursos.ts        Busca index.json e cada arquivo de curso
│   │   ├── calcularStatus.ts    Define o status de cada disciplina
│   │   ├── cargaHoraria.ts      Horas de atividades complementares
│   │   ├── catalogo.ts          Agrupa grades por curso e lê o percentual salvo
│   │   └── normalizeText.ts     Normaliza texto para busca sem acentos
│   ├── hooks/
│   │   ├── useCursoState.ts     Estado do curso, persistência e regras de marcação
│   │   ├── usePrerequisiteLines.ts  Calcula as curvas SVG e a cadeia destacada no hover
│   │   ├── useFilters.ts        Busca e filtros por núcleo e status
│   │   ├── useDragDrop.ts       Arrastar optativas e Núcleo Livre entre semestres
│   │   ├── useMobileDetect.ts   Alterna para o layout de celular
│   │   └── useTheme.ts          Tema claro e escuro
│   └── components/
│       ├── CourseSelection.tsx  Tela inicial com catálogo e busca
│       ├── FlowchartView.tsx    Fluxograma, cabeçalho, ajuda e progresso
│       ├── MobileAccordion.tsx  Versão em acordeão para telas pequenas
│       ├── DisciplinaDrawer.tsx Painel de detalhes da disciplina
│       ├── ProgressByNucleo.tsx Barras por núcleo e controle das complementares
│       ├── SaveButton.tsx · ImportButton.tsx  Backup e restauração do progresso
│       └── SearchBar · FilterChips · ThemeToggle · UndoToast
└── index.html
```

### As regras

**Status de uma disciplina.** `calcularStatus` olha para o conjunto de disciplinas cursadas e decide:

1. Está no conjunto? **Cursada**.
2. Todos os pré-requisitos estão no conjunto, ou não há nenhum? **Cursável**.
3. Caso contrário, **não cursável**.

**Desmarcar em cascata.** Ao desmarcar uma disciplina, o app percorre o grafo de dependentes e remove também tudo o que dependia dela, direta ou indiretamente. Assim o estado nunca fica inconsistente, com uma disciplina cursada sem seus pré-requisitos. Quando a cascata atinge outras disciplinas, aparece a opção de desfazer.

**Progresso.** O percentual é `(horas das disciplinas cursadas + horas complementares) / cargaHorariaTotal`. A tela inicial usa exatamente a mesma conta, então os dois números sempre batem.

### O que fica salvo no navegador

Tudo é guardado por grade, usando o `codigoCurso` na chave:

| Chave | Conteúdo |
|---|---|
| `gradfluxo-cursadas-<codigoCurso>` | Disciplinas cursadas |
| `gradfluxo-cursando-<codigoCurso>` | Disciplinas destacadas como cursando ou marcadas |
| `gradfluxo-plano-<codigoCurso>` | Optativas e Núcleo Livre movidas de semestre |
| `gradfluxo-complementares-<codigoCurso>` | Horas de atividades complementares |
| `gradfluxo-theme` | Tema escolhido |

> [!CAUTION]
> Como não há conta nem sincronização, abrir o app em outro navegador ou numa aba anônima começa do zero, e limpar os dados do site apaga o progresso. Use **Salvar** para guardar uma cópia.

## Stack

| Tecnologia | Papel |
|---|---|
| [React 19](https://react.dev/) | Interface e estado, só com hooks, sem biblioteca de estado externa |
| [TypeScript 5.9](https://www.typescriptlang.org/) | Tipagem estática em modo estrito |
| [Vite 7](https://vite.dev/) | Servidor de desenvolvimento e build |
| SVG nativo | Linhas de pré-requisito, sem biblioteca de grafos |
| CSS puro | Tokens de design e temas via variáveis CSS |
| [Manrope](https://fonts.google.com/specimen/Manrope) | Tipografia, servida pelo próprio app via `@fontsource-variable/manrope` |
| ESLint | Padronização do código |

A única dependência de produção além do React é a fonte.

## Contribuindo

Contribuições são muito bem-vindas, de um ajuste de pré-requisito a uma funcionalidade nova.

**Por onde começar**

- **Adicionar um curso ou uma grade nova.** É a forma mais direta de levar o GradFluxo a mais estudantes.
- **Corrigir dados.** Achou um pré-requisito errado, uma carga horária trocada ou um nome desatualizado? Um PR mudando só o JSON já resolve.
- **Preencher ementas.** O campo `ementa` existe, mas ainda está vazio em todos os cursos.
- **Escrever testes.** O projeto ainda não tem testes automatizados, e funções como `calcularStatus` e `getHorasComplementares` são ótimas candidatas.
- **Relatar bugs e sugerir ideias** pelas [issues](https://github.com/sfDavi/GradFluxo/issues).

**Fluxo sugerido**

1. Faça um fork e crie uma branch a partir de `main`: `git checkout -b meu-ajuste`.
2. Faça a alteração e rode `npm run lint` e `npm run build`. Os dois devem passar sem erros.
3. Teste no navegador, nos temas claro e escuro, e se possível numa tela estreita.
4. Abra um Pull Request explicando o que mudou e por quê. Se mexeu em dados de curso, cite a fonte oficial (PPC ou matriz curricular).

## Licença

Distribuído sob a licença [MIT](LICENSE). Use, modifique e compartilhe à vontade.

<div align="center">
<br />
<sub>Feito para quem já perdeu tempo demais montando a grade numa planilha.</sub>
</div>
