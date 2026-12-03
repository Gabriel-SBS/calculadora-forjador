# Roadmap e Padrão de Versionamento

Este documento organiza como as versões da Calculadora do Forjador vão evoluir daqui para frente. A major (`X.0`) é o lançamento: chega grande, com a mudança de estrutura e os recursos novos juntos. Os números menores vêm depois para lapidar o que a major trouxe, cada um com um foco definido: primeiro arrumamos a casa (estrutura, design e estabilidade), depois melhoramos o que já existe e só no final do ciclo empilhamos conteúdo novo antes da próxima major.

## Regra dos números (`X.1` a `X.9` → `X+1.0`)

- `.1` — Código, organização interna e cobertura de testes
- `.2` — Design, responsividade no celular e acessibilidade
- `.3` — Estabilidade, persistência (`localStorage`, Backup `.json`), links e PWA
- `.4` — Melhorias nas ferramentas que já existem
- `.5` — Integrações entre blocos e entre as 4 oficinas
- `.6` — Qualidade de vida e atalhos para usar mais rápido na mesa
- `.7` — Recursos menores novos que encaixam no fluxo atual
- `.8` — Conteúdo novo e opções de personalização
- `.9` — Estabilização geral e preparação do formato de dados para a próxima major
- `X+1.0` — Lançamento grande: mudança de estrutura ou forma de uso junto com o pacote de recursos novos da versão

Bugs urgentes que aparecerem no meio do caminho entram como patch (`8.1.1`, `8.2.1`...) sem bagunçar a ordem do ciclo.

---

## Ciclo atual: `v8.1` até `v9.0`

### Bloco 1: Base e estrutura

- [x] **v8.1 — Código e testes**
  Dividir `src/ui/init.js` em módulos menores por responsabilidade (perfil, carteira, estoque, durabilidade, manutenção e backup), eliminar código repetido e cobrir com testes automatizados (unitários e Playwright) os recursos da v8.0.

- [x] **v8.2 — Design, celular e acessibilidade**
  Revisar os modais novos (*Cartão PNG* e *Enciclopédia de Materiais*) em telas pequenas, ajustar espaçamentos, foco por teclado, contraste nos temas claro e escuro e acabamento dos cards de Carteira, Durabilidade e Receitas.

- [x] **v8.3 — Estabilidade, backup e PWA**
  Blindar a importação do Backup `.json` (aviso de versão, validação segura e opção de mesclar sem perder o que já está salvo), testar o fluxo offline do `sw.js` e revisar os links compartilháveis (`?s=` e `?l=`).

### Bloco 2: Melhorias no que já existe

- [x] **v8.4 — Refino das ferramentas atuais**
  Permitir anotar origem/observação em cada receita rara descoberta, filtrar e resumir entradas/saídas na Carteira e facilitar a busca em Manutenção Diária e Durabilidade.

- [x] **v8.5 — Integrações entre blocos e oficinas**
  Adicionar ação de concluir item na Lista da sessão já descontando Carteira + Estoque de Matéria-Prima e registrando em Durabilidade, além de abrir o *Cartão PNG* direto a partir de itens salvos nos Favoritos ou na Lista.

- [x] **v8.6 — Qualidade de vida na mesa**
  Atalhos rápidos de saque e troco na Carteira, resumo da sessão pronto para mandar ao Mestre no Discord e menos cliques para alternar entre oficinas durante o jogo.

### Bloco 3: Conteúdo novo e preparação

- [x] **v8.7 — Recursos menores novos**
  Registro rápido de *Trabalho Braçal* (8h + 25 PO na cidade, p. 126) ligado à Carteira e bloco de anotações livres da oficina/campanha salvo no backup.

- [x] **v8.8 — Conteúdo e personalização**
  Ícone do tipo de item no *Cartão PNG* (10 ícones vetoriais 2× HD + 6 cores de destaque + copiar imagem + JSON VTT), bloco de Regras da Casa, melhorias de Homebrew e exportação em CSV e Markdown (`.md`).

- [x] **v8.9 — Ponte para a v9.0**
  Revisão geral de bugs, performance e preparação do formato de armazenamento e backup (camada de perfis, Backup v3 com checksum, Ponto de Recuperação automático, modal de Diagnóstico e campo Nome do Personagem) para receber vários personagens na v9.0 sem quebrar backups antigos.

### Próxima major

- [ ] **v9.0 — Personagens, Mesas e Campanha**
  Múltiplos Perfis e Mesas locais (ex.: *Jordan*, *Tharion*, *Teste de Build*, cada Mesa com seu Homebrew e Regras da Casa), Modo Sessão com resumo automático e Diário de Campanha, Arsenal do Personagem, Planejador de Downtime, Orçamento da Oficina, Enciclopédia inteligente, Comparador A vs B, Cartão PNG do Personagem, Paleta `Ctrl+K`, Backup v4 e Pacote da Mesa.

### Visão futura — Projeto ampliado (todas as classes do Guia)

- [ ] **Hub Multi-Classes e Gestão de Grupo**
  Quando o projeto se expandir para reunir o *Forjador*, o *Cozinheiro* e as demais classes do *Guia de Xyleff Sualky* numa ferramenta unificada: transferência de ouro e entrega de itens/refeições entre personagens do grupo, perfil de *Cofre do Grupo* e **Visão da Mesa** consolidada (saldo, encomendas pendentes, sintonizações e estado dos equipamentos de todos os membros).
