# Especificações do Projeto

## Personas

Persona 1:

Rafael Martins tem 16 anos, é estudante do ensino médio e ganha uma mesada de meio salário mínimo. Rafael usa a aplicação para controle financeiro, acompanhar seus gastos de lanches feitos na escola e uma maneira de poupar para comprar os novos video games que estão lançando.

Persona 2:

Pricila Costa tem 25 anos, trabalha como enfermeira e ganha três salários mínimos. Pricila gasta muito dinheiro com seu cartão de crédito, porém está com intenção de se casar com seu noivo e precisa de utilizar a aplicação para fazer uma organização de gastos e sua poupança. Futuramente pretende morar junto com o marido, então precisa de uma forma de controlar as despesas de casa e não deixar que o cartão de crédito gaste todo seu salário.

Persona 3:

Antonio Oliveira tem 35 anos, trabalha como motorista de aplicativo, não tem uma renda fixa e é a principal fonte de renda da família que conta com a esposa e um filho de 3 anos. Antonio  tem a intenção de usar a aplicação para ter um controle de seus gastos e ganhos no trabalho de forma diária para saber se o dia de trabalho foi lucrativo o suficiente ou não, necessita de uma forma de controlar os gastos da casa e de pensar nas despesas com o filho.


## Histórias de Usuários

Com base na análise das personas forma identificadas as seguintes histórias de usuários:

|EU COMO... `PERSONA`| QUERO/PRECISO ... `FUNCIONALIDADE` |PARA ... `MOTIVO/VALOR`                 |
|--------------------|------------------------------------|----------------------------------------|
|Rafael              | Aprender sobre o gerenciamento de finanças | Para melhorar o controle do meu dinheiro|
|Rafael              | Somar quanto dinheiro vou juntar guardando semanalmente| Permitir que possam administrar contas |
|Pricila             | Somar quanto eu vou ter investido em curto, médio e longo prazo | Saber quanto teria no total próximo da data do casamento|
|Pricila             | Eliminar dívidas| A fim de evitar negativação de crédito |
|Antonio             | Administrar quanto ganho e gasto durante um dia de trabalho como motorista de aplicativo| Saber quanto ganharia líquido ao final do dia|
|Antonio             | Gerenciar os gastos essenciais e lazer durante o mês| Organizar quanto sobra ao final do mês |


## Requisitos

### Requisitos Funcionais

|ID    | Descrição do Requisito  | Prioridade | Responsável |
|------|-----------------------------------------|----|----|
|RF-001| O sistema deve permitir o cadastro de usuário | ALTA | - |
|RF-002| O sistema deve permitir o login/autenticação de usuário | ALTA | - |
|RF-003| O sistema deve permitir o cadastro de Contas Bancárias | MÉDIA | - |
|RF-004| O sistema deve permitir o cadastro de receitas | ALTA | - |
|RF-005| O sistema deve permitir o cadastro de investimentos | MÉDIA | - |
|RF-006| O sistema deve permitir o cadastro de despesas | ALTA | - |
|RF-007| O sistema deve permitir o registro de transações entre as contas bancárias | MÉDIA | - |
|RF-008| O sistema deve permitir a tipificação e categorização de despesas e receitas | ALTA | - |
|RF-009| O sistema deve permitir a criação de objetivos | MÉDIA | - |
|RF-010| O sistema deve permitir a criação de grupos para controle financeiro de duas ou mais pessoas | BAIXA | - |
|RF-011| O sistema deve fornecer gráficos e indicadores com base nos dados financeiros | ALTA | - |
|RF-012| O sistema deve fornecer relatórios analíticos sobre a situação financeira do usuário | MÉDIA | - |
|RF-013| O sistema deve permitir que o usuário zere os dados a fim de retornar ao ponto inicial do controle | BAIXA | - |
|RF-014| O sistema deve permitir a atualização dos dados cadastrados | ALTA | - |
|RF-015| O sistema deve permitir a exclusão/desativação da conta | MÉDIA | - |

### Requisitos não Funcionais

|ID     | Descrição do Requisito  |Prioridade |
|-------|-------------------------|----|
|RNF-001| O sistema deve permitir deploy independente do frontend e backend. | ALTA | 
|RNF-002| Backend em Node.js com Express e frontend em React.    |  ALTA | 
|RNF-003| Todos os dados sensíveis devem ser criptografados em repouso. |  MÉDIA | 
|RNF-004| A aplicação web React deve ser totalmente funcional e responsiva, compatível com os navegaores Chrome, Firefox, Safari e Edge. |  MÉDIA | 
|RNF-005| Deve ser possível fazer deploy em ambientes cloud (AWS/Azure/GCP). |  ALTA | 
|RNF-006| As funções devem ter 100% de sucesso nos Testes Unnitários. |  MÉDIA | 

## Restrições

O projeto está restrito pelos itens apresentados na tabela a seguir.

|ID| Restrição                                             |
|--|-------------------------------------------------------|
|01| A modelagem de dados é restrita ao paradigma de documentos de bancos Não-Relacionais como o MongoDB |
|02| A comunicação entre frontend e backend está restrita ao padrão request-response síncrono, centralizada em endpoints específicos |
|03| Os custos operacionais com MongoDB Atlas e serviços de hospedagem (para API e frontend) são variáveis e escalam com o uso, porém não é permitido ultrapassar os custos previstos |
|04| O projeto está restrito a uma equipe que precisa dominar todo o espectro tecnológico (React, Node.js, MongoDB, CSS) |
|05| O lançamento inicial está restrito a um conjunto mínimo e pré-definido de funcionalidades essenciais dentro do prazo estipulado |


## Diagrama de Casos de Uso

<img src="img/Diagrama de caso de uso .png">


# Gerenciamento de Projeto

O Gerenciamento do Projeto fará com que a equipe compreenda de forma objetiva e clara a base do projeto como o tempo e tarefas ao decorrer do processo de desenvolvimento.

## Gerenciamento de Tempo

De acordo com o PMBOK®, Gerenciamento de Tempo do Projeto consiste no conjunto de processos necessários para garantir que um projeto termine no prazo estimado. Dessa forma, nosso gerenciamento foi organizado utilizando o gráfico de Gantt, para que a tarefa seja vista de forma organizada e para que tenha-se um controle sobre as datas de entrega.

Link do Grafico aqui [Grafico Gantt](https://app.clickup.com/90132166432/v/g/2ky4qdt0-333)

o Gráfico de Gantt é uma ferramenta visual de gestão de projetos que usa barras horizontais para ilustrar um cronograma de projeto, mostrando a lista de tarefas, as datas de início e fim, as dependências entre tarefas, os marcos e as pessoas ou equipas responsáveis por cada uma

![Gráfico de Gantt](img/GraficoGantt.png)

[Site utilizado para pesquisa](https://www.devmedia.com.br/gerenciamento-do-tempo-em-projetos-de-software-usando-pmbok/32920)

## Gerenciamento de Equipe

Para o Gerenciamento de Equipe, utilizamos o quadro Kanban, pois ajuda a priorizar tarefas e organizar o fluxo de trabalho, permitindo que a equipe visualize o progresso e se concentre nas atividades mais importantes.s. 

![Quadro Kanban](img/QuadroKanban.png)

Link do Quadro aqui [Kanban](https://github.com/orgs/ICEI-PUC-Minas-PMV-ADS/projects/2259/views/1?filterQuery=-status%3AReady)

