# GEMINI.md — Jornada do Paciente (Painel do Médico + Máscara HTML do Paciente via CSV)

## 1. Objetivo e Escopo do Projeto
Aplicação web **100% estática (client-side)** para consultórios médicos (`bens2i.com/medico_demo/`), operando sem servidor ou banco de dados por meio de **dois pontos de entrada HTML distintos** conectados por um **arquivo CSV autossuficiente**:

1. **`paciente.html` (Visão Exclusiva do Paciente — Mobile-First):**
   - Interface limpa e focada apenas no preenchimento da triagem, sem exibir alertas clínicos internos, regras de risco ou dados de outras especialidades.
   - Lê um arquivo `.csv` enviado pela clínica (seja uma **1ª Consulta em branco** ou o **CSV da última consulta para Retorno/Remarcação**), renderiza dinamicamente as perguntas contidas no arquivo e exporta/compartilha (via Web Share API ou download) o `.csv` preenchido para devolução ao médico.
   - Inclui modo de demonstração rápida (carregamento via parâmetro de URL ou botão de exemplo) caso o visitante abra `paciente.html` diretamente sem ter um CSV em mãos.

2. **`index.html` (Painel Completo do Médico):**
   - Seletor pesquisável (combobox) com **14 especialidades médicas**.
   - **Aba 1 — Configurar Triagem & Envio (Editor + CSV):**
     - Permite ao médico **adicionar, editar, reordenar ou remover perguntas** da especialidade (e definir gatilhos de risco), salvando o modelo personalizado no `localStorage` do navegador do médico.
     - Permite gerar e baixar/compartilhar dois tipos de CSV para enviar ao paciente:
       - **Novo CSV (1ª Consulta):** leva as perguntas personalizadas com respostas vazias.
       - **CSV de Retorno (Atualização):** leva as respostas da última consulta + eventuais perguntas novas adicionadas pelo médico.
     - Gera o texto pronto para WhatsApp da recepção com o link para `paciente.html` e botão para abrir/simular a visão do paciente.
   - **Aba 2 — Painel de Atendimento (Upload CSV + Riscos + Diff):**
     - Permite ao médico **subir o arquivo `.csv` preenchido devolvido pelo paciente** (além de botão *"Carregar CSV Exemplo"* para demonstração imediata).
     - Exibe no topo o card **"Resumo do que se atentar"** agrupando automaticamente respostas que disparam regras de risco/manejo (destaque em vermelho/âmbar).
     - Destaca em **cor distinta** (azul/roxo) as **mudanças de rotina e respostas alteradas** em relação à consulta anterior (Diff Clínico). Itens que são simultaneamente *Risco* e *Alterados/Novos* recebem ambos os badges.
     - Gera texto limpo estruturado com botão **"Copiar para o Prontuário"** em 1 clique.
   - **Aba 3 — Pós-Consulta (Kit de Orientações):**
     - Blocos padronizados por especialidade + observações livres + data de retorno, gerando resumo para **WhatsApp** (1 clique) e **PDF/Impressão limpa** (`@media print`).
   - **Aba 4 — Acompanhamento Histórico e Exames:**
     - Linha do tempo do paciente (12–18 meses) e **Tabela Evolutiva de Resultados de Exames** (biomarcadores nas linhas, datas nas colunas, classificação `Normal`/`Alto`/`Baixo` e variação).
     - Botão **"Simular Importação de Novo Exame"** com tela de conferência antes de gravar na tabela.
     - **Nota técnica explicativa** informando que, em produção, a leitura automática de diferentes laudos (PDFs variados, fotos e exames de imagem) requer um agente de IA com conferência humana, dadas as limitações da extração sem IA.
     - Botão **"Gerar CSV de Retorno e Enviar Nova Triagem"**, que exporta o CSV atualizado do paciente e prepara o envio para a próxima consulta.

### Fora de escopo
- Backend, banco de dados remoto, autenticação, OCR ou chamadas a APIs externas de IA/WhatsApp.
- Frameworks JS/CSS com etapa de build obrigatória.

---

## 2. Ambiente, Agente e Stack Técnica
- **Sistema Operacional e Shell:** Windows com PowerShell.
- **Agente Executor:** O próprio **Antigravity** atua como agente executor. **Não utilizar `GEMINI_API_KEY`, SDK `google-genai` nem chamadas externas a APIs de IA na aplicação.**
- **Frontend:** HTML5, CSS3 (variáveis CSS, tema claro/escuro pastel, `@media print`) e JavaScript Vanilla (ES6+), compatível com execução tanto em servidor estático (`bens2i.com/medico_demo/`) quanto localmente (`file://`).
- **Testes:** Python 3.14 com `pytest` no PowerShell.

---

## 3. Arquitetura de Pastas e Módulos
Preservar eventuais arquivos/estilos já customizados pelo usuário e consolidar na estrutura modular abaixo:

```text
/
├── GEMINI.md
├── .gitignore
├── index.html                  # Painel Completo do Médico (4 abas + combobox + print)
├── paciente.html               # Máscara HTML exclusiva do Paciente (upload/leitura CSV -> formulário -> exportar CSV)
├── css/
│   ├── theme.css               # Variáveis de cores (Claro/Escuro pastel + tokens de Risco e Mudança)
│   ├── layout.css              # Grid/Flexbox mobile-first, tabs, cards, tabelas responsivas, combobox e alvos >= 44px
│   └── print.css               # Estilos exclusivos @media print para o Kit Pós-Consulta
├── js/
│   ├── data/
│   │   └── specialties.js      # Base (window.SPECIALTIES_DATA) com as 14 especialidades em JSON estrito
│   ├── csvCodec.js             # Serializador e parser puro de CSV (UTF-8 BOM, separador ';', escape de aspas/quebras)
│   ├── state.js                # Estado em memória + localStorage (inclui perguntas customizadas do médico) + resetDemo()
│   ├── combobox.js             # Seletor pesquisável das 14 especialidades
│   ├── clinicalEngine.js       # Motor puro: Diff Clínico + Regras de Risco + classificação de exames
│   ├── tabs/
│   │   ├── configTriagem.js    # Aba 1 (Médico): Editor de perguntas (add/edit/remove) + geração de CSV Novo/Retorno
│   │   ├── painelMedico.js     # Aba 2 (Médico): Upload CSV do paciente + Resumo de Riscos + Mudanças + Prontuário
│   │   ├── posConsulta.js      # Aba 3 (Médico): Kits pós-consulta, WhatsApp e impressão
│   │   └── historico.js        # Aba 4 (Médico): Linha do tempo, Tabela de Exames, Nota sobre IA e exportação de retorno
│   ├── patientApp.js           # Controlador exclusivo de paciente.html (lê CSV, renderiza máscara, exporta/compartilha CSV)
│   └── app.js                  # Controlador principal de index.html (abas, tema, orquestração)
└── tests/
    ├── test_csv_codec.py           # Testa round-trip CSV (perguntas customizadas, acentos, ponto-e-vírgula, modo retorno)
    ├── test_specialties_schema.py  # Valida as 14 especialidades, regras de risco e exames
    ├── test_mobile_and_html.py     # Valida index.html e paciente.html (viewport, mobile-first, alvos >= 44px, nota IA)
    └── test_static_integrity.py    # Valida ausência de API keys, links/scripts válidos e separação paciente vs médico
4. Contratos de Entrada e Saída (Schemas)
4.1. Contrato do Arquivo CSV (js/csvCodec.js)
Encoding: UTF-8 com BOM (\uFEFF) para compatibilidade total com Excel e navegadores.

Separador: ponto e vírgula (;) com escape padrão RFC-4180 (campos contendo ;, " ou quebra de linha envolvidos em " com aspas internas duplicadas "").

Cabeçalho obrigatório na linha 1:
tipo_linha;id;secao;pergunta;tipo_campo;opcoes;resposta_anterior;resposta_atual;status_diff;regra_risco_gatilhos;regra_risco_nivel;regra_risco_manejo

Linhas META (obrigatórias no início):

schema_version (1.0)

especialidade_id (um dos 14 IDs fechados)

especialidade_nome

clinica_nome

medico_nome

paciente_nome

paciente_idade

modo (primeira_consulta ou retorno)

data_referencia (DD/MM/AAAA)

Linhas PERGUNTA:

secao: base (queixa, medicamentos, alergias, condições) ou especifica.

tipo_campo: text | textarea | select | radio | list.

opcoes: opções separadas por | (quando select ou radio).

status_diff: pendente | inalterado | alterado | adicionado | removido.

Regra de privacidade clínica: paciente.html lê as linhas PERGUNTA para montar o formulário, mas nunca renderiza nem exibe ao paciente os valores das colunas regra_risco_*. Essas colunas viajam no CSV apenas para que index.html avalie os alertas mesmo em perguntas criadas pelo médico.

4.2. Otimização Mobile-First (index.html e paciente.html)
<meta name="viewport" content="width=device-width, initial-scale=1.0"> obrigatório em ambos os HTMLs.

Quebra obrigatória para coluna única em telas < 768px, overflow-x: hidden no html, body, tabelas dentro de container overflow-x: auto e todos os elementos interativos (botões, abas, inputs, combobox, upload) com min-height: 44px.

5. Regras de Negócio e Listas Fechadas
5.1. Lista Fechada das 14 Especialidades (id)
clinica_geral, pediatria, anestesiologia, cardiologia, endocrinologia, dermatologia, oftalmologia, neurologia, urologia, ginecologia, ortopedia, psiquiatria, otorrinolaringologia, gastroenterologia.

5.2. Editor de Perguntas e Fluxo CSV
O médico pode adicionar novas perguntas (escolhendo texto, tipo de campo, opções e gatilho de risco opcional), editar rótulos/opções ou remover perguntas da especialidade ativa.

Ao exportar Novo CSV, modo = primeira_consulta e resposta_anterior / resposta_atual saem vazias.

Ao exportar CSV de Retorno, modo = retorno, resposta_anterior carrega a resposta consolidada da última consulta (ou fica vazia se for uma pergunta recém-adicionada pelo médico) e paciente.html exibe automaticamente os botões Mantém igual vs Alterar para cada item que possui resposta_anterior.

No botão de envio final de paciente.html, tentar navigator.share({ files: [csvFile], ... }) quando suportado pelo navegador mobile (navigator.canShare), fazendo fallback automático para download direto do .csv (<a> com Blob).

5.3. Camadas de Risco, Mudanças e Nota Técnica sobre IA
Painel do Médico (Aba 2): separar visualmente "Resumo do que se atentar" (Riscos em vermelho/âmbar) e "Mudanças desde a última consulta" (Diff em azul/roxo), destacando interseções com ambos os badges.

Histórico e Exames (Aba 4): manter a Tabela Evolutiva de Exames com simulação de importação e o bloco informativo explicando que, em produção, a leitura confiável de múltiplos formatos de laudos (PDFs variados de laboratórios, fotos e exames de imagem) exige um agente de IA com conferência humana, superando as limitações da extração puramente programática sem IA.

6. Validações Obrigatórias e Tratamento de Erros
Preservação de alterações existentes: Antes de editar qualquer arquivo existente, inspecionar o código atual no repositório para manter intactas as melhorias visuais, textos e regras já implementadas pelo usuário.

Testes via pytest no PowerShell:

tests/test_csv_codec.py: testar serialização e parsing CSV com acentos, ponto-e-vírgula, aspas, quebras de linha, perguntas adicionadas/removidas e alternância primeira_consulta vs retorno.

tests/test_specialties_schema.py: validar as 14 especialidades e contratos JSON.

tests/test_mobile_and_html.py: validar viewport, CSS mobile-first (< 768px, min-height: 44px, overflow-x: hidden), presença de paciente.html sem exposição de regras de risco e presença da nota técnica sobre IA na Aba 4.

tests/test_static_integrity.py: validar caminhos relativos (compatíveis com subpath /medico_demo/ e file://), ausência de API keys e zero erros de sintaxe.

7. Guardrails, Git e Proibições
Nunca usar caminhos absolutos iniciados com / em href ou src (usar sempre caminhos relativos como ./css/theme.css e ./js/app.js para funcionar em https://bens2i.com/medico_demo/).

Nunca inserir GEMINI_API_KEY ou chamadas externas de IA.

Execução incremental e commit automático: Implementar um módulo por vez, rodar pytest no PowerShell após cada módulo e, assim que os testes passarem com 100% de sucesso, executar git add e git commit com mensagem descritiva antes de avançar.