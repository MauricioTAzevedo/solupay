# Testes de Integração no Backend

## O que são Testes de Integração?

Testes de integração são testes automatizados que verificam se diferentes módulos ou componentes de um sistema funcionam corretamente quando integrados. Ao contrário dos testes unitários, que testam pequenas unidades isoladas de código, os testes de integração focam na interação entre várias partes do sistema, como classes, bancos de dados, APIs externas, entre outros.

## Por que são Importantes?

Testes de integração ajudam a:

- Garantir que os diferentes componentes do sistema funcionem bem juntos.
- Detectar problemas que possam surgir da interação entre módulos, como erros de comunicação ou incompatibilidades.
- Validar cenários de uso realistas, onde múltiplas partes do sistema precisam interagir.

## Configuração do Ambiente

Para começar a escrever testes de integração em um projeto backend utilizando C#, siga os passos abaixo:

1. **Instale o Vitest**:

   ```bash
   npm install -D vitest @testing-library/react @testing-library/jest-dom @testing-library/user-event msw jsdom
   ```

3. **Crie a estrutura das pastas e o Vitest config**: 

    ```bash
        Mode                 LastWriteTime         Length Name
    ----                 -------------         ------ ----
    d-----        25/10/2025     23:41                integration
    d-----        25/10/2025     23:41                mocks
    -a----        25/10/2025     23:41            381 setup.ts
    ```

    ```typescript
    import { defineConfig } from 'vitest/config'
    import react from '@vitejs/plugin-react'

    export default defineConfig({
      test: {
        coverage: {
          provider: 'v8',
          reporter: ['text', 'json', 'html'],
          reportsDirectory: './coverage',
          thresholds: {
            lines: 20,
            functions: 10,
            branches: 5,
            statements: 15
          }
        }
      }
    })
    ```

4. **Cofigurar dados de Teste**: 

    ```typescipt
    export const mockDespesasCategoria = [
    {
      categoria: "Outros",
      total: 100,
      // Campos adicionais que o componente espera
      name: "Outros",
      value: 100,
      color: "#4ade80"
    }
    ]
    ```

5. **Connfigurar os Testes**: Criar arquivos de teste e, se necessário, mock das requisições.

6. **Rodar os Tests**: 

    ```bash
    npm run test:coverage
    ```

## Registro dos Testes

### Função: getIndicadores

#### Descrição
Busca os indicadores financeiros do usuário para um período específico (mês/ano).

#### Comportamento Esperado
- Retorna objeto com indicadores financeiros com status 200;
- Inclui totais de receitas, despesas, investimentos e balanço geral;
- Calcula automaticamente o período (startDate/endDate) baseado no mês/ano;
- Trata erros da API com estados de loading e error.

#### Cenários de Teste

| ID    | Cenário                         | Entrada                                   | Condição                     | Saída Esperada                                                                                                                          |
| ----- | ------------------------------- | ----------------------------------------- | ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------- |
| UI-01 | Sucesso ao carregar indicadores | `useIndicadores('user123', '10', '2025')` | API retorna dados válidos    | `loading = false`, `error = null`, `indicadores.totalReceitas = 710`, `indicadores.totalDespesas = 100`, `indicadores.totalGeral = 610` |
| UI-02 | Estado de carregamento          | `useIndicadores('user123', '10', '2025')` | Requisição em andamento      | `loading = true`                                                                                                                        |
| UI-03 | Erro ao buscar indicadores      | `useIndicadores('user123', '10', '2025')` | Falha na comunicação com API | `error = 'Erro ao carregar indicadores'`                                                                                                |
#### Evidência

<img width="827" height="215" alt="image" src="https://github.com/user-attachments/assets/8a2bb195-f9cf-4ebe-8cc1-25323c98aff9" />

---

### Função: useDashboardData

#### Descrição
Hook responsável por buscar e consolidar os dados exibidos no dashboard financeiro, incluindo informações de economia mensal, despesas por categoria, evolução de despesas e saldos das contas. Controla também o estado de carregamento e o tratamento de erros durante a comunicação com a API.

#### Comportamento Esperado
- Retorna corretamente os dados do dashboard quando a requisição é bem-sucedida;
- Mantém o estado loading enquanto os dados são carregados;
- Exibe a mensagem de erro quando ocorre falha ao buscar os dados.

#### Cenários de Teste
| ID     | Cenário                                | Entrada                                     | Condição                     | Saída Esperada                                                                                             |
| ------ | -------------------------------------- | ------------------------------------------- | ---------------------------- | ---------------------------------------------------------------------------------------------------------- |
| UDD-01 | Sucesso ao carregar dados do dashboard | `useDashboardData('user123', '10', '2025')` | API retorna dados válidos    | `loading = false`, `error = null`, `data.despesaPorCategoria.length = 1`, `data.contasPorSaldo.length = 3` |
| UDD-02 | Estado de erro                         | `useDashboardData('user123', '10', '2025')` | Falha na comunicação com API | `error = 'Erro ao carregar dashboard'`                                                                     |
| UDD-03 | Estado de carregamento                 | `useDashboardData('user123', '10', '2025')` | Requisição em andamento      | `loading = true`                                                                                           |

#### Evidência

<img width="827" height="215" alt="image" src="https://github.com/user-attachments/assets/8a2bb195-f9cf-4ebe-8cc1-25323c98aff9" />

---

### Função: useRelatorios

#### Descrição
O hook useRelatorios é responsável por gerar relatórios financeiros no sistema Web. Ele abstrai a chamada à API e retorna o estado atual do processo (loading, erro, dados), permitindo que componentes consumam relatórios como:

- Fluxo de Caixa
- Progresso de Objetivos
- Patrimônio Líquido
  
O hook fornece também:

- gerarRelatorio: função para solicitar um relatório
- limparError: função para resetar o estado de erro

Os testes validam o comportamento do hook utilizando mock para controlar os retornos.

#### Comportamento Esperado
- Retorna os dados corretos de cada tipo de relatório;
- Controla corretamente o estado loading;
- Propaga erros quando a função gerarRelatorio falha;
- Recebe e utiliza corretamente os parâmetros enviados;
- Calcula médias ou somas quando necessário (ex.: progresso de objetivos, patrimônio);
- Ordena e valida arrays quando aplicável.

#### Cenários de Teste
| ID    | Cenário                                              | Entrada                                           | Condição                          | Saída Esperada                                                                          |
| ----- | ---------------------------------------------------- | ------------------------------------------------- | --------------------------------- | --------------------------------------------------------------------------------------- |
| UR-01 | Carrega relatório de Fluxo de Caixa com sucesso      | `gerarRelatorio({ tipo: 'fluxo-caixa' })`         | Hook retorna mock válido          | Entradas = 3000, Saldo Líquido = 2000                                                   |
| UR-02 | Expor corretamente o estado loading                  | `useRelatorios()`                                 | loading = true                    | `loading === true`                                                                      |
| UR-03 | Expor corretamente o estado de erro                  | `useRelatorios()`                                 | error = 'Erro ao gerar relatório' | `error` igual à mensagem retornada                                                      |
| UR-04 | Carregar Progresso de Objetivos e validar média      | `gerarRelatorio({ tipo: 'progresso-objetivos' })` | Hook retorna mock válido          | Média calculada deve corresponder ao valor em `resumoGeral.percentualMedioConclusao`    |
| UR-05 | Propagar erro ao gerar relatório                     | `gerarRelatorio()`                                | Função lança exceção              | `rejects.toThrow('Sem resposta do servidor')`                                           |
| UR-06 | Chamar gerarRelatorio com parâmetros corretos        | `gerarRelatorio({ ... })`                         | Hook mockado                      | `gerarRelatorio` chamado com os valores esperados                                       |
| UR-07 | Carregar relatório de Patrimônio Líquido com sucesso | `gerarRelatorio({ tipo: 'patrimonio-liquido' })`  | Hook retorna mock válido          | Total = 12500, soma da evolução = 12500, itens ordenados por data, tamanho do array = 3 |

#### Evidência
<img width="765" height="228" alt="image" src="https://github.com/user-attachments/assets/2308de69-8c91-4dc0-83e5-5e6337cdc71c" />


