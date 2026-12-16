# GEMINI.md — Jornada do Paciente (Painel do Médico + Link Web Fixo de Triagem)

## 1. Objetivo e Escopo do Projeto
Aplicação web **100% estática (client-side)** para consultórios médicos (`bens2i.com/medico_demo/`), sem servidor, banco de dados ou arquivos intermediários, dividida em duas páginas HTML conectadas por **link web com payload comprimido na hash (`#d=...`)** e **bloco estruturado de resposta**:

1. **Painel Completo do Médico (`index.html`):**
   - Seletor pesquisável (combobox) com **14 especialidades médicas**.
   - **Aba 1 — Configurar Triagem & Gerar Link (Ordem Obrigatória):**
     1. **Bloco 1 (Topo) — Editor de Perguntas e Destino da Clínica:**
        - Campos para configurar **WhatsApp da Clínica** (com DDI/DDD) e **E-mail da Clínica** que receberão as respostas do paciente.
        - Lista editável das perguntas da especialidade ativa: o médico pode **adicionar novas perguntas** (definindo rótulo, tipo de campo, opções e gatilho de risco opcional), **editar perguntas existentes**, **reordenar** ou **remover**. Tudo fica salvo apenas no `localStorage` do navegador do médico.
     2. **Bloco 2 (Base) — Gerar Link de Triagem:**
        - Seletor de modo: **1ª Consulta (Em branco)** ou **Retorno / Remarcação**.
        - Quando **Retorno / Remarcação** estiver selecionado, exibe um **combobox pesquisável de pacientes** da especialidade (com pelo menos 3 pacientes fictícios pré-cadastrados por especialidade) para localizar o paciente e carregar seus dados cadastrais e respostas anteriores no link.
        - Oculta a URL técnica longa da interface, exibindo ações limpas: **"Copiar Link da Triagem"**, **"Copiar Mensagem WhatsApp"** e o link âncora **"Clique aqui para preencher o formulário"** (abrindo `paciente.html#d=...` em nova aba para teste).
   - **Aba 2 — Painel de Atendimento (Visualização Completa + Riscos + Diff):**
     - Campo para o médico **colar a mensagem/bloco de resposta recebido no WhatsApp ou E-mail** (além de botão *"Carregar Resposta Exemplo"* para demonstração imediata).
     - **Nível 1 (Topo — Leitura Rápida):**
       - **Cartão de Identificação do Paciente:** Nome, Idade (calculada automaticamente pela data de nascimento), Escola onde estuda / Ocupação, Atividades que pratica, Endereço e badge `1ª Consulta` ou `Retorno`.
       - **Card "Resumo do que se atentar":** Agrupa automaticamente todas as respostas que disparam regras de risco/manejo (destaque em vermelho/âmbar).
       - **Card "Mudanças desde a última consulta":** Destaca em **cor distinta** (azul/roxo) as mudanças de rotina e respostas alteradas em relação à consulta anterior (Diff Clínico). Itens que são simultaneamente *Risco* e *Alterados/Novos* recebem ambos os badges.
     - **Nível 2 (Corpo Principal — Ficha Completa da Anamnese):**
       - Exibe **todas as perguntas e respostas** organizadas por seção em cartões visuais limpos (neutro para itens mantidos/sem risco; borda/badge azul para alterados; borda/badge vermelho/âmbar para riscos), permitindo ler toda a anamnese sem depender do texto bruto.
     - **Nível 3 (Secundário / Recolhível — Exportação para Prontuário):**
       - Bloco recolhível com o texto plano estruturado e botão **"Copiar para o Prontuário"** em 1 clique.
   - **Aba 3 — Pós-Consulta (Kits de Orientações + Criador de Kits):**
     - Exibe os blocos de orientação padronizados da especialidade + kits personalizados criados pelo médico.
     - Inclui formulário/modal **"Criar Novo Kit de Orientação"** (título e texto da orientação), permitindo ao médico adicionar novos kits à especialidade ativa (e editar/excluir seus kits customizados, persistidos em `localStorage`).
     - Campo de observações livres e data de retorno, gerando resumo para **WhatsApp** (1 clique) e **PDF/Impressão limpa** (`@media print`).
   - **Aba 4 — Acompanhamento Histórico, Exames e Percentis:**
     - Linha do tempo do paciente (12–18 meses).
     - **Tabela de Métricas Clínicas** e **Tabela Evolutiva de Resultados de Exames** (biomarcadores nas linhas, datas nas colunas), exibindo em cada célula o valor acompanhado do **percentil exato entre parênteses** — ex.: `19,2 kg (P68)` ou `118 mg/dL (P74)` — além da classificação `Normal`/`Alto`/`Baixo` e seta de variação.
     - Botão **"Simular Importação de Novo Exame"** com tela de conferência antes de gravar na tabela.
     - **Nota técnica explicativa** informando que, em produção, a leitura automática de diferentes laudos (PDFs variados, fotos e exames de imagem) exige um agente de IA com conferência humana, superando as limitações da extração sem IA.
     - Botão **"Preparar Triagem de Retorno"**, que atualiza os dados do paciente selecionado e leva direto à Aba 1 pronta para gerar o novo link.

2. **Página Fixa de Triagem do Paciente (`paciente.html`):**
   - Interface limpa, mobile-first e exclusiva para o paciente — **sem exibir alertas internos de risco, regras médicas ou seletor de especialidades**.
   - **Totalmente stateless:** não grava nada em `localStorage`, cookies ou servidor; apenas lê a hash `#d=...` da URL, monta o formulário e envia as respostas.
   - **No modo 1ª Consulta:** exibe obrigatoriamente o bloco inicial de **Dados do Paciente** com:
     - Nome completo
     - Data de nascimento
     - Endereço
     - Escola onde estuda (ou ocupação)
     - Atividades que pratica
   - **No modo Retorno / Remarcação:** exibe os dados cadastrais e respostas anteriores com botões **`Mantém igual`** ou **`Alterar`**.
   - Ao final do preenchimento, exibe envio direto:
     - **"Enviar Respostas via WhatsApp"** (botão principal — abre `https://wa.me/<whatsapp_clinica>?text=...`).
     - **"Enviar por E-mail"** (botão secundário — abre `mailto:<email_clinica>?subject=...&body=...`).
     - **"Copiar Resposta"** (fallback).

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

## 3. Arquitetura de Pastas e Modulos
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
│   │   └── specialties.js      # Base (window.SPECIALTIES_DATA) com 14 especialidades e >= 3 pacientes por área
│   ├── linkCodec.js            # Compressão leve LZ + Base64URL para #d=... e bloco de resposta WhatsApp/E-mail
│   ├── percentileEngine.js     # Cálculo determinístico puro de percentil exato (Curvas OMS pediátricas + CDF normal)
│   ├── state.js                # Estado em memória + localStorage do médico (perguntas + kits customizados + contatos)
│   ├── combobox.js             # Componente reutilizável de dropdown pesquisável (Especialidades e Pacientes)
│   ├── clinicalEngine.js       # Motor puro: cálculo de idade, Diff Clínico, Regras de Risco e status de exames
│   ├── tabs/
│   │   ├── configTriagem.js    # Aba 1 (Médico): 1º Editor de Perguntas/Contatos -> 2º Gerar Link (com busca paciente)
│   │   ├── painelMedico.js     # Aba 2 (Médico): Colar resposta + Ficha Completa + Riscos + Mudanças + Prontuário
│   │   ├── posConsulta.js      # Aba 3 (Médico): Kits da especialidade + Criador de Novos Kits + WhatsApp + Print
│   │   └── historico.js        # Aba 4 (Médico): Timeline + Tabelas com Percentil (Pxx) + Nota IA + Retorno
│   ├── patientApp.js           # Controlador exclusivo e stateless de paciente.html
│   └── app.js                  # Controlador principal de index.html
└── tests/
    ├── test_percentile_engine.py   # Testa cálculo exato de percentis (pediatria OMS e biomarcadores)
    ├── test_link_codec.py          # Testa compressão/descompressão URL (#d=...) e bloco de resposta
    ├── test_specialties_schema.py  # Valida as 14 especialidades, >= 3 pacientes/área, regras de risco e exames
    ├── test_mobile_and_html.py     # Valida index.html e paciente.html (viewport, mobile-first, alvos >= 44px, nota IA)
    └── test_static_integrity.py    # Valida caminhos relativos, ausência de API keys e separação paciente vs médico
4. Contratos de Entrada e Saída (Schemas)
4.1. Contrato de Dados (js/data/specialties.js)
Cada especialidade contém id, nome, clinicaFicticia, medicoFicticio, crmFicticio, perguntasEspecificas, examesIniciais, metricasHistorico, kitsPosConsulta, historicoInicial e um array pacientes com pelo menos 3 pacientes fictícios por especialidade, cada um contendo:

JSON
{
  "id": "string",
  "nome": "string",
  "sexo": "M | F",
  "dataNascimento": "DD/MM/AAAA",
  "endereco": "string",
  "escolaOuOcupacao": "string",
  "atividades": "string",
  "ultimaConsulta": "DD/MM/AAAA",
  "respostasAnteriores": {
    "queixaAnterior": "string",
    "medicamentos": ["string"],
    "alergias": ["string"],
    "condicoesCronicas": ["string"],
    "especificas": { "pergunta_id": "string" }
  }
}
4.2. Cálculo Determinístico de Percentil (js/percentileEngine.js)
Exibir o percentil inteiro entre parênteses junto ao valor formatado nas tabelas de histórico e exames: <valor> <unidade> (P<nn>) (ex.: 19,2 kg (P68), 118 mg/dL (P74)), limitado ao intervalo P1 a P99.

Antropometria Pediátrica (peso, altura/estatura, imc quando idade < 19 anos): calcular o escore-Z via interpolação das tabelas referenciais OMS (LMS por sexo e idade em meses) e converter para percentil via função de distribuição normal acumulada (CDF).

Biomarcadores Laboratoriais e Métricas Adultas: estimar média populacional mu = (refMin + refMax) / 2 e desvio-padrão sigma = (refMax - refMin) / 3.92 (onde [refMin, refMax] representa ~95% da população de referência) e calcular o percentil via CDF normal padrão. Exibir legenda discreta abaixo da tabela explicando a metodologia.

4.3. Payload Comprimido da URL (js/linkCodec.js -> paciente.html#d=...)
Comprimir o JSON compacto usando algoritmo LZ em JS puro + Base64URL para manter a URL o mais curta possível no WhatsApp.

Na interface da Aba 1 e em e-mails HTML, exibir o link de teste como texto âncora limpo (<a href="paciente.html#d=..." target="_blank">Clique aqui para preencher o formulário</a>), sem expor a string codificada gigante na tela.

Privacidade clínica: nunca incluir regraRisco nem orientacaoManejo no payload do paciente.

4.4. Otimização Mobile-First (index.html e paciente.html)
<meta name="viewport" content="width=device-width, initial-scale=1.0"> obrigatório em ambos os HTMLs.

Quebra para coluna única em telas < 768px, overflow-x: hidden no html, body, tabelas em container overflow-x: auto e botões/inputs/abas/comboboxes com min-height: 44px.

5. Regras de Negócio e Listas Fechadas
5.1. Ordem Obrigatória da Aba 1 (configTriagem.js)
Primeiro (Topo): Contatos da clínica (WhatsApp e E-mail) + Editor de Perguntas (adicionar, editar, reordenar e remover perguntas da especialidade, com gatilho/nível de risco opcional).

Segundo (Embaixo): Card "Gerar Link de Triagem" com seleção de modo (1ª Consulta vs Retorno / Remarcação), combobox pesquisável de pacientes (quando em Retorno), botão "Copiar Link da Triagem", botão "Copiar Mensagem WhatsApp" e link "Clique aqui para preencher o formulário".

5.2. Campos Obrigatórios da 1ª Consulta (paciente.html)
Quando modo === "1", renderizar no topo do formulário os 5 campos cadastrais obrigatórios: Nome completo, Data de nascimento, Endereço, Escola onde estuda (ou ocupação) e Atividades que pratica.

5.3. Criação de Kits no Pós-Consulta (posConsulta.js)
Além dos kits pré-configurados da especialidade, o médico pode clicar em "+ Novo Kit de Orientação", preencher título e texto padrão e salvar. Os kits criados ficam disponíveis imediatamente para seleção, edição ou exclusão e são persistidos por especialidade em localStorage.

5.4. Lista Fechada das 14 Especialidades (id)
clinica_geral, pediatria, anestesiologia, cardiologia, endocrinologia, dermatologia, oftalmologia, neurologia, urologia, ginecologia, ortopedia, psiquiatria, otorrinolaringologia, gastroenterologia.

6. Validações Obrigatórias e Tratamento de Erros
Preservação de alterações existentes: Antes de modificar qualquer arquivo existente, inspecionar o repositório atual e preservar as melhorias visuais, textos e regras já feitos pelo usuário.

Testes via pytest no PowerShell:

tests/test_percentile_engine.py: validar cálculo de percentil (P1–P99) para crescimento pediátrico (OMS) e biomarcadores laboratoriais.

tests/test_link_codec.py: validar compressão/descompressão URL (#d=...), campos cadastrais da 1ª consulta, modo retorno (Mantém igual vs Alterar) e bloco de resposta WhatsApp/E-mail.

tests/test_specialties_schema.py: validar as 14 especialidades, >= 3 pacientes por especialidade, regras de risco e exames.

tests/test_mobile_and_html.py e tests/test_static_integrity.py: validar responsividade mobile, caminhos relativos, ausência de API keys, statelessness de paciente.html e presença da nota técnica sobre IA na Aba 4.

7. Guardrails, Git e Proibições
Usar sempre caminhos relativos (./css/..., ./js/...) em index.html e paciente.html para compatibilidade com https://bens2i.com/medico_demo/ e file://.

Nunca inserir GEMINI_API_KEY ou chamadas externas de IA.

Execução incremental e commit automático: Implementar um módulo por vez, rodar pytest no PowerShell após cada módulo e, assim que os testes passarem com 100% de sucesso, executar git add e git commit com mensagem descritiva antes de avançar.