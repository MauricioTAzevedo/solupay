# Programação de Funcionalidades

<span style="color:red">Pré-requisitos: <a href="2-Especificação do Projeto.md"> Especificação do Projeto</a></span>, <a href="3-Projeto de Interface.md"> Projeto de Interface</a>, <a href="4-Metodologia.md"> Metodologia</a>, <a href="3-Projeto de Interface.md"> Projeto de Interface</a>, <a href="5-Arquitetura da Solução.md"> Arquitetura da Solução</a>

Implementação do sistema descritas por meio dos requisitos funcionais e/ou não funcionais. Deve relacionar os requisitos atendidos os artefatos criados (código fonte) além das estruturas de dados utilizadas e as instruções para acesso e verificação da implementação que deve estar funcional no ambiente de hospedagem.

Para cada requisito funcional, pode ser entregue um artefato desse tipo

## RF01 - O sistema deve permitir o cadastro de usuário

### Responsável: Maria Eduarda Rodrigues Antunes
### Estrutura de Dados:

```json 
{
  "_id": "68e1a86cbfc4bf7b93415eda",
  "nome": "Silvia",
  "email": "silvia@gmail.com",
  "senha": "$2b$10$UvRFZHHYkBqyZ3eczCU2r.JTnYxI.WQKbFRqB3/wQJXfYLencLuba",
  "criadoEm": "2025-10-04T18:09:57.287Z",
  "__v": 0
}
```
### Artefatos:
> - <strong><a href="../src/backend01/src/models/User.js"> models/User.js </a></strong>
> - <strong><a href="../src/backend01/src/controllers/userController.js"> controllers/userController.js </a></strong>
> - <strong><a href="../src/backend01/src/routes/userRoutes.js"> routes/userRoutes.js </a></strong>

### Instruções para Acesso

A API de **Usuários** está rodando localmente na porta `3000` e disponibiliza as seguintes rotas para gerenciamento dos usuários:

| Método | Rota                             | Descrição |
|--------|----------------------------------|------------|
| GET    | http://localhost:3000/api/users      | Retorna **todos os usuários** cadastrados no banco de dados. |
| POST   | http://localhost:3000/api/users      | **Cria um novo usuário**. Envie os dados obrigatórios no corpo da requisição (JSON). |
| PATCH  | http://localhost:3000/api/users/:id  | **Atualiza** as informações de um usuário existente. Substitua `:id` pelo ID do usuário. |
| DELETE | http://localhost:3000/api/users/:id  | **Exclui** (ou desativa) um usuário do sistema. Substitua `:id` pelo ID do usuário. |

---

#### Exemplo de corpo JSON para criação de usuário (`POST`):
```json
{
  "nome": "Maria Eduarda",
  "email": "maria@example.com",
  "senha": "123456"
}
```


## RF02 - O sistema deve permitir o login/autenticação de usuário

### Responsável: Vitor Hugo Braga da Silva
### Estrutura de Dados:
- <img width="945" height="249" alt="image" src="https://github.com/user-attachments/assets/7c9588e5-15dc-42d0-9f58-51f98581da29" />


### Artefatos:
> - <strong><a href="../src/api/src/config/database.js"> config/database.js </a></strong>
> - <strong><a href="../src/api/src/controllers/authController.js"> controllers/authController.js </a></strong>
> - <strong><a href="../src/api/src/middleware/authMiddleware.js"> middleware/authMiddleware.js </a></strong>
> - <strong><a href="../src/api/src/models/User.js"> models/User.js </a></strong>
> - <strong><a href="../src/api/src/routes/authRoutes.js"> routes/authRoutes.js </a></strong>
> - <strong><a href="../src/api/src/server.js"> Rota /api/auth no servidor </a></strong>
### Instruções para Acesso:
| Método | Rota                          | Descrição                                           |
|--------|----------------------------------|------------|
| GET    | (http://localhost:3000/api/auth/login)      | Retorna **todos os usuários** cadastrados no banco de dados. |
| POST   | (http://localhost:3000/api/auth/login)      | **Faz a autenticação do novo usuario **. Envie os dados obrigatórios no corpo da requisição (JSON). |
| PATCH  | (http://localhost:3000/api/auth/login)  | **Atualiza** as informações de um usuário existente. Substitua `:id` pelo ID do usuário. |
| DELETE | (http://localhost:3000/api/auth/login)| **Exclui** O login do usuario `:id` pelo ID do usuário. |


## RF03 - O sistema deve permitir o cadastro de Contas Bancárias

### Responsável: Emily Gabriela Avelino Rodrigues
### Estrutura de Dados: 

```json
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
### Artefatos: 
> - <strong><a href="../src/backend01/src/models/ContaBancaria.js"> models/ContaBancaria.js </a></strong>
> - <strong><a href="../src/backend01/src/controllers/contaCotroller.js"> controllers/contaController.js </a></strong>
> - <strong><a href="../src/backend01/src/routes/contaRoutes.js"> routes/contaRoutes.js </a></strong>
> - <strong><a href="../src/backend01/src/server.js"> Rota /api/contas no servidor </a></strong>

### Instruções para Acesso:

A API Gateway está rodando localmente na porta `3000` e disponibiliza as seguintes rotas para gerenciamento de contas:

| Método | Rota                | Descrição                              |
|--------|-------------------|----------------------------------------|
| GET    | http://localhost:3000/contas | Retorna todas as contas cadastradas.    |
| POST   | http://localhost:3000/contas | Cria uma nova conta.                    |
| PATCH  | http://localhost:3000/contas/saldo/:id | Atualiza o saldo de uma conta específica (substitua `:id` pelo ID da conta). |
| DELETE | http://localhost:3000/contas/:id | Deleta uma conta específica (substitua `:id` pelo ID da conta). |


## RF04 - O sistema deve permitir o cadastro de receitas

### Responsável: Estefany Bianca de Paula
### Estrutura de Dados: 

 <img width="532" height="145" alt="image" src="./img/ReceitasBanco.png"/>

### Artefatos:

> - <strong> <a href="../src/backend01/src/models/Receita.js"> models/Receitas.js</a></strong>
> - <strong><a href="../src/backend01/src/controllers/receitaController.js"> controllers/receitaController.js </a></strong>
> - <strong><a href="../src/backend01/src/routes/ReceitaRoutes.js"> routes/ReceitaRoutes.js </a></strong>
> - <strong><a href="../src/backend01/src/server.js"> Rota /api/receitas </a></strong>

### Instruções para Acesso:

A API Gateway está rodando localmente na porta `3000` e disponibiliza as seguintes rotas para gerenciamento de contas:


| Método | Rota                                      | Descrição                                                                      |
|--------|-------------------------------------------|--------------------------------------------------------------------------------|
| POST   |	http://localhost:3000/api/receita	       | Cria uma nova receita.                                                         |
| GET	   | http://localhost:3000/api/receita	       | Lista receitas com paginação.                                                  |
| GET	   | http://localhost:3000/api/receita/:id	   | Retorna uma receita específica pelo ID.                                        |
| GET	   | http://localhost:3000/api/receita/usuario/:_idUsuario	| Lista receitas por usuário.                                       |
| PUT	   | http://localhost:3000/api/receita/:id	   | Atualiza uma receita.                                                          | 
| PATCH	 | http://localhost:3000/api/receita/:id	   | Atualiza parcialmente uma receita.                                             |
| DELETE | http://localhost:3000/api/receita/:id     | Deleta uma receita.                                                            |


## RF05 - O sistema deve permitir o cadastro de investimentos

### Responsável: Mauricio Thales Alves de Azevedo Neto
### Estrutura de Dados: 

```json
{
  "_id": {
    "$oid": "68c5e8e967265fe71a1418c0"
  },
  "_idUsuario": {
    "$oid": "68c5e913882889d31a8afc8f"
  },
  "_tipoInvestimento": "Ações",
  "_valor": {
    "$numberDecimal": "5000.00"
  },
  "_dataInicio": {
    "$date": "2025-01-01T00:00:00.000Z"
  },
  "_dataVencimento": {
    "$date": "2026-01-01T00:00:00.000Z"
  },
  "_rendimento": {
    "$numberDecimal": "0.05"
  },
  "_status": "Ativo"
}
```
### Artefatos:
> - <strong><a href="../src/backend01/src/models/Investimento.js"> models/Investimento.js </a></strong>
> - <strong><a href="../src/backend01/src/controllers/investimentoController.js"> controllers/investimentoController.js </a></strong>
> - <strong><a href="../src/backend01/src/routes/investimentoRoutes.js"> routes/investimentoRoutes.js </a></strong>
> - <strong><a href="../src/backend01/src/server.js"> Rota /api/investimento </a></strong>
### Instruções para Acesso:

A API de Investimentos está rodando localmente na porta `3000` e disponibiliza as seguintes rotas para o gerenciamento:

| Método | Rota                                          | Descrição                                                                          |
|--------|-----------------------------------------------|------------------------------------------------------------------------------------|
| GET    | http://localhost:3000/api/investimentos       | Retorna todos os investimentos cadastrados no banco de dados.                    |
| GET    | http://localhost:3000/api/investimentos/:id   | Retorna um investimento específico. Substitua `:id` pelo ID do investimento.       |
| POST   | http://localhost:3000/api/investimentos       | Cria um novo investimento. Envie os dados obrigatórios no corpo da requisição. |
| PUT    | http://localhost:3000/api/investimentos/:id   | Atualiza as informações de um investimento. Substitua `:id` pelo ID.           |
| DELETE | http://localhost:3000/api/investimentos/:id   | Exclui um investimento do sistema. Substitua `:id` pelo ID.                    |


## RF06 - O sistema deve permitir o cadastro de despesas

### Responsável: Vitor Hugo Braga da Silva
### Estrutura de Dados:
- <img width="543" height="185" alt="image" src="https://github.com/user-attachments/assets/f9d6e5fa-5911-408a-bdff-7b054f8f2f67" />



### Artefatos:
> - <strong><a href="../src/backend01/src/models/despesa.js"> models/despesa.js </a></strong>
> - <strong><a href="../src/backend01/src/controllers/despesaControllers.js"> controllers/despesaController.js </a></strong>
> - <strong><a href="../src/backend01/src/routes/despesaRoutes.js"> routes/investimentoRoutes.js </a></strong>
> - <strong><a href="../src/backend01/src/server.js"> Rota /api/despesa </a></strong>
### Instruções para Acesso:
| Método | Rota                          | Descrição                                           |
|--------|-------------------------------|---------------------------------------------------|
| GET    | (http://localhost:4000/api/despesa):id   | Retorna uma despesa específico. Substitua `:id` pelo ID do investimento.       |
| POST   | (http://localhost:4000/api/despesa):id       | Cria uma nova despesa. Envie os dados obrigatórios no corpo da requisição. |
| PUT    | (http://localhost:4000/api/despesa):idd   | Atualiza as informações de uma despesa. Substitua `:id` pelo ID.           |
| DELETE | (http://localhost:4000/api/despesa):id   | Exclui uma despesa do sistema. Substitua `:id` pelo ID.                    |


## RF07 - O sistema deve permitir o registro de transações entre as contas bancárias

### Responsável: Estefany Bianca de Paula
### Estrutura de Dados: 

 <img width="532" height="145" alt="image" src="./img/TensaçãoBanco.png"/>

### Artefatos:

> - <strong><a href="../src/backend01/src/models/Transacao.js"> models/Transacao.js </a></strong>
> - <strong><a href="../src/backend01/src/controllers/transacaoController.js"> controllers/transacaoController.js </a></strong>
> - <strong><a href="../src/backend01/src/routes/transacaoRoutes.js"> routes/transacaoRoutes.js </a></strong>
> - <strong><a href="../src/backend01/src/server.js"> Rota /api/transacoes </a></strong>

### Instruções para Acesso:

A API Gateway está rodando localmente na porta `3000` e disponibiliza as seguintes rotas para gerenciamento de contas:

| Método | Rota                | Descrição                              |
|--------|-------------------|----------------------------------------|
| POST   | http://localhost:3000/transacao | Cria uma transação (RECEITA, DESPESA ou TRANSFERENCIA), atualizando saldo da(s) conta(s).  |
| GET    | http://localhost:3000/transacao  | Lista transações, com filtro opcional por usuário                 |
| GET    | http://localhost:3000/api/transacao/:id | Retorna uma transação específica pelo ID. |
| PATCH  | http://localhost:3000/api/transacao/:id | Atualiza parcialmente e reaplica os efeitos de saldo.|
| DELETE | http://localhost:3000/api/transacao/:id | Exclui a transação e retorna o antigo saldo|
| PUT    | http://localhost:3000/api/transacao/:id | Atualiza totalmente a transação e reaplica os efeitos de saldo |


## RF08 - O sistema deve permitir a tipificação e categorização de despesas e receitas

### Responsável: Ana Clara Santos de Paula
### Estrutura de Dados: 

```Json
{
    "_id": "ObjectId('68c94416fc9e8c800fa3ae5e')",
    "_tipoCategoria": "salario",
    "_nomeCategoria ": "Renda fixa"
}
```

### Artefatos:
> - <strong><a href="../src/backend01/src/models/Categoria.js"> models/Categoria.js </a></strong>
> - <strong><a href="../src/backend01/src/controllers/categoriaController.js"> controllers/categoriaController.js </a></strong>
> - <strong><a href="../src/backend01/src/routes/categoriaRoutes.js"> routes/categoriaRoutes.js </a></strong>
> - <strong><a href="../src/backend01/src/server.js"> Rota /api/categorias </a></strong>

### Instruções para Acesso:

A API de **Categoria** está rodando localmente na porta `3000` e disponibiliza as seguintes rotas:

| Método | Rota                                  | Descrição |
|--------|---------------------------------------|------------|
| POST   | http://localhost:3000/api/categorias        | Cria uma nova categoria. Envie os dados obrigatórios no corpo da requisição (JSON): nomeCategoria e tipoCategoria. |
| GET  | http://localhost:3000/api/categorias  | Lista todas as categorias. Retorna um array com todas as categorias cadastradas no sistema. |
| PUT | http://localhost:3000/api/categorias/:id    | Edita uma categoria existente. Substitua :id pelo ID da categoria e envie os campos a serem atualizados no corpo da requisição. |
| DELETE | http://localhost:3000/api/categorias/:id    | Exclui uma categoria do sistema. Substitua :id pelo ID da categoria a ser excluída.|

## RF09 - O sistema deve permitir a criação de objetivos

### Responsável: Maria Eduarda Rodrigues Antunes
### Estrutura de Dados: 

```json 
{
  "_id": { "$oid": "68df1f6e5b6f557b4e14dc35" },
  "_idUsuario": { "$oid": "68ddc2d5995e89fdf2c25565" },
  "tituloObj": "aprender frances",
  "valorAtual": { "$numberInt": "0" },
  "valorAlvo": { "$numberInt": "100" },
  "dataTerminoObj": null,
  "objAlcancado": false,
  "criadoEm": { "$date": { "$numberLong": "1759453038798" } },
  "__v": { "$numberInt": "0" }
}

```
### Artefatos:
> - <strong><a href="../src/backend01/src/models/Objetivo.js"> models/Objetivo.js </a></strong>
> - <strong><a href="../src/backend01/src/controllers/objetivoController.js"> controllers/objetivoController.js </a></strong>
> - <strong><a href="../src/backend01/src/routes/objetivoRoutes.js"> routes/objetivoRoutes.js </a></strong>

### Instruções para Acesso

A API de **Objetivos** está rodando localmente na porta `3000` e disponibiliza as seguintes rotas para gerenciamento dos objetivos dos usuários:

| Método | Rota                                  | Descrição |
|--------|---------------------------------------|------------|
| POST   | http://localhost:3000/api/objetivo        | **Cria um novo objetivo**. Envie os dados obrigatórios no corpo da requisição (JSON). |
| PATCH  | http://localhost:3000/api/objetivo/:id    | **Atualiza** as informações de um objetivo existente. Substitua `:id` pelo ID do objetivo. |
| DELETE | http://localhost:3000/api/objetivo/:id    | **Exclui** (ou desativa) um objetivo do sistema. Substitua `:id` pelo ID do objetivo. |

---

#### Exemplo de corpo JSON para criação de objetivo (`POST`):
```json
{
  "_idUsuario": "67000abc123456def7890ghi",
  "tituloObj": "intercâmbio",
  "valorAlvo": 5000
}
```

## RF10 - O sistema deve permitir a criação de grupos para controle financeiro de duas ou mais pessoas

### Responsável: Mauricio Thales Alves de Azevedo Neto
### Estrutura de Dados: 

```json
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
### Artefatos:
> - <strong><a href="../src/backend01/src/models/Grupo.js"> models/Grupo.js </a></strong>
> - <strong><a href="../src/backend01/src/controllers/grupoController.js"> controllers/grupoController.js </a></strong>
> - <strong><a href="../src/backend01/src/routes/grupoRoutes.js"> routes/grupoRoutes.js </a></strong>
> - <strong><a href="../src/backend01/src/server.js"> Rota /api/grupo </a></strong>

### Instruções para Acesso:

A API de Grupos está rodando localmente na porta `3000` e disponibiliza as seguintes rotas para o gerenciamento:

| Método | Rota                                      | Descrição                                                                      |
|--------|-------------------------------------------|--------------------------------------------------------------------------------|
| GET    | http://localhost:3000/api/grupos          | Retorna todos os grupos cadastrados no banco de dados.                     |
| GET    | http://localhost:3000/api/grupos/:id      | Retorna um grupo específico. Substitua `:id` pelo ID do grupo.                 |
| POST   | http://localhost:3000/api/grupos          | Cria um novo grupo. Envie os dados obrigatórios no corpo da requisição.    |
| PUT    | http://localhost:3000/api/grupos/:id      | Atualiza as informações de um grupo existente. Substitua `:id` pelo ID.      |
| DELETE | http://localhost:3000/api/grupos/:id      | Exclui um grupo do sistema. Substitua `:id` pelo ID.                         |


## RF11 - O sistema deve fornecer gráficos e indicadores com base nos dados financeiros

### Responsável: Emily Gabriela Avelino Rodrigues
### Estrutura de Dados: 
Se baseia nas collectios Receita, Despesa, Investimentos e Conta Bancária.

### Artefatos:
> - <strong><a href="../src/backend02/src/services/ModelService.js"> services/ModelService.js </a></strong>
> - <strong><a href="../src/backend02/src/controllers/dashboardsController.js"> controllers/dashboardsController.js </a></strong>
> - <strong><a href="../src/backend02/src/routes/dashboardsRoutes.js"> routes/dashboardsRoutes.js </a></strong>
> - <strong><a href="../src/backend02/src/controllers/indicadoresController.js"> controllers/indicadoresController.js </a></strong>
> - <strong><a href="../src/backend02/src/routes/indicadoresRoutes.js"> routes/indicadoresRoutes.js </a></strong>
> - <strong><a href="../src/backend02/src/server.js"> Rota /api/indicadores </a></strong>

### Instruções para Acesso:
A API Gateway está rodando localmente na porta `3000` e disponibiliza as seguintes rotas para acessar os indicadores e dashboards finaceiros do usuário:

| Método | Rota                          | Descrição                                           |
|--------|-------------------------------|---------------------------------------------------|
| GET    | http://localhost:3000/indicadores/:id | Retorna os indicadores finaceiros do usuário. Substitua `:id` pelo ID do usuário. |
| GET    | http://localhost:3000/dashboards/despesasCategoria/:id | Retorna o gráfico de Despesas por Categoria do usuário. Substitua `:id` pelo ID do usuário. |
| GET    | http://localhost:3000/dashboards/economiaMensal/:id | Retorna o gráfico de Economia Mensal do usuário. Substitua `:id` pelo ID do usuário. |
| GET    | http://localhost:3000/dashboards/evolucaoDespesas/:id | Retorna o gráfico de Evolução das Despesas dos últimos 6 meses do usuário. Substitua `:id` pelo ID do usuário. |
| GET    | http://localhost:3000/dashboards/contasSaldo/:id | Retorna o gráfico de Contas por Saldo do usuário. Substitua `:id` pelo ID do usuário. |


## RF12 - O sistema deve fornecer relatórios analíticos sobre a situação financeira do usuário

### Responsável: Emily Gabriela Avelino Rodrigues
### Estrutura de Dados: 
Se baseia nas collectios Receita, Despesa, Investimentos, Objetivos e Conta Bancária.

### Artefatos:
> - <strong><a href="../src/backend02/src/services/ModelService.js"> services/ModelService.js </a></strong>
> - <strong><a href="../src/backend02/src/controllers/relatoriosController.js"> controllers/relatoriosController.js </a></strong>
> - <strong><a href="../src/backend02/src/routes/relatoriosRoutes.js"> routes/relatoriosRoutes.js </a></strong>
> - <strong><a href="../src/backend02/src/server.js"> Rota /api/relatorios </a></strong>

### Instruções para Acesso:
A API Gateway está rodando localmente na porta `3000` e disponibiliza as seguintes rotas para acessar os relatórios finaceiros do usuário:

| Método | Rota                          | Descrição                                           |
|--------|-------------------------------|---------------------------------------------------|
| GET    | http://localhost:3000/relatorios/fluxo-caixa/:id | Retorna o relatório de fluxo de caixa do usuário. Substitua `:id` pelo ID do usuário. |
| GET    | http://localhost:3000/relatorios/progresso-objetivos/:id | Retorna o relatório de progresso de objetivos do usuário. Substitua `:id` pelo ID do usuário. |
| GET    | http://localhost:3000/relatorios/patrimonio-liquido/:id | Retorna o relatório de patrimônio líquido do usuário. Substitua `:id` pelo ID do usuário.



## RF13 - O sistema deve permitir que o usuário zere os dados a fim de retornar ao ponto inicial do controle

### Responsável: Ana Clara Santos de Paula
### Estrutura de Dados: 
- Será uma funcionalidade desenvolvida com base nas outras coleções através de um método/função.
### Artefatos:
### Instruções para Acesso:



## RF14 - O sistema deve permitir a atualização dos dados cadastrados

### Responsável: Vitor Hugo Braga da Silva
### Estrutura de Dados:
<img width="617" height="221" alt="image" src="https://github.com/user-attachments/assets/70d40f03-15d5-416f-8741-24ac4e973bf2" />


### Artefatos:
> - <strong><a href="../src/backend01/src/models/User.js"> models/User.js </a></strong>
> - <strong><a href="../src/backend01/src/controllers/loginControllers.js"> controllers/loginController.js </a></strong>
> - <strong><a href="../src/backend01/src/server.js"> Rota /api/users </a></strong>
### Instruções para Acesso:
| Método | Rota                          | Descrição                                           |
|--------|-------------------------------|---------------------------------------------------|
| PUT    |(http://localhost:4000/api/despesa/68d5d0bc24786dbcd7f4f0f8) | Retorna os dados cadastrais do usuario `:idUsuario` pelo ID do usuário. |



## RF15 - O sistema deve permitir a exclusão da conta de usuário

### Responsável: Maria Eduarda Rodrigues Antunes
### Estrutura de Dados: 

```json 
{
  "_id": "68e1a86cbfc4bf7b93415eda",
  "nome": "Silvia",
  "email": "silvia@gmail.com",
  "senha": "$2b$10$UvRFZHHYkBqyZ3eczCU2r.JTnYxI.WQKbFRqB3/wQJXfYLencLuba",
  "criadoEm": "2025-10-04T18:09:57.287Z",
  "__v": 0
}
```

### Artefatos:
> - <strong><a href="../src/backend01/src/models/User.js"> models/User.js </a></strong>
> - <strong><a href="../src/backend01/src/controllers/userController.js"> controllers/userController.js </a></strong>
> - <strong><a href="../src/backend01/src/routes/userRoutes.js"> routes/userRoutes.js </a></strong>

### Instruções para Acesso:


A API de **Usuários** está rodando localmente na porta `3000` e disponibiliza a seguinte rota para exclusão da conta de um usuário:

| Método | Rota                             | Descrição |
|--------|----------------------------------|------------|
| DELETE | http://localhost:3000/users/:id  | **Exclui a conta de um usuário** do sistema. Substitua `:id` pelo ID do usuário. |

---

```json
{
  "message": "Usuário deletado"
}
```
