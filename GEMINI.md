# GEMINI.md — Jornada do Paciente (Demo Pública com Google Sheets e Link Descartável)

## 1. Objetivo e Escopo do Projeto
Aplicação web de demonstração (`bens2i.com/medico_demo/`) para consultórios médicos, hospedada estaticamente no GitHub Pages e conectada ao **Google Sheets via Google Apps Script** como banco de dados da demo, dividida em duas páginas HTML:

1. **Painel Completo do Médico (`index.html`):**
   - Mantém integralmente as **14 especialidades médicas**, o layout, tema claro/escuro pastel e a estrutura das 4 abas já implementadas.
   - **Aviso discreto de demo:** faixa fina e neutra (topo ou rodapé): *"Ambiente de demonstração com dados simulados — não utilize informações reais de pacientes."*
   - **Aba 1 — Configurar Triagem & Gerar Link:**
     - Mantém a ordem: **1º (topo)** Contatos da clínica e Editor de Perguntas (persistido em `localStorage`); **2º (embaixo)** Gerador de Link (`1ª Consulta` vs `Retorno / Remarcação` com combobox pesquisável de pacientes fictícios e opção de selecionar uma triagem anterior vinda do Sheets).
     - **Mudança:** substitui o link com hash comprimida (`#d=...`) e o upload manual de `.json` pela criação de um **token descartável de 8 a 12 caracteres** salvo no Google Sheets, gerando a URL curta `paciente.html?t=<token>`.
   - **Aba 2 — Painel de Atendimento:**
     - Mantém a visualização em 3 níveis (Nível 1: Cartão do Paciente + *"Resumo do que se atentar"* + *"Mudanças desde a última consulta"*; Nível 2: Ficha Completa visual; Nível 3: Texto recolhível para copiar ao prontuário).
     - **Mudança:** substitui o upload manual de `.json` por carregamento automático das triagens recebidas na aba `Triagens` do Google Sheets (seletor/lista atualizável), mantendo um botão **"Carregar Exemplo"** para demonstração offline.
   - **Aba 3 — Pós-Consulta:** inalterada (kits padrão + criador/editor/exclusão de kits customizados em `localStorage`, resumo WhatsApp e `@media print`).
   - **Aba 4 — Acompanhamento Histórico e Exames:**
     - Mantém linha do tempo, tabelas clínicas/exames, simulação de importação de novo exame, botão **"Preparar Triagem de Retorno"** e gráfico espelhado na linha selecionada (com percentil OMS `(Pxx)` exclusivamente para antropometria em Pediatria ou pacientes com menos de 19 anos).
     - **Mudança:** remove o bloco/nota técnica sobre limitações sem IA. Não integra nenhuma API de IA na demo.

2. **Página Fixa de Triagem do Paciente (`paciente.html`):**
   - Interface limpa, mobile-first, stateless (sem gravação em `localStorage` ou cookies) e sem exibir regras internas de risco (`regraRisco` / `orientacaoManejo`).
   - **Mudança:** lê apenas o parâmetro `?t=<token>` da URL, busca o formulário pendente no Google Sheets e, ao enviar, grava a resposta na aba `Triagens` e invalida imediatamente o token (`status = usado`, limpando `payload_json`). Se o token não existir, já estiver `usado` ou estiver `expirado`, exibe apenas: *"Este link já foi preenchido ou expirou."*
   - **Aviso discreto de demo:** linha pequena logo acima do botão **Enviar**: *"Formulário demonstrativo: preencha apenas com dados fictícios."*

### Fora de escopo
- Cloudflare Worker para ocultar `?t=` (adiado; manter `paciente.html?t=<token>`).
- Integração com APIs externas/grátis de IA, OCR real de PDFs, autenticação de produção, banco SQL ou substituição de prontuário oficial.
- Frameworks JS/CSS com etapa de build obrigatória.

### Critério objetivo de sucesso
O médico gera um link curto `paciente.html?t=<token>`, preenche no celular e envia; a triagem aparece automaticamente na Aba 2 puxada do Google Sheets, o link revisitado mostra mensagem de link preenchido/expirado, a Aba 4 não exibe mais o aviso de IA e todos os testes em `pytest` passam sem falhas.

---

## 2. Ambiente, Agente e Stack Técnica
- **Sistema Operacional e Shell:** Windows com PowerShell.
- **Agente Executor:** O próprio **Antigravity** atua como agente executor padrão. **Não utilizar `GEMINI_API_KEY`, SDK `google-genai` nem APIs externas/grátis de IA neste projeto.**
- **Frontend:** HTML5, CSS3 (variáveis CSS, `@media print`) e JavaScript Vanilla (ES6+), compatível com subpath `https://bens2i.com/medico_demo/` e caminhos relativos (`./`).
- **Backend leve da demo:** Google Apps Script Web App (`apps_script/Code.gs`) conectado a uma planilha Google Sheets do próprio usuário.
- **Testes:** Python 3.14 com `pytest` no PowerShell.

---

## 3. Arquitetura de Pastas e Módulos
Preservar todos os arquivos existentes e adicionar/ajustar apenas o necessário:

```text
/
├── GEMINI.md
├── .gitignore
├── index.html                      # Painel do Médico (+ aviso discreto de demo)
├── paciente.html                   # Formulário stateless via ?t=<token> (+ aviso discreto de demo)
├── apps_script/
│   └── Code.gs                     # Web App do Google Sheets (tokens, triagens, LockService, limite diário, limpeza 7d)
├── css/
│   ├── theme.css                   # Inalterado (claro/escuro pastel + tokens de risco/mudança)
│   ├── layout.css                  # Mobile-first (+ estilos discretos do aviso de demo e lista de triagens)
│   └── print.css                   # Inalterado (@media print Pós-Consulta)
├── js/
│   ├── config.js                   # URL configurável do Web App Apps Script (sem chaves de IA)
│   ├── sheetsClient.js             # Cliente HTTP puro (doGet/doPost text/plain) para Tokens e Triagens
│   ├── data/
│   │   └── specialties.js          # Inalterado (14 especialidades e pacientes fictícios)
│   ├── linkCodec.js                # Ajustado: gerador/validador de token [A-Za-z0-9]{8,12} e sanitização do payload (sem #d= nem download .json)
│   ├── percentileEngine.js         # Inalterado (OMS condicional para Pediatria / < 19 anos)
│   ├── state.js                    # Inalterado (perguntas/kits/contatos no localStorage do médico)
│   ├── combobox.js                 # Inalterado
│   ├── clinicalEngine.js           # Inalterado (idade, diff clínico, regras de risco)
│   ├── tabs/
│   │   ├── configTriagem.js        # Aba 1: cria token via sheetsClient e gera link ?t=<token> (sem upload .json)
│   │   ├── painelMedico.js         # Aba 2: lista/puxa triagens da aba Triagens (+ botão Carregar Exemplo)
│   │   ├── posConsulta.js          # Aba 3: inalterada
│   │   └── historico.js            # Aba 4: remove nota técnica de IA; preserva gráfico espelhado e tabelas
│   ├── patientApp.js               # Controla carregamento via ?t=<token> e envio direto ao Apps Script
│   └── app.js                      # Controlador principal de index.html
└── tests/
    ├── test_apps_script_contract.py # Valida regras de segurança/contratos em apps_script/Code.gs e sheetsClient.js
    ├── test_link_token.py           # Valida token 8–12 chars, URL ?t=<token> e ausência de #d=/.json manual
    ├── test_percentile_engine.py    # Mantido (percentis OMS condicionais)
    ├── test_specialties_schema.py   # Mantido (14 especialidades)
    ├── test_mobile_and_html.py      # Atualizado (viewport, 44px, avisos de demo, ausência da nota de IA)
    └── test_static_integrity.py     # Atualizado (caminhos relativos, zero API keys, separação paciente vs médico)
4. Contratos de Entrada e Saída (Schemas)
4.1. Abas Obrigatórias do Google Sheets (apps_script/Code.gs)
Todas as datas em formato ISO-8601 (YYYY-MM-DDTHH:mm:ssZ) nas colunas de controle e DD/MM/AAAA nos campos clínicos.

Aba Tokens:
token | status | especialidade_id | modo | payload_json | criado_em | usado_em

token: string matching ^[A-Za-z0-9]{8,12}$ (padrão gerado: 10 caracteres).

status: lista fechada pendente | usado | expirado.

modo: primeira_consulta | retorno.

payload_json: JSON do formulário sem regraRisco nem orientacaoManejo. Obrigatório limpar para "" assim que status passar para usado ou expirado.

Aba Triagens:
triagem_id | token | especialidade_id | modo | paciente_nome | paciente_data_nasc | resumo_json | criado_em

resumo_json: JSON contendo paciente (nome, dataNascimento, endereco, escolaOuOcupacao, atividades) e respostas ([{ id, secao, pergunta, tipo, opcoes, valorAnterior, valorAtual, status }]), sem regraRisco nem orientacaoManejo.

4.2. Contrato da API Apps Script (doGet e doPost)
Prevenção de CORS no POST: sheetsClient.js deve enviar Content-Type: text/plain;charset=utf-8 com corpo JSON stringificado (JSON.parse(e.postData.contents) no Code.gs).

Concorrência: doPost deve usar LockService.getScriptLock() (waitLock(10000) e releaseLock() em finally).

Endpoints:

GET ?action=get_token&t=<token> → retorna { ok: true, data: { token, especialidadeId, modo, payload } } somente se status === "pendente" e idade menor que 7 dias; caso contrário { ok: false, error: "token_invalido_ou_usado" }.

GET ?action=list_triages&limit=30 (opcional &especialidade_id=<id>) → retorna { ok: true, triagens: [...] } ordenado da mais recente para a mais antiga.

POST { action: "create_token", especialidadeId, modo, payload } → valida limite diário e lista fechada de especialidades, grava linha pendente e retorna { ok: true, token, query: "?t=" + token }.

POST { action: "submit_triage", token, paciente, respostas } → valida limite diário e token pendente (com menos de 7 dias), grava na aba Triagens, marca o token como usado, grava usado_em, zera payload_json e retorna { ok: true, triagemId }.

Contadores e retenção (PropertiesService.getScriptProperties()):

Limite diário configurável (MAX_TOKENS_PER_DAY = 50, MAX_SUBMISSIONS_PER_DAY = 50) por chave de data YYYY-MM-DD.

Função cleanupOldRecords() (para gatilho diário no Apps Script) apagando de baixo para cima (deleteRow) linhas em Tokens e Triagens com mais de RETENTION_DAYS = 7 dias.

4.3. Otimização Mobile-First (index.html e paciente.html)
<meta name="viewport" content="width=device-width, initial-scale=1.0"> obrigatório nos dois HTMLs.

Quebra para coluna única em telas menores que 768px, overflow-x: hidden em html, body, tabelas dentro de container overflow-x: auto, gráficos responsivos com redimensionamento automático e botões/inputs/abas/comboboxes/itens da lista de triagens com min-height: 44px.

5. Regras de Negócio e Listas Fechadas
Lista fechada das 14 especialidades (id): clinica_geral, pediatria, anestesiologia, cardiologia, endocrinologia, dermatologia, oftalmologia, neurologia, urologia, ginecologia, ortopedia, psiquiatria, otorrinolaringologia, gastroenterologia.

Privacidade clínica: nunca enviar regraRisco ou orientacaoManejo para Tokens.payload_json, paciente.html ou Triagens.resumo_json. O cruzamento de risco ocorre localmente em index.html via clinicalEngine.js.

Campos da 1ª consulta (paciente.html): manter Nome completo, Data de nascimento, Endereço, Escola onde estuda (ou ocupação) e Atividades que pratica; no Retorno, manter botões Mantém igual / Alterar.

Percentis condicionais (Aba 4): manter (Pxx) apenas para peso, altura/estatura e imc em pediatria ou paciente com menos de 19 anos.

Remoção do texto de IA: não deixar nenhuma nota ou disclaimer sobre "limitação sem IA" ou "agente de IA necessário em produção" na Aba 4.

6. Validações Obrigatórias e Tratamento de Erros
Antes de editar qualquer arquivo: inspecionar o código atual (git status, git log -n 5, leitura dos arquivos afetados) e preservar todas as alterações prévias fora do escopo desta mudança.

Endpoint não configurado ou falha de rede: em js/sheetsClient.js, exibir mensagem clara de erro na interface sem inventar salvamento fictício nem quebrar o restante do painel; o botão "Carregar Exemplo" na Aba 2 continua disponível para demonstração sem rede.

Token inválido/reutilizado: paciente.html deve validar o regex ^[A-Za-z0-9]{8,12}$ e o retorno ok: true antes de renderizar o formulário; se falhar, exibir tela amigável de link preenchido/expirado sem vazar stack traces.

Testes obrigatórios via pytest no PowerShell:

test_apps_script_contract.py: confirmar LockService, text/plain;charset=utf-8 no cliente, RETENTION_DAYS = 7, cleanupOldRecords(), limpeza de payload_json, limite diário e ausência de chaves de IA.

test_link_token.py: confirmar formato ?t=<token> (8–12 chars), rejeição de tokens fora do padrão e ausência de #d= e upload/download .json no fluxo principal.

test_mobile_and_html.py: confirmar regras mobile-first, presença dos avisos discretos de dados fictícios em index.html e paciente.html e ausência da nota técnica de IA na Aba 4.

test_static_integrity.py: confirmar caminhos relativos (./css/..., ./js/...), ausência de GEMINI_API_KEY/outras API keys e ausência de localStorage para gravar respostas em paciente.html.

7. Guardrails, Git e Proibicoes para o Agente
Nunca hardcodar chaves de API/credenciais (manter .env e eventuais configs locais sensíveis no .gitignore).

Não alterar css/theme.css, css/print.css, js/data/specialties.js, js/percentileEngine.js, js/tabs/posConsulta.js nem regras de negócio fora dos 3 itens pedidos + aviso de demo.

Não usar caminhos absolutos iniciados por / em href ou src (compatibilidade com /medico_demo/).

Validação incremental e commit automático: Implementar um módulo por vez, executar pytest no PowerShell após cada módulo e, assim que os testes passarem com zero falhas, executar imediatamente git add e git commit com mensagem descritiva antes de avançar para o próximo arquivo.

8. Prioridade, Skills Externas e Checklist de Encerramento
Hierarquia: as regras deste GEMINI.md têm prioridade sobre qualquer sugestão de skill externa.

Validação visual: ao finalizar alterações de UI (index.html e paciente.html), validar o layout em desktop e mobile usando playwright-cli.

Uso sob demanda: só executar auditorias completas de design (impeccable) ou revisão/simplificação de código (agent-skills) quando solicitado pelo usuário.

Checklist pré-push (antes de subir para o GitHub): validar fluxos/layout no playwright-cli, aplicar polimento visual com impeccable (se necessário) e rodar revisão final (code-review-and-quality ou code-simplify do agent-skills).