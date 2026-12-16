# GEMINI.md — Jornada do Paciente (Painel do Médico + Link Web Fixo de Triagem via JSON)

## 1. Objetivo e Escopo do Projeto
Aplicação web **100% estática (client-side)** para consultórios médicos (`bens2i.com/medico_demo/`), sem servidor ou banco de dados, dividida em duas páginas HTML conectadas por **link web com payload comprimido na hash (`#d=...`)** na ida e **arquivo `.json`** na volta:

1. **Painel Completo do Médico (`index.html`):**
   - Seletor pesquisável (combobox) com **14 especialidades médicas**.
   - **Aba 1 — Configurar Triagem & Gerar Link (Ordem Obrigatória):**
     1. **Bloco 1 (Topo) — Editor de Perguntas e Destino da Clínica:**
        - Campos para configurar **WhatsApp da Clínica** (com DDI/DDD) e **E-mail da Clínica**.
        - Lista editável das perguntas da especialidade ativa (adicionar, editar, reordenar, remover e configurar gatilhos/nível de risco), salva no `localStorage` do médico.
     2. **Bloco 2 (Base) — Gerar Link de Triagem:**
        - Seletor de modo: **1ª Consulta (Em branco)** ou **Retorno / Remarcação**.
        - No modo **Retorno / Remarcação**, permite carregar os dados anteriores do paciente via:
          - **Combobox pesquisável** de pacientes pré-cadastrados da especialidade; **OU**
          - **Upload de arquivo `.json` de consulta anterior** (arrastar/soltar ou selecionar `.json` salvo de um atendimento passado), preenchendo o cadastro e as respostas anteriores no link de retorno (mesclando também eventuais perguntas novas criadas pelo médico).
        - Exibe ações limpas sem expor a URL longa: **"Copiar Link da Triagem"**, **"Copiar Mensagem WhatsApp"** e o link âncora **"Clique aqui para preencher o formulário"** (`paciente.html#d=...`).
   - **Aba 2 — Painel de Atendimento (Upload JSON + Visualização Completa + Riscos + Diff):**
     - Área de **Arrastar/Soltar ou Selecionar arquivo `.json`** devolvido pelo paciente + botão **"Carregar JSON Exemplo"** para demonstração imediata.
     - **Nível 1 (Topo — Leitura Rápida):**
       - **Cartão de Identificação do Paciente:** Nome, Idade (calculada pela data de nascimento), Escola onde estuda / Ocupação, Atividades que pratica, Endereço e badge `1ª Consulta` ou `Retorno`.
       - **Card "Resumo do que se atentar":** Respostas com gatilhos de risco/manejo (vermelho/âmbar).
       - **Card "Mudanças desde a última consulta":** Mudanças de rotina e respostas alteradas em relação à consulta anterior (azul/roxo), com duplo badge quando houver interseção com risco.
     - **Nível 2 (Corpo Principal — Ficha Completa da Anamnese):**
       - Exibe **todas as perguntas e respostas** em cartões visuais destacados por status (neutro, alterado ou risco).
     - **Nível 3 (Secundário / Recolhível — Exportação e Arquivo):**
       - Bloco recolhível com texto plano estruturado + botão **"Copiar para o Prontuário"** (1 clique) + botão **"Baixar `.json` da Consulta"** para arquivamento e uso futuro no retorno.
   - **Aba 3 — Pós-Consulta (Kits de Orientações + Criador de Kits):**
     - Blocos padronizados da especialidade + **"+ Novo Kit de Orientação"** (criar, editar e excluir kits customizados salvos em `localStorage`) + observações livres + data de retorno, gerando resumo para **WhatsApp** e **PDF/Impressão limpa** (`@media print`).
   - **Aba 4 — Acompanhamento Histórico, Exames e Gráfico Espelhado:**
     - Linha do tempo (12–18 meses), **Indicadores de Evolução Clínica** e **Tabela Evolutiva de Resultados de Exames** sincronizados dinamicamente com um **Gráfico Espelhado** (SVG/CSS puro, sem bibliotecas externas) em 3 modos:
       1. **Curva de Percentil OMS (`P3`–`P97`):** exclusiva para antropometria (`peso`, `altura`/`estatura`, `imc`) em Pediatria ou pacientes `< 19 anos`, mantendo o percentil exato `(Pxx)` nas células (ex.: `19,2 kg (P68)`).
       2. **Linha + Faixa de Referência:** faixa sombreada entre `refMin` e `refMax` + evolução do paciente para exames laboratoriais e métricas contínuas de adultos (sem `(Pxx)`, exibindo valor absoluto com unidade, status `Normal`/`Alto`/`Baixo` e variação `Anterior → Atual`).
       3. **Barras de Evolução / Frequência:** barras verticais proporcionais para contagens, episódios ou escalas clínicas (ex.: dias de dor/mês, crises, EVA 0–10).
     - Botão **"Simular Importação de Novo Exame"** com conferência (atualizando o gráfico imediatamente), **nota técnica explicativa** sobre o uso de agente de IA em produção para leitura de múltiplos formatos de laudos/PDFs/imagens, e botão **"Preparar Triagem de Retorno"**.

2. **Página Fixa de Triagem do Paciente (`paciente.html`):**
   - Interface limpa, mobile-first e **totalmente stateless** (não grava em `localStorage`, cookies ou servidor, e nunca exibe regras internas de risco).
   - **No modo 1ª Consulta:** solicita obrigatoriamente `Nome completo`, `Data de nascimento`, `Endereço`, `Escola onde estuda` (ou ocupação) e `Atividades que pratica`.
   - **No modo Retorno / Remarcação:** exibe dados cadastrais e respostas anteriores com botões **`Mantém igual`** ou **`Alterar`**.
   - **Finalização via `.json`:** ao clicar em **"Finalizar e Enviar Triagem (.json)"**, gera `triagem_<nome_slug>_<data>.json` em memória e:
     - Usa a **Web Share API** (`navigator.share({ files: [jsonFile], ... })`) quando suportada no mobile (iOS Safari / Android Chrome) para encaminhar o `.json` direto pelo WhatsApp ou E-mail.
     - Faz download automático do `.json` como fallback no desktop, exibindo atalho opcional para abrir o WhatsApp (`wa.me`) ou E-mail (`mailto:`) da clínica para anexar o arquivo.

### Fora de escopo
- Backend, banco de dados remoto, autenticação, OCR ou chamadas a APIs externas de IA/WhatsApp.
- Frameworks JS/CSS com etapa de build obrigatória.

---

## 2. Ambiente, Agente e Stack Técnica
- **Sistema Operacional e Shell:** Windows com PowerShell.
- **Agente Executor:** O próprio **Antigravity** atua como agente executor. **Não utilizar `GEMINI_API_KEY`, SDK `google-genai` nem chamadas externas a APIs de IA na aplicação.**
- **Frontend:** HTML5, CSS3 (variáveis CSS, tema claro/escuro pastel, `@media print`) e JavaScript Vanilla (ES6+), compatível com `https://bens2i.com/medico_demo/` e `file://`.
- **Testes:** Python 3.14 com `pytest` no PowerShell.

---

## 3. Arquitetura de Pastas e Módulos
```text
/
├── GEMINI.md
├── .gitignore
├── index.html                  # Painel Completo do Médico (4 abas + combobox + print)
├── paciente.html               # Página web fixa e stateless do Paciente (lê #d=... -> preenche -> envia .json)
├── css/
│   ├── theme.css               # Variáveis de cores (Claro/Escuro pastel + tokens de Risco e Mudança)
│   ├── layout.css              # Grid/Flexbox mobile-first, tabs, cards, tabelas responsivas e alvos >= 44px
│   └── print.css               # Estilos exclusivos @media print para o Kit Pós-Consulta
├── js/
│   ├── data/
│   │   └── specialties.js      # Base (window.SPECIALTIES_DATA) com 14 especialidades e >= 3 pacientes por área
│   ├── linkCodec.js            # Compressão LZ + Base64URL (#d=...) + gerador/validador do arquivo .json de triagem
│   ├── percentileEngine.js     # Percentis OMS condicionais (< 19a antropometria), classificação de modo do gráfico e delta
│   ├── state.js                # Estado em memória + localStorage do médico (perguntas + kits customizados + contatos)
│   ├── combobox.js             # Dropdown pesquisável reutilizável (Especialidades e Pacientes)
│   ├── clinicalEngine.js       # Motor puro: cálculo de idade, Diff Clínico, Regras de Risco e status de exames
│   ├── tabs/
│   │   ├── configTriagem.js    # Aba 1 (Médico): 1º Editor Perguntas -> 2º Gerar Link (Combobox ou Upload .json anterior)
│   │   ├── painelMedico.js     # Aba 2 (Médico): Upload .json paciente + Ficha Completa + Riscos + Mudanças + Prontuário
│   │   ├── posConsulta.js      # Aba 3 (Médico): Kits da especialidade + Criador de Novos Kits + WhatsApp + Print
│   │   └── historico.js        # Aba 4 (Médico): Timeline + Tabelas + Gráfico Espelhado (3 modos) + Nota IA + Retorno
│   ├── patientApp.js           # Controlador exclusivo e stateless de paciente.html
│   └── app.js                  # Controlador principal de index.html
└── tests/
    ├── test_percentile_engine.py   # Valida cálculo exato de percentis (pediatria OMS e biomarcadores)
    ├── test_link_and_json_codec.py # Valida compressão URL (#d=...) e schema/round-trip do arquivo .json
    ├── test_specialties_schema.py  # Valida as 14 especialidades, >= 3 pacientes/área, regras de risco e exames
    ├── test_mobile_and_html.py     # Valida index.html e paciente.html (viewport, mobile-first, alvos >= 44px, nota IA)
    └── test_static_integrity.py    # Valida caminhos relativos, ausência de API keys e separação paciente vs médico
4. Contrato do Arquivo .json de Triagem (js/linkCodec.js)
O arquivo .json gerado por paciente.html (e aceito tanto na Aba 2 para atendimento quanto na Aba 1 como consulta anterior para gerar link de retorno) deve obedecer ao schema:

JSON
{
  "schemaVersion": "1.0",
  "tipoArquivo": "triagem_paciente",
  "especialidadeId": "string (um dos 14 IDs fechados)",
  "especialidadeNome": "string",
  "clinicaNome": "string",
  "medicoNome": "string",
  "modo": "primeira_consulta | retorno",
  "dataEnvio": "DD/MM/AAAA",
  "paciente": {
    "nome": "string",
    "dataNascimento": "DD/MM/AAAA",
    "endereco": "string",
    "escolaOuOcupacao": "string",
    "atividades": "string"
  },
  "respostas": [
    {
      "id": "string",
      "secao": "base | especifica",
      "pergunta": "string",
      "tipo": "text | textarea | select | radio | list",
      "opcoes": ["string"],
      "valorAnterior": "string",
      "valorAtual": "string",
      "status": "novo | mantido | alterado"
    }
  ]
}
Regras de validação e mesclagem do .json
Validação de entrada: verificar tipoArquivo === "triagem_paciente", especialidadeId válido e Array.isArray(respostas). Se inválido, exibir erro claro em toast/alerta sem quebrar o estado atual.

Troca automática de especialidade: se especialidadeId do .json diferir da especialidade selecionada no painel, alternar automaticamente para a especialidade do arquivo.

Mesclagem no Retorno (Aba 1): ao subir um .json anterior na Aba 1, cruzar os ids de respostas com a lista atual de perguntas da especialidade (incluindo perguntas novas criadas pelo médico no editor, que entram no link com valorAnterior vazio para o paciente responder).

Privacidade clínica: nunca incluir regraRisco nem orientacaoManejo no .json gerado pelo paciente nem na hash #d=....

5. Guardrails, Git e Proibições
Preservar integralmente todas as funcionalidades, estilos e ajustes já implementados no repositório antes desta atualização.

Usar sempre caminhos relativos (./css/..., ./js/...) em index.html e paciente.html para funcionar em https://bens2i.com/medico_demo/ e file://.

Nunca inserir GEMINI_API_KEY ou chamadas externas de IA.

Execução incremental e commit automático: Implementar um módulo por vez, rodar pytest no PowerShell após cada módulo e, assim que os testes passarem com 100% de sucesso, executar git add e git commit com mensagem descritiva antes de avançar.