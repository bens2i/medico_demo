# GEMINI.md — Jornada do Paciente (Painel do Médico + Link Web Fixo de Triagem)

## 1. Objetivo e Escopo do Projeto
Aplicação web **100% estática (client-side)** para consultórios médicos (`bens2i.com/medico_demo/`), sem servidor, banco de dados ou arquivos intermediários, dividida em duas páginas HTML conectadas por **link web com payload na hash (`#d=...`)** e **bloco estruturado de resposta**:

1. **Painel Completo do Médico (`index.html`):**
   - Seletor pesquisável (combobox) com **14 especialidades médicas**.
   - **Aba 1 — Configurar Triagem & Gerar Link (Ordem Obrigatória):**
     1. **Bloco 1 (Topo) — Editor de Perguntas e Destino da Clínica:**
        - Campos para configurar **WhatsApp da Clínica** (com DDI/DDD) e **E-mail da Clínica** que receberão as respostas do paciente.
        - Lista editável das perguntas da especialidade ativa: o médico pode **adicionar novas perguntas** (definindo rótulo, tipo de campo, opções e gatilho de risco opcional), **editar perguntas existentes**, **reordenar** ou **remover**. Tudo fica salvo apenas no `localStorage` do navegador do médico.
     2. **Bloco 2 (Base) — Gerar Link de Triagem:**
        - Seletor do tipo de envio: **1ª Consulta (Em branco)** ou **Retorno / Remarcação (Com respostas anteriores embutidas no link)**.
        - Gera o **Link Direto da Triagem** (`paciente.html#d=<payload_compacto>`) e a **mensagem pronta para WhatsApp da recepção**.
        - Botões: **"Copiar Link Direto"**, **"Copiar Mensagem WhatsApp"** e **"Abrir Página do Paciente (Testar)"** (abre `paciente.html#d=...` em nova aba).
   - **Aba 2 — Painel de Atendimento (Leitura de Resposta + Riscos + Diff):**
     - Campo para o médico **colar a mensagem/bloco de resposta recebido no WhatsApp ou E-mail** (além de botão *"Carregar Resposta Exemplo"* para demonstração imediata).
     - Exibe no topo o card **"Resumo do que se atentar"** agrupando automaticamente todas as respostas que disparam regras de risco/manejo (destaque em vermelho/âmbar).
     - Destaca em **cor distinta** (azul/roxo) as **mudanças de rotina e respostas alteradas** em relação à consulta anterior (Diff Clínico). Itens que são simultaneamente *Risco* e *Alterados/Novos* recebem ambos os badges.
     - Gera texto limpo estruturado com botão **"Copiar para o Prontuário"** em 1 clique.
   - **Aba 3 — Pós-Consulta (Kit de Orientações):**
     - Blocos padronizados por especialidade + observações livres + data de retorno, gerando resumo para **WhatsApp** (1 clique) e **PDF/Impressão limpa** (`@media print`).
   - **Aba 4 — Acompanhamento Histórico e Exames:**
     - Linha do tempo do paciente (12–18 meses) e **Tabela Evolutiva de Resultados de Exames** (biomarcadores nas linhas, datas nas colunas, classificação `Normal`/`Alto`/`Baixo` e variação).
     - Botão **"Simular Importação de Novo Exame"** com tela de conferência antes de gravar na tabela.
     - **Nota técnica explicativa** informando que, em produção, a leitura automática de diferentes laudos (PDFs variados, fotos e exames de imagem) exige um agente de IA com conferência humana, superando as limitações da extração sem IA.
     - Botão **"Preparar Triagem de Retorno"**, que atualiza os dados base do paciente com a consulta atual e leva direto à Aba 1 pronta para gerar o novo link de retorno.

2. **Página Fixa de Triagem do Paciente (`paciente.html`):**
   - Interface limpa, mobile-first e exclusiva para o paciente — **sem exibir alertas internos de risco, regras médicas ou seletor de especialidades**.
   - **Zero armazenamento:** não grava nada em `localStorage`, cookies ou servidor; apenas lê a hash `#d=...` da URL, monta o formulário e envia as respostas.
   - Quando aberta via link de **Retorno / Remarcação**, exibe as respostas anteriores com botões **`Mantém igual`** ou **`Alterar`**.
   - Caso seja aberta diretamente sem hash `#d=...` (visita direta à URL), carrega um formulário de demonstração padrão com aviso discreto no topo.
   - Ao final do preenchimento, exibe envio direto:
     - **"Enviar Respostas via WhatsApp"** (botão principal — abre `https://wa.me/<whatsapp_clinica>?text=...` com resumo legível + bloco estruturado para o médico colar na Aba 2).
     - **"Enviar por E-mail"** (botão secundário — abre `mailto:<email_clinica>?subject=...&body=...`).
     - **"Copiar Resposta"** (fallback caso o dispositivo não tenha WhatsApp/E-mail configurado).

### Fora de escopo
- Backend, banco de dados remoto, autenticação, download de arquivos `.html`/`.csv` pelo paciente, OCR ou chamadas a APIs externas de IA/WhatsApp.
- Frameworks JS/CSS com etapa de build obrigatória.

---

## 2. Ambiente, Agente e Stack Técnica
- **Sistema Operacional e Shell:** Windows com PowerShell.
- **Agente Executor:** O próprio **Antigravity** atua como agente executor. **Não utilizar `GEMINI_API_KEY`, SDK `google-genai` nem chamadas externas a APIs de IA na aplicação.**
- **Frontend:** HTML5, CSS3 (variáveis CSS, tema claro/escuro pastel, `@media print`) e JavaScript Vanilla (ES6+), compatível com `https://bens2i.com/medico_demo/` e abertura local (`file://`).
- **Testes:** Python 3.14 com `pytest` no PowerShell.

---

## 3. Arquitetura de Pastas e Módulos
Preservar arquivos, estilos e ajustes já feitos manualmente pelo usuário e consolidar na estrutura abaixo:

```text
/
├── GEMINI.md
├── .gitignore
├── index.html                  # Painel Completo do Médico (4 abas + combobox + print)
├── paciente.html               # Página web fixa e stateless do Paciente (lê #d=... -> preenche -> envia)
├── css/
│   ├── theme.css               # Variáveis de cores (Claro/Escuro pastel + tokens de Risco e Mudança)
│   ├── layout.css              # Grid/Flexbox mobile-first, tabs, cards, tabelas responsivas e alvos >= 44px
│   └── print.css               # Estilos exclusivos @media print para o Kit Pós-Consulta
├── js/
│   ├── data/
│   │   └── specialties.js      # Base (window.SPECIALTIES_DATA) com as 14 especialidades em JSON estrito
│   ├── linkCodec.js            # Codifica/decodifica payload compacto na URL (#d=...) e bloco de resposta WhatsApp/E-mail
│   ├── state.js                # Estado em memória + localStorage do médico (perguntas customizadas + contatos) + resetDemo()
│   ├── combobox.js             # Seletor pesquisável das 14 especialidades
│   ├── clinicalEngine.js       # Motor puro: Diff Clínico + Regras de Risco + classificação de exames
│   ├── tabs/
│   │   ├── configTriagem.js    # Aba 1 (Médico): 1º Editor de Perguntas/Contatos -> 2º Gerar Link de Triagem
│   │   ├── painelMedico.js     # Aba 2 (Médico): Colar resposta WhatsApp/E-mail + Resumo de Riscos + Mudanças + Prontuário
│   │   ├── posConsulta.js      # Aba 3 (Médico): Kits pós-consulta, WhatsApp e impressão
│   │   └── historico.js        # Aba 4 (Médico): Linha do tempo, Tabela de Exames, Nota sobre IA e preparar retorno
│   ├── patientApp.js           # Controlador exclusivo e stateless de paciente.html
│   └── app.js                  # Controlador principal de index.html
└── tests/
    ├── test_link_codec.py          # Testa encode/decode do payload URL (#d=...) e do bloco de resposta WhatsApp/E-mail
    ├── test_specialties_schema.py  # Valida as 14 especialidades, regras de risco e exames
    ├── test_mobile_and_html.py     # Valida index.html e paciente.html (viewport, mobile-first, alvos >= 44px, nota IA)
    └── test_static_integrity.py    # Valida caminhos relativos, ausência de API keys e separação paciente vs médico
4. Contratos de Entrada e Saída (Schemas)
4.1. Payload Compacto da URL (js/linkCodec.js -> paciente.html#d=...)
Para manter a URL curta e compatível com WhatsApp e iOS Safari, usar chaves curtas em JSON UTF-8 codificado em Base64URL (+ -> -, / -> _, sem =):

v: "1" (versão do schema)

e: especialidadeId (ex.: "pediatria")

c: clinicaNome

m: medicoNome

w: whatsappDestino (somente dígitos, ex.: "5511999999999")

em: emailDestino

md: "1" (primeira_consulta) ou "r" (retorno)

dt: "DD/MM/AAAA"

p: { "n": pacienteNome, "i": pacienteIdade }

q: array de perguntas [ { "i": id, "s": "b"|"e", "l": label, "t": tipo, "o": opcoes[], "a": respostaAnterior } ]

Regra de privacidade clínica: o payload da URL nunca inclui regraRisco nem orientacaoManejo. Quando o médico cola a resposta na Aba 2 de index.html, o clinicalEngine.js cruza os IDs das perguntas com as regras da especialidade e das perguntas customizadas salvas no painel do médico.

4.2. Formato de Retorno do Paciente (paciente.html -> WhatsApp / E-mail)
Ao clicar em Enviar Respostas via WhatsApp ou Enviar por E-mail, paciente.html monta uma mensagem contendo:

Resumo legível para a recepção (Paciente, Especialidade, Data e respostas com indicação [Mantido] ou [Alterado]).

Bloco delimitado compacto (===TRIAGEM_INICIO=== ... ===TRIAGEM_FIM===) em Base64URL contendo { v, e, md, dt, p, r: [{ i, l, a, v, st }] } para leitura instantânea e sem erro de formatação ao colar na Aba 2 de index.html.

Se o texto codificado ultrapassar 1.800 caracteres (limite seguro para URLs wa.me em alguns navegadores), exibir aviso amigável oferecendo também um botão "Copiar Mensagem Completa" para colar direto na conversa do WhatsApp.

4.3. Otimização Mobile-First (index.html e paciente.html)
<meta name="viewport" content="width=device-width, initial-scale=1.0"> obrigatório em ambos os HTMLs.

Coluna única em < 768px, overflow-x: hidden no html, body, tabelas em container overflow-x: auto e botões/inputs/abas com min-height: 44px.

5. Regras de Negócio e Ordem da Interface
5.1. Ordem Obrigatória da Aba 1 (configTriagem.js)
Primeiro (Topo): Configuração de contatos da clínica (WhatsApp e E-mail) + Editor de Perguntas (adicionar, editar, reordenar e remover perguntas da especialidade, com opção de definir gatilho/nível de risco).

Segundo (Embaixo): Card "Gerar Link de Triagem" com seleção de modo (1ª Consulta vs Retorno / Remarcação), URL gerada somente-leitura, botão "Copiar Link Direto", botão "Copiar Mensagem WhatsApp" e botão "Abrir Página do Paciente (Testar)".

5.2. Lista Fechada das 14 Especialidades (id)
clinica_geral, pediatria, anestesiologia, cardiologia, endocrinologia, dermatologia, oftalmologia, neurologia, urologia, ginecologia, ortopedia, psiquiatria, otorrinolaringologia, gastroenterologia.

5.3. Camadas de Risco, Mudanças e Nota Técnica sobre IA
Aba 2 (painelMedico.js): separar visualmente "Resumo do que se atentar" (Riscos em vermelho/âmbar) e "Mudanças desde a última consulta" (Diff em azul/roxo), destacando interseções com ambos os badges.

Aba 4 (historico.js): manter a Tabela Evolutiva de Exames com simulação de importação e o bloco informativo explicando que, em produção, a leitura confiável de múltiplos formatos de laudos (PDFs variados de laboratórios, fotos e exames de imagem) exige um agente de IA com conferência humana, superando as limitações da extração puramente programática sem IA.

6. Validações Obrigatórias e Tratamento de Erros
Preservação de alterações existentes: Antes de modificar qualquer arquivo existente, inspecionar o repositório atual e preservar as melhorias visuais, textos e regras já feitos pelo usuário.

Testes via pytest no PowerShell:

tests/test_link_codec.py: validar ida e volta (encode/decode) do payload URL (#d=...) e do bloco ===TRIAGEM_INICIO=== com acentos, emojis/caracteres especiais, perguntas customizadas e modo retorno (Mantém igual vs Alterar).

tests/test_specialties_schema.py, tests/test_mobile_and_html.py e tests/test_static_integrity.py passando integralmente (confirmando também que paciente.html não usa localStorage para gravar respostas nem expõe regraRisco).

7. Guardrails, Git e Proibições
Usar sempre caminhos relativos (./css/..., ./js/...) em index.html e paciente.html para compatibilidade com https://bens2i.com/medico_demo/ e file://.

Nunca inserir GEMINI_API_KEY ou chamadas externas de IA.

Execução incremental e commit automático: Implementar um módulo por vez, rodar pytest no PowerShell após cada módulo e, assim que os testes passarem com 100% de sucesso, executar git add e git commit com mensagem descritiva antes de avançar.