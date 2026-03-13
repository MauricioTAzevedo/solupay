# Arquitetura da Solução

<span style="color:red">Pré-requisitos: <a href="3-Projeto de Interface.md"> Projeto de Interface</a></span>

Definição de como o software é estruturado em termos dos componentes que fazem parte da solução e do ambiente de hospedagem da aplicação.

![Arquitetura da Solução](https://github.com/user-attachments/assets/e06c94e8-5c2a-4395-9612-531e6fb0407a)

## Diagrama de Classes

O diagrama de classes ilustra graficamente como será a estrutura do software, e como cada uma das classes da sua estrutura estarão interligadas. Essas classes servem de modelo para materializar os objetos que executarão na memória.

![Diagrama de Classe](img/diagramaClasse.png)

[Baixar PDF do Diagrama Solupay](https://drive.google.com/uc?export=download&id=1HPTYJNvg4F3D21tU4Eq35EJUpAf6PfQb)

Link do Diagrama aqui [Diagrama de Classe](https://drive.google.com/file/d/1UOgUU91s7IKQQRSxmDKGvpa6ViH1A9eh/view?usp=sharing)

## Documentação do Banco de Dados MongoDB

Este documento descreve a estrutura e o esquema do banco de dados não relacional utilizado por nosso projeto, baseado em MongoDB. O MongoDB é um banco de dados NoSQL que armazena dados em documentos JSON (ou BSON, internamente), permitindo uma estrutura flexível e escalável para armazenar e consultar dados.

## Esquema do Banco de Dados
### Coleção: Usuario
Armazena as informações dos usuários do sistema.

Estrutura do Documento

```Json
{
    "_id": "ObjectId('5f7e1bbf9b2a4f1a9c38b9a1')",
    "name": "John Doe",
    "email": "john.doe@example.com",
    "passwordHash": "hash_da_senha",
    "roles": ["admin", "user"],
    "createdAt": "2024-08-29T10:00:00Z",
    "updatedAt": "2024-08-29T12:00:00Z"
}
```
#### Descrição dos Campos

* _id: Identificador único do usuário gerado automaticamente pelo MongoDB.
* name: Nome completo do usuário.
* email: Endereço de e-mail do usuário (único e indexado).
* passwordHash: Hash da senha do usuário gerado pelo bcrypt.
* roles: Array de funções ou permissões atribuídas ao usuário (ex.: admin, user).
* createdAt: Data de criação do usuário no sistema.
* updatedAt: Data da última atualização dos dados do usuário.

### Coleção: Objetivo
Armazena os objetivos financeiros dos usuários, incluindo progresso, metas e datas de término.

#### Estrutura do Documento
```json
{
  "_id": "68e6d7875512e18b7ab545bc",
  "_idUsuario": "68ddc2d5995e89fdf2c25565",
  "tituloObj": "Comprar novos equipamentos de estética",
  "valorAtual": 500,
  "valorAlvo": 2000,
  "dataTerminoObj": "2025-12-31T00:00:00.000+00:00",
  "objAlcancado": false,
  "criadoEm": "2025-10-08T21:28:39.009+00:00",
  "__v": 0
}
```
#### Descrição dos Campos

* _id: Identificador único do objetivo gerado automaticamente pelo MongoDB.
* _idUsuario: Referência ao usuário que criou o objetivo.
* tituloObj: Título ou descrição do objetivo.
* valorAtual: Valor acumulado ou progresso atual em direção à meta.
* valorAlvo: Valor total que se pretende alcançar com o objetivo.
* dataTerminoObj: Data limite para alcançar o objetivo.
* objAlcancado: Booleano indicando se o objetivo foi alcançado (true) ou não (false).
* criadoEm: Data de criação do objetivo no sistema.
* __v: Versionamento interno do MongoDB.

### Coleção: ContaBancaria
Permite que usuário cadstre suas contas bancárias para fins analíticos.

Estrutura do Documento

```Json
{
    "_id":{"$oid":"68d46cb61e1f3a9f6e755f29"},
    "_idUsuario":{"$oid":"68cddf7d26d02b50d78f4dff"},
    "tipoConta":{"$numberInt":"0"},
    "banco":"NuBank",
    "status":"ativa",
    "createdAt":{"$date":{"$numberLong":"1758751926047"}},
    "updatedAt":{"$date":{"$numberLong":"1758751994084"}},
    "_ct":{"$binary":{"base64":"YVMLmLfHiFkwOCRso6XzX0MP9RORk5nuAtj71l5Vz+G6AUIO7d+95Wn2x58kJVhzP9vvNhfbf307TkRNIDmV75w=", "subType":"00"}},
    "_ac":{"$binary":{"base64":"YeNqJfFSiyAWV2P+0POmwDjGcPfdqJcpUcK+KT21Mro8WyJfaWQiLCJfY3QiXQ==","subType":"00"}},
    "__v":{"$numberInt":"0"}
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único da conta gerado automaticamente pelo MongoDB.
> - <strong>_idUsuario:</strong> Idetificador do usuário que cadastrou a conta.
> - <strong>tipoConta:</strong> Tipo da conta ex.: 0 - Corrente, 1 - Poupança.
> - <strong>banco:</strong> Nome da instituição financeira ou banco. 
> - <strong>status:</strong> Status da conta ex.: Ativa, Inativa, Bloqueada.
> - <strong>createdAt:</strong> Data em que o cadastro foi realizado. 
> - <strong>updatedAt:</strong> Data em que o cadastro foi atualizado.
> - <strong>_ct:</strong> Chave de criptografia do saldo.
> - <strong>_ac:</strong> Chave de criptografia do saldo.
> - <strong>__v</strong> Versionamento criado automaticamennte pelo MongoDB.


### Coleção: Categoria
Categoriza e tipifica Despesas e Receitas.

Estrutura do Documento

```Json
{
    "_id": "ObjectId('68c94416fc9e8c800fa3ae5e')",
    "_tipoCategoria": "salario",
    "_nomeCategoria ": "Renda fixa"
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único da categoria gerado automaticamente pelo MongoDB.
> - <strong>_tipoCategoria:</strong> tipo de receita que esta sendo usada.
> - <strong>_nomeCategoria:</strong> nome da renda que esta sendo usada.


### Coleção: Investimento
Armazena as informações sobre investimentos realizados pelos usuários.

Estrutura do Documento

```Json
{
  "_id": {
    "$oid": "68dc80daace20d80292359bc"
  },
  "_idUsuario": {
    "$oid": "68cddf7d26d02b50d78f4dff"
  },
  "_idContaBancaria": {
    "$oid": "68dc6452e0f538478597edd1"
  },
  "_tipoInvestimento": "CDB",
  "_valor": {
    "$numberDecimal": "5000"
  },
  "_dataVencimento": {
    "$date": "2026-01-01T00:00:00.000Z"
  },
  "_rendimento": {
    "$numberDecimal": "12.5"
  },
  "_status": "Ativo",
  "_dataInicio": {
    "$date": "2025-10-01T01:16:10.881Z"
  },
  "createdAt": {
    "$date": "2025-10-01T01:16:10.884Z"
  },
  "updatedAt": {
    "$date": "2025-10-01T01:16:10.884Z"
  },
  "__v": 0
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único do investimento gerado automaticamente pelo MongoDB.
> - <strong>_idUsuario:</strong> Identificador do usuário que realizou o investimento.
> - <strong>_idContaBancaria:</strong> Identificador da conta bancária associada ao investimento.
> - <strong>_tipoInvestimento:</strong> Tipo de investimento, ex.: CDB.
> - <strong>_valor:</strong> Valor investido.
> - <strong>_dataVencimento:</strong> Data de vencimento do investimento.
> - <strong>_rendimento:</strong> Taxa de rendimento do investimento.
> - <strong>_status:</strong> Status do investimento, ex.: Ativo.
> - <strong>_dataInicio:</strong> Data de início do investimento.
> - <strong>createdAt:</strong> Data em que o investimento foi criado no sistema.
> - <strong>updatedAt:</strong> Data em que o investimento foi atualizado no sistema.
> - <strong>__v:</strong> Versionamento criado automaticamente pelo MongoDB.


### Coleção: Grupo
Armazena as informações sobre grupos de usuários para controle compartilhado de finanças.

Estrutura do Documento

```Json
{
  "_id": {
    "$oid": "68c5e8e967265fe71a1418c3"
  },
  "_nomeGrupo": "Familia Financeira",
  "_membros": [
    {
      "$oid": "68c5e913882889d31a8afc8f"
    },
    {
      "$oid": "68c5ead567265fe71a1418c2"
    }
  ],
  "_dataCriacao": {
    "$date": "2025-01-01T00:00:00.000Z"
  },
  "_descricao": "Grupo para controle de despesas familiares",
  "_permissoes": {
    "admin": {
      "$oid": "68c5e913882889d31a8afc8f"
    },
    "visualizacao": true,
    "edicao": false
  }
}
```

#### Descrição dos Campos
> - <strong>_id:</strong> Identificador único do grupo gerado automaticamente pelo MongoDB.
> - <strong>_nomeGrupo:</strong> Nome do grupo.
> - <strong>_membros:</strong> Array de identificadores dos membros do grupo.
> - <strong>_dataCriacao:</strong> Data de criação do grupo.
> - <strong>_descricao:</strong> Descrição do propósito do grupo.
> - <strong>_permissoes:</strong> Objeto contendo permissões, incluindo o admin (ID do administrador), visualizacao (booleano para permissão de visualização) e edicao (booleano para permissão de edição).

### Coleção: Receita 
Armazena as informações sobre grupos de receitas 

Estrutura do Documento

```Json
{
  "_id": "ObjectId('...')",
  "_idUsuario": "ObjectId('...')",
  "_idContaBancaria": "ObjectId('...')",
  "_categoria": "ObjectId('...')",
  "_valorTransacao": 1200,
  "_tipo": "RECEITA",
  "_dataTransacao": "2025-09-16T00:00:00.000Z",
  "_bancoOrigem": "",
  "_bancoDestino": ""
}
```

### Descrição dos Campos

> - <strong>_id:</strong> Identificador único da receita gerado automaticamente pelo MongoDB.
> - <strong>_idUsuario:</strong> Referência ao usuário da receita. 
> - <strong>_idCategoria:</strong>Referência à categoria (ex.: salário, bônus). 
> - <strong>_idContaBancaria:</strong>Referência à conta bancária onde o valor entra. 
> - <strong>valorReceita:</strong>Valor numérico da receita (aceita decimal). 
> - <strong>dataReceita:</strong>Data/hora do registro da receita.

### Coleção: Transação
Armazena as informações sobre grupos de transações para controle de moviemntações financeiras.

Estrutura do Documento

```Json
{
  "_id": "ObjectId('...')",
  "_idUsuario": "ObjectId('...')",
  "_idContaBancaria": "ObjectId('...')",
  "_categoria": "ObjectId('...')",
  "_valorTransacao": 1200,
  "_tipo": "RECEITA",
  "_dataTransacao": "2025-09-16T00:00:00.000Z",
  "_bancoOrigem": "",
  "_bancoDestino": ""
}
```
### Descrição dos Campos

> - <strong>_id:</strong> Identificador único da transação gerado automaticamente pelo MongoDB.
> - <strong>_idUsuario:</strong> Referência ao usuário da transação. 
> - <strong>_idContaBancaria:</strong> Referência à conta bancária a ser movimentada. 
> - <strong>_categoria:</strong> Referência à categoria usada na transação (ex.: salário, alimentação). 
> - <strong>_valorTransacao:</strong> Valor numérico da transação.
> - <strong>_tipo:</strong> Tipo da transação. Valores aceitos: "RECEITA".
> - <strong>_dataTransacao:</strong> Data/hora da transação. 
> - <strong>_bancoOrigem: </strong> Identificação do banco de origem.
> - <strong>_bancoDestino:</strong> Identificação do banco de destino.

### Coleção: Despesa
Armazena informações de registro despesas vinculadas a usuário.

Exemplo de documento

```Json
{
  "_id": "68ed911c1e97c7e0bfce9cb6",
  "_idUsuario": "68e9994f819ea5b3fb4dcc56",
  "_idCategoria": "64a3f1b2c3d4e5f6a7b8d0e1",
  "_idContaBancaria": "68ea6948819ea5b3fb4dcc5e",
  "status": "pendente",
  "valordespesa": 200.5,
  "datadespesa": "2025-10-11T14:30:00.000Z",
  "dataVendespesa": "2025-10-13T23:54:04.594Z",
  "createdAt": "2025-10-13T23:54:04.595Z",
  "updatedAt": "2025-10-13T23:54:04.595Z",
  "__v": 0
}
```

#### Descrição dos Campos

> - <strong>_id:</strong> Identificador único da despesa gerado automaticamente pelo MongoDB.
> - <strong>_idUsuario:</strong> Referência ao usuário que cadastrou a despesa.
> - <strong>descricao:</strong> Descrição da despesa (ex.: "Conta de luz", "Supermercado").
> - <strong>valor:</strong> Valor monetário da despesa.
> - <strong>categoria:</strong> Tipo ou classificação da despesa (ex.: Alimentação, Transporte, Residencial).
> - <strong>dataDespesa:</strong> Data em que a despesa foi realizada.
> - <strong>status:</strong> Situação da despesa (ex.: pago, pendente).
> - <strong>createdAt:</strong> Data em que a despesa foi registrada.
> - <strong>updatedAt:</strong> Data da última atualização da despesa.


### Coleção: Usuario (login / auth)
Armazenar credenciais do usuário e dados básicos.

Exemplo de documento

```Json
{
  "_id": "ObjectId('...')",
  "nome": "teste",
  "email": "teste@gmail.com",
  "senha": "$2b$10$...",         
  "criadoEm": "2025-10-02T00:09:57.287Z",
  "__v": 0
}
```

#### Descrição dos Campos

> - <strong>_id:</strong> Identificador único do usuário gerado automaticamente pelo MongoDB.
> - <strong>nome:</strong> Nome completo do usuário.
> - <strong>email:</strong> Endereço de e-mail usado para login (único e indexado).
> - <strong>senhaHash:</strong> Hash da senha gerado pelo bcrypt (a senha nunca deve ser salva em texto puro).
> - <strong>role:</strong> Nível de acesso do usuário (exemplo: user, admin).
> - <strong>isAtivo:</strong> Indica se o usuário está ativo no sistema.
> - <strong>createdAt:</strong> Data em que o cadastro foi realizado.
> - <strong>updatedAt:</strong> Data da última atualização do registro.

### Boas Práticas

Validação de Dados: Implementar validação de esquema e restrições na aplicação para garantir a consistência dos dados.

Monitoramento e Logs: Utilize ferramentas de monitoramento e logging para acompanhar a saúde do banco de dados e diagnosticar problemas.

Escalabilidade: Considere estratégias de sharding e replicação para lidar com crescimento do banco de dados e alta disponibilidade.

## Tecnologias Utilizadas

Descreva aqui qual(is) tecnologias você vai usar para resolver o seu problema, ou seja, implementar a sua solução. Liste todas as tecnologias envolvidas, linguagens a serem utilizadas, serviços web, frameworks, bibliotecas, IDEs de desenvolvimento, e ferramentas.

Apresente também uma figura explicando como as tecnologias estão relacionadas ou como uma interação do usuário com o sistema vai ser conduzida, por onde ela passa até retornar uma resposta ao usuário.



### **Frontend**
| Tecnologia | Finalidade |
|------------|------------|
| **React.js** | Construção da interface interativa e responsiva |
| **Chart.js / Recharts** | Visualização de gráficos financeiros |
| **Tailwind CSS** | Estilização rápida e consistente da interface |

### **Backend**
| Tecnologia | Finalidade |
|------------|------------|
| **Node.js** | Ambiente de execução do JavaScript no servidor |
| **Express.js** | Framework para criação de rotas e APIs REST |

### **Banco de Dados**
| Tecnologia | Finalidade |
|------------|------------|
| **MongoDB** | Armazenamento dos dados financeiros de forma flexível e escalável |

### **Serviços e Ferramentas**
| Tecnologia | Finalidade |
|------------|------------|
| **JWT (JSON Web Tokens)** | Autenticação e gerenciamento seguro de usuários |
| **Git e GitHub** | Versionamento e colaboração |
| **Visual Studio Code** | IDE de desenvolvimento |
| **Postman** | Testes de API |

---

🔄 Fluxo de Interação do Usuário


#### [Exemplo 1, +geral]
![Exemplo de interação do usuário](img/documentation/fluxoUsuario.png)


#### [Exemplo 2, inserção de dados até o gráfico]
![Exemplo de interação do usuário](img/documentation/FluxodeInteracaodoUsuario.jpg)


## Hospedagem

Explique como a hospedagem e o lançamento da plataforma foi feita.

> **Links Úteis**:
>
> - [Website com GitHub Pages](https://pages.github.com/)
> - [Programação colaborativa com Repl.it](https://repl.it/)
> - [Getting Started with Heroku](https://devcenter.heroku.com/start)
> - [Publicando Seu Site No Heroku](http://pythonclub.com.br/publicando-seu-hello-world-no-heroku.html)

## Qualidade de Software

A norma internacional ISO/IEC 25010, que é uma atualização da ISO/IEC 9126, define oito características e 30 subcaracterísticas de qualidade para produtos de software. Com base nessas características, nossa equipe selecionou as seguintes sub-características para nortear o desenvolvimento do Solupay:

## 1. Funcionalidade

### Sub-características:
- **Completude Funcional**
- **Exatidão Funcional**

### Justificativa:
Para um sistema de gestão financeira como o Solupay, é fundamental que todas as funcionalidades essenciais (registro de transações, análise de gastos, metas financeiras) estejam completamente implementadas e funcionando com precisão, pois erros podem levar a decisões financeiras equivocadas.

### Métricas:
| Métrica | Meta | Método de Verificação |
|---------|------|----------------------|
| Percentual de requisitos funcionais implementados | 100% para prioridade ALTA | Análise de checklist de requisitos |
| Taxa de erro nas operações financeiras | < 0,1% | Testes automatizados e monitoramento |
| Número de defeitos críticos encontrados em testes | 0 | Relatórios de testes sistemáticos |

## 2. Usabilidade

### Sub-características:
- **Capacidade de Aprendizagem**
- **Operabilidade**

### Justificativa:
Considerando o público diversificado (desde adolescentes até microempreendedores), a interface deve ser intuitiva e acessível, permitindo que usuários com diferentes níveis de habilidade tecnológica possam utilizar o sistema sem dificuldades.

### Métricas:
| Métrica | Meta | Método de Verificação |
|---------|------|----------------------|
| Tempo médio para realizar tarefas principais | < 30 segundos (registrar transação) | Testes de usabilidade com usuários |
| Índice de satisfação do usuário | > 4 em escala de 1-5 | Pesquisas de satisfação periódicas |
| Redução de erros de entrada de dados | 60% após o primeiro uso | Análise de logs de interação |

## 3. Desempenho

### Sub-características:
- **Tempo de Resposta**
- **Utilização de Recursos**

### Justificativa:
O monitoramento em tempo real das finanças requer respostas rápidas do sistema, especialmente para geração de relatórios e gráficos, garantindo uma experiência fluida mesmo em dispositivos móveis com recursos limitados.

### Métricas:
| Métrica | Meta | Método de Verificação |
|---------|------|----------------------|
| Tempo de resposta P95 para APIs | < 500ms | Monitoramento contínuo de performance |
| Tempo de carregamento de relatórios | < 2 segundos | Testes de carga e performance |
| Uso de CPU/memória em dispositivos móveis | < 20% do disponível | Análise de performance em dispositivos reais |

## 4. Confiabilidade

### Sub-características:
- **Disponibilidade**
- **Tolerância a Falhas**

### Justificativa:
Dados financeiros são críticos e os usuários precisam confiar que terão acesso às suas informações a qualquer momento, mesmo em condições de instabilidade de rede ou outros problemas técnicos.

### Métricas:
| Métrica | Meta | Método de Verificação |
|---------|------|----------------------|
| Taxa de disponibilidade do sistema | 99,9% | Monitoramento de uptime |
| MTBF (Mean Time Between Failures) | > 720 horas | Registros de incidentes |
| MTTR (Mean Time To Repair) | < 1 hora | Análise de tempos de resolução |

## 5. Segurança

### Sub-características:
- **Confidencialidade**
- **Integridade**

### Justificativa:
O Solupay lida com informações financeiras sensíveis que exigem proteção rigorosa contra acessos não autorizados e manipulação indevida, conforme exigido pela LGPD.

### Métricas:
| Métrica | Meta | Método de Verificação |
|---------|------|----------------------|
| Número de incidentes de segurança | 0 | Monitoramento de segurança |
| Tempo para aplicar patches de segurança | < 24 horas para críticas | Registros de atualizações |
| Resultados de testes de penetração | 100% das vulnerabilidades críticas resolvidas | Testes de segurança regulares |

## 6. Manutenibilidade

### Sub-características:
- **Modularidade**
- **Reusabilidade**

### Justificativa:
Como o Solupay deve evoluir com novas funcionalidades e integrações, uma arquitetura bem estruturada e código maintainable são essenciais para permitir atualizações frequentes sem introduzir regressões.

### Métricas:
| Métrica | Meta | Método de Verificação |
|---------|------|----------------------|
| Índice de cobertura de testes | > 80% | Relatórios de cobertura de testes |
| Complexidade ciclomática média | < 15 por função | Análise estática de código |
| Tempo médio para implementar novas funcionalidades | Redução de 20% após 6 meses | Medição de velocidade de desenvolvimento |

## 7. Compatibilidade

### Sub-características:
- **Coexistência**
- **Interoperabilidade**

### Justificativa:
O Solupay precisa integrar-se com sistemas bancários e possivelmente outras aplicações financeiras, exigindo compatibilidade com APIs e formatos de dados padrão do setor.

### Métricas:
| Métrica | Meta | Método de Verificação |
|---------|------|----------------------|
| Número de integrações bem-sucedidas | Conforme planejado | Testes de integração |
| Taxa de sucesso na importação/exportação de dados | > 99% | Monitoramento de operações |
| Tempo para estabelecer novas integrações | < 2 semanas por integração | Medição de tempo de desenvolvimento |

A equipe realizará revisões periódicas dessas métricas para garantir que o produto está atendendo aos padrões de qualidade estabelecidos e fará ajustes no processo quando necessário.
