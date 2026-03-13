# Testes Unitários no Backend

## O que são Testes Unitários?

Testes unitários são testes automatizados escritos e executados para garantir que pequenas partes individuais do código (unidades) funcionem conforme esperado. No contexto do desenvolvimento backend, isso geralmente significa testar funções, métodos, ou classes de maneira isolada, sem dependências externas como bancos de dados ou serviços web.

## Por que são Importantes?

Testes unitários ajudam a:

- Identificar problemas de maneira precoce no ciclo de desenvolvimento.
- Garantir que o código continue funcionando após alterações (regressões).
- Facilitar o processo de refatoração.
- Melhorar a confiabilidade e a qualidade do software.

## Configuração do Ambiente

Para começar a escrever testes unitários em um projeto backend utilizando C#, siga os passos abaixo:

1. **Instale o .NET SDK**: Certifique-se de ter o [.NET SDK](https://dotnet.microsoft.com/download) instalado.

2. **Crie um projeto de testes**: No terminal, navegue até o diretório do seu projeto e execute o seguinte comando para criar um projeto de testes usando xUnit (um framework popular de testes unitários para .NET):

    ```bash
    dotnet new xunit -o tests
    ```

3. **Adicione uma referência ao seu projeto principal**: No diretório do projeto de testes, adicione uma referência ao seu projeto principal:

    ```bash
    dotnet add reference ../src/MyProject.csproj
    ```

4. **Organize sua estrutura de diretórios**: Uma estrutura comum de projeto é a seguinte:

    ```
    MyProject/
    ├── src/
    │   └── MyProject.cs
    └── tests/
        └── MyProject.Tests.cs
    ```

## Registro de Testes Unitários

### Função: getContas

#### Descrição
Busca todas as contas bancárias com informações do usuário populadas.

#### Comportamento Esperado
- Retorna array de contas com status 200;
- Popula dados do usuário (nome e email);
- Trata erros do banco com status 400.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|---------|---------|----------|----------------|
| GCT-01 | Sucesso com dados | GET /contas | Dados existem no banco | 200 + array de contas |
| GCT-02 | Sem contas | GET /contas | Nenhuma conta cadastrada | 200 + array vazio |
| GCT-03 | Erro no banco | GET /contas | Falha na conexão com BD | 400 + mensagem de erro |

#### Evidêcia

<img width="684" height="185" alt="image" src="https://github.com/user-attachments/assets/642ba8f3-6b1b-4f17-b5db-22366eef4c12" />

---

### Função: createConta

#### Descrição
Cria uma nova conta bancária para um usuário.

#### Comportamento Esperado
- Cria conta com dados válidos e retorna 201;
- Valida campos obrigatórios e retorna 400 se faltarem;
- Trata erros do banco com status 400.

#### Cenários de Teste

| ID     | Cenário                     | Entrada                       | Condição                  | Saída Esperada             |
|--------|-----------------------------|-------------------------------|---------------------------|----------------------------|
| CCT-01 | Criação com sucesso         | POST /contas + dados válidos  | Dados válidos fornecidos  | 201 + conta criada         |
| CCT-02 | Campos obrigatórios faltando| POST /contas + dados incompletos | _idUsuario faltando     | 400 + mensagem de erro     |
| CCT-03 | Erro no banco de dados      | POST /contas + dados válidos  | Falha na persistência     | 400 + mensagem de erro     |

#### Evidência

<img width="479" height="72" alt="image" src="https://github.com/user-attachments/assets/490e9721-73c8-4639-a891-02c203747519" />

---

### Função: updateSaldo

#### Descrição
Atualiza o saldo de uma conta bancária (adição ou subtração).

#### Comportamento Esperado
- Adiciona ou subtrai valor do saldo atual;
- Valida se conta existe e está ativa;
- Converte Decimal128 para operações numéricas;
- Trata operações inválidas e valores não numéricos.

#### Cenários de Teste

| ID     | Cenário                | Entrada                        | Condição                 | Saída Esperada              |
|--------|------------------------|--------------------------------|--------------------------|-----------------------------|
| UST-01 | Operações básicas      | idConta, valores, operações    | Conta ativa              | Saldo atualizado corretamente |
| UST-02 | Validações de estado   | idConta, 50, "adicao"          | Conta inativa/bloqueada  | Erro de estado da conta     |
| UST-03 | Validações de entrada  | idInexistente, 50, "invalida"  | Dados inválidos          | Erro de validação           |
| UST-04 | Casos edge             | idConta, 0/negativos, operações| Valores especiais        | Comportamento esperado      |
| UST-05 | Tratamento de erros    | idConta, 50, "adicao"          | Falha no banco           | Propaga erro                |

#### Evidência

<img width="561" height="111" alt="image" src="https://github.com/user-attachments/assets/2f1d843e-64b3-4dbd-b57c-ff7b35051b69" />

---

### Função: deleteConta

#### Descrição
Inativa uma conta bancária, transferindo saldo positivo para conta destino.

#### Comportamento Esperado
- Inativa conta com saldo zero diretamente;
- Transfere saldo positivo para conta destino antes de inativar;
- Valida existência e status das contas envolvidas;
- Trata erros em operações de transferência.

#### Cenários de Teste

| ID     | Cenário                 | Entrada                        | Condição                          | Saída Esperada                     |
|--------|-------------------------|--------------------------------|-----------------------------------|------------------------------------|
| DCT-01 | Inativação simples      | idConta                        | Conta ativa com saldo zero        | Conta inativada com sucesso        |
| DCT-02 | Transferência com saldo | idConta, idDestino             | Ambas contas ativas, saldo positivo | Saldo transferido + conta inativada |
| DCT-03 | Validações de conta     | idInexistente/idInativa        | Conta inválida                    | Erro específico                    |
| DCT-04 | Validações de destino   | idConta, idDestinoInvalido     | Destino inválido                  | Erro de destino                     |
| DCT-05 | Casos especiais         | idContaBloqueada               | Conta bloqueada                   | Permite inativação                  |
| DCT-06 | Tratamento de erros     | idConta                        | Falha no banco                    | Propaga erro                        |

#### Evidência

<img width="586" height="361" alt="image" src="https://github.com/user-attachments/assets/34d916e4-82f2-47cf-8c28-3fa74fde38d9" />

---

### Endpoint: relatorioFluxoCaixa

Testes de Grupo
Bloco	RFs relacionadas	Responsável pelos testes
# 🧾 Documentação – Despesa Controller

**Requisito:** RFxx – O sistema deve permitir o registro, edição, listagem e exclusão de despesas com débito automático na conta bancária vinculada.  
**Autor:** Vitor Hugo Braga da Silva  

---

## ⚙️ Funções Implementadas e Testadas

- `createDespesa`
- `getDespesas`
- `getDespesaById`
- `updateDespesa`
- `deleteDespesa`
- `getDespesasDoUsuario`
- `getResumoMensal`

---

## 🚀 Função: `createDespesa` (POST `/api/despesa`)

### Descrição
Cria uma nova despesa, debita o valor da conta bancária informada (se houver saldo), e persiste o documento.

### Comportamento esperado
- Valida os campos obrigatórios `_idUsuario`, `_idCategoria`, `_idContaBancaria`, `valordespesa`.
- Recusa criação quando `valordespesa` não é numérico ou ≤ 0.
- Recusa criação quando saldo insuficiente.
- Debita corretamente o saldo da conta (com transação quando disponível).
- Em caso de erro de persistência retorna `400`/`500` conforme tipo.

### 🧪 Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| DSP-C01 | Criação com sucesso | `POST /api/despesa` body válido | Conta tem saldo ≥ valor | `201` + objeto criado; saldo reduzido |
| DSP-C02 | Usuário inválido | `_idUsuario` inválido | Campo ausente/mal formatado | `400` + `{ error: "Usuário inválido" }` |
| DSP-C03 | Categoria inválida | `_idCategoria` inválido | Campo ausente | `400` + `{ error: "_idCategoria / categoria é obrigatório" }` |
| DSP-C04 | Conta inválida | `_idContaBancaria` inválido | Campo ausente | `400` + `{ error: "_idContaBancaria é obrigatório" }` |
| DSP-C05 | Valor inválido | `valordespesa: "abc"` | Valor não numérico | `400` + `{ error: "Valor inválido" }` |
| DSP-C06 | Saldo insuficiente | valor > saldo | Conta encontrada, saldo < valor | `400` + `{ error: "Saldo insuficiente na conta bancária" }` |
| DSP-C07 | Erro DB ao criar | Falha no `Despesa.create` | Erro de persistência | `400/500` + `{ error: "Erro ao criar despesa" }` |
| DSP-C08 | Transação (commit) | Ambiente com transactions | Commit e atualização correta | `201` + conta atualizada |

---

## 📋 Função: `getDespesas` (GET `/api/despesa`)

### Descrição
Lista despesas com paginação e filtros (`usuario`, `categoria`, `status`, `from`, `to`).

### Comportamento esperado
- Retorna lista paginada por `page` e `limit`.
- Aceita filtros (`usuario`, `categoria`, `from`, `to`) convertendo datas.
- Retorna `200` com `{ page, limit, total, items }`.

### 🧪 Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| DSP-L01 | Lista básica | `GET /api/despesa?page=1&limit=20` | Sem filtros | `200` + objeto com `items` e `total` |
| DSP-L02 | Filtros completos | `GET /api/despesa?usuario=...&categoria=...&from=...&to=...` | Filtros válidos | `200` + consulta aplicada |
| DSP-L03 | From apenas | `GET /api/despesa?from=...` | Apenas `from` | `200` + filtro `datadespesa.$gte` |
| DSP-L04 | To apenas | `GET /api/despesa?to=...` | Apenas `to` | `200` + filtro `datadespesa.$lte` |

---

## 🔍 Função: `getDespesaById` (GET `/api/despesa/:id`)

### Descrição
Retorna a despesa pelo ID.

### 🧪 Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| DSP-S01 | ID inválido | `GET /api/despesa/abc` | ID mal formatado | `400` + `{ error: "ID inválido" }` |
| DSP-S02 | Não encontrado | `GET /api/despesa/:id` | Retorno `null` | `404` + `{ error: "Despesa não encontrada" }` |
| DSP-S03 | Sucesso | `GET /api/despesa/:id` | Item encontrado | `200` + objeto despesa |

---

## 🧩 Função: `updateDespesa` (PATCH `/api/despesa/:id`)

### Descrição
Atualiza campos da despesa; se mudar conta ou valor — faz estorno/debito apropriado.

### Comportamento esperado
- Atualiza campos simples (`status`, `datadespesa`).
- Se muda valor ou conta, ajusta saldos (estorna/debita).
- Se saldo insuficiente, responde `400`.

### 🧪 Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| DSP-U01 | Atualização simples | `PATCH /api/despesa/:id` | Sem mudança de conta/valor | `200` + despesa atualizada |
| DSP-U02 | Mudar valor (maior) | Valor ↑ e saldo suficiente | Mesma conta | `200` + débito da diferença |
| DSP-U03 | Mudar valor (menor) | Valor ↓ | Mesma conta | `200` + crédito da diferença |
| DSP-U04 | Trocar conta | `_idContaBancaria` novo | Estorna antiga e debita nova | `200` + saldos atualizados |
| DSP-U05 | Saldo insuficiente | Débito maior que saldo | Falha | `400` + `{ error: "Saldo insuficiente" }` |

---

## 🗑️ Função: `deleteDespesa` (DELETE `/api/despesa/:id`)

### Descrição
Deleta a despesa e estorna o valor para a conta vinculada.

### 🧪 Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| DSP-D01 | Delete sucesso | `DELETE /api/despesa/:id` | Despesa encontrada | `200` + mensagem e saldo estornado |
| DSP-D02 | Despesa não encontrada | ID inexistente | Não encontrado | `404` + `{ error: "Despesa não encontrada" }` |
| DSP-D03 | Erro DB | Falha em find/delete | Erro interno | `500` + `{ error: ... }` |

---

## 👤 Função: `getDespesasDoUsuario` (GET `/api/usuarios/:usuarioId/despesas`)

### Descrição
Lista todas as despesas de um usuário.

### 🧪 Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| DSP-UJ01 | Lista do usuário | Usuário válido |  | `200` + array de despesas |
| DSP-UJ02 | ID inválido | ID mal formatado |  | `400` + `{ error: "ID de usuário inválido" }` |

---

## 📊 Função: `getResumoMensal` (GET `/api/resumo?usuario=...&ano=YYYY&mes=MM`)

### Descrição
Agrupa despesas por mês/ano e retorna total e contagem.

### 🧪 Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| DSP-R01 | Sucesso | `GET /resumo?usuario=...&ano=2025&mes=10` | Dados existentes | `200` + resultado da agregação |
| DSP-R02 | Erro no aggregate | Aggregate rejeita | Erro DB | `500` + `{ error: "Erro ao gerar resumo mensal" }` |

---

## 🧾 Evidência dos Testes

Exemplo de execução dos testes com Jest:
<img width="870" height="228" alt="image" src="https://github.com/user-attachments/assets/d5e3245d-c647-4a54-b245-f70a8ee864fa" />


Test Suites: 1 passed, 1 total
Tests:       7 passed, 7 total
Snapshots:   0 total
Time:        1.234 s

### Endpoint: relatorioFluxoCaixa

#### Descrição
Gera um relatório de fluxo de caixa consolidando receitas, despesas e transações do usuário.
Retorna totais de entradas, saídas e saldo líquido dentro do período informado.

#### Comportamento Esperado
- Soma todas as receitas e transações de entrada como entradas;
- Soma todas as despesas e transações de saída como saídas;
- Calcula o saldo líquido (entradas – saídas);
- Retorna objeto JSON com os totais e status 200.

#### Cenários de Teste

| ID     | Cenário                           | Entrada                                                      | Condição                                | Saída Esperada                                    |
|--------|----------------------------------|--------------------------------------------------------------|----------------------------------------|--------------------------------------------------|
| RFC-01 | Sucesso com dados  | GET /relatorios/fluxo-caixa/:userId                                   | Existem receitas e despesas registradas     | 200 + objeto { totais: { entradas: 600, saidas: 250, saldoLiquido: 350 }, status: "sucesso" } |
| RFC-02 | Sem movimentações          | GET /relatorios/fluxo-caixa/:userId                                   | Nenhuma receita ou despesa registrada           | 200 + objeto { totais: { entradas: 0, saidas: 0, saldoLiquido: 0 } }      |
| RFC-03 | Erro no banco                   | GET /relatorios/fluxo-caixa/:userId                                   | Falha ao buscar modelos                      | 400 + mensagem de erro              |

#### Evidência

<img width="889" height="389" alt="image" src="https://github.com/user-attachments/assets/b971735d-027c-4dd3-8b13-239644d00612" />



### Endpoint: relatorioProgressoObjetivos

#### Descrição
Retorna o progresso dos objetivos financeiros cadastrados pelo usuário, indicando o valor atual acumulado e a meta definida.

#### Comportamento Esperado
- Busca todos os objetivos do usuário;
- Calcula o percentual de progresso com base em valorAtual / valorAlvo;
- Retorna lista de objetivos com título, meta, acumulado e status 200.

#### Cenários de Teste

| ID     | Cenário                           | Entrada                                                      | Condição                                | Saída Esperada                                    |
|--------|----------------------------------|--------------------------------------------------------------|----------------------------------------|--------------------------------------------------|
| RPO-01 | Sucesso com objetivos  | GET /relatorios/progresso-objetivos/:userId                                   | Existem objetivos cadastrados     | 200 + array de objetivos com { titulo, meta, acumulado } |
| RPO-02 | Nenhum objetivo cadastrado          | GET /relatorios/progresso-objetivos/:userId                                   | Banco vazio para o usuário           | 200 + array vazio      |
| RPO-03 | Erro ao buscar dados                  | GET /relatorios/progresso-objetivos/:userId                                  | Falha no ModelService                      | 400 + mensagem de erro              |

#### Evidência

<img width="889" height="389" alt="image" src="https://github.com/user-attachments/assets/ba6101f0-373d-4f67-8d0a-abf321d02998" />



### Endpoint: relatorioPatrimonioLiquido

#### Descrição
Calcula o patrimônio líquido do usuário considerando contas bancárias, investimentos e demais ativos registrados.

#### Comportamento Esperado
- Soma saldos de contas bancárias e valores de investimentos;
- Retorna o patrimônio total, distribuição percentual por tipo de ativo e evolução mensal;
- Envia resposta JSON com status 200.

#### Cenários de Teste

| ID     | Cenário                           | Entrada                                                      | Condição                                | Saída Esperada                                    |
|--------|----------------------------------|--------------------------------------------------------------|----------------------------------------|--------------------------------------------------|
| RPL-01 | Sucesso com dados  | GET /relatorios/patrimonio-liquido/:userId                                  | Existem contas e investimentos cadastrados     | 200 + objeto { patrimonioTotal: 200, distribuicao: [...], percentual: ..., evolucaoMeses: [] } |
| RPL-02 | Sem patrimônio registrado          | GET /relatorios/patrimonio-liquido/:userId                                   | Nenhum dado de conta ou investimento           | 200 + { patrimonioTotal: 0, distribuicao: [], percentual: 0 }      |
| RPL-03 | Erro de busca                  | GET /relatorios/patrimonio-liquido/:userId                                  | Falha ao recuperar modelos                      | 400 + mensagem de erro              |

#### Evidência

<img width="889" height="389" alt="image" src="https://github.com/user-attachments/assets/4a92ef06-4eec-42f2-8bae-7633308ec741" />


### Endpoint: despesasPorCategoria

#### Descrição
Retorna a soma total das despesas agrupadas por categoria para um determinado

#### Comportamento Esperado
- Agrupa as despesas por categoria;
- Soma corretamente os valores dentro de cada grupo;
- Retorna array de objetos no formato { categoria, total };
- Retorna array vazio caso não haja despesas;
- Trata corretamente a ausência de dados.

#### Cenários de Teste

| ID     | Cenário           | Entrada                                          | Condição                     | Saída Esperada                                                                               |
| ------ | ----------------- | ------------------------------------------------ | ---------------------------- | -------------------------------------------------------------------------------------------- |
| DPC-01 | Sucesso com dados | `GET /dashboards/despesas-por-categoria/:userId` | Existem despesas registradas | 200 + `[ { categoria: "Alimentação", total: 150 }, { categoria: "Transporte", total: 30 } ]` |
| DPC-02 | Sem despesas      | `GET /dashboards/despesas-por-categoria/:userId` | Nenhuma despesa cadastrada   | 200 + `[]`                                                                                   |


#### Evidência

<img width="682" height="495" alt="image" src="https://github.com/user-attachments/assets/b7faca26-4d2b-4d7c-abe5-12eb7c649fed" />


### Endpoint: economiaMensal

#### Descrição
Calcula o total de receitas, despesas e o valor da economia mensal (diferença entre as duas).
O objetivo é exibir o quanto o usuário economizou em um determinado período.

#### Comportamento Esperado
- Soma todas as receitas registradas;
- Soma todas as despesas registradas;
- Calcula economia = totalReceitas - totalDespesas;
- Retorna objeto JSON com os valores e status 200.

#### Cenários de Teste

| ID    | Cenário               | Entrada                                   | Condição                                | Saída Esperada                                                    |
| ----- | --------------------- | ----------------------------------------- | --------------------------------------- | ----------------------------------------------------------------- |
| EM-01 | Cálculo correto       | `GET /dashboards/economia-mensal/:userId` | Existem receitas e despesas registradas | 200 + `{ totalReceitas: 500, totalDespesas: 180, economia: 320 }` |
| EM-02 | Sem receitas/despesas | `GET /dashboards/economia-mensal/:userId` | Nenhum dado encontrado                  | 200 + `{ totalReceitas: 0, totalDespesas: 0, economia: 0 }`       |

#### Evidência

<img width="682" height="495" alt="image" src="https://github.com/user-attachments/assets/3d3a8839-eafa-4fe3-bf7b-4965a4107e13" />


### Endpoint: evolucaoDespesas

#### Descrição
Retorna a evolução das despesas ao longo dos meses, somando o total gasto em cada mês.
Serve para análise de tendências de gasto do usuário.

#### Comportamento Esperado
- Agrupa despesas por mês;
- Soma os valores de cada mês;
- Retorna array com os meses e seus respectivos totais;
- Garante retorno consistente mesmo com meses vazios.

#### Cenários de Teste

| ID    | Cenário                  | Entrada                                             | Condição                           | Saída Esperada                                  |
| ----- | ------------------------ | --------------------------------------------------- | ---------------------------------- | ----------------------------------------------- |
| ED-01 | Sucesso com dados        | `GET /dashboards/evolucao-despesas/:userId?meses=2` | Existem despesas nos últimos meses | 200 + `[ { mes: "2025-09", total: 180 }, ... ]` |
| ED-02 | Sem despesas registradas | `GET /dashboards/evolucao-despesas/:userId?meses=2` | Nenhum dado encontrado             | 200 + `[]`                                      |

#### Evidência

<img width="682" height="495" alt="image" src="https://github.com/user-attachments/assets/8ada7308-630d-461f-858e-277416ca1508" />


### Endpoint: contasPorSaldo

#### Descrição
Retorna a lista de contas bancárias do usuário com seus respectivos saldos.
Caso alguma conta não possua saldo definido, o valor é retornado como 0.

#### Comportamento Esperado
- Busca todas as contas bancárias do usuário;
- Retorna nome e saldo de cada conta;
- Substitui valores undefined por 0;
- Retorna status 200 com array de contas.

#### Cenários de Teste

| ID     | Cenário                  | Entrada                                    | Condição                       | Saída Esperada                                                                       |
| ------ | ------------------------ | ------------------------------------------ | ------------------------------ | ------------------------------------------------------------------------------------ |
| CPS-01 | Sucesso com dados        | `GET /dashboards/contas-por-saldo/:userId` | Existem contas com e sem saldo | 200 + `[ { nomeConta: "Conta 1", saldo: 100 }, { nomeConta: "Conta 2", saldo: 0 } ]` |
| CPS-02 | Nenhuma conta cadastrada | `GET /dashboards/contas-por-saldo/:userId` | Banco sem registros            | 200 + `[]`                                                                           |

#### Evidência

<img width="682" height="495" alt="image" src="https://github.com/user-attachments/assets/a5c263c9-26e8-4d89-ab15-10319c958c8f" />


### Endpoint: indicadores

#### Descrição
Retorna os indicadores financeiros consolidados de um usuário, incluindo totais de receitas, despesas, objetivos e saldos bancários no período informado.

#### Comportamento Esperado
- Valida se o userId foi informado;
- Calcula corretamente o total de receitas, despesas e objetivos;
- Soma corretamente os saldos de contas bancárias;
- Retorna objeto completo com informações do período e indicadores;
- Retorna erro apropriado em caso de falha na recuperação de modelos.

#### Cenários de Teste

| ID     | Cenário                            | Entrada                                               | Condição                                                                                | Saída Esperada                                                                                                                                                                                                                                      |
| ------ | ---------------------------------- | ----------------------------------------------------- | --------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| IND-01 | Falha por ausência de userId       | `req.params = {}`                                     | Nenhum `userId` informado                                                               | **Status 400** + `{ error: "userId é obrigatório" }`                                                                                                                                                                                                |
| IND-02 | Sucesso no cálculo dos indicadores | `req.params = { userId: "652f1a3b2a1b4f001234abcd" }` | Existem dados em todas as coleções (`Receita`, `Despesa`, `Objetivos`, `ContaBancaria`) | **Status 200** + objeto contendo: <br> `{ usuario: "652f1a3b2a1b4f001234abcd", periodo: { ano, mes, startDate, endDate }, indicadores: { totalReceitas: 500, totalDespesas: 100, objetivosCadastrados: 2, totalInvestido: 500, totalGeral: 950 } }` |
| IND-03 | Erro interno ao buscar modelos     | `ModelService.getModel` lança exceção                 | Falha na recuperação dos modelos do banco                                               | **Status 500** + `{ error: "Erro ao buscar indicadores do dashboard" }`                                                                                                                                                                             |
#### Evidência

<img width="661" height="397" alt="image" src="https://github.com/user-attachments/assets/0d5f256b-1eac-45c1-92ac-847247b9dd02" />


### Função: getCategoria

#### Descrição
Deve listar todas as categorias.

#### Comportamento Esperado

-Retorna array de categorias com status 200;
-Popula dados da categoria (nomeCategoria e tipoCategoria);
-Trata erros do banco com status 500.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|---------|---------|----------|----------------|
| GCT-01 | Sucesso com dados | GET /categorias | Dados existem no banco | 200 + {success: true, count: 2, categorias: array} |
| GCT-02 | Sem contas | GET /categorias | Nenhuma categoria cadastrada | 200 + {success: true, count: 0, categorias: []} |
| GCT-03 | Erro no banco | GET /categorias | Falha na conexão com BD | 500 + mensagem de erro |

#### Evidência

![GET](img/Captura%20de%20tela%202025-10-04%20103819.png)

### Função: postCategoria

#### Descrição
Deve criar uma categoria com sucesso.

#### Comportamento Esperado

-Valida campos obrigatórios (nomeCategoria e tipoCategoria);
-Cria categoria no banco de dados;
-Retorna categoria criada com status 201;
-Trata erros de duplicação com status 400;
-Trata erros internos com status 500.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|---------|---------|----------|----------------|
| GCT-01 | Sucesso na criação | POST /categorias | Dados válidos | 201 + mensagem de sucesso |
| GCT-02 | Campos obrigatórios faltando | POST /categorias | tipoCategoria faltando | 400 + mensagem de erro |
| GCT-03 | Categoria já existe | POST /categorias | Categoria duplificada | 400 + mensagem de erro |
| GCT-04 | Erro interno no servidor | POST /categorias | Erro no banco | 500 + mensagem de erro |

#### Evidência

![POST](img/Captura%20de%20tela%202025-10-04%20105951.png)


### Função: putCategoria

#### Descrição
Deve editar uma categoria com sucesso.

#### Comportamento Esperado

-Valida ID da categoria;
-Atualiza campos fornecidos (nomeCategoria e/ou tipoCategoria);
-Retorna categoria atualizada com status 200;
-Trata categoria não encontrada com status 404;
-Trata ID inválido com status 400;
-Trata erros internos com status 500.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|---------|---------|----------|----------------|
| GCT-01 | Sucesso na edição | PUT /categorias/:id | Categoria existe, dados válidos | 201 + mensagem de sucesso |
| GCT-02 | Categoria não encontrada | PUT /categorias/:id | ID não existe no banco | 404 + mensagem de erro |
| GCT-03 | ID inválido | PUT /categorias/:id | Formato de ID inválido | 400 + mensagem de erro |
| GCT-04 | Nenhum campo para atualizar | PUT /categorias/:id | Nenhum campo fornecido | 400 + mensagem de erro |
| GCT-05 | Erro interno no servidor | PUT /categorias/:id | Erro no banco | 500 + mensagem de erro |

#### Evidência

![PUT](img/Captura%20de%20tela%202025-10-04%20111248.png)


### Função: deleteCategoria

#### Descrição
Deve excluir uma categoria com sucesso.

#### Comportamento Esperado

-Valida ID da categoria;
-Exclui categoria do banco de dados;
-Retorna categoria excluída com status 200;
-Trata categoria não encontrada com status 404;
-Trata ID inválido com status 400;
-Trata erros internos com status 500.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|---------|---------|----------|----------------|
| GCT-01 | Sucesso na exclusão | DELETE /categorias/:id | Categoria existe | 200 + mensagem de sucesso |
| GCT-02 | Categoria não encontrada | DELETE /categorias/:id | ID não existe no banco | 404 + mensagem de erro |
| GCT-03 | ID inválido | DELETE /categorias/:id | Formato de ID inválido | 400 + mensagem de erro |
| GCT-04 | Erro interno no servidor | DELETE /categorias/:id | Erro no banco | 500 + mensagem de erro |

#### Evidência

![DELETE](img/Captura%20de%20tela%202025-10-04%20111958.png)
![Testes](img/Captura%20de%20tela%202025-10-04%20121700.png)


---

### Testes de Usuário

| Bloco  | RFs relacionadas                                                                 | Responsável pelos testes |
|--------|---------------------------------------------------------------------------------|-------------------------|
| Usuário | RF01 – O sistema deve permitir o cadastro de usuário <br> RF15 – O sistema deve permitir a exclusão da conta de usuário | Maria Eduarda |

*Funções testadas de Usuário:* getUsers, createUser, updateUser, deleteUser

### Função: getUsers

#### Descrição
Retorna todos os usuários cadastrados no banco de dados.

#### Comportamento Esperado
- Retorna uma lista com todos os usuários existentes com status 200;  
- Trata erros internos retornando status 500 e mensagem de erro apropriada.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| GUS-01 | Sucesso com dados | GET /usuarios | Usuários existem no banco | 200 + array de usuários |
| GUS-02 | Erro interno | GET /usuarios | Falha no banco de dados | 500 + `{ error: "Erro ao buscar usuários" }` |

---

### Função: createUser

#### Descrição
Cria um novo usuário com nome, email e senha criptografada.

#### Comportamento Esperado
- Cria usuário com dados válidos e retorna status 201;  
- Valida campos obrigatórios e retorna status 400 caso algum falte;  
- Trata erros de criptografia ou criação com status 400.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| CUT-01 | Criação com sucesso | POST /usuarios + dados válidos | Dados válidos | 201 + `{ nome, email, _id }` |
| CUT-02 | Campos obrigatórios faltando | POST /usuarios + dados incompletos | Nome/email/senha ausentes | 400 + `{ error: "Todos os campos são obrigatórios" }` |
| CUT-03 | Erro interno | POST /usuarios + dados válidos | Falha na criptografia | 400 + `{ error: "Erro interno" }` |

---

### Função: updateUser

#### Descrição
Atualiza informações do usuário (nome, email ou senha).

#### Comportamento Esperado
- Atualiza campos fornecidos e retorna status 200;  
- Criptografa senha se fornecida;  
- Retorna 404 se o usuário não existir;  
- Retorna 400 em caso de erro de validação.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| UUT-01 | Atualiza nome com sucesso | PATCH /usuarios/:id + nome | Usuário existe | 200 + usuário atualizado |
| UUT-02 | Atualiza senha com sucesso | PATCH /usuarios/:id + senha | Usuário existe | 200 + usuário atualizado com senha criptografada |
| UUT-03 | Usuário não encontrado | PATCH /usuarios/:id | ID inexistente | 404 + `{ error: "Usuário não encontrado" }` |
| UUT-04 | Erro na atualização | PATCH /usuarios/:id | Erro de validação | 400 + `{ error: "Email inválido" }` |

---

### Função: deleteUser

#### Descrição
Exclui um usuário com base no ID informado.

#### Comportamento Esperado
- Remove o usuário e retorna mensagem de sucesso;  
- Retorna 404 se o usuário não existir;  
- Retorna 400 se o ID for inválido ou ocorrer erro no banco.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| DUT-01 | Exclusão bem-sucedida | DELETE /usuarios/:id | Usuário existente | 200 + `{ message: "Usuário deletado" }` |
| DUT-02 | Usuário não encontrado | DELETE /usuarios/:id | ID inexistente | 404 + `{ error: "Usuário não encontrado" }` |
| DUT-03 | Erro na exclusão | DELETE /usuarios/:id | Erro no banco de dados | 400 + `{ error: "Erro no banco de dados" }` |
| DUT-04 | ID inválido | DELETE /usuarios/:id | Formato de ID inválido | 400 + `{ error: "ID inválido" }` |

#### Evidência dos Testes - userController.test.js

```bash
PASS  tests/userController.test.js
  /GET getUsers
    √ deve retornar TODOS os usuários do banco (2 ms)
    √ deve retornar 500 caso ocorra erro em getUsers (2 ms)
  /POST createUser
    √ deve criar usuário com sucesso (3 ms)
    √ deve retornar 400 quando algum campo obrigatório não estiver preenchido (2 ms)
    √ deve retornar 400 quando algum campo obrigatório não estiver preenchido (1 ms)
    √ deve retornar 400 quando algum campo obrigatório não estiver preenchido (1 ms)
    √ deve retornar 400 caso ocorra erro interno em createUser (1 ms)
  /PATCH updateUser
    √ deve atualizar apenas o nome quando apenas nome for fornecido (2 ms)
    √ deve atualizar apenas a senha quando apenas senha for fornecida (3 ms)
    √ deve retornar 404 quando usuário não for encontrado (1 ms)
    √ deve retornar 400 em caso de erro na atualização (2 ms)
  /DELETE deleteUser
    √ deve excluir o usuário quando solicitado (3 ms)
    √ deve retornar 404 quando usuário não for encontrado (1 ms)
    √ deve retornar 400 em caso de erro na exclusão (1 ms)
    √ deve lidar com ID inválido formatado
```

---

### Testes de Objetivo

| Bloco   | RF relacionada                                           | Responsável pelos testes |
|---------|---------------------------------------------------------|-------------------------|
| Objetivo | RF09 – O sistema deve permitir a criação de objetivos | Maria Eduarda |

*Funções testadas de Objetivo:* createObjetivo, updateObjetivo, deleteObjetivo

### Função: createObjetivo

#### Descrição
Cria um novo objetivo vinculado a um usuário, armazenando título, valor alvo e valor atual.

#### Comportamento Esperado
- Cria um objetivo com dados válidos e retorna **status 201**;  
- Valida campos obrigatórios (`tituloObj` e `valorAlvo`) e retorna **status 400** caso algum falte;  
- Trata erros internos retornando **status 500** e mensagem de erro apropriada.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| COB-01 | Criação com sucesso | POST /objetivos + dados válidos | Dados válidos | 201 + `{ objetivo: { _id, _idUsuario, tituloObj, valorAlvo, valorAtual, objAlcancado } }` |
| COB-02 | Falta o título do objetivo | POST /objetivos + sem `tituloObj` | Campo obrigatório ausente | 400 + `{ error: "O objetivo deve ter um título e valor a ser alcançado" }` |
| COB-03 | Falta o valorAlvo | POST /objetivos + sem `valorAlvo` | Campo obrigatório ausente | 400 + `{ error: "O objetivo deve ter um título e valor a ser alcançado" }` |
| COB-04 | Erro interno | POST /objetivos + dados válidos | Erro de criação no banco | 500 + `{ error: "Erro ao criar objetivo" }` |

---

### Função: updateObjetivo

#### Descrição
Atualiza informações de um objetivo existente, como título ou valor atual.

#### Comportamento Esperado
- Atualiza os campos enviados na requisição e retorna **status 200** com mensagem de sucesso;  
- Retorna **status 404** se o objetivo não for encontrado;  
- Retorna **status 400** em caso de erro de validação.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| UOB-01 | Atualiza título com sucesso | PATCH /objetivos/:id + `tituloObj` | Objetivo existente | 200 + `{ message: "Objetivo atualizado com sucesso", success: true, data: { ... } }` |
| UOB-02 | Atualiza valorAtual com sucesso | PATCH /objetivos/:id + `valorAtual` | Objetivo existente | 200 + `{ message: "Objetivo atualizado com sucesso", success: true, data: { ... } }` |
| UOB-03 | Objetivo não encontrado *(a implementar)* | PATCH /objetivos/:id | ID inexistente | 404 + `{ error: "Objetivo não encontrado" }` |

---

### Função: deleteObjetivo

#### Descrição
Exclui um objetivo com base no ID informado.

#### Comportamento Esperado
- Remove o objetivo e retorna **mensagem de sucesso**;  
- Retorna **status 404** se o objetivo não existir;  
- Retorna **status 400** em caso de erro na exclusão.

#### Cenários de Teste

| ID | Cenário | Entrada | Condição | Saída Esperada |
|----|----------|----------|-----------|----------------|
| DOB-01 | Exclusão bem-sucedida | DELETE /objetivos/:id | Objetivo existente | 200 + `{ message: "Objetivo deletado" }` |
| DOB-02 | Objetivo não encontrado | DELETE /objetivos/:id | ID inexistente | 404 + `{ error: "Objetivo não encontrado" }` |
| DOB-03 | Erro na exclusão | DELETE /objetivos/:id | Erro no banco de dados | 400 + `{ error: "Erro ao deletar objetivo" }` |

#### Evidência dos Testes - objetivoController.test.js

```bash
PASS  tests/objetivoController.test.js
  createObjetivo unitário
    √ deve criar objetivo e retornar status 201 (6 ms)
    √ deve retornar 400 caso falte o título (4 ms)
    √ deve retornar 400 caso falte o valorAlvo (3 ms)
    √ deve retornar 500 caso ocorra algum erro interno (1 ms)
  /PATCH updateObjetivo
    √ deve atualizar apenas o título quando fornecido (2 ms)
    √ deve atualizar apenas o valorAtual quando fornecido (1 ms)
  deleteObjetivo testes unitários
    √ deve excluir o usuário quando solicitado (2 ms)
    √ deve retornar 404 quando objetivo não for encontrado
    √ deve retornar 400 em caso de erro na exclusão (1 ms)
```

---

### Testes de Grupo

| Bloco | RFs relacionadas                                                                        | Responsável pelos testes        |
|-------|-----------------------------------------------------------------------------------------|---------------------------------|
| Grupo | RF10 – O sistema deve permitir a criação de grupos para controle financeiro de duas ou mais pessoas | Mauricio Thales Alves de Azevedo Neto |

*Funções testadas de Grupo:* `create`, `index`, `show`, `update`, `destroy`

### Função: create (POST /grupos)

#### Descrição
Cria um novo grupo com nome, descrição, uma lista de membros e permissões.

#### Comportamento Esperado
- Cria um grupo com sucesso quando todos os dados válidos são fornecidos, retornando status 201.
- Valida a presença de campos obrigatórios (`_nomeGrupo`, `_membros`, `_permissoes.admin`) e retorna 400 se ausentes.
- Garante que a lista `_membros` contenha pelo menos dois usuários, retornando 400 caso contrário.
- Trata erros internos do servidor (ex: falha no banco de dados) com status 500.

#### Cenários de Teste

| ID     | Cenário                   | Entrada                        | Condição                   | Saída Esperada                             |
|--------|---------------------------|--------------------------------|----------------------------|--------------------------------------------|
| CGR-01 | Criação com sucesso       | POST /grupos + dados válidos   | Dados válidos fornecidos   | 201 + objeto do grupo criado               |
| CGR-02 | Dados obrigatórios faltando | POST /grupos + dados incompletos | `_nomeGrupo` ou `_membros` ausentes | 400 + `{ error: "Dados insuficientes..." }`  |
| CGR-03 | Membros insuficientes     | POST /grupos + 1 membro        | `_membros.length < 2`      | 400 + `{ error: "Dados insuficientes..." }`  |
| CGR-04 | Erro interno no servidor  | POST /grupos + dados válidos   | Falha na persistência      | 500 + `{ error: "Erro interno..." }`       |

---

### Função: index (GET /grupos)

#### Descrição
Busca e retorna uma lista de todos os grupos cadastrados.

#### Comportamento Esperado
- Retorna um array com todos os grupos existentes e status 200.
- Retorna um array vazio com status 200 se não houver grupos cadastrados.
- Trata erros internos do servidor com status 500.

#### Cenários de Teste

| ID     | Cenário            | Entrada       | Condição                   | Saída Esperada                           |
|--------|--------------------|---------------|----------------------------|------------------------------------------|
| GGR-01 | Sucesso com dados  | GET /grupos   | Grupos existem no banco    | 200 + array de grupos                    |
| GGR-02 | Sem grupos         | GET /grupos   | Nenhuma grupo cadastrado   | 200 + array vazio                        |
| GGR-03 | Erro interno       | GET /grupos   | Falha na conexão com BD    | 500 + `{ error: "Erro ao tentar listar..." }` |

---

### Função: show (GET /grupos/:id)

#### Descrição
Busca e retorna um grupo específico com base no seu ID.

#### Comportamento Esperado
- Retorna o objeto do grupo encontrado com status 200.
- Retorna status 404 se nenhum grupo for encontrado com o ID fornecido.
- Retorna status 500 se o formato do ID for inválido (CastError) ou ocorrer outro erro.

#### Cenários de Teste

| ID     | Cenário                 | Entrada               | Condição                  | Saída Esperada                       |
|--------|-------------------------|-----------------------|---------------------------|--------------------------------------|
| SGR-01 | Sucesso ao encontrar    | GET /grupos/:id       | ID válido e existente     | 200 + objeto do grupo                |
| SGR-02 | Grupo não encontrado    | GET /grupos/:id       | ID válido, mas inexistente| 404 + `{ error: "Grupo não encontrado." }` |
| SGR-03 | ID com formato inválido | GET /grupos/:id       | ID em formato inválido    | 500 + `{ error: "Erro ao buscar o grupo." }` |

---

### Função: update (PUT /grupos/:id)

#### Descrição
Atualiza as informações de um grupo existente.

#### Comportamento Esperado
- Atualiza os campos fornecidos no corpo da requisição e retorna o grupo atualizado com status 200.
- Retorna status 404 se o grupo a ser atualizado não for encontrado.
- Trata erros de validação (ex: remover membros até ficar com menos de 2) e outros erros internos com status 500.

#### Cenários de Teste

| ID     | Cenário                  | Entrada                           | Condição                   | Saída Esperada                           |
|--------|--------------------------|-----------------------------------|----------------------------|------------------------------------------|
| UGR-01 | Atualização com sucesso  | PUT /grupos/:id + dados válidos   | ID válido e existente      | 200 + objeto do grupo atualizado         |
| UGR-02 | Grupo não encontrado     | PUT /grupos/:id + dados válidos   | ID válido, mas inexistente | 404 + `{ error: "Grupo não encontrado..." }` |
| UGR-03 | Erro de validação        | PUT /grupos/:id + dados inválidos | `_membros` com 1 membro    | 500 + `{ error: "Erro ao atualizar..." }`  |

---

### Função: destroy (DELETE /grupos/:id)

#### Descrição
Exclui um grupo do sistema com base no seu ID.

#### Comportamento Esperado
- Remove o grupo do banco de dados e retorna uma mensagem de sucesso com status 200.
- Retorna status 404 se o grupo a ser excluído não for encontrado.
- Trata erros internos (ID inválido, falha no banco) com status 500.

#### Cenários de Teste

| ID     | Cenário                  | Entrada                 | Condição                   | Saída Esperada                             |
|--------|--------------------------|-------------------------|----------------------------|--------------------------------------------|
| DGR-01 | Exclusão com sucesso     | DELETE /grupos/:id      | ID válido e existente      | 200 + `{ message: "Grupo deletado..." }`   |
| DGR-02 | Grupo não encontrado     | DELETE /grupos/:id      | ID válido, mas inexistente | 404 + `{ error: "Grupo não encontrado..." }` |
| DGR-03 | Erro na exclusão         | DELETE /grupos/:id      | Erro no banco de dados     | 500 + `{ error: "Erro ao deletar..." }`    |

#### Evidência dos Testes - grupoController.test.js

```bash
PASS  tests/grupoController.test.js
  Testes do GrupoController
    POST /grupos (create)
      √ deve criar um novo grupo com status 201
      √ deve retornar 400 se dados obrigatórios estiverem faltando
      √ deve retornar 400 se houver menos de 2 membros
      √ deve retornar 500 para ValidationError do Mongoose
      √ deve retornar 500 para CastError do Mongoose
      √ deve retornar 500 para MongoServerError (duplicate key)
      √ deve retornar 500 para erro genérico do banco de dados
    GET /grupos (index)
      √ deve retornar lista de grupos com status 200
      √ deve retornar array vazio quando não houver grupos
      √ deve retornar 500 em caso de erro no banco de dados
    GET /grupos/:id (show)
      √ deve retornar grupo específico com status 200
      √ deve retornar 404 quando grupo não for encontrado
      √ deve retornar 500 para CastError (ID inválido)
      √ deve retornar 500 para erro genérico do banco
    PUT /grupos/:id (update)
      √ deve atualizar grupo com sucesso
      √ deve retornar 404 quando grupo não existe para update
      √ deve retornar 500 para ValidationError no update
      √ deve retornar 500 para CastError no update
    DELETE /grupos/:id (destroy)
      √ deve deletar grupo com sucesso
      √ deve retornar 404 quando grupo não existe para deleção
      √ deve retornar 500 para CastError na deleção
      √ deve retornar 500 para erro genérico na deleção
```
      
---

### Testes de Investimento

| Bloco        | RFs relacionadas                                              | Responsável pelos testes        |
|--------------|---------------------------------------------------------------|---------------------------------|
| Investimento | RF05 – O sistema deve permitir o cadastro de investimentos    | Mauricio Thales Alves de Azevedo Neto |

*Funções testadas de Investimento:* `create`, `index`, `show`, `update`, `destroy`

### Função: create (POST /investimentos)

#### Descrição
Cria um novo registro de investimento, associando-o a um usuário e uma conta bancária específica.

#### Comportamento Esperado
- Cria um investimento com sucesso quando dados válidos são fornecidos, retornando status 201.
- Valida a presença de campos obrigatórios (`_idUsuario`, `_idContaBancaria`, `_tipoInvestimento`, `_valor`) e retorna 400 se ausentes.
- Garante que a conta bancária informada existe, pertence ao usuário e está ativa, retornando 400 caso contrário.
- Trata erros internos do servidor (ex: falha de validação do Mongoose, erro no banco) com status 500.

#### Cenários de Teste

| ID     | Cenário                   | Entrada                               | Condição                         | Saída Esperada                                   |
|--------|---------------------------|---------------------------------------|----------------------------------|--------------------------------------------------|
| CIN-01 | Criação com sucesso       | POST /investimentos + dados válidos   | Dados e conta válidos            | 201 + objeto do investimento criado              |
| CIN-02 | Dados obrigatórios faltando | POST /investimentos + dados incompletos | `_valor` ou `_idUsuario` ausente | 400 + `{ error: "Dados insuficientes..." }`        |
| CIN-03 | Conta bancária inválida   | POST /investimentos + dados válidos   | Conta não existe ou está inativa | 400 + `{ error: "Conta bancária inválida..." }`  |
| CIN-04 | Erro interno no servidor  | POST /investimentos + dados válidos   | Falha na persistência            | 500 + `{ error: "Ocorreu um erro no servidor..." }` |

---

### Função: index (GET /investimentos)

#### Descrição
Busca e retorna uma lista de todos os investimentos cadastrados no sistema.

#### Comportamento Esperado
- Retorna um array com todos os investimentos existentes e status 200.
- Retorna um array vazio com status 200 se não houver investimentos cadastrados.
- Trata erros internos do servidor com status 500.

#### Cenários de Teste

| ID     | Cenário              | Entrada            | Condição                      | Saída Esperada                                 |
|--------|----------------------|--------------------|-------------------------------|------------------------------------------------|
| GIN-01 | Sucesso com dados    | GET /investimentos | Investimentos existem no banco  | 200 + array de investimentos                   |
| GIN-02 | Sem investimentos    | GET /investimentos | Nenhum investimento cadastrado| 200 + array vazio                              |
| GIN-03 | Erro interno         | GET /investimentos | Falha na conexão com BD         | 500 + `{ error: "Ocorreu um erro no servidor..." }` |

---

### Função: show (GET /investimentos/:id)

#### Descrição
Busca e retorna um investimento específico com base no seu ID.

#### Comportamento Esperado
- Retorna o objeto do investimento encontrado com status 200.
- Retorna status 404 se nenhum investimento for encontrado com o ID fornecido.
- Retorna status 500 se o formato do ID for inválido (CastError) ou ocorrer outro erro no banco.

#### Cenários de Teste

| ID     | Cenário                     | Entrada                   | Condição                       | Saída Esperada                             |
|--------|-----------------------------|---------------------------|--------------------------------|--------------------------------------------|
| SIN-01 | Sucesso ao encontrar        | GET /investimentos/:id    | ID válido e existente          | 200 + objeto do investimento               |
| SIN-02 | Investimento não encontrado | GET /investimentos/:id    | ID válido, mas inexistente     | 404 + `{ error: "Investimento não encontrado." }` |
| SIN-03 | ID com formato inválido     | GET /investimentos/:id    | ID em formato inválido         | 500 + `{ error: "Erro ao buscar..." }`       |

---

### Função: update (PUT /investimentos/:id)

#### Descrição
Atualiza as informações de um investimento existente, como valor ou tipo.

#### Comportamento Esperado
- Atualiza os campos fornecidos e retorna o investimento atualizado com status 200.
- Se uma nova `_idContaBancaria` for fornecida, valida se a nova conta é válida antes de atualizar.
- Retorna status 404 se o investimento a ser atualizado não for encontrado.
- Trata erros de validação e outros erros internos com status 500.

#### Cenários de Teste

| ID     | Cenário                      | Entrada                               | Condição                       | Saída Esperada                                     |
|--------|------------------------------|---------------------------------------|--------------------------------|----------------------------------------------------|
| UIN-01 | Atualização com sucesso      | PUT /investimentos/:id + dados válidos| ID válido e existente          | 200 + objeto do investimento atualizado            |
| UIN-02 | Investimento não encontrado  | PUT /investimentos/:id + dados válidos| ID válido, mas inexistente     | 404 + `{ error: "Investimento não encontrado..." }`  |
| UIN-03 | Erro de validação            | PUT /investimentos/:id + dados inválidos| `_valor` negativo              | 500 + `{ error: "Erro ao atualizar..." }`          |
| UIN-04 | Nova conta bancária inválida | PUT /investimentos/:id + nova conta   | Nova conta não existe          | 400 + `{ error: "Conta bancária inválida..." }`    |

---

### Função: destroy (DELETE /investimentos/:id)

#### Descrição
Exclui um investimento do sistema com base no seu ID.

#### Comportamento Esperado
- Remove o investimento do banco de dados e retorna uma mensagem de sucesso com status 200.
- Retorna status 404 se o investimento a ser excluído não for encontrado.
- Trata erros internos (ID inválido, falha no banco) com status 500.

#### Cenários de Teste

| ID     | Cenário                      | Entrada                     | Condição                       | Saída Esperada                                   |
|--------|------------------------------|-----------------------------|--------------------------------|--------------------------------------------------|
| DIN-01 | Exclusão com sucesso         | DELETE /investimentos/:id   | ID válido e existente          | 200 + `{ message: "Investimento deletado..." }`  |
| DIN-02 | Investimento não encontrado  | DELETE /investimentos/:id   | ID válido, mas inexistente     | 404 + `{ error: "Investimento não encontrado..." }` |
| DIN-03 | Erro na exclusão             | DELETE /investimentos/:id   | Erro no banco de dados         | 500 + `{ error: "Erro ao deletar..." }`          |

#### Evidência dos Testes - investimentoController.test.js

```bash
PASS  tests/investimentoController.test.js
  Testes do InvestimentoController
    POST /investimentos (create)
      √ deve criar um novo investimento com status 201
      √ deve retornar 400 se dados obrigatórios estiverem faltando
      √ deve retornar 400 se conta bancária não for encontrada
      √ deve retornar 400 se conta bancária não pertence ao usuário
      √ deve retornar 400 se conta bancária estiver inativa
      √ deve retornar 500 para ValidationError do Mongoose
      √ deve retornar 500 para CastError do Mongoose
      √ deve retornar 500 para MongoServerError (duplicate key)
      √ deve retornar 500 para erro genérico do banco de dados
    GET /investimentos (index)
      √ deve retornar lista de investimentos com status 200
      √ deve retornar array vazio quando não houver investimentos
      √ deve retornar 500 em caso de erro no banco de dados
    GET /investimentos/:id (show)
      √ deve retornar investimento específico com status 200
      √ deve retornar 404 quando investimento não for encontrado
      √ deve retornar 500 para CastError (ID inválido)
      √ deve retornar 500 para erro genérico do banco
    PUT /investimentos/:id (update)
      √ deve atualizar investimento com sucesso
      √ deve validar conta bancária se for fornecida no update
      √ deve retornar 400 se conta bancária no update for inválida
      √ deve retornar 404 quando investimento não existe para update
      √ deve retornar 500 para ValidationError no update
      √ deve retornar 500 para CastError no update
    DELETE /investimentos/:id (destroy)
      √ deve deletar investimento com sucesso
      √ deve retornar 404 quando investimento não existe para deleção
      √ deve retornar 500 para CastError na deleção
      √ deve retornar 500 para erro genérico na deleção
