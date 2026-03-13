# Testes de Sistema no Backend

## O que são Testes de Sistema?

Testes de sistema são testes automatizados que verificam o comportamento completo de um sistema, validando que ele funciona conforme esperado em um ambiente real ou próximo do real. Eles englobam a verificação de todas as funcionalidades do sistema, desde a interface do usuário até a integração com bancos de dados, APIs externas e outros serviços.

## Por que são Importantes?

Testes de sistema ajudam a:

- Garantir que o sistema como um todo atende aos requisitos especificados.
- Identificar problemas que surgem em interações complexas entre componentes.
- Validar a funcionalidade completa em um ambiente que simula o uso real.
- Garantir que as mudanças no código não causem regressões em áreas não diretamente relacionadas.

## Configuração do Ambiente

### 1. Estrutura do Projeto

```
src/
├── api/                          # BFF (Backend For Frontend)
│   ├── config/
│   │   ├── axiosClient.js        # Cliente HTTP Backend01
│   │   └── axiosClient02.js      # Cliente HTTP Backend02
│   ├── controllers/
│   ├── middleware/
│   │   └── authMiddleware.js
│   ├── routes/
│   └── server.js
│
├── backend01/                    # Contas Bancárias
│   ├── src/
│   └── tests/                    # Testes unitários
│
├── backend02/                    # Relatórios e Dashboards
│   ├── src/
│   │   └── services/
│   │       └── ModelService.js
│   └── tests/                    # Testes unitários
│
├── tests-system/                 # Testes de Sistema
│   ├── api/                      # Testes BFF
│   │   ├── bff_contas.test.js
│   │   ├── bff_dashboards.test.js
│   │   ├── bff_indicadores.test.js
│   │   └── bff_relatorios.test.js
│   └── backend02/                # Testes Backend02
│       └── relatorios.test.js
│
├── jest.system.config.js
├── jest.setup.js
└── package.json
```

### 2. Dependências

```bash
npm install --save-dev jest @jest/globals supertest mongodb-memory-server cross-env
```

**Dependências principais:**
- `jest` - Framework de testes
- `@jest/globals` - APIs globais do Jest
- `supertest` - Testes de APIs HTTP
- `mongodb-memory-server` - MongoDB em memória
- `cross-env` - Variáveis de ambiente multiplataforma

### 3. Configuração Jest (`jest.system.config.js`)

```javascript
export default {
  testEnvironment: 'node',
  transform: {},
  extensionsToTreatAsEsm: ['.js'],
  testMatch: ['**/tests-system/**/*.test.js'],
  collectCoverageFrom: ['src/api/**/*.js', 'src/backend02/**/*.js'],
  coverageDirectory: 'coverage-system',
  verbose: true,
};
```

### 4. Scripts NPM (`package.json`)

```json
{
  "scripts": {
    "test:system": "cross-env NODE_OPTIONS=--experimental-vm-modules NODE_ENV=test jest --config jest.system.config.js",
    "test:system:watch": "npm run test:system -- --watch",
    "test:system:coverage": "npm run test:system -- --coverage"
  }
}
```

### 5. Executar Testes

```bash
# Todos os testes
npm run test:system

# Teste específico
npm run test:system -- tests-system/api/bff_contas.test.js

# Com cobertura
npm run test:system:coverage
```

## Registros de Testes de Sistema

### Módulo: Contas Bancárias - Backend01

#### Descrição 

O Backend de Contas Bancárias é responsável por:

- Criar contas bancárias associadas a um usuário;
- Listar contas existentes;
- Atualizar saldo (adição e subtração);
- Inativar contas (com ou sem transferência obrigatória);
- Garantir integridade dos dados ao manipular saldos e status;

Os testes verificam o comportamento do módulo utilizando:

- MongoMemoryServer (banco em memória)
- Supertest para requisições HTTP reais
- Mongoose para manipulação dos modelos

#### Comportamento Esperado 

- Criar contas corretamente;
- Listar apenas contas pertencentes ao usuário autenticado;
- Atualizar saldos com precisão (adição e subtração);
- Impedir inativação de conta com saldo sem transferência;
- Transferir saldo corretamente entre contas;
- Inativar contas e garantir status "inativa" ao final;
- Retornar mensagens de erro apropriadas.

#### Cenários de Teste
| ID     | Cenário                                               | Entrada                                                              | Condição                   | Saída Esperada                                                                           |
| ------ | ----------------------------------------------------- | -------------------------------------------------------------------- | -------------------------- | ---------------------------------------------------------------------------------------- |
| SBC-01 | Criar conta bancária                                  | `POST /api/contas` com `{ banco, tipoConta, saldo }`                 | Dados válidos              | Status `201`, conta criada, campos retornados corretamente                               |
| SBC-02 | Listar contas do usuário                              | `GET /api/contas` com header `x-user-id`                             | Existem contas cadastradas | Lista com as contas do usuário, tamanho e campos corretos                                |
| SBC-03 | Atualizar saldo — Adição                              | `PATCH /api/contas/saldo/:id` com `{ operacao: 'adicao', valor }`    | Conta existente            | Retornar saldo atualizado (soma)                                                         |
| SBC-04 | Atualizar saldo — Subtração                           | `PATCH /api/contas/saldo/:id` com `{ operacao: 'subtracao', valor }` | Conta existente            | Retornar saldo atualizado (subtração)                                                    |
| SBC-05 | Inativar conta sem saldo                              | `DELETE /api/contas/:id`                                             | Saldo = 0                  | Conta inativada com `status: "inativa"`                                                  |
| SBC-06 | Inativar conta com transferência                      | `DELETE /api/contas/:id` com `{ idContaDestino }`                    | Conta origem tem saldo     | Transferência concluída, conta origem zerada e inativada, destino com saldo atualizado   |
| SBC-07 | Erro ao inativar conta com saldo sem informar destino | `DELETE /api/contas/:id`                                             | Saldo > 0 e sem destino    | Status `400`, mensagem: `"É necessário informar uma conta para transferência do saldo!"` |

#### Evidências
<img width="460" height="213" alt="image" src="https://github.com/user-attachments/assets/2dc260ba-4ff5-4aa9-95af-005a6997ef2c" />

---

### Módulo: Indicadores — Backend02

#### Descrição

O módulo Indicadores do Backend02 é responsável por consolidar, processar e retornar informações financeiras resumidas do usuário autenticado, incluindo:

- Receitas
- Despesas 
- Contas bancárias 
- Total Geral 

O módulo integra:

- MongoDB (via Mongoose) — para consultar receitas, despesas, objetivos e contas bancárias;
- Express — para expor a rota /api/indicadores/:userId;
- MongoMemoryServer — garantindo banco isolado para os testes;
- Supertest — executando requisições HTTP reais contra a rota de indicadores;

#### Comportamento Esperado

O módulo deve:

- Calcular corretamente totalReceitas com base no mês e ano informados;
- Somar apenas despesas com status "pendente";
- Somar todos os saldos das contas bancárias, independentemente do status;
- Somar valores de objetivos concluídos;
- Calcular o totalGeral;
- Aceitar userId como string ou ObjectId;
- Filtrar dados por ano e mes, caindo no período atual se não forem fornecidos;
- Retornar indicadores zerados quando não houver dados;
- Tratar valores inválidos ou faltantes com segurança.

#### Cenários de Teste
| ID     | Cenário                                             | Entrada                                        | Condição                               | Saída Esperada                                  |
| ------ | --------------------------------------------------- | ---------------------------------------------- | -------------------------------------- | ----------------------------------------------- |
| IND-01 | Calcular indicadores básicos                        | `GET /api/indicadores/:userId?ano=YYYY&mes=MM` | Receitas e despesas cadastradas        | Retornar totais corretos de receitas e despesas |
| IND-02 | Ignorar despesas com status ≠ "pendente"            | `GET /api/indicadores/:userId`                 | Despesas com vários status             | Somente despesas pendentes entram no total      |
| IND-03 | Somar saldos de contas bancárias                    | `GET /api/indicadores/:userId`                 | Contas com status ativo e inativo      | Soma total de todas as contas                   |
| IND-04 | Calcular totalGeral corretamente                    | `GET /api/indicadores/:userId`                 | Receitas, despesas, objetivos e contas | `totalGeral` deve resultar do cálculo final     |
| IND-05 | Filtrar dados por período específico                | `GET /api/indicadores/:userId?ano=2024&mes=5`  | Dados dentro e fora do período         | Deve retornar somente dados de maio             |
| IND-06 | Usar período atual quando não informado             | `GET /api/indicadores/:userId`                 | Sem parâmetros de período              | Retornar mês e ano atual                        |
| IND-07 | Erro ao não fornecer userId                         | `GET /api/indicadores/`                        | Rota sem userId                        | Express retorna 404                             |
| IND-08 | Aceitar userId como string ou ObjectId              | `GET /api/indicadores/:userIdString`           | Banco tem dados com ObjectId           | Indicadores retornados corretamente             |
| IND-09 | Indicadores zerados quando não há dados             | `GET /api/indicadores/:userId`                 | Collections vazias                     | Todos os indicadores devem retornar 0           |
| IND-10 | Tratar valores null/undefined sem quebrar o cálculo | `GET /api/indicadores/:userId`                 | Valores inconsistentes                 | Indicadores calculados corretamente             |

#### Evidêcia 
<img width="589" height="335" alt="image" src="https://github.com/user-attachments/assets/5426b0ed-9c8a-4be2-9cc8-121ffe88fcb1" />

---

### Módulo: Dashboards — Backend02

#### Descrição
O módulo de Dashboards do Backend02 é responsável por consolidar, processar e retornar indicadores financeiros relacionados ao usuário autenticado. Ele integra informações de três fontes principais:

- MongoDB (via Mongoose) — Dados de receitas, despesas, categorias e investimentos.
- Backend01 (via fetch HTTP) — Consulta de contas bancárias e saldos.
- Express — Exposição das rotas da API.

Para garantir a confiabilidade do código, os testes utilizam:

- MongoMemoryServer — cria um banco MongoDB totalmente isolado
- Supertest — executa requisições HTTP reais ao Express

#### Comportamento Esperado
O módulo deve ser capaz de:

- Agrupar despesas por categoria, incluindo a categoria "Outros" quando necessário;
- Calcular corretamente a economia mensal (Receitas – Despesas);
- Gerar a evolução de despesas mês a mês;
- Lidar com filtros de período utilizando startDate e endDate;
- Tratar erros de parâmetros ausentes;
- Tratar indisponibilidade do Backend01 de forma adequada;
- Retornar dados estruturados e consistentes.

#### Cenários de Teste
| ID     | Cenário                                                        | Entrada                                                                    | Condição                              | Saída Esperada                                             |
| ------ | -------------------------------------------------------------- | -------------------------------------------------------------------------- | ------------------------------------- | ---------------------------------------------------------- |
| SDB-01 | Agrupar despesas por categoria                                 | `GET /api/dashboards/despesasCategoria/:userId` com período válido         | Categorias e despesas cadastradas     | Lista com categorias e totais corretos                     |
| SDB-02 | Calcular economia mensal                                       | `GET /api/dashboards/economiaMensal/:userId` com período                   | Receitas e despesas cadastradas       | Retornar totais de receitas, despesas e economia           |
| SDB-03 | Evolução das despesas por mês                                  | `GET /api/dashboards/evolucaoDespesas/:userId`                             | Dados distribuídos por meses          | Array ordenado com os totais por mês                       |
| SDB-04 | Buscar contas no Backend01                                     | `GET /api/dashboards/contasSaldo/:userId`                                  | Backend01 responde corretamente       | Lista com contas formatadas e saldo convertido para número |
| SDB-05 | Categorizar como "Outros" despesas sem categoria               | `GET /api/dashboards/despesasCategoria/:userId`                            | Inseridas despesas sem `_idCategoria` | Categoria “Outros” somando todos os valores                |
| SDB-06 | Backend01 indisponível                                         | `GET /api/dashboards/contasSaldo/:userId` com fetch rejeitado              | Erro simulado (Connection refused)    | Status `500`, mensagem de erro `"Erro ao obter contas"`    |
| SDB-07 | Falta de parâmetros obrigatórios                               | `GET /api/dashboards/evolucaoDespesas/:userId` sem `startDate` e `endDate` | Parâmetros ausentes                   | Status `400`, erro indicando parâmetros obrigatórios       |
| SDB-08 | Filtro por período (aceitar somente dados dentro do intervalo) | `GET /api/dashboards/despesasCategoria/:userId` com intervalo restrito     | Há dados dentro e fora do período     | Deve retornar somente os dados do intervalo especificado   |

#### Evidências
<img width="622" height="287" alt="image" src="https://github.com/user-attachments/assets/31df6e98-3ba9-4fde-835e-734b146ab514" />

---

### Módulo: Relatórios — Backend02

#### Descrição
O módulo de Relatórios do Backend02 é responsável por consolidar, processar e retornar análises financeiras detalhadas relacionadas ao usuário autenticado. Ele integra informações de múltiplas fontes de dados:

- MongoDB (via Mongoose) — Dados de receitas, despesas, investimentos, transações, contas bancárias e objetivos.
- Express — Exposição das rotas da API.

Para garantir a confiabilidade do código, os testes utilizam:

- MongoMemoryServer — cria um banco MongoDB totalmente isolado
- Supertest — executa requisições HTTP reais ao Express

#### Comportamento Esperado
O módulo deve ser capaz de:

- Calcular fluxo de caixa consolidando receitas, despesas, investimentos e transações;
- Agrupar saldo por conta bancária individual;
- Determinar status do fluxo financeiro (Positivo/Negativo);
- Ignorar transações do tipo TRANSFERENCIA no cálculo de saldo;
- Avaliar progresso de objetivos financeiros com status (Concluído/Em andamento/Em risco);
- Calcular aporte mensal sugerido para atingir objetivos;
- Computar patrimônio líquido considerando ativos e passivos;
- Lidar com filtros de período utilizando startDate e endDate;
- Aplicar período padrão (ano corrente) quando datas não são fornecidas;
- Tratar erros de parâmetros inválidos ou ausentes.

#### Cenários de Teste

##### Relatório Fluxo de Caixa

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SFC-01  | Calcular fluxo com receitas, despesas e investimentos     | `GET /api/relatorios/fluxo-caixa/:userId` com período válido         | Dados cadastrados em múltiplas collections    | Totais corretos: entradas=6500, saídas=3000, saldo=3500, status=Positivo |
| SFC-02  | Calcular fluxo com transações (RECEITA e DESPESA)         | `GET /api/relatorios/fluxo-caixa/:userId` com transações cadastradas | Transações com tipos RECEITA e DESPESA        | Entradas=3000, saídas=1500, saldo=1500                                |
| SFC-03  | Ignorar transações tipo TRANSFERENCIA                     | `GET /api/relatorios/fluxo-caixa/:userId`                            | Transação TRANSFERENCIA + RECEITA cadastradas | Considerar apenas RECEITA no cálculo, ignorar TRANSFERENCIA          |
| SFC-04  | Agrupar saldo por conta bancária                          | `GET /api/relatorios/fluxo-caixa/:userId`                            | Múltiplas transações em contas diferentes     | Objeto `porContaBancaria` com saldo individual por conta              |
| SFC-05  | Retornar status Negativo                                  | `GET /api/relatorios/fluxo-caixa/:userId`                            | Despesas maiores que receitas                 | `saldoLiquido < 0`, `status="Negativo"`                               |
| SFC-06  | Erro quando userId não fornecido                          | `GET /api/relatorios/fluxo-caixa/`                                   | Rota sem parâmetro userId                     | Status `404` (rota não encontrada)                                    |
| SFC-07  | Erro quando userId é inválido                             | `GET /api/relatorios/fluxo-caixa/invalid-id`                         | userId não é ObjectId válido                  | Status `400`, mensagem contendo "inválido"                            |
| SFC-08  | Usar período padrão quando datas não fornecidas           | `GET /api/relatorios/fluxo-caixa/:userId` sem query params           | Nenhuma data informada                        | `startDate="2025-01-01"`, `endDate="2025-12-31"`                      |

##### Relatório Progresso Objetivos

| ID      | Cenário                                                    | Entrada                                                                   | Condição                                           | Saída Esperada                                                   |
| ------- | ---------------------------------------------------------- | ------------------------------------------------------------------------- | -------------------------------------------------- | ---------------------------------------------------------------- |
| SPO-01  | Marcar objetivo como Concluído                            | `GET /api/relatorios/progresso-objetivos/:userId`                         | `valorAtual >= valorAlvo` (percentual ≥ 100%)      | `status="Concluído"`, `percentualConcluido >= 100`               |
| SPO-02  | Marcar objetivo como Em risco                             | `GET /api/relatorios/progresso-objetivos/:userId`                         | `percentual < 50%` e `mesesRestantes < 3`          | `status="Em risco"`, valores condizentes                         |
| SPO-03  | Calcular aporte sugerido mensal                           | `GET /api/relatorios/progresso-objetivos/:userId`                         | Objetivo com déficit e prazo definido              | `aporteSugeridoMensal = (valorAlvo - valorAtual) / mesesRestantes` |
| SPO-04  | Retornar mensagem quando não há objetivos                 | `GET /api/relatorios/progresso-objetivos/:userId`                         | Nenhum objetivo cadastrado para o usuário          | `mensagem="Nenhum objetivo encontrado"`, `objetivos=[]`          |
| SPO-05  | Calcular percentual médio de conclusão                    | `GET /api/relatorios/progresso-objetivos/:userId`                         | Múltiplos objetivos cadastrados                    | `percentualMedioConclusao` calculado corretamente (média)        |
| SPO-06  | Aceitar userId como string ou ObjectId                    | `GET /api/relatorios/progresso-objetivos/:userId` (string ou ObjectId)    | Objetivo cadastrado com ObjectId                   | Status `200`, dados retornados independente do formato           |

##### Relatório Patrimônio Líquido

| ID      | Cenário                                                    | Entrada                                                               | Condição                                      | Saída Esperada                                                           |
| ------- | ---------------------------------------------------------- | --------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------------------------------------------ |
| SPL-01  | Calcular patrimônio considerando contas, investimentos e despesas | `GET /api/relatorios/patrimonio-liquido/:userId`          | Dados em múltiplas collections                | `patrimonioTotal=16500` (contas + investimentos - despesas pendentes)    |
| SPL-02  | Incluir objetivos alcançados no patrimônio                | `GET /api/relatorios/patrimonio-liquido/:userId`                      | Objetivo com `objAlcancado=true`              | `objetivosAlcancados=3000` incluído no total                             |
| SPL-03  | Calcular percentuais de distribuição                      | `GET /api/relatorios/patrimonio-liquido/:userId`                      | Contas e investimentos cadastrados            | `liquidez="60.00"`, `investimentos="40.00"` (percentuais corretos)       |

#### Evidências
<img width="705" height="494" alt="image" src="https://github.com/user-attachments/assets/43b75279-2555-4354-b8ad-4de4f92bf055" />

---

### Módulo: Contas - API

#### Descrição
O módulo BFF (Backend For Frontend) de Contas atua como uma camada intermediária responsável por fazer proxy das requisições de gerenciamento de contas bancárias entre o frontend e o Backend01. Ele gerencia todas as operações CRUD relacionadas a contas:

- Express — Exposição das rotas da API do BFF.
- Axios — Cliente HTTP para comunicação com o Backend01.
- Autenticação — Valida presença de usuário autenticado e repassa x-user-id via header.
- Proxy com tratamento de erros — Repassa requisições preservando status codes e mensagens de erro do backend.

Para garantir a confiabilidade do código, os testes utilizam:

- Supertest — executa requisições HTTP reais ao Express

#### Comportamento Esperado
O módulo deve ser capaz de:

- Validar autenticação do usuário antes de processar requisições GET;
- Fazer proxy de requisições GET, POST, PATCH e DELETE para o Backend01;
- Enviar header x-user-id nas requisições GET para identificação do usuário;
- Repassar body completo nas requisições POST, PATCH e DELETE;
- Preservar status codes específicos retornados pelo Backend01 (400, 404, 500);
- Retornar mensagens de erro detalhadas do backend nas respostas;
- Tratar erros de rede e indisponibilidade do Backend01;
- Aceitar diferentes formatos de IDs de conta;
- Suportar operações: listar contas, criar conta, atualizar saldo, inativar conta, excluir conta;
- Manter integridade de dados numéricos (valores decimais de saldo).

#### Cenários de Teste

##### Listar Contas (GET)

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBC-01  | Fazer proxy e retornar contas do usuário                  | `GET /api/contas` com usuário autenticado                            | Backend01 retorna lista de contas             | Status `200`, array com 2 contas, header `x-user-id` enviado         |
| SBC-02  | Retornar erro quando usuário não autenticado              | `GET /api/contas` sem req.user                                       | Middleware de autenticação ausente            | Status `401`, mensagem "Usuário não autenticado"                      |
| SBC-03  | Retornar erro quando backend01 falha                      | `GET /api/contas`                                                    | Backend01 retorna erro 500                    | Status `500`, mensagem "Erro ao buscar contas"                        |
| SBC-04  | Enviar x-user-id no header corretamente                   | `GET /api/contas`                                                    | Usuário autenticado                           | Header `x-user-id` contém ID do usuário                               |
| SBC-05  | Retornar array vazio quando usuário não tem contas        | `GET /api/contas`                                                    | Backend01 retorna array vazio                 | Status `200`, array vazio `[]`                                        |

##### Criar Conta (POST)

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBC-06  | Fazer proxy e criar nova conta                            | `POST /api/contas` com dados da conta                                | Backend01 cria conta com sucesso              | Status `201`, objeto com `_id` e dados da conta                       |
| SBC-07  | Retornar erro quando backend01 falha ao criar             | `POST /api/contas` com dados inválidos                               | Backend01 rejeita criação                     | Status `500`, mensagem "Erro ao criar conta"                          |
| SBC-08  | Repassar todos os campos do body corretamente             | `POST /api/contas` com múltiplos campos                              | Body completo com 7 campos                    | Status `201`, todos campos repassados para backend01                  |

##### Atualizar Saldo (PATCH)

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBC-09  | Fazer proxy e atualizar saldo da conta                    | `PATCH /api/contas/saldo/:id` com novo saldo                         | Backend01 atualiza saldo                      | Status `200`, objeto com saldo atualizado                             |
| SBC-10  | Retornar erro quando backend01 falha                      | `PATCH /api/contas/saldo/:id`                                        | Backend01 retorna erro (conta não encontrada) | Status `500`, mensagem "Erro ao atualizar saldo"                      |
| SBC-11  | Funcionar com valores decimais                            | `PATCH /api/contas/saldo/:id` com saldo 1234.56                      | Saldo com 2 casas decimais                    | Status `200`, saldo decimal preservado                                |

##### Inativar Conta (PATCH)

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBC-12  | Fazer proxy e inativar conta                              | `PATCH /api/contas/:id/inativar`                                     | Backend01 inativa conta                       | Status `200`, objeto com `status="inativa"`                           |
| SBC-13  | Retornar erro 400 quando conta já está inativa            | `PATCH /api/contas/:id/inativar`                                     | Backend01 retorna erro 400                    | Status `400`, mensagem "Conta já está inativa"                        |
| SBC-14  | Retornar status correto do backend01                      | `PATCH /api/contas/:id/inativar`                                     | Backend01 retorna 404                         | Status `404`, mensagem "Conta não encontrada"                         |
| SBC-15  | Retornar erro 500 para erros sem response                 | `PATCH /api/contas/:id/inativar`                                     | Erro de rede (sem response)                   | Status `500`, mensagem de erro de rede                                |

##### Excluir Conta (DELETE)

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBC-16  | Fazer proxy e excluir conta                               | `DELETE /api/contas/:id`                                             | Backend01 exclui conta                        | Status `200`, mensagem "excluída com sucesso"                         |
| SBC-17  | Retornar erro quando backend01 falha ao excluir           | `DELETE /api/contas/:id`                                             | Backend01 retorna erro                        | Status `500`, mensagem "Erro ao excluir conta"                        |
| SBC-18  | Enviar body na propriedade data do delete                 | `DELETE /api/contas/:id` com body                                    | Body contém motivo de exclusão                | Body enviado em `{ data: body }`                                      |
| SBC-19  | Funcionar com diferentes IDs                              | `DELETE /api/contas/507f1f77bcf86cd799439099`                        | ID diferente do padrão                        | Status `200`, ID correto enviado ao backend01                         |

#### Evidências
<img width="598" height="562" alt="image" src="https://github.com/user-attachments/assets/163f7c08-8f50-44cb-838d-8948f029b37a" />

---

### Módulo: Indicadores - API

#### Descrição
O módulo BFF (Backend For Frontend) de Indicadores atua como uma camada intermediária responsável por fazer proxy das requisições de indicadores financeiros entre o frontend e o Backend02. Sua função principal é:

- Express — Exposição das rotas da API do BFF.
- Axios — Cliente HTTP para comunicação com o Backend02.
- Proxy transparente — Repassa requisições e respostas entre frontend e backend.

Para garantir a confiabilidade do código, os testes utilizam:

- Supertest — executa requisições HTTP reais ao Express

#### Comportamento Esperado
O módulo deve ser capaz de:

- Fazer proxy de requisições GET para o endpoint de indicadores do Backend02;
- Repassar parâmetros de query (ano, mes, filtros) corretamente;
- Funcionar com ou sem query params (utilizando período atual como padrão);
- Construir URLs com query strings encodadas adequadamente;
- Ignorar parâmetros undefined na query string;
- Preservar integralmente a estrutura de resposta do Backend02;
- Tratar erros de comunicação com o Backend02;
- Retornar mensagens de erro detalhadas quando o backend falha;
- Aceitar diferentes formatos de userId;
- Validar intervalos de meses (1-12);
- Retornar indicadores zerados quando apropriado.

#### Cenários de Teste

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBI-01  | Fazer proxy para backend02 e retornar indicadores         | `GET /api/indicadores/:userId?ano=2024&mes=5`                        | Backend02 responde com sucesso                | Status `200`, dados do backend preservados, indicadores completos     |
| SBI-02  | Funcionar sem query params (período atual)                | `GET /api/indicadores/:userId` sem query params                      | Backend02 calcula período atual               | Status `200`, período calculado pelo backend (mês/ano atual)          |
| SBI-03  | Retornar erro quando backend02 falha                      | `GET /api/indicadores/:userId?ano=2024&mes=5`                        | Backend02 retorna erro/indisponível           | Status `500`, mensagem "Erro ao buscar indicadores", erro detalhado   |
| SBI-04  | Passar apenas ano sem mês                                 | `GET /api/indicadores/:userId?ano=2024`                              | Apenas parâmetro ano informado                | URL chamada contém `ano=2024`, não contém `mes=`                      |
| SBI-05  | Passar apenas mês sem ano                                 | `GET /api/indicadores/:userId?mes=5`                                 | Apenas parâmetro mês informado                | URL chamada contém `mes=5`, não contém `ano=`                         |
| SBI-06  | Fazer encode correto de query params                      | `GET /api/indicadores/:userId?ano=2024&mes=5&filtro=completo`        | Múltiplos parâmetros informados               | URL encodada corretamente com todos os parâmetros                     |
| SBI-07  | Ignorar query params undefined                            | `GET /api/indicadores/:userId?ano=2024&mes=undefined`                | Parâmetro mes é undefined                     | URL contém `ano=2024`, não contém `mes`                               |
| SBI-08  | Retornar indicadores zerados                              | `GET /api/indicadores/:userId?ano=2024&mes=5`                        | Backend retorna todos indicadores = 0         | Status `200`, todos valores zerados (0)                               |
| SBI-09  | Retornar erro detalhado do backend                        | `GET /api/indicadores/:userId`                                       | Backend retorna erro específico               | Status `500`, mensagem e erro específico do backend                   |
| SBI-10  | Funcionar com diferentes formatos de userId               | `GET /api/indicadores/user123abc?ano=2024&mes=5`                     | userId não é ObjectId padrão                  | Status `200`, userId repassado corretamente                           |
| SBI-11  | Preservar estrutura completa da resposta                  | `GET /api/indicadores/:userId?ano=2024&mes=5`                        | Backend retorna dados + metadados             | Status `200`, estrutura completa preservada (usuario, periodo, indicadores, metadados) |
| SBI-12  | Validar meses válidos (1-12)                              | `GET /api/indicadores/:userId?ano=2024&mes=12`                       | Mês no limite superior válido                 | Status `200`, `mes=12` repassado corretamente                         |

#### Evidências
<img width="611" height="365" alt="image" src="https://github.com/user-attachments/assets/649e4922-6ec3-48c9-a688-340ef0e83835" />

---

### Módulo: Dashboards - API
#### Descrição
O módulo BFF (Backend For Frontend) de Dashboards atua como uma camada intermediária responsável por fazer proxy das requisições de dashboards financeiros entre o frontend e o Backend02. Ele gerencia múltiplos endpoints de visualização de dados:

- Express — Exposição das rotas da API do BFF.
- Axios — Cliente HTTP para comunicação com o Backend02.
- Proxy transparente — Repassa requisições e respostas entre frontend e backend.

Para garantir a confiabilidade do código, os testes utilizam:

- Supertest — executa requisições HTTP reais ao Express

#### Comportamento Esperado
O módulo deve ser capaz de:

- Fazer proxy de requisições GET para múltiplos endpoints de dashboards do Backend02;
- Repassar parâmetros de query (startDate, endDate, categoria, filtros) corretamente;
- Funcionar com ou sem query params opcionais;
- Construir URLs com query strings encodadas adequadamente, incluindo caracteres especiais;
- Ignorar parâmetros undefined na query string;
- Preservar integralmente a estrutura de resposta do Backend02 (objetos e arrays);
- Tratar erros de comunicação com o Backend02;
- Retornar mensagens de erro detalhadas quando o backend falha;
- Aceitar diferentes formatos de userId;
- Suportar endpoints: despesasCategoria, economiaMensal, evolucaoDespesas, contasSaldo.

#### Cenários de Teste
##### Despesas por Categoria

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBD-01  | Fazer proxy e retornar despesas por categoria             | `GET /api/dashboards/despesasCategoria/:userId?startDate&endDate`    | Backend02 responde com sucesso                | Status `200`, array de categorias com totais                          |
| SBD-02  | Retornar erro quando backend02 falha                      | `GET /api/dashboards/despesasCategoria/:userId?startDate&endDate`    | Backend02 indisponível                        | Status `500`, mensagem "Erro ao buscar dashboard"                     |
| SBD-03  | Construir query string sem parâmetros                     | `GET /api/dashboards/despesasCategoria/:userId`                      | Nenhum query param informado                  | Status `200`, URL sem query string                                    |

##### Economia Mensal

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBD-04  | Fazer proxy e retornar economia mensal                    | `GET /api/dashboards/economiaMensal/:userId?startDate&endDate`       | Backend02 responde com economia               | Status `200`, objeto com totalReceitas, totalDespesas, economia       |
| SBD-05  | Passar todos os query params incluindo categoria          | `GET /api/dashboards/economiaMensal/:userId` com múltiplos params    | Query com startDate, endDate, categoria       | Status `200`, URL com todos parâmetros encodados corretamente         |

##### Evolução de Despesas

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBD-06  | Fazer proxy e retornar evolução de despesas               | `GET /api/dashboards/evolucaoDespesas/:userId?startDate&endDate`     | Backend02 retorna série temporal              | Status `200`, array com meses (name, value), `length=3`               |

##### Contas por Saldo

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBD-07  | Fazer proxy e retornar contas por saldo                   | `GET /api/dashboards/contasSaldo/:userId`                            | Backend02 retorna lista de contas             | Status `200`, array de contas com nomeConta e saldo                   |
| SBD-08  | Funcionar sem query params                                | `GET /api/dashboards/contasSaldo/:userId`                            | Nenhum query param                            | Status `200`, URL sem query string                                    |

##### Testes Gerais de Proxy

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBD-09  | Fazer encode correto de caracteres especiais              | `GET /api/dashboards/despesasCategoria/:userId` com acentos          | Query com "Alimentação & Bebidas", "Café"     | URL com encode correto: `%C3%A7`, `%C3%A3`                            |
| SBD-10  | Ignorar query params undefined                            | `GET /api/dashboards/despesasCategoria/:userId` com undefined        | startDate definido, endDate undefined         | URL contém startDate, não contém endDate                              |
| SBD-11  | Retornar erro com detalhes do backend02                   | `GET /api/dashboards/economiaMensal/:userId`                         | Backend02 retorna erro específico             | Status `500`, mensagem e erro detalhado do backend                    |
| SBD-12  | Funcionar com userId em diferentes formatos               | `GET /api/dashboards/despesasCategoria/user123`                      | userId como string simples                    | Status `200`, userId repassado corretamente                           |

#### Evidências
<img width="675" height="443" alt="image" src="https://github.com/user-attachments/assets/4719f276-f038-4c83-bd90-96c6d549343e" />

### Módulo: Relatórios - API

#### Descrição
O módulo BFF (Backend For Frontend) de Relatórios atua como uma camada intermediária responsável por fazer proxy das requisições de relatórios financeiros detalhados entre o frontend e o Backend02. Ele gerencia três tipos principais de relatórios analíticos:

- Express — Exposição das rotas da API do BFF.
- Axios — Cliente HTTP para comunicação com o Backend02.
- Proxy transparente — Repassa requisições e respostas entre frontend e backend.

Para garantir a confiabilidade do código, os testes utilizam:

- Supertest — executa requisições HTTP reais ao Express

#### Comportamento Esperado
O módulo deve ser capaz de:

- Fazer proxy de requisições GET para três endpoints de relatórios do Backend02;
- Repassar parâmetros de query (startDate, endDate) corretamente;
- Funcionar com ou sem query params (utilizando período padrão do backend);
- Construir URLs com query strings encodadas adequadamente;
- Preservar integralmente estruturas complexas de resposta (objetos aninhados, arrays);
- Tratar erros de comunicação com o Backend02;
- Retornar mensagens de erro detalhadas quando o backend falha;
- Aceitar diferentes formatos de userId;
- Suportar endpoints: fluxo-caixa, progresso-objetivos, patrimonio-liquido;
- Manter integridade de dados em relatórios com múltiplas camadas de informação.

#### Cenários de Teste
##### Relatório Fluxo de Caixa

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBR-01  | Fazer proxy e retornar fluxo de caixa                     | `GET /api/relatorios/fluxo-caixa/:userId?startDate&endDate`          | Backend02 responde com dados completos        | Status `200`, objeto com totais, componentes, porContaBancaria, status |
| SBR-02  | Funcionar sem query params (período padrão)               | `GET /api/relatorios/fluxo-caixa/:userId`                            | Nenhum parâmetro de período                   | Status `200`, período padrão calculado pelo backend (ano corrente)    |
| SBR-03  | Retornar erro quando backend02 falha                      | `GET /api/relatorios/fluxo-caixa/:userId?startDate&endDate`          | Backend02 indisponível                        | Status `500`, mensagem "Erro ao buscar relatório"                     |

##### Relatório Progresso de Objetivos

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBR-04  | Fazer proxy e retornar progresso de objetivos             | `GET /api/relatorios/progresso-objetivos/:userId?startDate&endDate`  | Backend02 retorna múltiplos objetivos         | Status `200`, array com 3 objetivos, resumoGeral com estatísticas     |
| SBR-05  | Retornar mensagem quando não há objetivos                 | `GET /api/relatorios/progresso-objetivos/:userId?startDate&endDate`  | Backend02 não encontra objetivos              | Status `200`, mensagem "Nenhum objetivo encontrado", array vazio      |

##### Relatório Patrimônio Líquido

| ID      | Cenário                                                    | Entrada                                                              | Condição                                      | Saída Esperada                                                        |
| ------- | ---------------------------------------------------------- | -------------------------------------------------------------------- | --------------------------------------------- | --------------------------------------------------------------------- |
| SBR-06  | Fazer proxy e retornar patrimônio líquido                 | `GET /api/relatorios/patrimonio-liquido/:userId?startDate&endDate`   | Backend02 retorna dados completos             | Status `200`, patrimonioTotal, distribuicao, percentual, evolucaoMeses |
| SBR-07  | Retornar patrimônio zerado quando não há dados            | `GET /api/relatorios/patrimonio-liquido/:userId?startDate&endDate`   | Backend02 não encontra dados financeiros      | Status `200`, todos valores zerados, evolucaoMeses array vazio        |

#### Evidências
<img width="632" height="318" alt="image" src="https://github.com/user-attachments/assets/02076d35-9a6b-4b53-8c1a-c4dc59144a42" />





