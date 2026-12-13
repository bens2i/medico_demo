# GEMINI.md — Demo Jornada do Paciente (Pré-Consulta, Pós-Consulta, Riscos e Exames)

## 1. Objetivo e Escopo do Projeto
Construir uma aplicação web **100% estática (client-side)** de demonstração comercial para consultórios médicos, cobrindo a jornada do paciente ao redor da consulta sem substituir o prontuário eletrônico atual da clínica.

### O que o sistema faz
- Permite alternar dinamicamente entre **14 especialidades médicas** por meio de um seletor pesquisável (combobox) no topo da página.
- Disponibiliza **4 abas integradas** usando dados fictícios realistas pré-carregados por especialidade:
  1. **Pré-Consulta (Visão do Paciente):** alterna entre *1ª Consulta (Completa)* e *Retorno / Remarcação (Atualização)*, onde os dados da visita anterior vêm preenchidos para o paciente apenas confirmar (`Mantém igual`) ou editar (`Alterar`).
  2. **Painel do Médico (Riscos, Mudanças e Prontuário):**
     - Exibe no topo o card **"Resumo do que se atentar"** agrupando automaticamente todas as respostas marcadas como **Risco / Manejo** (destaque em vermelho/âmbar).
     - Destaca em **cor distinta** (azul/roxo) as **mudanças de rotina e respostas alteradas** em relação à consulta anterior (Diff Clínico). Respostas que sejam *novas/alteradas E de risco* recebem ambos os marcadores.
     - Gera texto limpo para cópia em 1 clique (`Copiar para o Prontuário`).
  3. **Pós-Consulta (Kit de Orientações):** permite selecionar blocos padronizados da especialidade, adicionar observações e data de retorno, gerando saída pronta para **WhatsApp** (cópia em 1 clique) e **PDF/Impressão limpa** (`@media print`).
  4. **Acompanhamento Histórico e Exames:**
     - Exibe a linha do tempo do paciente nos últimos 12–18 meses (consultas, métricas e kits enviados).
     - Exibe a **Tabela Evolutiva de Resultados de Exames** (linhas = biomarcadores, colunas = datas), destacando valores fora da faixa de referência (`Alto` / `Baixo`) e a variação em relação ao exame anterior.
     - Oferece o botão **"Simular Importação de Novo Exame"**, que carrega um laudo fictício realista da especialidade em uma tela de conferência rápida antes de adicionar os valores à tabela.
     - Exibe um **bloco informativo técnico** explicando ao médico/cliente as limitações da extração de exames sem IA (formatos diferentes entre laboratórios, PDFs escaneados, fotos e laudos descritivos) e por que a implementação real adiciona um agente de IA com conferência humana.
     - Oferece o botão **"Agendar Retorno e Enviar Nova Triagem"**, que gera a mensagem de WhatsApp da recepção e permite simular a abertura direta da Aba 1 no modo *Retorno / Remarcação*.
- Mantém alterações temporárias da demonstração em `localStorage` com botão **"Resetar Demo"** sempre acessível.

### Fora de escopo
- Backend, banco de dados remoto, autenticação de usuários, OCR ou integração real com APIs de IA/WhatsApp/prontuários.
- Armazenamento de dados reais de pacientes ou prontuário clínico definitivo.
- Frameworks com etapa de build obrigatória (React, Vue, Angular, Tailwind CLI, Vite).

### Critério objetivo de sucesso
- Aplicação funcional tanto abrindo `index.html` localmente (`file://`) quanto hospedada no GitHub Pages, sem erros no console.
- Todas as 14 especialidades carregando perguntas específicas com regras de risco, histórico coerente, tabela de exames e kits pós-consulta.
- Layout responsivo em celular (largura 360px+) sem rolagem horizontal.
- Todos os testes automatizados em `tests/` passando sem falhas no PowerShell.

---

## 2. Ambiente, Agente e Stack Técnica
- **Sistema Operacional e Shell:** Windows com PowerShell.
- **Agente Executor:** O próprio **Antigravity** atua como agente executor de desenvolvimento, validação e testes. **Não utilizar `GEMINI_API_KEY`, SDK `google-genai` nem chamadas externas a APIs de IA nesta demo estática.**
- **Frontend (Produção Estática):** HTML5, CSS3 (variáveis CSS, tema claro/escuro em paleta pastel, `@media print`) e JavaScript Vanilla (ES6+).
- **Testes e Validação Local:** Python 3.14 com `pytest` para validar integridade estrutural dos dados, contratos de schema, regras de risco/exames e responsividade mobile-first.
- **Bibliotecas Proibidas:** Frameworks JS pesados, jQuery, CDNs externas obrigatórias para funcionamento central (a aplicação deve rodar offline, usando fontes do sistema como fallback).

---

## 3. Arquitetura de Pastas e Modulos
Manter exatamente a estrutura abaixo, com responsabilidade única por arquivo:

```text
/
├── GEMINI.md
├── .gitignore
├── index.html                  # Estrutura semântica das 4 abas, header, combobox e área de impressão
├── css/
│   ├── theme.css               # Variáveis de cores (Claro/Escuro pastel + tokens de Risco e Mudança)
│   ├── layout.css              # Grid/Flexbox mobile-first, tabs, cards, tabelas responsivas e combobox
│   └── print.css               # Estilos exclusivos @media print para o Kit Pós-Consulta (A4 limpo)
├── js/
│   ├── data/
│   │   └── specialties.js      # Base única (window.SPECIALTIES_DATA) com as 14 especialidades em JSON estrito
│   ├── state.js                # Gestão de estado em memória + localStorage + função resetDemo()
│   ├── combobox.js             # Componente pesquisável de especialidades (teclado, mouse e toque mobile)
│   ├── clinicalEngine.js       # Motor puro: calcula Diff Clínico (mudanças) + avalia Regras de Risco + status de exames
│   ├── tabs/
│   │   ├── preConsulta.js      # Renderização e lógica da Aba 1 (1ª Consulta vs Retorno/Remarcação)
│   │   ├── painelMedico.js     # Renderização da Aba 2 (Resumo de Riscos + Mudanças de Rotina + Prontuário)
│   │   ├── posConsulta.js      # Renderização da Aba 3 (Kits, WhatsApp, impressão e registro no histórico)
│   │   └── historico.js        # Renderização da Aba 4 (Linha do tempo, Tabela de Exames, Importação Simulada e Remarcação)
│   └── app.js                  # Inicialização, troca de abas, toggle claro/escuro e orquestração de eventos
└── tests/
    ├── test_specialties_schema.py  # Valida as 14 especialidades, regras de risco, exames e formatos
    ├── test_mobile_and_html.py     # Valida viewport, CSS responsivo, ausência de overflow-x e alvos >= 44px
    └── test_static_integrity.py    # Valida ausência de API keys, links quebrados e sintaxe JS/JSON
4. Contratos de Entrada e Saída (Schemas)
4.1. Contrato de Dados (js/data/specialties.js)
Encoding obrigatório: UTF-8.

Declarar window.SPECIALTIES_DATA = [ ... ]; usando sintaxe JSON estrita (aspas duplas em chaves/strings, sem vírgulas sobrando) para funcionar via file:// e permitir parsing direto em Python nos testes.

Formato de datas exibidas: DD/MM/AAAA.

Cada item do array SPECIALTIES_DATA deve conter obrigatoriamente:

JSON
{
  "id": "string (snake_case da lista fechada)",
  "nome": "string",
  "clinicaFicticia": "string",
  "medicoFicticio": "string",
  "crmFicticio": "string",
  "paciente": {
    "nome": "string",
    "idade": "string",
    "ultimaConsulta": "DD/MM/AAAA"
  },
  "triagemBaseAnterior": {
    "queixaAnterior": "string",
    "medicamentos": ["string"],
    "alergias": ["string"],
    "condicoesCronicas": ["string"]
  },
  "perguntasEspecificas": [
    {
      "id": "string",
      "label": "string",
      "tipo": "text | textarea | select | radio",
      "opcoes": ["string (obrigatorio se select/radio)"],
      "respostaAnterior": "string",
      "regraRisco": {
        "gatilhos": ["string (valores ou palavras-chave que disparam alerta)"],
        "nivel": "alto | moderado",
        "orientacaoManejo": "string (texto curto para o card 'Resumo do que se atentar')"
      }
    }
  ],
  "examesIniciais": {
    "datas": ["DD/MM/AAAA", "DD/MM/AAAA"],
    "biomarcadores": [
      {
        "id": "string",
        "nome": "string",
        "unidade": "string",
        "refMin": 0,
        "refMax": 100,
        "valores": [85, 92]
      }
    ],
    "laudoSimulado": {
      "data": "DD/MM/AAAA",
      "laboratorio": "string",
      "resultados": [
        { "biomarcadorId": "string", "valor": 108 }
      ]
    }
  },
  "metricasHistorico": [
    {
      "nome": "string",
      "unidade": "string",
      "serie": [
        { "data": "DD/MM/AAAA", "valor": "string ou number" }
      ]
    }
  ],
  "kitsPosConsulta": [
    {
      "id": "string",
      "titulo": "string",
      "textoOrientacao": "string"
    }
  ],
  "historicoInicial": [
    {
      "data": "DD/MM/AAAA",
      "tipo": "Consulta | Retorno | Kit Enviado",
      "resumo": "string",
      "destaques": ["string"]
    }
  ]
}
4.2. Otimização Obrigatória de HTML/CSS para Celulares (Mobile-First)
<meta name="viewport" content="width=device-width, initial-scale=1.0"> obrigatório no <head> do index.html.

Layout construído mobile-first usando CSS Flexbox/Grid com quebra obrigatória para coluna única em telas < 768px.

Proibição estrita de rolagem horizontal na página (overflow-x: hidden; no html, body e box-sizing: border-box; global).

A Tabela Evolutiva de Exames e tabelas de métricas devem estar encapsuladas em container com overflow-x: auto; (mantendo a coluna de nome do exame legível no mobile) ou convertidas em cards empilhados quando apropriado.

Indicadores de evolução devem ter largura 100% e redimensionamento fluido.

Todos os botões, abas, inputs, checkboxes e itens do combobox devem possuir área de toque confortável com altura mínima de 44px (min-height: 44px).

5. Regras de Negócio e Listas Fechadas
5.1. Lista Fechada das 14 Especialidades (id obrigatórios)
Não criar, renomear nem omitir nenhum id fora desta lista:

clinica_geral — Clínica Geral

pediatria — Pediatria

anestesiologia — Anestesiologia (foco em avaliação pré-anestésica, jejum, via aérea, anticoagulantes, histórico anestésico e alta ambulatorial)

cardiologia — Cardiologia

endocrinologia — Endocrinologia

dermatologia — Dermatologia

oftalmologia — Oftalmologia

neurologia — Neurologia

urologia — Urologia

ginecologia — Ginecologia e Obstetrícia

ortopedia — Ortopedia e Traumatologia

psiquiatria — Psiquiatria

otorrinolaringologia — Otorrinolaringologia

gastroenterologia — Gastroenterologia

5.2. Regras de Conteúdo por Especialidade
Cada especialidade deve ter no mínimo: 4 perguntasEspecificas (pelo menos 2 com regraRisco ativa), 3 biomarcadores em examesIniciais (com pelo menos 2 datas iniciais + 1 laudoSimulado), 2 metricasHistorico, 3 kitsPosConsulta e 3 eventos no historicoInicial cobrindo 12 a 18 meses.

5.3. Camadas Visuais no Painel do Médico (Aba 2)
O clinicalEngine.js deve avaliar e separar claramente duas camadas com tokens de cor distintos no theme.css:

Camada de Risco / Manejo (--risk-high vermelho / --risk-mod âmbar):

Dispara quando uma resposta da anamnese contém algum dos gatilhos definidos em regraRisco (comparação case-insensitive) ou quando há alergias preenchidas.

Gera no topo da Aba 2 o card "Resumo do que se atentar", listando cada risco identificado + sua orientacaoManejo.

Camada de Mudança de Rotina / Resposta (--change-accent azul/roxo):

No modo Retorno / Remarcação, compara cada bloco (medicamentos, alergias, condições crônicas e perguntas específicas) com triagemBaseAnterior / respostaAnterior, classificando em inalterado, alterado, adicionado ou removido.

Exibe o card "Mudanças desde a última consulta" destacando apenas o que mudou.

Interseção: Quando um item for simultaneamente Risco e Alterado/Novo, exibir ambos os badges ([RISCO] + [NOVO/ALTERADO]).

Cópia para Prontuário: Texto puro estruturado em seções: [ALERTAS / PONTOS DE ATENÇÃO], [MUDANÇAS DESDE A ÚLTIMA CONSULTA] e [DADOS MANTIDOS].

5.4. Tabela Evolutiva de Exames e Nota Técnica sobre IA (Aba 4)
Exibir a tabela evolutiva com os biomarcadores nas linhas e as datas nas colunas.

Classificar automaticamente cada valor numérico frente a refMin e refMax: Normal, Alto (acima de refMax) ou Baixo (abaixo de refMin), com badge visual claro e seta de variação em relação à coluna anterior.

Ao clicar em "Simular Importação de Novo Exame", abrir um painel de conferência rápida pré-preenchido com laudoSimulado (permitindo editar valores antes de confirmar). Ao confirmar, inserir a nova coluna na tabela e registrar o evento no histórico.

Exibir logo abaixo da tabela um bloco informativo fixo (callout) com o seguinte texto explicativo (pode ajustar pontuação, mantendo o sentido íntegro):

Nota sobre leitura automática de exames (Implementação Real vs. Demo):
Nesta demonstração estática, a importação de exames é simulada localmente. Em um consultório real, a forma mais confiável de ler diferentes tipos de exames é adicionar um agente de IA (com conferência rápida da equipe antes de salvar). A extração puramente programática (sem IA) enfrenta limitações práticas importantes: cada laboratório utiliza um layout diferente de PDF, pacientes frequentemente enviam fotos tiradas pelo celular ou arquivos escaneados sem texto selecionável, e exames de imagem/laudos descritivos não seguem um padrão fixo de tabela. O agente de IA resolve essa variedade estruturando os resultados automaticamente no histórico do paciente.

5.5. Fluxo de Remarcação (Aba 4 -> Aba 1)
Na Aba 4, o botão "Agendar Retorno e Enviar Nova Triagem" abre um card com a mensagem pronta para WhatsApp da recepção, botão "Copiar Mensagem WhatsApp" e botão "Simular Paciente Abrindo o Link" (redireciona para a Aba 1 já no modo Retorno / Remarcação).

6. Validações Obrigatórias e Tratamento de Erros
Validar via pytest no PowerShell antes de concluir cada módulo:

Schema (tests/test_specialties_schema.py):

Validar presença exata dos 14 ids da lista fechada em js/data/specialties.js.

Confirmar zero campos obrigatórios vazios/null e datas no formato ^\d{2}/\d{2}/\d{4}$.

Validar mínimos: len(perguntasEspecificas) >= 4 (com >= 2 contendo regraRisco), len(examesIniciais.biomarcadores) >= 3, len(valores) == len(datas), refMin < refMax, len(kitsPosConsulta) >= 3, len(historicoInicial) >= 3.

Mobile-First e HTML (tests/test_mobile_and_html.py):

Confirmar meta tag viewport, overflow-x: hidden, media query 768px, min-height: 44px e @media print.

Confirmar presença do texto explicativo sobre leitura de exames com agente de IA na Aba 4.

Integridade e Segurança (tests/test_static_integrity.py):

Confirmar que todos os <link> e <script> do index.html existem no disco.

Confirmar ausência de eval(, GEMINI_API_KEY ou chamadas a APIs externas.

Tratamento de Erros no Navegador:

Encapsular localStorage e navigator.clipboard.writeText em try/catch com fallback funcional e feedback via toast.

7. Guardrails, Git e Proibições para o Agente
Nunca inserir credenciais, chaves de API ou chamadas de rede externas. Manter .gitignore ignorando __pycache__/, .pytest_cache/, .venv/ e .env.

Nunca alterar arquivos fora do escopo do projeto nem improvisar requisitos fora deste GEMINI.md.

Validação incremental e commit obrigatório:

Implementar um módulo por vez (estrutura base -> specialties.js -> state.js e clinicalEngine.js -> combobox.js -> CSS -> Abas 1 a 4 -> app.js).

Rodar pytest no PowerShell após cada módulo implementado.

Assim que os testes passarem com 100% de sucesso, executar imediatamente git add e git commit com mensagem descritiva antes de avançar para o próximo módulo.