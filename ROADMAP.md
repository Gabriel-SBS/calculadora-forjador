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

## Ciclo atual: `v9.1` até `v10.0`

A v9.0 trouxe muita coisa de uma vez. Este ciclo existe para lapidar esses recursos com o uso real na mesa; os itens abaixo são o ponto de partida e mudam conforme os problemas aparecerem.

### Bloco 1: Base e estrutura

- [x] **v9.1 — Abas mais enxutas**
  Seletor de personagem refeito, com placa e menu no tema do site, e o mesmo menu nas listas do dia a dia; a moeda virou botões PO / PP / PC. Carteira, Arsenal, Manutenção, Caderno, Economia de Ação e Referência do nível saíram do fim das abas e foram para a Ficha do personagem (`Alt+F`). Regras da Casa e Homebrew foram para a aba Mesas, os comparadores da Forja viraram uma seção só e o Herbalismo juntou estoque, tabela e forrageamento em Ramos.

- [x] **v9.2 — Base, estabilidade e testes por bloco**
  Suíte E2E dividida em blocos nomeados com suporte a `--only=`, verificação do medidor de espaço no Diagnóstico e base alinhada com o Cozinheiro para o pareamento na Bancada Multiversal.

- [x] **v9.3 — Ponte Bancada Multiversal e Transferência entre Personagens**
  Exportar e importar o pacote `bancada-pacote-v1` (Carteira PO/PP/PC, Estoque dos 8 Ramos e Regras de Economia) entre o Forjador e o Cozinheiro, além de transferir ouro, ramos e itens entre personagens locais com Desfazer.

- [x] **v9.4 — Impressão limpa, Macros VTT e Estatísticas da Oficina**
  Folha limpa de impressão (`@media print` / PDF) na Ficha, botões de Macro Roll20 e Macro Foundry no Cartão PNG e bloco de Estatísticas da Oficina.

- [x] **v9.5 — Modo embutido (`?embed=1`) e ponte `postMessage`**
  Protocolo `postMessage` (`bancada:pronto`, `bancada:tema`, `bancada:abrir-aba`, `bancada:pedir-resumo`) idêntico ao Cozinheiro para abrir o Forjador dentro do site da Bancada Multiversal.

- [x] **v9.6 — Modo Editor na Enciclopédia, Ficha de Efeitos no Arsenal e Guia visual**
  Modo Editor do Catálogo por mesa (lápis em cada material da Enciclopédia, sem mudar o nome do livro), Ficha de Efeitos de até 25 mil caracteres nos cards do Arsenal, Caderno com barra de formatação e botão Guia com tutorial em prints.
  - [x] **v9.6.1 (patch)** — Economia da campanha aceita qualquer valor de 0,5× a 2×, para a ponte com o Cozinheiro não arredondar 1,2× para 1×. Cache `forjador-v9-6-1`.

- [ ] **v9.7 — Integrações e qualidade de vida na mesa**
  O que estava previsto para a v9.6 e ficou para depois: sinal do Orçamento entrando na Carteira, vendas do Arsenal aparecendo no resumo da sessão, Diário no Cartão do personagem. Junto, mais comandos na paleta `Ctrl+K` e menos cliques nos fluxos que mais se repetem durante a sessão.

### Bloco 3: Conteúdo novo e preparação

- [ ] **v9.8 — Recursos menores, conteúdo e personalização**

- [ ] **v9.9 — Ponte para a v10.0**

### Próxima major

- [ ] **v10.0 — a definir**
  O tema da próxima major sai das conversas ao longo deste ciclo.

---

## Ciclo anterior: `v8.1` até `v9.0`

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

### Major do ciclo

- [x] **v9.0 — Personagens, Mesas e Campanha**
  Múltiplos Perfis e Mesas locais (ex.: *Jordan*, *Tharion*, *Teste de Build*, cada Mesa com seu Homebrew e Regras da Casa), Modo Sessão com resumo automático e Diário de Campanha, Arsenal do Personagem, Planejador de Downtime, Orçamento da Oficina, Enciclopédia inteligente, Comparador A vs B, Cartão PNG do Personagem, Paleta `Ctrl+K`, Backup v4 e Pacote da Mesa.

### Visão futura — Projeto ampliado (todas as classes do Guia)

- [ ] **Hub Multi-Classes e Gestão de Grupo**
  Quando o projeto se expandir para reunir o *Forjador*, o *Cozinheiro* e as demais classes do *Guia de Xyleff Sualky* numa ferramenta unificada: transferência de ouro e entrega de itens/refeições entre personagens do grupo, perfil de *Cofre do Grupo* e **Visão da Mesa** consolidada (saldo, encomendas pendentes, sintonizações e estado dos equipamentos de todos os membros).
