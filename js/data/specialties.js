window.SPECIALTIES_DATA = [
  {
    "id": "clinica_geral",
    "nome": "Clínica Geral",
    "clinicaFicticia": "Clínica Integrada Horizonte",
    "medicoFicticio": "Dr. Henrique Vasconcelos",
    "crmFicticio": "CRM-SP 142890",
    "paciente": {
      "nome": "Mariana Costa Ferreira",
      "idade": "42 anos",
      "ultimaConsulta": "15/06/2026",
      "id": "clinica_geral_pac_1",
      "sexo": "F",
      "dataNascimento": "14/05/1984",
      "endereco": "Rua Oscar Freire, 812, apto 62 — Pinheiros, São Paulo/SP",
      "escolaOuOcupacao": "Analista Financeira (CLT)",
      "atividades": "Caminhada 2x/semana e pilates"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Cansaço vespertino e check-up anual preventivo",
      "medicamentos": [
        "Levotiroxina 50 mcg (manhã)",
        "Vitamina D 2000 UI/dia"
      ],
      "alergias": [
        "Dipirona (urticária)"
      ],
      "condicoesCronicas": [
        "Hipotireoidismo subclínico",
        "Dislipidemia leve"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "cg_febre_perda_peso",
        "label": "Teve febre persistente, sudorese noturna ou perda de peso não intencional nos últimos 3 meses?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Sim, leve",
          "Sim, significativa (> 5% do peso)"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "Sim, significativa",
            "febre",
            "perda de peso"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Investigar sinais B / causas infecciosas, metabólicas ou neoplásicas com prioridade."
        }
      },
      {
        "id": "cg_dor_toracica",
        "label": "Apresentou dor no peito, falta de ar aos esforços ou tontura recente?",
        "tipo": "select",
        "opcoes": [
          "Nenhuma",
          "Falta de ar leve aos grandes esforços",
          "Dor no peito ou falta de ar frequente"
        ],
        "respostaAnterior": "Nenhuma",
        "regraRisco": {
          "gatilhos": [
            "Dor no peito",
            "falta de ar frequente"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Avaliar risco cardiopulmonar agudo e considerar ECG imediato."
        }
      },
      {
        "id": "cg_sono_estresse",
        "label": "Como está a qualidade do sono e o nível de estresse na rotina atual?",
        "tipo": "select",
        "opcoes": [
          "Sono reparador e estresse baixo",
          "Sono irregular / estresse moderado",
          "Insônia frequente e esgotamento"
        ],
        "respostaAnterior": "Sono irregular / estresse moderado",
        "regraRisco": {
          "gatilhos": [
            "Insônia frequente",
            "esgotamento"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Rastrear transtorno de ansiedade/burnout e revisar higiene do sono."
        }
      },
      {
        "id": "cg_atividade_fisica",
        "label": "Frequência atual de atividade física semanal e hábitos alimentares:",
        "tipo": "textarea",
        "respostaAnterior": "Caminhada 2x/semana por 30 min; alimentação regular durante a semana."
      }
    ],
    "examesIniciais": {
      "datas": [
        "12/01/2026",
        "10/06/2026"
      ],
      "biomarcadores": [
        {
          "id": "glicemia",
          "nome": "Glicemia de Jejum",
          "unidade": "mg/dL",
          "refMin": 70,
          "refMax": 99,
          "valores": [
            94,
            102
          ]
        },
        {
          "id": "ldl",
          "nome": "Colesterol LDL",
          "unidade": "mg/dL",
          "refMin": 40,
          "refMax": 129,
          "valores": [
            138,
            126
          ]
        },
        {
          "id": "tsh",
          "nome": "TSH Ultrassensível",
          "unidade": "mUI/L",
          "refMin": 0.4,
          "refMax": 4.0,
          "valores": [
            4.6,
            3.1
          ]
        },
        {
          "id": "vitd",
          "nome": "Vitamina D (25-OH)",
          "unidade": "ng/mL",
          "refMin": 30,
          "refMax": 60,
          "valores": [
            24,
            35
          ]
        }
      ],
      "laudoSimulado": {
        "data": "05/12/2026",
        "laboratorio": "Laboratório Vida Diagnóstica",
        "resultados": [
          {
            "biomarcadorId": "glicemia",
            "valor": 106
          },
          {
            "biomarcadorId": "ldl",
            "valor": 118
          },
          {
            "biomarcadorId": "tsh",
            "valor": 2.8
          },
          {
            "biomarcadorId": "vitd",
            "valor": 41
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Pressão Arterial Sistólica",
        "unidade": "mmHg",
        "serie": [
          {
            "data": "18/07/2025",
            "valor": 124
          },
          {
            "data": "15/01/2026",
            "valor": 122
          },
          {
            "data": "15/06/2026",
            "valor": 118
          }
        ]
      },
      {
        "nome": "Peso Corporal",
        "unidade": "kg",
        "serie": [
          {
            "data": "18/07/2025",
            "valor": 69.5
          },
          {
            "data": "15/01/2026",
            "valor": 68.8
          },
          {
            "data": "15/06/2026",
            "valor": 67.4
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "cg_kit_habitos",
        "titulo": "Plano de Hábitos e Sono",
        "textoOrientacao": "Manter meta de 150 minutos semanais de atividade aeróbica moderada, reduzir ultraprocessados à noite e evitar telas 60 minutos antes de dormir."
      },
      {
        "id": "cg_kit_exames",
        "titulo": "Preparo para Exames Laboratoriais",
        "textoOrientacao": "Realizar coleta em jejum de 8 a 12 horas (água liberada). Tomar a Levotiroxina somente após a coleta de sangue no dia do exame."
      },
      {
        "id": "cg_kit_alerta",
        "titulo": "Sinais de Alerta para Pronto Atendimento",
        "textoOrientacao": "Procurar avaliação presencial imediata em caso de febre alta persistente (> 38,5 °C por mais de 48h), dor torácica ou falta de ar súbita."
      }
    ],
    "historicoInicial": [
      {
        "data": "18/07/2025",
        "tipo": "Consulta",
        "resumo": "Avaliação inicial de check-up; iniciado ajuste de Vitamina D e acompanhamento de TSH.",
        "destaques": [
          "TSH limítrofe",
          "Vitamina D 24 ng/mL",
          "Alergia a Dipirona registrada"
        ]
      },
      {
        "data": "15/01/2026",
        "tipo": "Retorno",
        "resumo": "Revisão de exames semestrais; boa adesão à levotiroxina e melhora do perfil lipídico.",
        "destaques": [
          "TSH 4.6 -> ajuste de dose",
          "Orientação nutricional"
        ]
      },
      {
        "data": "15/06/2026",
        "tipo": "Kit Enviado",
        "resumo": "Retorno de 6 meses com estabilização do TSH e envio de orientações de estilo de vida.",
        "destaques": [
          "TSH normalizado (3.1)",
          "Glicemia 102 mg/dL — monitorar"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "clinica_geral_pac_1",
        "nome": "Mariana Costa Ferreira",
        "sexo": "F",
        "dataNascimento": "14/05/1984",
        "endereco": "Rua Oscar Freire, 812, apto 62 — Pinheiros, São Paulo/SP",
        "escolaOuOcupacao": "Analista Financeira (CLT)",
        "atividades": "Caminhada 2x/semana e pilates",
        "ultimaConsulta": "15/06/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Cansaço vespertino e check-up anual preventivo",
          "medicamentos": [
            "Levotiroxina 50 mcg (manhã)",
            "Vitamina D 2000 UI/dia"
          ],
          "alergias": [
            "Dipirona (urticária)"
          ],
          "condicoesCronicas": [
            "Hipotireoidismo subclínico",
            "Dislipidemia leve"
          ],
          "especificas": {
            "cg_febre_perda_peso": "Não",
            "cg_dor_toracica": "Nenhuma",
            "cg_sono_estresse": "Sono irregular / estresse moderado",
            "cg_atividade_fisica": "Caminhada 2x/semana por 30 min; alimentação regular durante a semana."
          }
        }
      },
      {
        "id": "cg_pac_2",
        "nome": "Rafael Monteiro Dias",
        "sexo": "M",
        "dataNascimento": "22/09/1978",
        "endereco": "Av. Paulista, 1450, apto 110 — Bela Vista, São Paulo/SP",
        "escolaOuOcupacao": "Engenheiro de Software",
        "atividades": "Corrida leve 3x/semana",
        "ultimaConsulta": "10/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Revisão de exames de rotina e fadiga após viagens",
          "medicamentos": [
            "Losartana 50 mg/dia"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Hipertensão arterial leve"
          ],
          "especificas": {
            "cg_febre_perda_peso": "Não",
            "cg_dor_toracica": "Nenhuma",
            "cg_sono_estresse": "Sono reparador e estresse baixo",
            "cg_atividade_fisica": "Caminhada 2x/semana por 30 min; alimentação regular durante a semana."
          }
        }
      },
      {
        "id": "cg_pac_3",
        "nome": "Beatriz Nogueira Tavares",
        "sexo": "F",
        "dataNascimento": "03/11/1995",
        "endereco": "Rua Vergueiro, 2290, apto 44 — Vila Mariana, São Paulo/SP",
        "escolaOuOcupacao": "Arquiteta Autônoma",
        "atividades": "Yoga 2x/semana e natação",
        "ultimaConsulta": "28/07/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Avaliação preventiva e acompanhamento de vitamina B12",
          "medicamentos": [
            "Vitamina B12 1000 mcg (sublingual)"
          ],
          "alergias": [
            "Sulfa (rash cutâneo)"
          ],
          "condicoesCronicas": [
            "Enxaqueca ocasional"
          ],
          "especificas": {
            "cg_febre_perda_peso": "Não",
            "cg_dor_toracica": "Nenhuma",
            "cg_sono_estresse": "Sono reparador e estresse baixo",
            "cg_atividade_fisica": "Caminhada 2x/semana por 30 min; alimentação regular durante a semana."
          }
        }
      }
    ]
  },
  {
    "id": "pediatria",
    "nome": "Pediatria",
    "clinicaFicticia": "Espaço Crescer Pediatria",
    "medicoFicticio": "Dra. Camila Nogueira",
    "crmFicticio": "CRM-RJ 98412",
    "paciente": {
      "nome": "Lucas Mendes Oliveira",
      "idade": "5 anos",
      "ultimaConsulta": "20/07/2026",
      "id": "pediatria_pac_1",
      "sexo": "M",
      "dataNascimento": "18/07/2021",
      "endereco": "Rua Bela Cintra, 430, apto 91 — Consolação, São Paulo/SP",
      "escolaOuOcupacao": "Escola Infantil Girassol (Infantil II)",
      "atividades": "Natação infantil 2x/semana e futebol na escola"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Puericultura anual e acompanhamento de rinite alérgica",
      "medicamentos": [
        "Lavagem nasal com soro fisiológico 0,9% 2x/dia"
      ],
      "alergias": [
        "Amoxicilina (exantema cutâneo)"
      ],
      "condicoesCronicas": [
        "Rinite alérgica leve"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "ped_vacinas",
        "label": "A caderneta de vacinação está em dia para a idade?",
        "tipo": "radio",
        "opcoes": [
          "Sim, todas em dia",
          "Atraso em 1 ou mais doses",
          "Não tenho certeza"
        ],
        "respostaAnterior": "Sim, todas em dia",
        "regraRisco": {
          "gatilhos": [
            "Atraso",
            "Não tenho certeza"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Conferir caderneta vacinal completa e atualizar doses pendentes."
        }
      },
      {
        "id": "ped_respiratorio",
        "label": "Teve crises de chiado no peito, cansaço para brincar ou uso de bombinha recentemente?",
        "tipo": "select",
        "opcoes": [
          "Não",
          "Tosse seca noturna ocasional",
          "Sim, chiado ou falta de ar"
        ],
        "respostaAnterior": "Tosse seca noturna ocasional",
        "regraRisco": {
          "gatilhos": [
            "chiado",
            "falta de ar"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Avaliar hiperreatividade brônquica/asma infantil e revisar plano de crise."
        }
      },
      {
        "id": "ped_febre_infeccoes",
        "label": "Quantos episódios de febre ou infecções de ouvido/garganta nos últimos 6 meses?",
        "tipo": "select",
        "opcoes": [
          "Nenhum ou 1 episódio leve",
          "2 a 3 episódios",
          "4 ou mais episódios"
        ],
        "respostaAnterior": "Nenhum ou 1 episódio leve",
        "regraRisco": {
          "gatilhos": [
            "4 ou mais"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Investigar infecções de repetição, exposição escolar e higiene ambiental."
        }
      },
      {
        "id": "ped_alimentacao",
        "label": "Como está o apetite, o crescimento e a adaptação escolar?",
        "tipo": "textarea",
        "respostaAnterior": "Boa aceitação alimentar, dorme 10h por noite, adaptado à pré-escola."
      }
    ],
    "examesIniciais": {
      "datas": [
        "10/01/2026",
        "15/07/2026"
      ],
      "biomarcadores": [
        {
          "id": "hemoglobina",
          "nome": "Hemoglobina",
          "unidade": "g/dL",
          "refMin": 11.5,
          "refMax": 13.5,
          "valores": [
            11.8,
            12.1
          ]
        },
        {
          "id": "ferritina",
          "nome": "Ferritina Sérica",
          "unidade": "ng/mL",
          "refMin": 15,
          "refMax": 120,
          "valores": [
            14,
            26
          ]
        },
        {
          "id": "ige",
          "nome": "IgE Total",
          "unidade": "UI/mL",
          "refMin": 0,
          "refMax": 60,
          "valores": [
            78,
            72
          ]
        }
      ],
      "laudoSimulado": {
        "data": "02/12/2026",
        "laboratorio": "Lab Infantil São Lucas",
        "resultados": [
          {
            "biomarcadorId": "hemoglobina",
            "valor": 12.4
          },
          {
            "biomarcadorId": "ferritina",
            "valor": 32
          },
          {
            "biomarcadorId": "ige",
            "valor": 64
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Peso",
        "unidade": "kg",
        "serie": [
          {
            "data": "12/08/2025",
            "valor": 17.2
          },
          {
            "data": "15/01/2026",
            "valor": 18.1
          },
          {
            "data": "20/07/2026",
            "valor": 19.3
          }
        ]
      },
      {
        "nome": "Estatura",
        "unidade": "cm",
        "serie": [
          {
            "data": "12/08/2025",
            "valor": 105
          },
          {
            "data": "15/01/2026",
            "valor": 108
          },
          {
            "data": "20/07/2026",
            "valor": 112
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "ped_kit_lavagem",
        "titulo": "Higiene Nasal e Controle Ambiental",
        "textoOrientacao": "Realizar lavagem nasal com soro fisiológico 0,9% ao acordar e antes de dormir. Manter o quarto arejado, sem pelúcias acumulando poeira."
      },
      {
        "id": "ped_kit_febre",
        "titulo": "Manejo Seguro de Febre em Casa",
        "textoOrientacao": "Oferecer bastante líquido, manter roupas leves e usar antitérmico conforme peso atual. Evitar qualquer derivado de penicilina (alergia a Amoxicilina)."
      },
      {
        "id": "ped_kit_alerta",
        "titulo": "Sinais de Alerta Pediátricos",
        "textoOrientacao": "Procurar pronto-socorro se houver esforço respiratório (costelas afundando), prostração intensa, recusa total de líquidos ou febre > 72 horas."
      }
    ],
    "historicoInicial": [
      {
        "data": "12/08/2025",
        "tipo": "Consulta",
        "resumo": "Puericultura de 4 anos; desenvolvimento neuropsicomotor adequado e início de profilaxia ambiental.",
        "destaques": [
          "Percentil 50 peso/estatura",
          "Alergia a Amoxicilina documentada"
        ]
      },
      {
        "data": "15/01/2026",
        "tipo": "Retorno",
        "resumo": "Ferritina limítrofe (14 ng/mL); orientada suplementação de ferro elementar por 90 dias.",
        "destaques": [
          "Suplementação de ferro",
          "Vacina Influenza atualizada"
        ]
      },
      {
        "data": "20/07/2026",
        "tipo": "Kit Enviado",
        "resumo": "Melhora dos estoques de ferro (Ferritina 26) e bom controle da rinite.",
        "destaques": [
          "Crescimento +7 cm em 11 meses",
          "Kit de controle ambiental enviado"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "pediatria_pac_1",
        "nome": "Lucas Mendes Oliveira",
        "sexo": "M",
        "dataNascimento": "18/07/2021",
        "endereco": "Rua Bela Cintra, 430, apto 91 — Consolação, São Paulo/SP",
        "escolaOuOcupacao": "Escola Infantil Girassol (Infantil II)",
        "atividades": "Natação infantil 2x/semana e futebol na escola",
        "ultimaConsulta": "20/07/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Puericultura anual e acompanhamento de rinite alérgica",
          "medicamentos": [
            "Lavagem nasal com soro fisiológico 0,9% 2x/dia"
          ],
          "alergias": [
            "Amoxicilina (exantema cutâneo)"
          ],
          "condicoesCronicas": [
            "Rinite alérgica leve"
          ],
          "especificas": {
            "ped_vacinas": "Sim, todas em dia",
            "ped_respiratorio": "Tosse seca noturna ocasional",
            "ped_febre_infeccoes": "Nenhum ou 1 episódio leve",
            "ped_alimentacao": "Boa aceitação alimentar, dorme 10h por noite, adaptado à pré-escola."
          }
        }
      },
      {
        "id": "ped_pac_2",
        "nome": "Sofia Alencar Pires",
        "sexo": "F",
        "dataNascimento": "09/03/2018",
        "endereco": "Rua Harmonia, 615 — Vila Madalena, São Paulo/SP",
        "escolaOuOcupacao": "Colégio Horizonte (3º ano Fundamental)",
        "atividades": "Ballet 2x/semana e bicicleta aos finais de semana",
        "ultimaConsulta": "20/07/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Puericultura de 8 anos e controle de rinite sazonal",
          "medicamentos": [
            "Budesonida nasal 32 mcg (se crise)",
            "Lavagem nasal diária"
          ],
          "alergias": [
            "Poeira doméstica / ácaros"
          ],
          "condicoesCronicas": [
            "Rinite alérgica intermitente"
          ],
          "especificas": {
            "ped_vacinas": "Sim, todas em dia",
            "ped_respiratorio": "Não",
            "ped_febre_infeccoes": "Nenhum ou 1 episódio leve",
            "ped_alimentacao": "Boa aceitação alimentar, dorme 10h por noite, adaptado à pré-escola."
          }
        }
      },
      {
        "id": "ped_pac_3",
        "nome": "Matheus Vieira Gomes",
        "sexo": "M",
        "dataNascimento": "25/11/2023",
        "endereco": "Av. Pompeia, 1120, apto 34 — Perdizes, São Paulo/SP",
        "escolaOuOcupacao": "Berçário Sementinha (Maternal I)",
        "atividades": "Musicalização e recreação ao ar livre",
        "ultimaConsulta": "12/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Acompanhamento de ganho ponderal e calendário vacinal",
          "medicamentos": [
            "Vitamina D 400 UI/dia"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Nenhuma"
          ],
          "especificas": {
            "ped_vacinas": "Sim, todas em dia",
            "ped_respiratorio": "Não",
            "ped_febre_infeccoes": "Nenhum ou 1 episódio leve",
            "ped_alimentacao": "Boa aceitação alimentar, dorme 10h por noite, adaptado à pré-escola."
          }
        }
      }
    ]
  },
  {
    "id": "anestesiologia",
    "nome": "Anestesiologia",
    "clinicaFicticia": "Centro de Avaliação Pré-Anestésica Segura",
    "medicoFicticio": "Dr. Rodrigo Peixoto",
    "crmFicticio": "CRM-SP 118450",
    "paciente": {
      "nome": "Eduardo Almeida Rocha",
      "idade": "58 anos",
      "ultimaConsulta": "10/09/2026",
      "id": "anestesiologia_pac_1",
      "sexo": "M",
      "dataNascimento": "05/04/1968",
      "endereco": "Rua Haddock Lobo, 955, apto 121 — Cerqueira César, São Paulo/SP",
      "escolaOuOcupacao": "Administrador de Empresas",
      "atividades": "Caminhada 3x/semana"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Avaliação pré-anestésica para colecistectomia videolaparoscópica",
      "medicamentos": [
        "Losartana 50 mg/dia",
        "Rivaroxabana 20 mg/dia (suspender conforme protocolo)",
        "Omeprazol 20 mg/dia"
      ],
      "alergias": [
        "Látex (dermatite de contato)"
      ],
      "condicoesCronicas": [
        "Hipertensão arterial controlada",
        "Fibrilação atrial paroxística",
        "Apneia obstrutiva do sono leve"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "anes_anticoagulante",
        "label": "Faz uso de anticoagulantes, antiagregantes (AAS/Clopidogrel) ou fitoterápicos (Ginkgo/Alho)?",
        "tipo": "radio",
        "opcoes": [
          "Não utilizo",
          "Sim, uso anticoagulante/antiagregante",
          "Sim, uso fitoterápicos"
        ],
        "respostaAnterior": "Sim, uso anticoagulante/antiagregante",
        "regraRisco": {
          "gatilhos": [
            "anticoagulante",
            "antiagregante",
            "fitoterápicos"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Definir janela segura de suspensão da Rivaroxabana (48h) e checar risco de bloqueio neuroaxial."
        }
      },
      {
        "id": "anes_via_aerea",
        "label": "Possui ronco intenso, dificuldade para abrir a boca, próteses dentárias móveis ou histórico de intubação difícil?",
        "tipo": "select",
        "opcoes": [
          "Não",
          "Ronco / apneia do sono",
          "Histórico de via aérea difícil ou prótese móvel"
        ],
        "respostaAnterior": "Ronco / apneia do sono",
        "regraRisco": {
          "gatilhos": [
            "via aérea difícil",
            "apneia",
            "prótese"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Preparar estratégia de via aérea difícil (videolaringoscópio) e monitorização pós-anestésica prolongada."
        }
      },
      {
        "id": "anes_historico",
        "label": "Já teve náuseas/vômitos intensos, reação alérgica grave ou hipertermia maligna em anestesias anteriores (ou na família)?",
        "tipo": "select",
        "opcoes": [
          "Nunca tive complicações",
          "Náuseas/vômitos pós-operatórios",
          "Reação grave ou histórico familiar de hipertermia"
        ],
        "respostaAnterior": "Náuseas/vômitos pós-operatórios",
        "regraRisco": {
          "gatilhos": [
            "Reação grave",
            "hipertermia",
            "Náuseas"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Incluir profilaxia antiemética dupla e garantir sala livre de látex."
        }
      },
      {
        "id": "anes_jejum_alta",
        "label": "Confirma compreensão do jejum (8h sólidos / 2h líquidos claros) e presença de acompanhante adulto para alta ambulatorial?",
        "tipo": "radio",
        "opcoes": [
          "Sim, ciente e com acompanhante",
          "Preciso confirmar acompanhante",
          "Dúvidas sobre o jejum"
        ],
        "respostaAnterior": "Sim, ciente e com acompanhante",
        "regraRisco": {
          "gatilhos": [
            "Preciso confirmar",
            "Dúvidas"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Reforçar protocolo de jejum e exigir acompanhante responsável para liberação."
        }
      }
    ],
    "examesIniciais": {
      "datas": [
        "05/03/2026",
        "02/09/2026"
      ],
      "biomarcadores": [
        {
          "id": "hb_anes",
          "nome": "Hemoglobina",
          "unidade": "g/dL",
          "refMin": 13.0,
          "refMax": 17.0,
          "valores": [
            14.2,
            13.9
          ]
        },
        {
          "id": "inr",
          "nome": "RNI (Coagulograma)",
          "unidade": "razão",
          "refMin": 0.8,
          "refMax": 1.2,
          "valores": [
            1.15,
            1.32
          ]
        },
        {
          "id": "creatinina",
          "nome": "Creatinina Sérica",
          "unidade": "mg/dL",
          "refMin": 0.7,
          "refMax": 1.3,
          "valores": [
            1.05,
            1.12
          ]
        },
        {
          "id": "potassio",
          "nome": "Potássio Sérico",
          "unidade": "mEq/L",
          "refMin": 3.5,
          "refMax": 5.1,
          "valores": [
            4.3,
            4.4
          ]
        }
      ],
      "laudoSimulado": {
        "data": "08/12/2026",
        "laboratorio": "Laboratório Central Hospitalar",
        "resultados": [
          {
            "biomarcadorId": "hb_anes",
            "valor": 13.8
          },
          {
            "biomarcadorId": "inr",
            "valor": 1.08
          },
          {
            "biomarcadorId": "creatinina",
            "valor": 1.1
          },
          {
            "biomarcadorId": "potassio",
            "valor": 4.2
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Pressão Arterial Média",
        "unidade": "mmHg",
        "serie": [
          {
            "data": "10/11/2025",
            "valor": 96
          },
          {
            "data": "05/03/2026",
            "valor": 92
          },
          {
            "data": "10/09/2026",
            "valor": 90
          }
        ]
      },
      {
        "nome": "Saturação O2 Basal",
        "unidade": "%",
        "serie": [
          {
            "data": "10/11/2025",
            "valor": 97
          },
          {
            "data": "05/03/2026",
            "valor": 97
          },
          {
            "data": "10/09/2026",
            "valor": 96
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "anes_kit_jejum",
        "titulo": "Protocolo Oficial de Jejum Pré-Anestésico",
        "textoOrientacao": "Jejum de 8 horas para alimentos sólidos, leite e sucos com polpa. Água pura ou chá claro sem açúcar permitidos até 2 horas antes do horário cirúrgico."
      },
      {
        "id": "anes_kit_meds",
        "titulo": "Manejo de Medicações e Anticoagulante",
        "textoOrientacao": "Suspender Rivaroxabana 48 horas antes do procedimento. Manter Losartana na manhã da cirurgia com pequeno gole de água. Informar alergia a látex na admissão."
      },
      {
        "id": "anes_kit_alta",
        "titulo": "Orientações de Alta Ambulatorial Segura",
        "textoOrientacao": "Não dirigir, operar máquinas ou assinar documentos importantes por 24 horas após a sedação/anestesia. Retornar acompanhado por adulto responsável."
      }
    ],
    "historicoInicial": [
      {
        "data": "10/11/2025",
        "tipo": "Consulta",
        "resumo": "Avaliação pré-anestésica anterior para endoscopia sob sedação; classificação ASA II.",
        "destaques": [
          "ASA II",
          "Alergia a látex sinalizada",
          "Sedação sem intercorrências"
        ]
      },
      {
        "data": "05/03/2026",
        "tipo": "Retorno",
        "resumo": "Revisão de risco cirúrgico cardiológico e liberação para procedimento eletivo.",
        "destaques": [
          "ECG normal",
          "Capacidade funcional > 4 METs"
        ]
      },
      {
        "data": "10/09/2026",
        "tipo": "Kit Enviado",
        "resumo": "Pré-anestésica para colecistectomia; entregue plano de suspensão de anticoagulante e jejum.",
        "destaques": [
          "Suspensão Rivaroxabana 48h",
          "Protocolo sala latex-free"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "anestesiologia_pac_1",
        "nome": "Eduardo Almeida Rocha",
        "sexo": "M",
        "dataNascimento": "05/04/1968",
        "endereco": "Rua Haddock Lobo, 955, apto 121 — Cerqueira César, São Paulo/SP",
        "escolaOuOcupacao": "Administrador de Empresas",
        "atividades": "Caminhada 3x/semana",
        "ultimaConsulta": "10/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Avaliação pré-anestésica para colecistectomia videolaparoscópica",
          "medicamentos": [
            "Losartana 50 mg/dia",
            "Rivaroxabana 20 mg/dia (suspender conforme protocolo)",
            "Omeprazol 20 mg/dia"
          ],
          "alergias": [
            "Látex (dermatite de contato)"
          ],
          "condicoesCronicas": [
            "Hipertensão arterial controlada",
            "Fibrilação atrial paroxística",
            "Apneia obstrutiva do sono leve"
          ],
          "especificas": {
            "anes_anticoagulante": "Sim, uso anticoagulante/antiagregante",
            "anes_via_aerea": "Ronco / apneia do sono",
            "anes_historico": "Náuseas/vômitos pós-operatórios",
            "anes_jejum_alta": "Sim, ciente e com acompanhante"
          }
        }
      },
      {
        "id": "anest_pac_2",
        "nome": "Helena Cristina Moreira",
        "sexo": "F",
        "dataNascimento": "19/08/1974",
        "endereco": "Rua Joaquim Floriano, 500, apto 82 — Itaim Bibi, São Paulo/SP",
        "escolaOuOcupacao": "Professora Universitária",
        "atividades": "Pilates 2x/semana",
        "ultimaConsulta": "02/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Avaliação pré-anestésica para colecistectomia videolaparoscópica",
          "medicamentos": [
            "Levotiroxina 75 mcg/dia"
          ],
          "alergias": [
            "Látex (urticária de contato)"
          ],
          "condicoesCronicas": [
            "Hipotireoidismo controlado"
          ],
          "especificas": {
            "anes_anticoagulante": "Não utilizo",
            "anes_via_aerea": "Não",
            "anes_historico": "Nunca tive complicações",
            "anes_jejum_alta": "Sim, ciente e com acompanhante"
          }
        }
      },
      {
        "id": "anest_pac_3",
        "nome": "Marcos Vinícius Bastos",
        "sexo": "M",
        "dataNascimento": "30/01/1959",
        "endereco": "Rua Domingos de Morais, 1800, apto 53 — Vila Mariana, São Paulo/SP",
        "escolaOuOcupacao": "Contador Aposentado",
        "atividades": "Hidroginástica 2x/semana",
        "ultimaConsulta": "18/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Pré-operatório de artroplastia de joelho direito",
          "medicamentos": [
            "Enalapril 10 mg 2x/dia",
            "AAS 100 mg/dia"
          ],
          "alergias": [
            "Contraste iodado"
          ],
          "condicoesCronicas": [
            "Hipertensão arterial",
            "Apneia obstrutiva do sono leve"
          ],
          "especificas": {
            "anes_anticoagulante": "Não utilizo",
            "anes_via_aerea": "Não",
            "anes_historico": "Nunca tive complicações",
            "anes_jejum_alta": "Sim, ciente e com acompanhante"
          }
        }
      }
    ]
  },
  {
    "id": "cardiologia",
    "nome": "Cardiologia",
    "clinicaFicticia": "Instituto CardioVida",
    "medicoFicticio": "Dra. Beatriz Albuquerque",
    "crmFicticio": "CRM-MG 67210",
    "paciente": {
      "nome": "Roberto Carlos Silveira",
      "idade": "63 anos",
      "ultimaConsulta": "12/08/2026",
      "id": "cardiologia_pac_1",
      "sexo": "M",
      "dataNascimento": "11/02/1963",
      "endereco": "Alameda Santos, 1390, apto 74 — Jardim Paulista, São Paulo/SP",
      "escolaOuOcupacao": "Empresário do setor gráfico",
      "atividades": "Caminhada no parque 3x/semana"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Acompanhamento de hipertensão arterial e dislipidemia",
      "medicamentos": [
        "Anlodipino 5 mg/dia",
        "Rosuvastatina 10 mg à noite",
        "AAS 100 mg após almoço"
      ],
      "alergias": [
        "Contraste iodado (rash cutâneo)"
      ],
      "condicoesCronicas": [
        "Hipertensão arterial sistêmica",
        "Placa aterosclerótica carotídea leve"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "cardio_dor_peito",
        "label": "Sentiu dor, aperto no peito ou irradiação para braço/mandíbula ao caminhar ou em repouso?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Apenas em esforço intenso",
          "Sim, aos médios esforços ou repouso"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "Sim, aos médios",
            "repouso",
            "esforço intenso"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Suspeita de angina; realizar ECG imediato e estratificação coronariana."
        }
      },
      {
        "id": "cardio_palpitacao",
        "label": "Teve palpitações, sensação de desmaio (síncope) ou inchaço nas pernas?",
        "tipo": "select",
        "opcoes": [
          "Não",
          "Inchaço leve nos tornozelos ao fim do dia",
          "Palpitações frequentes ou síncope"
        ],
        "respostaAnterior": "Inchaço leve nos tornozelos ao fim do dia",
        "regraRisco": {
          "gatilhos": [
            "Palpitações",
            "síncope"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Investigar arritmia cardíaca (Holter 24h) e revisar dose de bloqueador de canal de cálcio."
        }
      },
      {
        "id": "cardio_pa_casa",
        "label": "Média recente da pressão arterial medida em casa:",
        "tipo": "select",
        "opcoes": [
          "Menor que 130/80 mmHg",
          "Entre 130/80 e 140/90 mmHg",
          "Acima de 140/90 mmHg"
        ],
        "respostaAnterior": "Entre 130/80 e 140/90 mmHg",
        "regraRisco": {
          "gatilhos": [
            "Acima de 140/90"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Considerar ajuste anti-hipertensivo e solicitar MAPA 24h."
        }
      },
      {
        "id": "cardio_adesao",
        "label": "Conseguiu tomar todas as medicações diariamente sem efeitos colaterais?",
        "tipo": "textarea",
        "respostaAnterior": "Adesão regular; sem dores musculares com a estatina."
      }
    ],
    "examesIniciais": {
      "datas": [
        "20/01/2026",
        "05/08/2026"
      ],
      "biomarcadores": [
        {
          "id": "ldl_c",
          "nome": "Colesterol LDL",
          "unidade": "mg/dL",
          "refMin": 40,
          "refMax": 70,
          "valores": [
            92,
            74
          ]
        },
        {
          "id": "trig",
          "nome": "Triglicerídeos",
          "unidade": "mg/dL",
          "refMin": 40,
          "refMax": 150,
          "valores": [
            168,
            145
          ]
        },
        {
          "id": "hba1c_c",
          "nome": "Hemoglobina Glicada",
          "unidade": "%",
          "refMin": 4.5,
          "refMax": 5.6,
          "valores": [
            5.8,
            5.7
          ]
        }
      ],
      "laudoSimulado": {
        "data": "01/12/2026",
        "laboratorio": "Laboratório CardioLab",
        "resultados": [
          {
            "biomarcadorId": "ldl_c",
            "valor": 66
          },
          {
            "biomarcadorId": "trig",
            "valor": 138
          },
          {
            "biomarcadorId": "hba1c_c",
            "valor": 5.6
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "PA Sistólica Média",
        "unidade": "mmHg",
        "serie": [
          {
            "data": "10/09/2025",
            "valor": 144
          },
          {
            "data": "25/01/2026",
            "valor": 136
          },
          {
            "data": "12/08/2026",
            "valor": 130
          }
        ]
      },
      {
        "nome": "Frequência Cardíaca",
        "unidade": "bpm",
        "serie": [
          {
            "data": "10/09/2025",
            "valor": 76
          },
          {
            "data": "25/01/2026",
            "valor": 72
          },
          {
            "data": "12/08/2026",
            "valor": 70
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "cardio_kit_mrpa",
        "titulo": "Diário de Pressão Arterial (MRPA)",
        "textoOrientacao": "Aferir a pressão arterial pela manhã e à noite por 5 dias antes do retorno, após 5 minutos de repouso sentado, anotando todos os valores."
      },
      {
        "id": "cardio_kit_dieta",
        "titulo": "Alimentação Cardioprotetora (DASH)",
        "textoOrientacao": "Reduzir sal de adição (< 5g/dia), evitar embutidos e priorizar azeite, peixes, fibras e vegetais frescos."
      },
      {
        "id": "cardio_kit_emergencia",
        "titulo": "Sinais de Alerta Cardiovascular",
        "textoOrientacao": "Em caso de dor no peito opressiva, suor frio, falta de ar súbita ou PA >= 180/110 mmHg com sintomas, procurar emergência imediatamente."
      }
    ],
    "historicoInicial": [
      {
        "data": "10/09/2025",
        "tipo": "Consulta",
        "resumo": "Ajuste de Rosuvastatina e reforço de atividade física supervisionada.",
        "destaques": [
          "PA 144/88",
          "Meta LDL < 70 mg/dL"
        ]
      },
      {
        "data": "25/01/2026",
        "tipo": "Retorno",
        "resumo": "Teste ergométrico negativo para isquemia; queda progressiva da PA.",
        "destaques": [
          "Ergométrico normal",
          "LDL em queda (92 -> 74)"
        ]
      },
      {
        "data": "12/08/2026",
        "tipo": "Kit Enviado",
        "resumo": "Boa resposta terapêutica; enviado protocolo MRPA para próximo retorno.",
        "destaques": [
          "PA 130/80",
          "Alergia a contraste iodado mantida em alerta"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "cardiologia_pac_1",
        "nome": "Roberto Carlos Silveira",
        "sexo": "M",
        "dataNascimento": "11/02/1963",
        "endereco": "Alameda Santos, 1390, apto 74 — Jardim Paulista, São Paulo/SP",
        "escolaOuOcupacao": "Empresário do setor gráfico",
        "atividades": "Caminhada no parque 3x/semana",
        "ultimaConsulta": "12/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Acompanhamento de hipertensão arterial e dislipidemia",
          "medicamentos": [
            "Anlodipino 5 mg/dia",
            "Rosuvastatina 10 mg à noite",
            "AAS 100 mg após almoço"
          ],
          "alergias": [
            "Contraste iodado (rash cutâneo)"
          ],
          "condicoesCronicas": [
            "Hipertensão arterial sistêmica",
            "Placa aterosclerótica carotídea leve"
          ],
          "especificas": {
            "cardio_dor_peito": "Não",
            "cardio_palpitacao": "Inchaço leve nos tornozelos ao fim do dia",
            "cardio_pa_casa": "Entre 130/80 e 140/90 mmHg",
            "cardio_adesao": "Adesão regular; sem dores musculares com a estatina."
          }
        }
      },
      {
        "id": "card_pac_2",
        "nome": "Lúcia Helena Farias",
        "sexo": "F",
        "dataNascimento": "27/06/1956",
        "endereco": "Rua Cardoso de Almeida, 720, apto 41 — Perdizes, São Paulo/SP",
        "escolaOuOcupacao": "Bibliotecária Aposentada",
        "atividades": "Hidroginástica 3x/semana",
        "ultimaConsulta": "14/07/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Seguimento de hipertensão e controle de LDL",
          "medicamentos": [
            "Anlodipino 5 mg/dia",
            "Rosuvastatina 10 mg/noite"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Hipertensão arterial",
            "Dislipidemia"
          ],
          "especificas": {
            "cardio_dor_peito": "Não",
            "cardio_palpitacao": "Não",
            "cardio_pa_casa": "Menor que 130/80 mmHg",
            "cardio_adesao": "Adesão regular; sem dores musculares com a estatina."
          }
        }
      },
      {
        "id": "card_pac_3",
        "nome": "Daniel Augusto Peixoto",
        "sexo": "M",
        "dataNascimento": "08/10/1977",
        "endereco": "Rua Mourato Coelho, 1140, apto 22 — Pinheiros, São Paulo/SP",
        "escolaOuOcupacao": "Advogado Tributarista",
        "atividades": "Ciclismo 2x/semana e musculação",
        "ultimaConsulta": "05/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Check-up cardiológico para meia maratona",
          "medicamentos": [
            "Nenhum contínuo"
          ],
          "alergias": [
            "Ibuprofeno"
          ],
          "condicoesCronicas": [
            "Histórico familiar de DAC precoce"
          ],
          "especificas": {
            "cardio_dor_peito": "Não",
            "cardio_palpitacao": "Não",
            "cardio_pa_casa": "Menor que 130/80 mmHg",
            "cardio_adesao": "Adesão regular; sem dores musculares com a estatina."
          }
        }
      }
    ]
  },
  {
    "id": "endocrinologia",
    "nome": "Endocrinologia",
    "clinicaFicticia": "Clínica Equilíbrio Metabólico",
    "medicoFicticio": "Dr. Felipe Drummond",
    "crmFicticio": "CRM-SP 159320",
    "paciente": {
      "nome": "Juliana Prado Martins",
      "idade": "49 anos",
      "ultimaConsulta": "22/07/2026",
      "id": "endocrinologia_pac_1",
      "sexo": "F",
      "dataNascimento": "20/08/1977",
      "endereco": "Rua Teodoro Sampaio, 1620, apto 88 — Pinheiros, São Paulo/SP",
      "escolaOuOcupacao": "Gerente Comercial",
      "atividades": "Musculação 3x/semana"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Controle de diabetes tipo 2 e ganho de peso na perimenopausa",
      "medicamentos": [
        "Metformina XR 1000 mg/dia",
        "Empagliflozina 10 mg/dia"
      ],
      "alergias": [
        "Nenhuma conhecida"
      ],
      "condicoesCronicas": [
        "Diabetes Mellitus tipo 2",
        "Esteatose hepática grau I"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "endo_hipoglicemia",
        "label": "Teve episódios de hipoglicemia (< 70 mg/dL), tremores ou suor frio?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "1 a 2 episódios leves",
          "Episódios frequentes ou graves"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "frequentes",
            "graves",
            "1 a 2 episódios"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Revisar esquema antidiabético e horários de refeições para prevenir hipoglicemia."
        }
      },
      {
        "id": "endo_pes_visao",
        "label": "Notou formigamento nos pés, feridas de difícil cicatrização ou visão embaçada?",
        "tipo": "select",
        "opcoes": [
          "Não",
          "Formigamento ocasional",
          "Sim, ferida nos pés ou piora visual"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "ferida",
            "piora visual",
            "Formigamento"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Examinar sensibilidade plantar (monofilamento) e encaminhar fundo de olho."
        }
      },
      {
        "id": "endo_efeitos_meds",
        "label": "Apresentou desconforto gastrointestinal ou infecção urinária/genital com as medicações?",
        "tipo": "select",
        "opcoes": [
          "Não",
          "Desconforto leve inicial",
          "Sim, infecção recorrente ou intolerância"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "infecção recorrente",
            "intolerância"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Avaliar tolerabilidade do iSGLT2/Metformina e hidratação."
        }
      },
      {
        "id": "endo_glicemias",
        "label": "Resumo das medições de glicemia capilar em jejum e pós-prandial:",
        "tipo": "textarea",
        "respostaAnterior": "Jejum entre 105 e 122 mg/dL; pós-almoço ~145 mg/dL."
      }
    ],
    "examesIniciais": {
      "datas": [
        "14/01/2026",
        "18/07/2026"
      ],
      "biomarcadores": [
        {
          "id": "hba1c",
          "nome": "Hemoglobina Glicada (HbA1c)",
          "unidade": "%",
          "refMin": 4.5,
          "refMax": 6.5,
          "valores": [
            7.4,
            6.8
          ]
        },
        {
          "id": "glic_e",
          "nome": "Glicemia de Jejum",
          "unidade": "mg/dL",
          "refMin": 70,
          "refMax": 110,
          "valores": [
            134,
            116
          ]
        },
        {
          "id": "microalb",
          "nome": "Relação Albumina/Creatinina",
          "unidade": "mg/g",
          "refMin": 0,
          "refMax": 30,
          "valores": [
            18,
            16
          ]
        }
      ],
      "laudoSimulado": {
        "data": "04/12/2026",
        "laboratorio": "Laboratório Metabólica",
        "resultados": [
          {
            "biomarcadorId": "hba1c",
            "valor": 6.4
          },
          {
            "biomarcadorId": "glic_e",
            "valor": 108
          },
          {
            "biomarcadorId": "microalb",
            "valor": 15
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Peso",
        "unidade": "kg",
        "serie": [
          {
            "data": "10/08/2025",
            "valor": 78.0
          },
          {
            "data": "14/01/2026",
            "valor": 75.5
          },
          {
            "data": "22/07/2026",
            "valor": 73.2
          }
        ]
      },
      {
        "nome": "Circunferência Abdominal",
        "unidade": "cm",
        "serie": [
          {
            "data": "10/08/2025",
            "valor": 94
          },
          {
            "data": "14/01/2026",
            "valor": 91
          },
          {
            "data": "22/07/2026",
            "valor": 88
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "endo_kit_glicemia",
        "titulo": "Automonitoramento Glicêmico",
        "textoOrientacao": "Medir glicemia em jejum 3x/semana e 2h após a principal refeição 2x/semana. Trazer o registro na próxima consulta."
      },
      {
        "id": "endo_kit_pes",
        "titulo": "Cuidados Diários com os Pés",
        "textoOrientacao": "Inspecionar os pés diariamente, secar bem entre os dedos, hidratar a pele e evitar andar descalça."
      },
      {
        "id": "endo_kit_nutri",
        "titulo": "Estratégia Nutricional de Baixo Índice Glicêmico",
        "textoOrientacao": "Iniciar as refeições por fibras e proteínas, reduzindo carboidratos refinados e bebidas açucaradas."
      }
    ],
    "historicoInicial": [
      {
        "data": "10/08/2025",
        "tipo": "Consulta",
        "resumo": "Diagnóstico recente de DM2; iniciada Metformina XR e encaminhamento nutricional.",
        "destaques": [
          "HbA1c inicial 7.9%",
          "Meta de redução ponderal"
        ]
      },
      {
        "data": "14/01/2026",
        "tipo": "Retorno",
        "resumo": "Associada Empagliflozina 10 mg para proteção cardiorrenal e controle glicêmico.",
        "destaques": [
          "HbA1c 7.4%",
          "Microalbuminúria normal"
        ]
      },
      {
        "data": "22/07/2026",
        "tipo": "Kit Enviado",
        "resumo": "Excelente evolução metabólica (-4,8 kg em 11 meses); enviado kit de automonitoramento.",
        "destaques": [
          "HbA1c 6.8%",
          "Sem episódios de hipoglicemia"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "endocrinologia_pac_1",
        "nome": "Juliana Prado Martins",
        "sexo": "F",
        "dataNascimento": "20/08/1977",
        "endereco": "Rua Teodoro Sampaio, 1620, apto 88 — Pinheiros, São Paulo/SP",
        "escolaOuOcupacao": "Gerente Comercial",
        "atividades": "Musculação 3x/semana",
        "ultimaConsulta": "22/07/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Controle de diabetes tipo 2 e ganho de peso na perimenopausa",
          "medicamentos": [
            "Metformina XR 1000 mg/dia",
            "Empagliflozina 10 mg/dia"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Diabetes Mellitus tipo 2",
            "Esteatose hepática grau I"
          ],
          "especificas": {
            "endo_hipoglicemia": "Não",
            "endo_pes_visao": "Não",
            "endo_efeitos_meds": "Não",
            "endo_glicemias": "Jejum entre 105 e 122 mg/dL; pós-almoço ~145 mg/dL."
          }
        }
      },
      {
        "id": "endo_pac_2",
        "nome": "Gustavo Henrique Rezende",
        "sexo": "M",
        "dataNascimento": "12/04/1971",
        "endereco": "Av. Angélica, 2100, apto 64 — Higienópolis, São Paulo/SP",
        "escolaOuOcupacao": "Representante Comercial",
        "atividades": "Caminhada 4x/semana",
        "ultimaConsulta": "01/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Controle trimestral de diabetes tipo 2 e glicemia capilar",
          "medicamentos": [
            "Metformina XR 1000 mg/noite",
            "Empagliflozina 10 mg/manhã"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Diabetes mellitus tipo 2",
            "Esteatose hepática grau I"
          ],
          "especificas": {
            "endo_hipoglicemia": "Não",
            "endo_pes_visao": "Não",
            "endo_efeitos_meds": "Não",
            "endo_glicemias": "Jejum entre 105 e 122 mg/dL; pós-almoço ~145 mg/dL."
          }
        }
      },
      {
        "id": "endo_pac_3",
        "nome": "Camila Duarte Santana",
        "sexo": "F",
        "dataNascimento": "04/12/1991",
        "endereco": "Rua Fradique Coutinho, 890, apto 15 — Vila Madalena, São Paulo/SP",
        "escolaOuOcupacao": "Designer de Produto",
        "atividades": "Corrida 3x/semana e funcional",
        "ultimaConsulta": "19/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Ajuste de dose de levotiroxina e investigação de cansaço",
          "medicamentos": [
            "Levotiroxina 50 mcg/manhã"
          ],
          "alergias": [
            "Dipirona"
          ],
          "condicoesCronicas": [
            "Tireoidite de Hashimoto"
          ],
          "especificas": {
            "endo_hipoglicemia": "Não",
            "endo_pes_visao": "Não",
            "endo_efeitos_meds": "Não",
            "endo_glicemias": "Jejum entre 105 e 122 mg/dL; pós-almoço ~145 mg/dL."
          }
        }
      }
    ]
  },
  {
    "id": "dermatologia",
    "nome": "Dermatologia",
    "clinicaFicticia": "DermaCare Clínica da Pele",
    "medicoFicticio": "Dra. Patrícia Lemos",
    "crmFicticio": "CRM-PR 34890",
    "paciente": {
      "nome": "Fernanda Ribeiro Souza",
      "idade": "34 anos",
      "ultimaConsulta": "18/08/2026",
      "id": "dermatologia_pac_1",
      "sexo": "F",
      "dataNascimento": "16/09/1992",
      "endereco": "Rua Clodomiro Amazonas, 340, apto 55 — Itaim Bibi, São Paulo/SP",
      "escolaOuOcupacao": "Publicitária",
      "atividades": "Beach tennis 2x/semana e academia"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Melasma facial e revisão anual de pintas (dermatoscopia)",
      "medicamentos": [
        "Protetor solar com cor FPS 60 (manhã e tarde)",
        "Ácido azelaico 15% à noite"
      ],
      "alergias": [
        "Níquel (bijuterias)"
      ],
      "condicoesCronicas": [
        "Melasma centrofacial",
        "Fototipo III"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "derm_pinta",
        "label": "Notou alguma pinta nova ou antiga que cresceu, mudou de cor, coçou ou sangrou (regra ABCDE)?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Sim, pequena mudança de cor",
          "Sim, cresceu ou sangrou"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "cresceu",
            "sangrou",
            "mudança de cor"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Priorizar dermatoscopia digital da lesão suspeita e avaliar biópsia excisional."
        }
      },
      {
        "id": "derm_gestacao",
        "label": "Há possibilidade de gestação ou amamentação atual (importante para prescrição de retinoides/clareadores)?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Sim, planejando",
          "Sim, gestante ou amamentando"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "gestante",
            "amamentando",
            "planejando"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Contraindicar retinoides tópicos/sistêmicos e hidroquinona; usar ativos seguros."
        }
      },
      {
        "id": "derm_irritacao",
        "label": "Houve ardência, descamação excessiva ou manchas escurecidas com a rotina atual?",
        "tipo": "select",
        "opcoes": [
          "Nenhuma irritação",
          "Ressecamento leve",
          "Ardência intensa ou piora das manchas"
        ],
        "respostaAnterior": "Nenhuma irritação",
        "regraRisco": {
          "gatilhos": [
            "Ardência intensa",
            "piora das manchas"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Reduzir frequência de ácidos e reforçar barreira cutânea."
        }
      },
      {
        "id": "derm_rotina",
        "label": "Descreva como tem feito a reaplicação do filtro solar e exposição ao calor/sol:",
        "tipo": "textarea",
        "respostaAnterior": "Aplica às 7h30 e reaplica às 13h; caminha ao ar livre nos fins de semana com chapéu."
      }
    ],
    "examesIniciais": {
      "datas": [
        "10/02/2026",
        "12/08/2026"
      ],
      "biomarcadores": [
        {
          "id": "ferritina_d",
          "nome": "Ferritina",
          "unidade": "ng/mL",
          "refMin": 40,
          "refMax": 150,
          "valores": [
            34,
            52
          ]
        },
        {
          "id": "vitd_d",
          "nome": "Vitamina D",
          "unidade": "ng/mL",
          "refMin": 30,
          "refMax": 60,
          "valores": [
            26,
            38
          ]
        },
        {
          "id": "zinco_d",
          "nome": "Zinco Sérico",
          "unidade": "mcg/dL",
          "refMin": 70,
          "refMax": 120,
          "valores": [
            78,
            84
          ]
        }
      ],
      "laudoSimulado": {
        "data": "06/12/2026",
        "laboratorio": "Laboratório Pele & Saúde",
        "resultados": [
          {
            "biomarcadorId": "ferritina_d",
            "valor": 58
          },
          {
            "biomarcadorId": "vitd_d",
            "valor": 42
          },
          {
            "biomarcadorId": "zinco_d",
            "valor": 88
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Escore MASI (Melasma)",
        "unidade": "pts",
        "serie": [
          {
            "data": "15/09/2025",
            "valor": 11.4
          },
          {
            "data": "10/02/2026",
            "valor": 8.6
          },
          {
            "data": "18/08/2026",
            "valor": 6.2
          }
        ]
      },
      {
        "nome": "Lesões Monitoradas (Dermatoscopia)",
        "unidade": "un",
        "serie": [
          {
            "data": "15/09/2025",
            "valor": 4
          },
          {
            "data": "10/02/2026",
            "valor": 4
          },
          {
            "data": "18/08/2026",
            "valor": 4
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "derm_kit_fotoprot",
        "titulo": "Fotoproteção Rigorosa para Melasma",
        "textoOrientacao": "Aplicar protetor solar com cor FPS >= 50 em quantidade generosa (regra da colher de chá no rosto) e reaplicar a cada 3 horas."
      },
      {
        "id": "derm_kit_acido",
        "titulo": "Uso Noturno de Clareadores",
        "textoOrientacao": "Aplicar fina camada do ácido azelaico com a pele totalmente seca, associando hidratante reparador caso haja sensibilidade."
      },
      {
        "id": "derm_kit_abcde",
        "titulo": "Autoexame de Pintas (ABCDE)",
        "textoOrientacao": "Observar Assimetria, Bordas irregulares, Cor variada, Diâmetro > 6 mm e Evolução. Antecipar retorno se qualquer lesão mudar rapidamente."
      }
    ],
    "historicoInicial": [
      {
        "data": "15/09/2025",
        "tipo": "Consulta",
        "resumo": "Mapeamento corporal inicial sem atipias; iniciado tratamento tópico do melasma.",
        "destaques": [
          "4 nevos benignos mapeados",
          "MASI 11.4"
        ]
      },
      {
        "data": "10/02/2026",
        "tipo": "Retorno",
        "resumo": "Clareamento satisfatório das manchas; reposição de ferro e vitamina D por queda capilar leve.",
        "destaques": [
          "MASI 8.6",
          "Ferritina 34 -> suplementação"
        ]
      },
      {
        "data": "18/08/2026",
        "tipo": "Kit Enviado",
        "resumo": "Manutenção do melasma estável; enviado guia de fotoproteção para verão.",
        "destaques": [
          "MASI 6.2",
          "Dermatoscopia estável"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "dermatologia_pac_1",
        "nome": "Fernanda Ribeiro Souza",
        "sexo": "F",
        "dataNascimento": "16/09/1992",
        "endereco": "Rua Clodomiro Amazonas, 340, apto 55 — Itaim Bibi, São Paulo/SP",
        "escolaOuOcupacao": "Publicitária",
        "atividades": "Beach tennis 2x/semana e academia",
        "ultimaConsulta": "18/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Melasma facial e revisão anual de pintas (dermatoscopia)",
          "medicamentos": [
            "Protetor solar com cor FPS 60 (manhã e tarde)",
            "Ácido azelaico 15% à noite"
          ],
          "alergias": [
            "Níquel (bijuterias)"
          ],
          "condicoesCronicas": [
            "Melasma centrofacial",
            "Fototipo III"
          ],
          "especificas": {
            "derm_pinta": "Não",
            "derm_gestacao": "Não",
            "derm_irritacao": "Nenhuma irritação",
            "derm_rotina": "Aplica às 7h30 e reaplica às 13h; caminha ao ar livre nos fins de semana com chapéu."
          }
        }
      },
      {
        "id": "derm_pac_2",
        "nome": "Bruno Cesar Magalhães",
        "sexo": "M",
        "dataNascimento": "28/05/1986",
        "endereco": "Rua Purpurina, 210, apto 31 — Vila Madalena, São Paulo/SP",
        "escolaOuOcupacao": "Fotógrafo",
        "atividades": "Corrida ao ar livre 4x/semana",
        "ultimaConsulta": "22/07/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Mapeamento anual de pintas e fotoproteção",
          "medicamentos": [
            "Protetor solar FPS 60 diário"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Dermatite seborreica leve"
          ],
          "especificas": {
            "derm_pinta": "Não",
            "derm_gestacao": "Não",
            "derm_irritacao": "Nenhuma irritação",
            "derm_rotina": "Aplica às 7h30 e reaplica às 13h; caminha ao ar livre nos fins de semana com chapéu."
          }
        }
      },
      {
        "id": "derm_pac_3",
        "nome": "Larissa Mendes Queiroz",
        "sexo": "F",
        "dataNascimento": "11/01/2004",
        "endereco": "Rua Guaicuí, 145, apto 72 — Pinheiros, São Paulo/SP",
        "escolaOuOcupacao": "Estudante de Medicina Veterinária (USP)",
        "atividades": "Natação 2x/semana",
        "ultimaConsulta": "14/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Acompanhamento de acne inflamatória",
          "medicamentos": [
            "Adapaleno 0,1% gel (noite)"
          ],
          "alergias": [
            "Perfumes com parabenos"
          ],
          "condicoesCronicas": [
            "Acne vulgar grau II"
          ],
          "especificas": {
            "derm_pinta": "Não",
            "derm_gestacao": "Não",
            "derm_irritacao": "Nenhuma irritação",
            "derm_rotina": "Aplica às 7h30 e reaplica às 13h; caminha ao ar livre nos fins de semana com chapéu."
          }
        }
      }
    ]
  },
  {
    "id": "oftalmologia",
    "nome": "Oftalmologia",
    "clinicaFicticia": "Visão Clara Oftalmologia",
    "medicoFicticio": "Dr. Gustavo Tavares",
    "crmFicticio": "CRM-SP 131402",
    "paciente": {
      "nome": "Sérgio Henrique Campos",
      "idade": "61 anos",
      "ultimaConsulta": "05/08/2026",
      "id": "oftalmologia_pac_1",
      "sexo": "M",
      "dataNascimento": "07/03/1965",
      "endereco": "Rua Tutóia, 780, apto 93 — Paraíso, São Paulo/SP",
      "escolaOuOcupacao": "Auditor Fiscal",
      "atividades": "Leitura diária e caminhada matinal"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Acompanhamento de hipertensão ocular / suspeita de glaucoma",
      "medicamentos": [
        "Latanoprosta colírio 1 gota à noite (AO)",
        "Lubrificante ocular sem conservante 3x/dia"
      ],
      "alergias": [
        "Sulfa (urticária)"
      ],
      "condicoesCronicas": [
        "Glaucoma primário de ângulo aberto inicial",
        "Presbiopia"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "oft_perda_visual",
        "label": "Notou perda súbita de visão, flashes de luz, moscas volantes novas ou halos coloridos ao redor de luzes?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Moscas volantes antigas estáveis",
          "Sim, sintomas novos ou halos"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "sintomas novos",
            "halos",
            "perda súbita"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Avaliar emergência oftalmológica (pico pressórico ou descolamento de retina) com fundoscopia."
        }
      },
      {
        "id": "oft_colirio",
        "label": "Conseguiu pingar o colírio hipotensor todas as noites sem esquecimentos?",
        "tipo": "select",
        "opcoes": [
          "Sim, todos os dias",
          "Esqueci 1 a 2x na semana",
          "Interrompi ou esqueci frequentemente"
        ],
        "respostaAnterior": "Sim, todos os dias",
        "regraRisco": {
          "gatilhos": [
            "Interrompi",
            "frequentemente",
            "1 a 2x"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Reforçar adesão ao colírio e verificar técnica de instilação para proteger nervo óptico."
        }
      },
      {
        "id": "oft_dor_vermelhidao",
        "label": "Apresentou dor ocular intensa, fotofobia ou olho muito vermelho?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Ardência leve no fim do dia",
          "Sim, dor intensa ou fotofobia"
        ],
        "respostaAnterior": "Ardência leve no fim do dia",
        "regraRisco": {
          "gatilhos": [
            "dor intensa",
            "fotofobia"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Descartar uveíte, ceratite ou crise glaucomatosa aguda na lâmpada de fenda."
        }
      },
      {
        "id": "oft_oculos",
        "label": "Como está o conforto visual para leitura e direção noturna com os óculos atuais?",
        "tipo": "textarea",
        "respostaAnterior": "Leitura confortável; leve ofuscamento com faróis à noite."
      }
    ],
    "examesIniciais": {
      "datas": [
        "18/01/2026",
        "05/08/2026"
      ],
      "biomarcadores": [
        {
          "id": "pio_od",
          "nome": "Pressão Intraocular (OD)",
          "unidade": "mmHg",
          "refMin": 10,
          "refMax": 21,
          "valores": [
            19,
            16
          ]
        },
        {
          "id": "pio_oe",
          "nome": "Pressão Intraocular (OE)",
          "unidade": "mmHg",
          "refMin": 10,
          "refMax": 21,
          "valores": [
            20,
            17
          ]
        },
        {
          "id": "rnfl",
          "nome": "Espessura CFNR (OCT Média)",
          "unidade": "µm",
          "refMin": 80,
          "refMax": 120,
          "valores": [
            86,
            85
          ]
        }
      ],
      "laudoSimulado": {
        "data": "03/12/2026",
        "laboratorio": "Centro Diagnóstico Ocular",
        "resultados": [
          {
            "biomarcadorId": "pio_od",
            "valor": 15
          },
          {
            "biomarcadorId": "pio_oe",
            "valor": 16
          },
          {
            "biomarcadorId": "rnfl",
            "valor": 85
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "PIO Média Bilateral",
        "unidade": "mmHg",
        "serie": [
          {
            "data": "10/08/2025",
            "valor": 22.5
          },
          {
            "data": "18/01/2026",
            "valor": 19.5
          },
          {
            "data": "05/08/2026",
            "valor": 16.5
          }
        ]
      },
      {
        "nome": "Acuidade Visual Corrigida",
        "unidade": "Snellen",
        "serie": [
          {
            "data": "10/08/2025",
            "valor": "20/20"
          },
          {
            "data": "18/01/2026",
            "valor": "20/20"
          },
          {
            "data": "05/08/2026",
            "valor": "20/20"
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "oft_kit_colirio",
        "titulo": "Técnica Correta de Instilação de Colírios",
        "textoOrientacao": "Pingar apenas 1 gota no fundo de saco conjuntival, fechar os olhos suavemente por 1 minuto pressionando o canto interno. Aguardar 10 minutos entre colírios diferentes."
      },
      {
        "id": "oft_kit_dilatacao",
        "titulo": "Preparo para Exame com Dilatação",
        "textoOrientacao": "Trazer óculos escuros e vir acompanhado no dia do mapeamento de retina, pois a visão ficará embaçada por 4 a 6 horas."
      },
      {
        "id": "oft_kit_alerta",
        "titulo": "Sinais de Urgência Oftalmológica",
        "textoOrientacao": "Procurar atendimento imediato em caso de dor ocular forte, perda súbita de visão, cortina escura no campo visual ou flashes de luz."
      }
    ],
    "historicoInicial": [
      {
        "data": "10/08/2025",
        "tipo": "Consulta",
        "resumo": "PIO limítrofe (22/23 mmHg); iniciada Latanoprosta noturna e solicitado OCT basal.",
        "destaques": [
          "PIO inicial 22.5 mmHg",
          "Campo visual preservado"
        ]
      },
      {
        "data": "18/01/2026",
        "tipo": "Retorno",
        "resumo": "Boa resposta pressórica sem progressão estrutural no OCT.",
        "destaques": [
          "PIO 19/20 mmHg",
          "Lubrificante associado"
        ]
      },
      {
        "data": "05/08/2026",
        "tipo": "Kit Enviado",
        "resumo": "PIO dentro da meta alvo (< 18 mmHg); reforçada técnica de instilação.",
        "destaques": [
          "PIO 16/17 mmHg",
          "OCT estável (85 µm)"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "oftalmologia_pac_1",
        "nome": "Sérgio Henrique Campos",
        "sexo": "M",
        "dataNascimento": "07/03/1965",
        "endereco": "Rua Tutóia, 780, apto 93 — Paraíso, São Paulo/SP",
        "escolaOuOcupacao": "Auditor Fiscal",
        "atividades": "Leitura diária e caminhada matinal",
        "ultimaConsulta": "05/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Acompanhamento de hipertensão ocular / suspeita de glaucoma",
          "medicamentos": [
            "Latanoprosta colírio 1 gota à noite (AO)",
            "Lubrificante ocular sem conservante 3x/dia"
          ],
          "alergias": [
            "Sulfa (urticária)"
          ],
          "condicoesCronicas": [
            "Glaucoma primário de ângulo aberto inicial",
            "Presbiopia"
          ],
          "especificas": {
            "oft_perda_visual": "Não",
            "oft_colirio": "Sim, todos os dias",
            "oft_dor_vermelhidao": "Ardência leve no fim do dia",
            "oft_oculos": "Leitura confortável; leve ofuscamento com faróis à noite."
          }
        }
      },
      {
        "id": "oft_pac_2",
        "nome": "Patrícia Gomes Azevedo",
        "sexo": "F",
        "dataNascimento": "15/10/1988",
        "endereco": "Rua Artur de Azevedo, 1290, apto 48 — Pinheiros, São Paulo/SP",
        "escolaOuOcupacao": "Analista de Dados",
        "atividades": "Pilates 2x/semana",
        "ultimaConsulta": "09/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Olho seco relacionado a telas e revisão de grau de miopia",
          "medicamentos": [
            "Colírio lubrificante sem conservantes 3x/dia"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Miopia moderada (-3,50 D)"
          ],
          "especificas": {
            "oft_perda_visual": "Não",
            "oft_colirio": "Sim, todos os dias",
            "oft_dor_vermelhidao": "Não",
            "oft_oculos": "Leitura confortável; leve ofuscamento com faróis à noite."
          }
        }
      },
      {
        "id": "oft_pac_3",
        "nome": "José Ricardo Pinheiro",
        "sexo": "M",
        "dataNascimento": "02/06/1954",
        "endereco": "Av. Higienópolis, 890, apto 102 — Higienópolis, São Paulo/SP",
        "escolaOuOcupacao": "Engenheiro Civil Aposentado",
        "atividades": "Caminhada e jardinagem",
        "ultimaConsulta": "25/07/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Controle de pressão intraocular e campo visual",
          "medicamentos": [
            "Latanoprosta colírio 1 gota/noite AO"
          ],
          "alergias": [
            "Sulfonamidas"
          ],
          "condicoesCronicas": [
            "Glaucoma primário de ângulo aberto"
          ],
          "especificas": {
            "oft_perda_visual": "Não",
            "oft_colirio": "Sim, todos os dias",
            "oft_dor_vermelhidao": "Não",
            "oft_oculos": "Leitura confortável; leve ofuscamento com faróis à noite."
          }
        }
      }
    ]
  },
  {
    "id": "neurologia",
    "nome": "Neurologia",
    "clinicaFicticia": "NeuroPlena Especialidades",
    "medicoFicticio": "Dra. Helena Monteiro",
    "crmFicticio": "CRM-RS 41205",
    "paciente": {
      "nome": "Aline Carvalho Duarte",
      "idade": "37 anos",
      "ultimaConsulta": "25/07/2026",
      "id": "neurologia_pac_1",
      "sexo": "F",
      "dataNascimento": "29/07/1989",
      "endereco": "Rua Alves Guimarães, 510, apto 63 — Pinheiros, São Paulo/SP",
      "escolaOuOcupacao": "Jornalista / Editora",
      "atividades": "Yoga 2x/semana e caminhada"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Enxaqueca sem aura com episódios mensais",
      "medicamentos": [
        "Topiramato 50 mg/dia",
        "Sumatriptana 50 mg (resgate nas crises)"
      ],
      "alergias": [
        "Ibuprofeno (edema palpebral)"
      ],
      "condicoesCronicas": [
        "Migrânea episódica"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "neuro_red_flags",
        "label": "Teve dor de cabeça súbita 'em trovoada', fraqueza em um lado do corpo, fala enrolada ou febre com rigidez de nuca?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Sim, dor muito diferente do habitual",
          "Sim, com fraqueza ou alteração de fala"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "diferente do habitual",
            "fraqueza",
            "alteração de fala"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Sinal de alarme neurológico (red flag); avaliar neuroimagem urgente e exame focal."
        }
      },
      {
        "id": "neuro_frequencia",
        "label": "Quantos dias com dor de cabeça e uso de analgésicos de resgate no último mês?",
        "tipo": "select",
        "opcoes": [
          "0 a 3 dias/mês",
          "4 a 7 dias/mês",
          "8 ou mais dias/mês (uso frequente de analgésico)"
        ],
        "respostaAnterior": "4 a 7 dias/mês",
        "regraRisco": {
          "gatilhos": [
            "8 ou mais",
            "uso frequente"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Risco de cefaleia por uso excessivo de medicamentos; otimizar profilaxia."
        }
      },
      {
        "id": "neuro_efeitos",
        "label": "Notou formigamento em mãos/pés, dificuldade para encontrar palavras ou sonolência com a medicação preventiva?",
        "tipo": "select",
        "opcoes": [
          "Não",
          "Formigamento leve tolerável",
          "Sim, atrapalhando trabalho/memória"
        ],
        "respostaAnterior": "Formigamento leve tolerável",
        "regraRisco": {
          "gatilhos": [
            "atrapalhando"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Avaliar troca ou ajuste de dose do profilático (Topiramato)."
        }
      },
      {
        "id": "neuro_gatilhos",
        "label": "Quais gatilhos de crise você percebeu recentemente (sono, jejum, ciclo menstrual, telas)?",
        "tipo": "textarea",
        "respostaAnterior": "Privação de sono e período pré-menstrual."
      }
    ],
    "examesIniciais": {
      "datas": [
        "22/01/2026",
        "19/07/2026"
      ],
      "biomarcadores": [
        {
          "id": "b12_n",
          "nome": "Vitamina B12",
          "unidade": "pg/mL",
          "refMin": 300,
          "refMax": 900,
          "valores": [
            285,
            440
          ]
        },
        {
          "id": "magnesio",
          "nome": "Magnésio Sérico",
          "unidade": "mg/dL",
          "refMin": 1.7,
          "refMax": 2.5,
          "valores": [
            1.8,
            2.0
          ]
        },
        {
          "id": "bicarb",
          "nome": "Bicarbonato Venoso",
          "unidade": "mEq/L",
          "refMin": 22,
          "refMax": 28,
          "valores": [
            23,
            22
          ]
        }
      ],
      "laudoSimulado": {
        "data": "04/12/2026",
        "laboratorio": "Laboratório NeuroDiag",
        "resultados": [
          {
            "biomarcadorId": "b12_n",
            "valor": 510
          },
          {
            "biomarcadorId": "magnesio",
            "valor": 2.1
          },
          {
            "biomarcadorId": "bicarb",
            "valor": 23
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Dias de Enxaqueca / Mês",
        "unidade": "dias",
        "serie": [
          {
            "data": "14/08/2025",
            "valor": 9
          },
          {
            "data": "22/01/2026",
            "valor": 6
          },
          {
            "data": "25/07/2026",
            "valor": 3
          }
        ]
      },
      {
        "nome": "Escore MIDAS (Incapacidade)",
        "unidade": "pts",
        "serie": [
          {
            "data": "14/08/2025",
            "valor": 18
          },
          {
            "data": "22/01/2026",
            "valor": 11
          },
          {
            "data": "25/07/2026",
            "valor": 6
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "neuro_kit_diario",
        "titulo": "Diário da Cefaleia",
        "textoOrientacao": "Registrar data, intensidade (0-10), gatilho provável e medicação usada em cada crise. Limitar analgésicos de resgate a no máximo 2 dias por semana."
      },
      {
        "id": "neuro_kit_rotina",
        "titulo": "Regularidade de Sono e Hidratação",
        "textoOrientacao": "Manter horários fixos para dormir e acordar (inclusive fins de semana), evitar jejum prolongado e ingerir pelo menos 2L de água/dia."
      },
      {
        "id": "neuro_kit_alerta",
        "titulo": "Sinais de Alarme Neurológicos",
        "textoOrientacao": "Buscar pronto-socorro imediatamente se ocorrer cefaleia súbita explosiva, alteração visual persistente, perda de força ou confusão mental."
      }
    ],
    "historicoInicial": [
      {
        "data": "14/08/2025",
        "tipo": "Consulta",
        "resumo": "Iniciada profilaxia com Topiramato devido a 9 dias de dor/mês; RM de crânio normal.",
        "destaques": [
          "9 crises/mês",
          "RM encéfalo sem alterações"
        ]
      },
      {
        "data": "22/01/2026",
        "tipo": "Retorno",
        "resumo": "Redução parcial das crises; reposição de Vitamina B12 (285 pg/mL).",
        "destaques": [
          "6 crises/mês",
          "Reposição de B12 iniciada"
        ]
      },
      {
        "data": "25/07/2026",
        "tipo": "Kit Enviado",
        "resumo": "Redução > 65% na frequência de crises; enviado kit de manutenção do diário.",
        "destaques": [
          "3 crises/mês",
          "MIDAS 6 (leve)"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "neurologia_pac_1",
        "nome": "Aline Carvalho Duarte",
        "sexo": "F",
        "dataNascimento": "29/07/1989",
        "endereco": "Rua Alves Guimarães, 510, apto 63 — Pinheiros, São Paulo/SP",
        "escolaOuOcupacao": "Jornalista / Editora",
        "atividades": "Yoga 2x/semana e caminhada",
        "ultimaConsulta": "25/07/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Enxaqueca sem aura com episódios mensais",
          "medicamentos": [
            "Topiramato 50 mg/dia",
            "Sumatriptana 50 mg (resgate nas crises)"
          ],
          "alergias": [
            "Ibuprofeno (edema palpebral)"
          ],
          "condicoesCronicas": [
            "Migrânea episódica"
          ],
          "especificas": {
            "neuro_red_flags": "Não",
            "neuro_frequencia": "4 a 7 dias/mês",
            "neuro_efeitos": "Formigamento leve tolerável",
            "neuro_gatilhos": "Privação de sono e período pré-menstrual."
          }
        }
      },
      {
        "id": "neuro_pac_2",
        "nome": "Rodrigo Batista Franco",
        "sexo": "M",
        "dataNascimento": "14/12/1980",
        "endereco": "Rua Cubatão, 640, apto 114 — Vila Mariana, São Paulo/SP",
        "escolaOuOcupacao": "Gerente de TI",
        "atividades": "Corrida 3x/semana",
        "ultimaConsulta": "11/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Acompanhamento de enxaqueca sem aura e profilaxia",
          "medicamentos": [
            "Topiramato 25 mg/noite",
            "Sumatriptana 50 mg (se crise)"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Enxaqueca episódica"
          ],
          "especificas": {
            "neuro_red_flags": "Não",
            "neuro_frequencia": "0 a 3 dias/mês",
            "neuro_efeitos": "Não",
            "neuro_gatilhos": "Privação de sono e período pré-menstrual."
          }
        }
      },
      {
        "id": "neuro_pac_3",
        "nome": "Sônia Maria Cavalcanti",
        "sexo": "F",
        "dataNascimento": "19/04/1958",
        "endereco": "Rua Maranhão, 320, apto 81 — Higienópolis, São Paulo/SP",
        "escolaOuOcupacao": "Professora Aposentada",
        "atividades": "Coral e hidroginástica 2x/semana",
        "ultimaConsulta": "03/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Avaliação de tremor essencial leve em mão direita",
          "medicamentos": [
            "Propranolol 40 mg/dia"
          ],
          "alergias": [
            "Penicilina"
          ],
          "condicoesCronicas": [
            "Tremor essencial benigno"
          ],
          "especificas": {
            "neuro_red_flags": "Não",
            "neuro_frequencia": "0 a 3 dias/mês",
            "neuro_efeitos": "Não",
            "neuro_gatilhos": "Privação de sono e período pré-menstrual."
          }
        }
      }
    ]
  },
  {
    "id": "urologia",
    "nome": "Urologia",
    "clinicaFicticia": "Centro Urológico Paulista",
    "medicoFicticio": "Dr. Marcelo Bittencourt",
    "crmFicticio": "CRM-SP 126774",
    "paciente": {
      "nome": "Antônio Carlos Nogueira",
      "idade": "64 anos",
      "ultimaConsulta": "14/08/2026",
      "id": "urologia_pac_1",
      "sexo": "M",
      "dataNascimento": "23/05/1962",
      "endereco": "Rua Pamplona, 1180, apto 76 — Jardim Paulista, São Paulo/SP",
      "escolaOuOcupacao": "Consultor Financeiro",
      "atividades": "Tênis 1x/semana e caminhada"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Acompanhamento de hiperplasia prostática benigna (HPB) e rastreio anual",
      "medicamentos": [
        "Tansulosina 0,4 mg à noite"
      ],
      "alergias": [
        "Nenhuma conhecida"
      ],
      "condicoesCronicas": [
        "Hiperplasia prostática benigna moderada"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "uro_hematuria",
        "label": "Notou sangue na urina (hematúria), ardência forte ao urinar ou febre com calafrios?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Ardência leve passageira",
          "Sim, sangue na urina ou febre"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "sangue na urina",
            "febre"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Investigar hematúria macroscópica ou infecção urinária complicada com urgência."
        }
      },
      {
        "id": "uro_retencao",
        "label": "Teve dificuldade intensa para iniciar a micção, jato muito fraco ou sensação de não esvaziar a bexiga?",
        "tipo": "select",
        "opcoes": [
          "Jato satisfatório",
          "Jato moderado, acorda 1-2x/noite",
          "Esforço importante / retenção urinária"
        ],
        "respostaAnterior": "Jato moderado, acorda 1-2x/noite",
        "regraRisco": {
          "gatilhos": [
            "Esforço importante",
            "retenção"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Avaliar resíduo pós-miccional e risco de retenção urinária aguda."
        }
      },
      {
        "id": "uro_tontura",
        "label": "Sentiu tontura ao levantar rápido desde o início da Tansulosina?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Leve nos primeiros dias",
          "Sim, frequente"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "frequente"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Avaliar hipotensão postural induzida por alfabloqueador."
        }
      },
      {
        "id": "uro_habitos",
        "label": "Ingestão de líquidos à noite, cafeína e qualidade do sono:",
        "tipo": "textarea",
        "respostaAnterior": "Reduziu café após as 16h; acorda 1 vez por noite para urinar."
      }
    ],
    "examesIniciais": {
      "datas": [
        "15/01/2026",
        "08/08/2026"
      ],
      "biomarcadores": [
        {
          "id": "psa",
          "nome": "PSA Total",
          "unidade": "ng/mL",
          "refMin": 0.0,
          "refMax": 4.0,
          "valores": [
            2.9,
            3.1
          ]
        },
        {
          "id": "creat_u",
          "nome": "Creatinina",
          "unidade": "mg/dL",
          "refMin": 0.7,
          "refMax": 1.3,
          "valores": [
            1.0,
            1.04
          ]
        },
        {
          "id": "testo",
          "nome": "Testosterona Total",
          "unidade": "ng/dL",
          "refMin": 300,
          "refMax": 900,
          "valores": [
            410,
            395
          ]
        }
      ],
      "laudoSimulado": {
        "data": "07/12/2026",
        "laboratorio": "Laboratório UroLab",
        "resultados": [
          {
            "biomarcadorId": "psa",
            "valor": 3.0
          },
          {
            "biomarcadorId": "creat_u",
            "valor": 1.02
          },
          {
            "biomarcadorId": "testo",
            "valor": 405
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Escore IPSS (Sintomas Prostáticos)",
        "unidade": "pts",
        "serie": [
          {
            "data": "20/08/2025",
            "valor": 15
          },
          {
            "data": "15/01/2026",
            "valor": 11
          },
          {
            "data": "14/08/2026",
            "valor": 8
          }
        ]
      },
      {
        "nome": "Noctúria",
        "unidade": "vezes/noite",
        "serie": [
          {
            "data": "20/08/2025",
            "valor": 3
          },
          {
            "data": "15/01/2026",
            "valor": 2
          },
          {
            "data": "14/08/2026",
            "valor": 1
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "uro_kit_psa",
        "titulo": "Preparo Correto para Coleta de PSA",
        "textoOrientacao": "Evitar ejaculação, exercícios em bicicleta/equitação e exames retais nas 48 horas anteriores à coleta de sangue do PSA."
      },
      {
        "id": "uro_kit_miccao",
        "titulo": "Medidas Comportamentais para HPB",
        "textoOrientacao": "Concentrar a hidratação durante o dia, reduzir líquidos 2 horas antes de deitar e moderar cafeína e bebidas alcoólicas à noite."
      },
      {
        "id": "uro_kit_alerta",
        "titulo": "Sinais de Alerta Urológicos",
        "textoOrientacao": "Procurar pronto atendimento em caso de incapacidade de urinar (retenção), sangue vivo na urina ou febre associada a dor lombar."
      }
    ],
    "historicoInicial": [
      {
        "data": "20/08/2025",
        "tipo": "Consulta",
        "resumo": "Sintomas urinários moderados (IPSS 15); iniciada Tansulosina 0,4 mg.",
        "destaques": [
          "IPSS 15",
          "Ultrassom próstata 42g"
        ]
      },
      {
        "data": "15/01/2026",
        "tipo": "Retorno",
        "resumo": "Melhora do jato urinário e redução da noctúria; PSA estável.",
        "destaques": [
          "IPSS 11",
          "PSA 2.9 ng/mL"
        ]
      },
      {
        "data": "14/08/2026",
        "tipo": "Kit Enviado",
        "resumo": "Quadro clínico estável com boa qualidade do sono; enviado preparo para próximo PSA.",
        "destaques": [
          "IPSS 8",
          "Resíduo pós-miccional < 30 mL"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "urologia_pac_1",
        "nome": "Antônio Carlos Nogueira",
        "sexo": "M",
        "dataNascimento": "23/05/1962",
        "endereco": "Rua Pamplona, 1180, apto 76 — Jardim Paulista, São Paulo/SP",
        "escolaOuOcupacao": "Consultor Financeiro",
        "atividades": "Tênis 1x/semana e caminhada",
        "ultimaConsulta": "14/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Acompanhamento de hiperplasia prostática benigna (HPB) e rastreio anual",
          "medicamentos": [
            "Tansulosina 0,4 mg à noite"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Hiperplasia prostática benigna moderada"
          ],
          "especificas": {
            "uro_hematuria": "Não",
            "uro_retencao": "Jato moderado, acorda 1-2x/noite",
            "uro_tontura": "Não",
            "uro_habitos": "Reduziu café após as 16h; acorda 1 vez por noite para urinar."
          }
        }
      },
      {
        "id": "uro_pac_2",
        "nome": "Fábio Luís Correia",
        "sexo": "M",
        "dataNascimento": "06/11/1979",
        "endereco": "Rua dos Pinheiros, 940, apto 52 — Pinheiros, São Paulo/SP",
        "escolaOuOcupacao": "Chef de Cozinha",
        "atividades": "Musculação 3x/semana",
        "ultimaConsulta": "17/07/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Prevenção de nefrolitíase (cálculo renal recorrente)",
          "medicamentos": [
            "Citrato de potássio 10 mEq 2x/dia"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Litíase renal prévia"
          ],
          "especificas": {
            "uro_hematuria": "Não",
            "uro_retencao": "Jato satisfatório",
            "uro_tontura": "Não",
            "uro_habitos": "Reduziu café após as 16h; acorda 1 vez por noite para urinar."
          }
        }
      },
      {
        "id": "uro_pac_3",
        "nome": "Nelson Ferreira Braga",
        "sexo": "M",
        "dataNascimento": "10/01/1955",
        "endereco": "Rua Afonso Celso, 890, apto 104 — Vila Mariana, São Paulo/SP",
        "escolaOuOcupacao": "Médico Veterinário Aposentado",
        "atividades": "Caminhada diária com cães",
        "ultimaConsulta": "29/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Seguimento anual de PSA e hiperplasia prostática",
          "medicamentos": [
            "Tansulosina 0,4 mg/noite"
          ],
          "alergias": [
            "Dipirona"
          ],
          "condicoesCronicas": [
            "Hiperplasia prostática benigna"
          ],
          "especificas": {
            "uro_hematuria": "Não",
            "uro_retencao": "Jato satisfatório",
            "uro_tontura": "Não",
            "uro_habitos": "Reduziu café após as 16h; acorda 1 vez por noite para urinar."
          }
        }
      }
    ]
  },
  {
    "id": "ginecologia",
    "nome": "Ginecologia e Obstetrícia",
    "clinicaFicticia": "Clínica Mulher Integral",
    "medicoFicticio": "Dra. Renata Figueiredo",
    "crmFicticio": "CRM-SP 148201",
    "paciente": {
      "nome": "Carolina Teixeira Lima",
      "idade": "32 anos",
      "ultimaConsulta": "10/08/2026",
      "id": "ginecologia_pac_1",
      "sexo": "F",
      "dataNascimento": "12/08/1994",
      "endereco": "Rua Girassol, 480, apto 35 — Vila Madalena, São Paulo/SP",
      "escolaOuOcupacao": "Psicóloga Clínica",
      "atividades": "Corrida 3x/semana e yoga"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Rotina ginecológica anual e acompanhamento de DIU hormonal",
      "medicamentos": [
        "Ácido fólico 400 mcg/dia"
      ],
      "alergias": [
        "Penicilina (erupção cutânea)"
      ],
      "condicoesCronicas": [
        "Endometriose superficial controlada"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "gine_sangramento",
        "label": "Apresentou sangramento uterino anormal intenso, dor pélvica aguda ou corrimento com odor/febre?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Spotting leve esporádico",
          "Sim, sangramento intenso ou dor aguda"
        ],
        "respostaAnterior": "Spotting leve esporádico",
        "regraRisco": {
          "gatilhos": [
            "sangramento intenso",
            "dor aguda"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Avaliar posição do DIU, descartar gestação ectópica/DIP e solicitar USG transvaginal."
        }
      },
      {
        "id": "gine_mama",
        "label": "Notou algum nódulo palpável nas mamas, secreção mamilar ou retração da pele?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Dor mamária cíclica",
          "Sim, nódulo ou secreção"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "nódulo",
            "secreção"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Realizar exame clínico das mamas detalhado e solicitar imagem mamária direcionada."
        }
      },
      {
        "id": "gine_preventivo",
        "label": "Data aproximada do último exame preventivo (Papanicolau) e status vacinal HPV:",
        "tipo": "select",
        "opcoes": [
          "Em dia (< 1 ano)",
          "Entre 1 e 3 anos",
          "Mais de 3 anos / atrasado"
        ],
        "respostaAnterior": "Em dia (< 1 ano)",
        "regraRisco": {
          "gatilhos": [
            "atrasado",
            "Mais de 3 anos"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Programar coleta de citologia oncótica / teste molecular HPV nesta consulta."
        }
      },
      {
        "id": "gine_plano",
        "label": "Observações sobre ciclos, dor pélvica ou planejamento reprodutivo:",
        "tipo": "textarea",
        "respostaAnterior": "Sem cólicas incapacitantes com o DIU; sem plano de gestação nos próximos 12 meses."
      }
    ],
    "examesIniciais": {
      "datas": [
        "12/02/2026",
        "04/08/2026"
      ],
      "biomarcadores": [
        {
          "id": "hb_g",
          "nome": "Hemoglobina",
          "unidade": "g/dL",
          "refMin": 12.0,
          "refMax": 16.0,
          "valores": [
            12.4,
            12.9
          ]
        },
        {
          "id": "ferr_g",
          "nome": "Ferritina",
          "unidade": "ng/mL",
          "refMin": 30,
          "refMax": 150,
          "valores": [
            28,
            46
          ]
        },
        {
          "id": "tsh_g",
          "nome": "TSH",
          "unidade": "mUI/L",
          "refMin": 0.4,
          "refMax": 4.0,
          "valores": [
            2.1,
            2.3
          ]
        }
      ],
      "laudoSimulado": {
        "data": "05/12/2026",
        "laboratorio": "Laboratório Femme Diagnósticos",
        "resultados": [
          {
            "biomarcadorId": "hb_g",
            "valor": 13.1
          },
          {
            "biomarcadorId": "ferr_g",
            "valor": 54
          },
          {
            "biomarcadorId": "tsh_g",
            "valor": 2.2
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Escala de Dor Pélvica (EVA)",
        "unidade": "0-10",
        "serie": [
          {
            "data": "18/08/2025",
            "valor": 6
          },
          {
            "data": "12/02/2026",
            "valor": 3
          },
          {
            "data": "10/08/2026",
            "valor": 1
          }
        ]
      },
      {
        "nome": "Dias de Sangramento / Mês",
        "unidade": "dias",
        "serie": [
          {
            "data": "18/08/2025",
            "valor": 6
          },
          {
            "data": "12/02/2026",
            "valor": 3
          },
          {
            "data": "10/08/2026",
            "valor": 1
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "gine_kit_prev",
        "titulo": "Preparo para Coleta de Preventivo",
        "textoOrientacao": "Evitar relações sexuais, duchas vaginais e cremes ginecológicos nas 48 horas anteriores à coleta. Não realizar durante fluxo menstrual intenso."
      },
      {
        "id": "gine_kit_diu",
        "titulo": "Acompanhamento do DIU Hormonal",
        "textoOrientacao": "Manter revisão ultrassonográfica anual. Pequenos escapes nos primeiros meses são esperados e tendem a diminuir progressivamente."
      },
      {
        "id": "gine_kit_alerta",
        "titulo": "Sinais de Alerta Ginecológicos",
        "textoOrientacao": "Procurar avaliação em caso de dor pélvica súbita intensa, febre, sangramento abundante com coágulos ou suspeita de expulsão do DIU."
      }
    ],
    "historicoInicial": [
      {
        "data": "18/08/2025",
        "tipo": "Consulta",
        "resumo": "Inserção de DIU hormonal para controle de dor da endometriose.",
        "destaques": [
          "Inserção sem intercorrências",
          "Alergia a Penicilina registrada"
        ]
      },
      {
        "data": "12/02/2026",
        "tipo": "Retorno",
        "resumo": "USG confirmou DIU tópico; melhora expressiva da dismenorreia.",
        "destaques": [
          "DIU bem posicionado",
          "Dor EVA 6 -> 3"
        ]
      },
      {
        "data": "10/08/2026",
        "tipo": "Kit Enviado",
        "resumo": "Preventivo negativo para malignidade; ferritina normalizada.",
        "destaques": [
          "Papanicolau normal",
          "Dor EVA 1"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "ginecologia_pac_1",
        "nome": "Carolina Teixeira Lima",
        "sexo": "F",
        "dataNascimento": "12/08/1994",
        "endereco": "Rua Girassol, 480, apto 35 — Vila Madalena, São Paulo/SP",
        "escolaOuOcupacao": "Psicóloga Clínica",
        "atividades": "Corrida 3x/semana e yoga",
        "ultimaConsulta": "10/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Rotina ginecológica anual e acompanhamento de DIU hormonal",
          "medicamentos": [
            "Ácido fólico 400 mcg/dia"
          ],
          "alergias": [
            "Penicilina (erupção cutânea)"
          ],
          "condicoesCronicas": [
            "Endometriose superficial controlada"
          ],
          "especificas": {
            "gine_sangramento": "Spotting leve esporádico",
            "gine_mama": "Não",
            "gine_preventivo": "Em dia (< 1 ano)",
            "gine_plano": "Sem cólicas incapacitantes com o DIU; sem plano de gestação nos próximos 12 meses."
          }
        }
      },
      {
        "id": "gin_pac_2",
        "nome": "Renata Oliveira Barros",
        "sexo": "F",
        "dataNascimento": "03/04/1983",
        "endereco": "Rua da Consolação, 2910, apto 71 — Jardins, São Paulo/SP",
        "escolaOuOcupacao": "Diretora de Marketing",
        "atividades": "Pilates 2x/semana e spinning",
        "ultimaConsulta": "07/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Revisão anual de DIU hormonal e exames preventivos",
          "medicamentos": [
            "DIU Mirena (inserido em 2024)"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Nenhuma"
          ],
          "especificas": {
            "gine_sangramento": "Não",
            "gine_mama": "Não",
            "gine_preventivo": "Em dia (< 1 ano)",
            "gine_plano": "Sem cólicas incapacitantes com o DIU; sem plano de gestação nos próximos 12 meses."
          }
        }
      },
      {
        "id": "gin_pac_3",
        "nome": "Cláudia Regina Siqueira",
        "sexo": "F",
        "dataNascimento": "21/09/1973",
        "endereco": "Rua Sabará, 410, apto 92 — Higienópolis, São Paulo/SP",
        "escolaOuOcupacao": "Advogada Empresarial",
        "atividades": "Musculação 3x/semana",
        "ultimaConsulta": "15/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Acompanhamento de climatério e fogachos noturnos",
          "medicamentos": [
            "Estradiol gel transdérmico 1 puff/dia"
          ],
          "alergias": [
            "AAS"
          ],
          "condicoesCronicas": [
            "Perimenopausa sintomática"
          ],
          "especificas": {
            "gine_sangramento": "Não",
            "gine_mama": "Não",
            "gine_preventivo": "Em dia (< 1 ano)",
            "gine_plano": "Sem cólicas incapacitantes com o DIU; sem plano de gestação nos próximos 12 meses."
          }
        }
      }
    ]
  },
  {
    "id": "ortopedia",
    "nome": "Ortopedia e Traumatologia",
    "clinicaFicticia": "Instituto Movimento Ortopedia",
    "medicoFicticio": "Dr. Rafael Mendonça",
    "crmFicticio": "CRM-SP 139540",
    "paciente": {
      "nome": "Thiago Augusto Pereira",
      "idade": "44 anos",
      "ultimaConsulta": "02/09/2026",
      "id": "ortopedia_pac_1",
      "sexo": "M",
      "dataNascimento": "04/06/1982",
      "endereco": "Rua Heitor Penteado, 1340, apto 44 — Sumarezinho, São Paulo/SP",
      "escolaOuOcupacao": "Engenheiro de Produção",
      "atividades": "Corrida de rua 4x/semana e musculação"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Reabilitação de tendinopatia patelar e dor lombar mecânica",
      "medicamentos": [
        "Colágeno tipo II 40 mg/dia"
      ],
      "alergias": [
        "Cetoprofeno (gastrite severa)"
      ],
      "condicoesCronicas": [
        "Condromalácia patelar grau II",
        "Protusão discal L4-L5"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "orto_neuro_redflag",
        "label": "Teve perda de força nas pernas, dormência em região de períneo ou alteração para segurar urina/fezes?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Irradiação leve para glúteo",
          "Sim, perda de força ou dormência progressiva"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "perda de força",
            "dormência progressiva"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Sinal de compressão radicular grave / cauda equina; avaliar RM urgente e déficit motor."
        }
      },
      {
        "id": "orto_travamento",
        "label": "O joelho apresentou travamento mecânico, falseio (sensação de sair do lugar) ou derrame articular importante?",
        "tipo": "select",
        "opcoes": [
          "Não",
          "Estalos sem dor",
          "Sim, travamento ou inchaço importante"
        ],
        "respostaAnterior": "Estalos sem dor",
        "regraRisco": {
          "gatilhos": [
            "travamento",
            "inchaço importante"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Investigar lesão meniscal/ligamentar e avaliar restrição imediata de impacto."
        }
      },
      {
        "id": "orto_fisio",
        "label": "Como está a adesão à fisioterapia e fortalecimento muscular?",
        "tipo": "select",
        "opcoes": [
          "Fazendo 2-3x/semana regularmente",
          "Irregular (1x/semana)",
          "Interrompida"
        ],
        "respostaAnterior": "Fazendo 2-3x/semana regularmente",
        "regraRisco": {
          "gatilhos": [
            "Interrompida"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Reengajar plano de fortalecimento de quadríceps/core para evitar recidiva."
        }
      },
      {
        "id": "orto_dor_atividade",
        "label": "Nível de dor atual (0-10) ao subir escadas, correr ou permanecer sentado:",
        "tipo": "textarea",
        "respostaAnterior": "Dor 2/10 ao descer escadas; voltou a trotar 3 km sem dor lombar."
      }
    ],
    "examesIniciais": {
      "datas": [
        "20/02/2026",
        "28/08/2026"
      ],
      "biomarcadores": [
        {
          "id": "pcr_o",
          "nome": "PCR Ultrassensível",
          "unidade": "mg/L",
          "refMin": 0.0,
          "refMax": 3.0,
          "valores": [
            3.8,
            1.4
          ]
        },
        {
          "id": "vitd_o",
          "nome": "Vitamina D",
          "unidade": "ng/mL",
          "refMin": 30,
          "refMax": 60,
          "valores": [
            27,
            39
          ]
        },
        {
          "id": "ac_urico",
          "nome": "Ácido Úrico",
          "unidade": "mg/dL",
          "refMin": 3.5,
          "refMax": 7.0,
          "valores": [
            6.4,
            5.9
          ]
        }
      ],
      "laudoSimulado": {
        "data": "06/12/2026",
        "laboratorio": "Laboratório OrtoDiag",
        "resultados": [
          {
            "biomarcadorId": "pcr_o",
            "valor": 1.1
          },
          {
            "biomarcadorId": "vitd_o",
            "valor": 43
          },
          {
            "biomarcadorId": "ac_urico",
            "valor": 5.7
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Dor no Joelho (EVA)",
        "unidade": "0-10",
        "serie": [
          {
            "data": "10/09/2025",
            "valor": 7
          },
          {
            "data": "20/02/2026",
            "valor": 4
          },
          {
            "data": "02/09/2026",
            "valor": 2
          }
        ]
      },
      {
        "nome": "Volume de Corrida Semanal",
        "unidade": "km",
        "serie": [
          {
            "data": "10/09/2025",
            "valor": 0
          },
          {
            "data": "20/02/2026",
            "valor": 6
          },
          {
            "data": "02/09/2026",
            "valor": 12
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "orto_kit_gelo",
        "titulo": "Controle de Carga e Crioterapia",
        "textoOrientacao": "Aplicar bolsa de gelo protegida por 15 minutos após treinos mais intensos. Progredir volume de corrida em no máximo 10% por semana."
      },
      {
        "id": "orto_kit_fortalecimento",
        "titulo": "Fortalecimento Protetor de Joelho e Lombar",
        "textoOrientacao": "Manter exercícios de glúteo médio, quadríceps isométrico e estabilidade de core 3x/semana."
      },
      {
        "id": "orto_kit_alerta",
        "titulo": "Sinais de Alerta Ortopédicos",
        "textoOrientacao": "Suspender impacto e antecipar consulta se houver inchaço súbito no joelho, travamento articular ou dormência/perda de força nos pés."
      }
    ],
    "historicoInicial": [
      {
        "data": "10/09/2025",
        "tipo": "Consulta",
        "resumo": "Dor patelar aguda (EVA 7) após meia maratona; iniciada fisioterapia analgésica.",
        "destaques": [
          "Suspensão temporária de corrida",
          "Evitar AINEs (alergia Cetoprofeno)"
        ]
      },
      {
        "data": "20/02/2026",
        "tipo": "Retorno",
        "resumo": "Ganho de força muscular e queda da dor para EVA 4; liberado retorno gradual ao trote.",
        "destaques": [
          "PCR normalizando",
          "Retorno progressivo 6 km/sem"
        ]
      },
      {
        "data": "02/09/2026",
        "tipo": "Kit Enviado",
        "resumo": "Excelente evolução funcional (EVA 2); enviado protocolo de progressão de carga.",
        "destaques": [
          "12 km/semana sem dor lombar",
          "Fortalecimento mantido"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "ortopedia_pac_1",
        "nome": "Thiago Augusto Pereira",
        "sexo": "M",
        "dataNascimento": "04/06/1982",
        "endereco": "Rua Heitor Penteado, 1340, apto 44 — Sumarezinho, São Paulo/SP",
        "escolaOuOcupacao": "Engenheiro de Produção",
        "atividades": "Corrida de rua 4x/semana e musculação",
        "ultimaConsulta": "02/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Reabilitação de tendinopatia patelar e dor lombar mecânica",
          "medicamentos": [
            "Colágeno tipo II 40 mg/dia"
          ],
          "alergias": [
            "Cetoprofeno (gastrite severa)"
          ],
          "condicoesCronicas": [
            "Condromalácia patelar grau II",
            "Protusão discal L4-L5"
          ],
          "especificas": {
            "orto_neuro_redflag": "Não",
            "orto_travamento": "Estalos sem dor",
            "orto_fisio": "Fazendo 2-3x/semana regularmente",
            "orto_dor_atividade": "Dor 2/10 ao descer escadas; voltou a trotar 3 km sem dor lombar."
          }
        }
      },
      {
        "id": "orto_pac_2",
        "nome": "Vanessa Cristina Prado",
        "sexo": "F",
        "dataNascimento": "17/02/1990",
        "endereco": "Rua Bela Vista, 290, apto 18 — Santo Amaro, São Paulo/SP",
        "escolaOuOcupacao": "Fisioterapeuta",
        "atividades": "Crossfit 3x/semana",
        "ultimaConsulta": "21/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Reabilitação de tendinopatia do supraespinhal esquerdo",
          "medicamentos": [
            "Nenhum contínuo"
          ],
          "alergias": [
            "Cetoprofeno"
          ],
          "condicoesCronicas": [
            "Tendinopatia de manguito rotador"
          ],
          "especificas": {
            "orto_neuro_redflag": "Não",
            "orto_travamento": "Não",
            "orto_fisio": "Fazendo 2-3x/semana regularmente",
            "orto_dor_atividade": "Dor 2/10 ao descer escadas; voltou a trotar 3 km sem dor lombar."
          }
        }
      },
      {
        "id": "orto_pac_3",
        "nome": "Sérgio Tadeu Lacerda",
        "sexo": "M",
        "dataNascimento": "29/10/1966",
        "endereco": "Rua Sena Madureira, 1100, apto 85 — Vila Clementino, São Paulo/SP",
        "escolaOuOcupacao": "Arquiteto",
        "atividades": "Natação 2x/semana e fortalecimento lombar",
        "ultimaConsulta": "10/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Seguimento conservador de protrusão discal L4-L5",
          "medicamentos": [
            "Ciclobenzaprina 5 mg (se crise)"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Lombalgia mecânica crônica"
          ],
          "especificas": {
            "orto_neuro_redflag": "Não",
            "orto_travamento": "Não",
            "orto_fisio": "Fazendo 2-3x/semana regularmente",
            "orto_dor_atividade": "Dor 2/10 ao descer escadas; voltou a trotar 3 km sem dor lombar."
          }
        }
      }
    ]
  },
  {
    "id": "psiquiatria",
    "nome": "Psiquiatria",
    "clinicaFicticia": "Espaço Mente & Cuidado",
    "medicoFicticio": "Dra. Luciana Azevedo",
    "crmFicticio": "CRM-SP 152110",
    "paciente": {
      "nome": "Gabriel Henrique Barbosa",
      "idade": "29 anos",
      "ultimaConsulta": "19/08/2026",
      "id": "psiquiatria_pac_1",
      "sexo": "M",
      "dataNascimento": "15/01/1997",
      "endereco": "Rua Augusta, 2410, apto 103 — Cerqueira César, São Paulo/SP",
      "escolaOuOcupacao": "Desenvolvedor Full-Stack",
      "atividades": "Academia 3x/semana e leitura"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Acompanhamento de transtorno de ansiedade generalizada (TAG)",
      "medicamentos": [
        "Escitalopram 10 mg pela manhã"
      ],
      "alergias": [
        "Nenhuma conhecida"
      ],
      "condicoesCronicas": [
        "Transtorno de ansiedade generalizada"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "psiq_risco_auto",
        "label": "Teve pensamentos de desesperança intensa, autoagressão ou vontade de desaparecer nas últimas semanas?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Pensamentos passageiros sem plano",
          "Sim, frequentes ou intensos"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "Sim, frequentes",
            "Pensamentos passageiros",
            "autoagressão"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Avaliar risco imediato de autoextermínio, plano de segurança e rede de apoio."
        }
      },
      {
        "id": "psiq_sono_mania",
        "label": "Passou vários dias dormindo muito pouco sem sentir cansaço, com agitação ou fala acelerada?",
        "tipo": "select",
        "opcoes": [
          "Não",
          "Insônia com cansaço no dia seguinte",
          "Sim, pouquíssimo sono com energia excessiva"
        ],
        "respostaAnterior": "Insônia com cansaço no dia seguinte",
        "regraRisco": {
          "gatilhos": [
            "energia excessiva"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Rastrear virada hipomaníaca/bipolaridade antes de ajustar ISRS."
        }
      },
      {
        "id": "psiq_adesao",
        "label": "Manteve o uso regular da medicação e sessões de psicoterapia?",
        "tipo": "select",
        "opcoes": [
          "Sim, medicação e terapia em dia",
          "Apenas medicação",
          "Interrompi medicação por conta própria"
        ],
        "respostaAnterior": "Sim, medicação e terapia em dia",
        "regraRisco": {
          "gatilhos": [
            "Interrompi"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Investigar síndrome de descontinuação, efeitos adversos e risco de recaída."
        }
      },
      {
        "id": "psiq_rotina",
        "label": "Como está o humor, foco no trabalho e uso de cafeína/álcool?",
        "tipo": "textarea",
        "respostaAnterior": "Ansiedade controlada (3/10), terapia semanal, 1 café/dia, sem álcool."
      }
    ],
    "examesIniciais": {
      "datas": [
        "25/01/2026",
        "10/08/2026"
      ],
      "biomarcadores": [
        {
          "id": "tsh_p",
          "nome": "TSH",
          "unidade": "mUI/L",
          "refMin": 0.4,
          "refMax": 4.0,
          "valores": [
            1.9,
            2.0
          ]
        },
        {
          "id": "b12_p",
          "nome": "Vitamina B12",
          "unidade": "pg/mL",
          "refMin": 300,
          "refMax": 900,
          "valores": [
            350,
            480
          ]
        },
        {
          "id": "sodio_p",
          "nome": "Sódio Sérico",
          "unidade": "mEq/L",
          "refMin": 135,
          "refMax": 145,
          "valores": [
            139,
            140
          ]
        }
      ],
      "laudoSimulado": {
        "data": "04/12/2026",
        "laboratorio": "Laboratório Saúde Plena",
        "resultados": [
          {
            "biomarcadorId": "tsh_p",
            "valor": 1.8
          },
          {
            "biomarcadorId": "b12_p",
            "valor": 520
          },
          {
            "biomarcadorId": "sodio_p",
            "valor": 140
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Escala GAD-7 (Ansiedade)",
        "unidade": "pts",
        "serie": [
          {
            "data": "12/09/2025",
            "valor": 16
          },
          {
            "data": "25/01/2026",
            "valor": 9
          },
          {
            "data": "19/08/2026",
            "valor": 5
          }
        ]
      },
      {
        "nome": "Horas de Sono / Noite",
        "unidade": "h",
        "serie": [
          {
            "data": "12/09/2025",
            "valor": 5.5
          },
          {
            "data": "25/01/2026",
            "valor": 6.8
          },
          {
            "data": "19/08/2026",
            "valor": 7.5
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "psiq_kit_med",
        "titulo": "Uso Seguro da Medicação",
        "textoOrientacao": "Manter tomada diária no mesmo horário e nunca suspender abruptamente sem orientação médica. Evitar consumo de álcool."
      },
      {
        "id": "psiq_kit_sono",
        "titulo": "Higiene do Sono e Regulação",
        "textoOrientacao": "Manter rotina regular de descanso, reduzir cafeína após as 14h e praticar respiração diafragmática em momentos de tensão."
      },
      {
        "id": "psiq_kit_apoio",
        "titulo": "Plano de Segurança e Apoio",
        "textoOrientacao": "Em caso de crise aguda de angústia ou pensamentos intrusivos intensos, acionar contato de confiança, ligar 188 (CVV) ou procurar pronto atendimento psiquiátrico."
      }
    ],
    "historicoInicial": [
      {
        "data": "12/09/2025",
        "tipo": "Consulta",
        "resumo": "Quadro de TAG moderado a grave (GAD-7 16); iniciado Escitalopram 10 mg e psicoterapia.",
        "destaques": [
          "GAD-7 16",
          "Insônia inicial"
        ]
      },
      {
        "data": "25/01/2026",
        "tipo": "Retorno",
        "resumo": "Melhora expressiva da ansiedade e sono sem efeitos colaterais relevantes.",
        "destaques": [
          "GAD-7 9",
          "Boa adesão à terapia"
        ]
      },
      {
        "data": "19/08/2026",
        "tipo": "Kit Enviado",
        "resumo": "Remissão parcial/completa dos sintomas (GAD-7 5); mantida fase de consolidação.",
        "destaques": [
          "GAD-7 5",
          "Sono 7.5h/noite"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "psiquiatria_pac_1",
        "nome": "Gabriel Henrique Barbosa",
        "sexo": "M",
        "dataNascimento": "15/01/1997",
        "endereco": "Rua Augusta, 2410, apto 103 — Cerqueira César, São Paulo/SP",
        "escolaOuOcupacao": "Desenvolvedor Full-Stack",
        "atividades": "Academia 3x/semana e leitura",
        "ultimaConsulta": "19/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Acompanhamento de transtorno de ansiedade generalizada (TAG)",
          "medicamentos": [
            "Escitalopram 10 mg pela manhã"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Transtorno de ansiedade generalizada"
          ],
          "especificas": {
            "psiq_risco_auto": "Não",
            "psiq_sono_mania": "Insônia com cansaço no dia seguinte",
            "psiq_adesao": "Sim, medicação e terapia em dia",
            "psiq_rotina": "Ansiedade controlada (3/10), terapia semanal, 1 café/dia, sem álcool."
          }
        }
      },
      {
        "id": "psiq_pac_2",
        "nome": "Isabela Ferreira Ramos",
        "sexo": "F",
        "dataNascimento": "08/07/1993",
        "endereco": "Rua Simão Álvares, 670, apto 29 — Pinheiros, São Paulo/SP",
        "escolaOuOcupacao": "Mestranda em Economia (FGV)",
        "atividades": "Corrida 2x/semana e psicoterapia semanal",
        "ultimaConsulta": "24/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Acompanhamento de transtorno de ansiedade generalizada",
          "medicamentos": [
            "Escitalopram 10 mg/manhã"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "TAG em remissão parcial"
          ],
          "especificas": {
            "psiq_risco_auto": "Não",
            "psiq_sono_mania": "Não",
            "psiq_adesao": "Sim, medicação e terapia em dia",
            "psiq_rotina": "Ansiedade controlada (3/10), terapia semanal, 1 café/dia, sem álcool."
          }
        }
      },
      {
        "id": "psiq_pac_3",
        "nome": "Marcelo Henrique Costa",
        "sexo": "M",
        "dataNascimento": "19/11/1984",
        "endereco": "Av. Ibirapuera, 1950, apto 61 — Moema, São Paulo/SP",
        "escolaOuOcupacao": "Coordenador de Logística",
        "atividades": "Ciclismo aos sábados",
        "ultimaConsulta": "04/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Revisão de sono e foco no trabalho (TDAH adulto)",
          "medicamentos": [
            "Lisdexanfetamina 30 mg/manhã"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "TDAH combinado"
          ],
          "especificas": {
            "psiq_risco_auto": "Não",
            "psiq_sono_mania": "Não",
            "psiq_adesao": "Sim, medicação e terapia em dia",
            "psiq_rotina": "Ansiedade controlada (3/10), terapia semanal, 1 café/dia, sem álcool."
          }
        }
      }
    ]
  },
  {
    "id": "otorrinolaringologia",
    "nome": "Otorrinolaringologia",
    "clinicaFicticia": "Clínica Otorrino Bem-Estar",
    "medicoFicticio": "Dr. André Luiz Cardoso",
    "crmFicticio": "CRM-BA 28910",
    "paciente": {
      "nome": "Paulo Sérgio Andrade",
      "idade": "47 anos",
      "ultimaConsulta": "28/08/2026",
      "id": "otorrinolaringologia_pac_1",
      "sexo": "M",
      "dataNascimento": "09/05/1979",
      "endereco": "Rua Dr. Melo Alves, 420, apto 54 — Jardins, São Paulo/SP",
      "escolaOuOcupacao": "Professor de Música",
      "atividades": "Caminhada e canto coral"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Rinossinusite crônica e zumbido leve em ouvido esquerdo",
      "medicamentos": [
        "Budesonida spray nasal 64 mcg 1x/dia",
        "Lavagem nasal alto volume"
      ],
      "alergias": [
        "Ácido Acetilsalicílico (broncoespasmo)"
      ],
      "condicoesCronicas": [
        "Rinossinusite crônica sem polipose",
        "Desvio de septo leve"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "orl_surdez_vertigem",
        "label": "Teve perda auditiva súbita, vertigem intensa com vômitos ou sangramento nasal volumoso?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Tontura leve ao levantar",
          "Sim, perda auditiva súbita ou sangramento intenso"
        ],
        "respostaAnterior": "Não",
        "regraRisco": {
          "gatilhos": [
            "perda auditiva súbita",
            "sangramento intenso"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Urgência otorrinolaringológica; avaliar audiometria imediata e corticoterapia precoce."
        }
      },
      {
        "id": "orl_rouquidao",
        "label": "Apresenta rouquidão persistente há mais de 15 dias ou dificuldade para engolir?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Pigarro matinal",
          "Sim, rouquidão > 15 dias ou disfagia"
        ],
        "respostaAnterior": "Pigarro matinal",
        "regraRisco": {
          "gatilhos": [
            "rouquidão > 15 dias",
            "disfagia"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Indicar videolaringoscopia diagnóstica para avaliação de pregas vocais."
        }
      },
      {
        "id": "orl_zumbido",
        "label": "Como está a intensidade do zumbido e exposição a ruídos altos?",
        "tipo": "select",
        "opcoes": [
          "Estável / leve",
          "Aumentou nas últimas semanas",
          "Intenso, atrapalhando o sono"
        ],
        "respostaAnterior": "Estável / leve",
        "regraRisco": {
          "gatilhos": [
            "Intenso",
            "Aumentou"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Repetir audiometria tonal/vocal e revisar fatores metabólicos/auditivos."
        }
      },
      {
        "id": "orl_respiracao",
        "label": "Qualidade da respiração nasal e frequência de crises de sinusite:",
        "tipo": "textarea",
        "respostaAnterior": "Respiração bem melhor com lavagem nasal; apenas 1 crise leve no inverno."
      }
    ],
    "examesIniciais": {
      "datas": [
        "15/02/2026",
        "20/08/2026"
      ],
      "biomarcadores": [
        {
          "id": "ige_o",
          "nome": "IgE Total",
          "unidade": "UI/mL",
          "refMin": 0,
          "refMax": 100,
          "valores": [
            145,
            112
          ]
        },
        {
          "id": "eosin",
          "nome": "Eosinófilos Sanguíneos",
          "unidade": "cél/µL",
          "refMin": 50,
          "refMax": 300,
          "valores": [
            340,
            260
          ]
        },
        {
          "id": "glic_o",
          "nome": "Glicemia de Jejum",
          "unidade": "mg/dL",
          "refMin": 70,
          "refMax": 99,
          "valores": [
            92,
            95
          ]
        }
      ],
      "laudoSimulado": {
        "data": "05/12/2026",
        "laboratorio": "Laboratório OtorrinoLab",
        "resultados": [
          {
            "biomarcadorId": "ige_o",
            "valor": 96
          },
          {
            "biomarcadorId": "eosin",
            "valor": 220
          },
          {
            "biomarcadorId": "glic_o",
            "valor": 94
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Escore SNOT-22 (Sinusite)",
        "unidade": "pts",
        "serie": [
          {
            "data": "22/08/2025",
            "valor": 38
          },
          {
            "data": "15/02/2026",
            "valor": 24
          },
          {
            "data": "28/08/2026",
            "valor": 14
          }
        ]
      },
      {
        "nome": "Incômodo do Zumbido (EVA)",
        "unidade": "0-10",
        "serie": [
          {
            "data": "22/08/2025",
            "valor": 5
          },
          {
            "data": "15/02/2026",
            "valor": 3
          },
          {
            "data": "28/08/2026",
            "valor": 2
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "orl_kit_spray",
        "titulo": "Técnica Correta do Spray Nasal",
        "textoOrientacao": "Aplicar o spray com a mão oposta à narina (direcionando para a lateral externa, longe do septo) após lavagem com soro fisiológico."
      },
      {
        "id": "orl_kit_audicao",
        "titulo": "Proteção Auditiva e Zumbido",
        "textoOrientacao": "Evitar fones de ouvido em volume alto, usar protetor auricular em ambientes ruidosos e evitar silêncio absoluto à noite (som ambiente suave)."
      },
      {
        "id": "orl_kit_alerta",
        "titulo": "Sinais de Alerta em Otorrino",
        "textoOrientacao": "Procurar atendimento se houver perda súbita da audição, febre com inchaço ao redor dos olhos ou sangramento nasal que não cede após 15 minutos."
      }
    ],
    "historicoInicial": [
      {
        "data": "22/08/2025",
        "tipo": "Consulta",
        "resumo": "Nasofibroscopia sem pólipos; iniciado corticoide tópico e lavagem alto volume.",
        "destaques": [
          "SNOT-22 38",
          "Alergia a AAS registrada"
        ]
      },
      {
        "data": "15/02/2026",
        "tipo": "Retorno",
        "resumo": "Audiometria com perda leve em 6 kHz à esquerda; melhora da congestão nasal.",
        "destaques": [
          "SNOT-22 24",
          "Orientação sonora para zumbido"
        ]
      },
      {
        "data": "28/08/2026",
        "tipo": "Kit Enviado",
        "resumo": "Excelente controle sintomático; enviado guia de técnica de spray nasal.",
        "destaques": [
          "SNOT-22 14",
          "Zumbido EVA 2"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "otorrinolaringologia_pac_1",
        "nome": "Paulo Sérgio Andrade",
        "sexo": "M",
        "dataNascimento": "09/05/1979",
        "endereco": "Rua Dr. Melo Alves, 420, apto 54 — Jardins, São Paulo/SP",
        "escolaOuOcupacao": "Professor de Música",
        "atividades": "Caminhada e canto coral",
        "ultimaConsulta": "28/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Rinossinusite crônica e zumbido leve em ouvido esquerdo",
          "medicamentos": [
            "Budesonida spray nasal 64 mcg 1x/dia",
            "Lavagem nasal alto volume"
          ],
          "alergias": [
            "Ácido Acetilsalicílico (broncoespasmo)"
          ],
          "condicoesCronicas": [
            "Rinossinusite crônica sem polipose",
            "Desvio de septo leve"
          ],
          "especificas": {
            "orl_surdez_vertigem": "Não",
            "orl_rouquidao": "Pigarro matinal",
            "orl_zumbido": "Estável / leve",
            "orl_respiracao": "Respiração bem melhor com lavagem nasal; apenas 1 crise leve no inverno."
          }
        }
      },
      {
        "id": "otor_pac_2",
        "nome": "Tatiana Ribeiro Fonseca",
        "sexo": "F",
        "dataNascimento": "14/03/1991",
        "endereco": "Rua Inácio Pereira da Rocha, 310, apto 42 — Pinheiros, São Paulo/SP",
        "escolaOuOcupacao": "Fonoaudióloga",
        "atividades": "Pilates 2x/semana",
        "ultimaConsulta": "13/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Controle de rinite alérgica e obstrução nasal noturna",
          "medicamentos": [
            "Furoato de mometasona spray nasal 2x/dia"
          ],
          "alergias": [
            "Ácaros e mofo"
          ],
          "condicoesCronicas": [
            "Rinite alérgica perene"
          ],
          "especificas": {
            "orl_surdez_vertigem": "Não",
            "orl_rouquidao": "Não",
            "orl_zumbido": "Estável / leve",
            "orl_respiracao": "Respiração bem melhor com lavagem nasal; apenas 1 crise leve no inverno."
          }
        }
      },
      {
        "id": "otor_pac_3",
        "nome": "Jorge Alberto Vasconcelos",
        "sexo": "M",
        "dataNascimento": "26/08/1961",
        "endereco": "Rua Itacolomi, 580, apto 91 — Higienópolis, São Paulo/SP",
        "escolaOuOcupacao": "Engenheiro Elétrico",
        "atividades": "Natação 2x/semana",
        "ultimaConsulta": "01/09/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Avaliação de zumbido bilateral leve e audiometria anual",
          "medicamentos": [
            "Nenhum específico"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "Presbiacusia leve"
          ],
          "especificas": {
            "orl_surdez_vertigem": "Não",
            "orl_rouquidao": "Não",
            "orl_zumbido": "Estável / leve",
            "orl_respiracao": "Respiração bem melhor com lavagem nasal; apenas 1 crise leve no inverno."
          }
        }
      }
    ]
  },
  {
    "id": "gastroenterologia",
    "nome": "Gastroenterologia",
    "clinicaFicticia": "Centro GastroDigestivo",
    "medicoFicticio": "Dra. Vanessa Queiroz",
    "crmFicticio": "CRM-SP 144780",
    "paciente": {
      "nome": "Cláudio Roberto Mendes",
      "idade": "52 anos",
      "ultimaConsulta": "17/08/2026",
      "id": "gastroenterologia_pac_1",
      "sexo": "M",
      "dataNascimento": "30/04/1974",
      "endereco": "Rua Peixoto Gomide, 1020, apto 84 — Jardim Paulista, São Paulo/SP",
      "escolaOuOcupacao": "Diretor de Operações",
      "atividades": "Caminhada 3x/semana"
    },
    "triagemBaseAnterior": {
      "queixaAnterior": "Doença do refluxo gastroesofágico (DRGE) e esteatose hepática",
      "medicamentos": [
        "Esomeprazol 20 mg em jejum (em desmame)"
      ],
      "alergias": [
        "Nenhuma conhecida"
      ],
      "condicoesCronicas": [
        "DRGE não erosiva",
        "Esteatose hepática grau II"
      ]
    },
    "perguntasEspecificas": [
      {
        "id": "gastro_alarme",
        "label": "Apresentou dificuldade para engolir (disfagia), vômitos persistentes, fezes escuras/com sangue ou perda de peso?",
        "tipo": "radio",
        "opcoes": [
          "Não",
          "Azia leve após excessos",
          "Sim, disfagia, sangramento ou perda de peso"
        ],
        "respostaAnterior": "Azia leve após excessos",
        "regraRisco": {
          "gatilhos": [
            "disfagia",
            "sangramento",
            "perda de peso"
          ],
          "nivel": "alto",
          "orientacaoManejo": "Sinal de alarme digestivo; indicar endoscopia digestiva alta/colonoscopia prioritária."
        }
      },
      {
        "id": "gastro_habito",
        "label": "Houve mudança recente no hábito intestinal (diarreia crônica ou constipação nova > 4 semanas)?",
        "tipo": "select",
        "opcoes": [
          "Hábito regular",
          "Oscilação leve com alimentação",
          "Sim, mudança persistente > 4 semanas"
        ],
        "respostaAnterior": "Hábito regular",
        "regraRisco": {
          "gatilhos": [
            "mudança persistente"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Investigar causa orgânica e checar rastreio colorretal (> 45 anos)."
        }
      },
      {
        "id": "gastro_alcool",
        "label": "Consumo atual de bebidas alcoólicas e anti-inflamatórios:",
        "tipo": "select",
        "opcoes": [
          "Não consome / ocasional leve",
          "Moderado nos fins de semana",
          "Frequente (> 3x/semana)"
        ],
        "respostaAnterior": "Não consome / ocasional leve",
        "regraRisco": {
          "gatilhos": [
            "Frequente"
          ],
          "nivel": "moderado",
          "orientacaoManejo": "Reforçar proteção hepática/gástrica e rastrear fibrose hepática."
        }
      },
      {
        "id": "gastro_refluxo",
        "label": "Como reagiu ao desmame do Esomeprazol e quais alimentos ainda disparam azia?",
        "tipo": "textarea",
        "respostaAnterior": "Tomando em dias alternados sem azia noturna; evita café forte e frituras à noite."
      }
    ],
    "examesIniciais": {
      "datas": [
        "19/01/2026",
        "10/08/2026"
      ],
      "biomarcadores": [
        {
          "id": "tgo",
          "nome": "TGO (AST)",
          "unidade": "U/L",
          "refMin": 10,
          "refMax": 40,
          "valores": [
            48,
            36
          ]
        },
        {
          "id": "tgp",
          "nome": "TGP (ALT)",
          "unidade": "U/L",
          "refMin": 10,
          "refMax": 41,
          "valores": [
            64,
            44
          ]
        },
        {
          "id": "ggt",
          "nome": "Gama-GT",
          "unidade": "U/L",
          "refMin": 12,
          "refMax": 73,
          "valores": [
            82,
            61
          ]
        }
      ],
      "laudoSimulado": {
        "data": "07/12/2026",
        "laboratorio": "Laboratório DigestLab",
        "resultados": [
          {
            "biomarcadorId": "tgo",
            "valor": 31
          },
          {
            "biomarcadorId": "tgp",
            "valor": 37
          },
          {
            "biomarcadorId": "ggt",
            "valor": 52
          }
        ]
      }
    },
    "metricasHistorico": [
      {
        "nome": "Episódios de Azia / Semana",
        "unidade": "ep/sem",
        "serie": [
          {
            "data": "25/08/2025",
            "valor": 5
          },
          {
            "data": "19/01/2026",
            "valor": 2
          },
          {
            "data": "17/08/2026",
            "valor": 0
          }
        ]
      },
      {
        "nome": "Peso Corporal",
        "unidade": "kg",
        "serie": [
          {
            "data": "25/08/2025",
            "valor": 89.0
          },
          {
            "data": "19/01/2026",
            "valor": 85.4
          },
          {
            "data": "17/08/2026",
            "valor": 82.8
          }
        ]
      }
    ],
    "kitsPosConsulta": [
      {
        "id": "gastro_kit_drge",
        "titulo": "Medidas Antirrefluxo no Dia a Dia",
        "textoOrientacao": "Aguardar 2 a 3 horas após o jantar antes de deitar, fazer refeições menores à noite e evitar excesso de café, chocolate, menta e bebidas gaseificadas."
      },
      {
        "id": "gastro_kit_figado",
        "titulo": "Cuidado com Esteatose Hepática",
        "textoOrientacao": "Manter redução gradual de peso, priorizar alimentação rica em fibras e proteína magra, e evitar bebidas alcoólicas e frutose industrializada."
      },
      {
        "id": "gastro_kit_alerta",
        "titulo": "Sinais de Alerta Digestivos",
        "textoOrientacao": "Procurar avaliação imediata se houver vômitos com sangue, fezes enegrecidas, dor abdominal intensa súbita ou dificuldade para engolir alimentos."
      }
    ],
    "historicoInicial": [
      {
        "data": "25/08/2025",
        "tipo": "Consulta",
        "resumo": "Endoscopia sem esofagite erosiva; transaminases elevadas por esteatose grau II.",
        "destaques": [
          "TGP 64 U/L",
          "Iniciado plano alimentar e atividade física"
        ]
      },
      {
        "data": "19/01/2026",
        "tipo": "Retorno",
        "resumo": "Redução de 3,6 kg e melhora expressiva do refluxo; iniciado desmame de IBP.",
        "destaques": [
          "Azia 5 -> 2 ep/sem",
          "Queda de Gama-GT"
        ]
      },
      {
        "data": "17/08/2026",
        "tipo": "Kit Enviado",
        "resumo": "Assintomático para DRGE e enzimas hepáticas quase normalizadas.",
        "destaques": [
          "TGO 36 / GGT 61",
          "Peso -6,2 kg em 12 meses"
        ]
      }
    ],
    "pacientes": [
      {
        "id": "gastroenterologia_pac_1",
        "nome": "Cláudio Roberto Mendes",
        "sexo": "M",
        "dataNascimento": "30/04/1974",
        "endereco": "Rua Peixoto Gomide, 1020, apto 84 — Jardim Paulista, São Paulo/SP",
        "escolaOuOcupacao": "Diretor de Operações",
        "atividades": "Caminhada 3x/semana",
        "ultimaConsulta": "17/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Doença do refluxo gastroesofágico (DRGE) e esteatose hepática",
          "medicamentos": [
            "Esomeprazol 20 mg em jejum (em desmame)"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "DRGE não erosiva",
            "Esteatose hepática grau II"
          ],
          "especificas": {
            "gastro_alarme": "Azia leve após excessos",
            "gastro_habito": "Hábito regular",
            "gastro_alcool": "Não consome / ocasional leve",
            "gastro_refluxo": "Tomando em dias alternados sem azia noturna; evita café forte e frituras à noite."
          }
        }
      },
      {
        "id": "gast_pac_2",
        "nome": "Adriana Souza Mello",
        "sexo": "F",
        "dataNascimento": "18/10/1987",
        "endereco": "Rua João Moura, 740, apto 36 — Pinheiros, São Paulo/SP",
        "escolaOuOcupacao": "Nutricionista",
        "atividades": "Yoga 3x/semana e corrida",
        "ultimaConsulta": "16/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Acompanhamento de síndrome do intestino irritável",
          "medicamentos": [
            "Psyllium 5 g/dia"
          ],
          "alergias": [
            "Intolerância à lactose"
          ],
          "condicoesCronicas": [
            "Síndrome do intestino irritável"
          ],
          "especificas": {
            "gastro_alarme": "Não",
            "gastro_habito": "Hábito regular",
            "gastro_alcool": "Não consome / ocasional leve",
            "gastro_refluxo": "Tomando em dias alternados sem azia noturna; evita café forte e frituras à noite."
          }
        }
      },
      {
        "id": "gast_pac_3",
        "nome": "Osvaldo Nunes Teixeira",
        "sexo": "M",
        "dataNascimento": "05/12/1960",
        "endereco": "Rua Maestro Cardim, 860, apto 73 — Bela Vista, São Paulo/SP",
        "escolaOuOcupacao": "Comerciante",
        "atividades": "Caminhada 2x/semana",
        "ultimaConsulta": "28/08/2026",
        "respostasAnteriores": {
          "queixaAnterior": "Controle de doença do refluxo gastroesofágico",
          "medicamentos": [
            "Esomeprazol 20 mg/manhã em jejum"
          ],
          "alergias": [
            "Nenhuma conhecida"
          ],
          "condicoesCronicas": [
            "DRGE não erosiva"
          ],
          "especificas": {
            "gastro_alarme": "Não",
            "gastro_habito": "Hábito regular",
            "gastro_alcool": "Não consome / ocasional leve",
            "gastro_refluxo": "Tomando em dias alternados sem azia noturna; evita café forte e frituras à noite."
          }
        }
      }
    ]
  }
];
