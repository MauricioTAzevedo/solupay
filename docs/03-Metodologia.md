# Metodologia

<span style="color:red">Pré-requisitos: <a href="02-Especificação do Projeto.md"> Especificação do Projeto</a></span>

A equipe Solupay adota um processo ágil com foco em segurança, rastreabilidade e qualidade. O desenvolvimento é organizado em sprints curtas, com entregas incrementais e revisões frequentes.

---

## Ambientes de Trabalho

| Ambiente  | Ferramenta / Plataforma       | Propósito                                             |
| --------- | ----------------------------- | ----------------------------------------------------- |
| Local     | VS Code, Node.js, MongoDB     | Desenvolvimento com dados sintéticos, `.env` local    |
| Sandbox   | APIs de provedores            | Testes de integrações financeiras sem afetar produção |
| Staging   | GitHub Actions (CI/CD)        | Build, testes e validação antes de produção           |
| Produção  | AWS / Vercel /                | Deploy controlado, monitoramento, backups             |
| QA/Testes | Jest                          | Testes unitários, integração e ponta a ponta          |

---

## Controle de Versão

* **Ferramenta:** Git + GitHub
* **Branches:**

  * `main` → estável e pronta para deploy
  * `mauricio/*` → branch de testes do colega de trabalho Mauricio
  * `ana*` → branch de testes da colega de trabalho Ana
  * `emily*` → branch de testes da colega de trabalho Emily
  * `estefany*` → branch de testes da colega de trabalho Estefany
  * `maria*` → branch de testes da colega de trabalho Maria

* **Commits:**

  * `feat:` nova feature
  * `fix:` correção
  * `chore:` manutenção
  * `docs:` documentação
* **Pull Requests:**

  * Checklist obrigatório
  * Revisão de pelo menos 1 membro
  * CI verde antes do merge
  * Proteção de `main` contra push direto

---

## Gestão de Projeto

| Papel                | Responsável                                                |
| -------------------- | ---------------------------------------------------------- |
| Product Owner        | [nome]                                                     |
| Scrum Master         | [nome]                                                     |
| Devs                 | Ana Clara, Emily, Estefany, Maria Eduarda, Maurício, Vitor |
| QA / Infra (rodízio) | [nome]                                                     |

* **Processo Scrum simplificado:**

  * **Sprint:** 2 semanas
  * **Daily:** 10–15 min
  * **Planejamento:** backlog + critérios de aceitação
  * **Revisão & Retro:** ao final de cada sprint

* **Ferramentas:**

  * GitHub (issues, projects, CI/CD)
  * Slack / Teams (comunicação)
  * Figma / diagrams.net (design)
  * VS Code (desenvolvimento)

---

## Qualidade & Segurança

* **Testes:**

  * Unitários (cálculos financeiros, tolerância ≤ R$0,01)
  * Integração (APIs, sandbox)
  * E2E (fluxos de transações e relatórios)
  * Performance (picos de uso)

* **Segurança:**

  * TLS + criptografia em repouso
  * RBAC para funções críticas
  * Logs de auditoria
  * Conformidade com LGPD

* **Monitoramento:**

  * Sentry / ELK → erros e alertas
  * Backups automáticos testados
  * Dashboards de uso e latência

---

## Critérios de Aceitação

Uma entrega só é válida se:

* Atender requisito funcional da issue
* Passar em todos os testes automatizados
* Validar cálculos dentro da tolerância definida
* Ser validada em sandbox/staging
* Incluir documentação atualizada

---

## Riscos e Mitigação

| Risco                   | Mitigação                       |
| ----------------------- | ------------------------------- |
| Dados sensíveis         | Criptografia + RBAC + auditoria |
| Erros em cálculos       | Testes unitários + integração   |
| Falha de integração     | Sandbox + CI/CD                 |
| Drift de IA (se houver) | Monitoramento + re-treino       |

---
