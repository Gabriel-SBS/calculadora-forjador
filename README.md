# Oficina do Forjador

Fiz esta ferramenta para mesas de D&D 5e que usam a classe Forjador do *Guia de Xyleff Sualky para Coisas Impensáveis*, escrito por Felix Klaus. A regra de materiais do livro é muito boa, mas na hora de forjar uma espada no meio da sessão ninguém quer parar o jogo para multiplicar PDE por material, aplicar desconto de Artesão, dividir mão de obra e somar horas por tier. A página faz essa conta e mostra de onde saiu cada número.

Usar online: https://gabriel-sbs.github.io/calculadora-forjador/

Tudo roda num único arquivo `index.html`, sem instalação. Dá para usar direto no GitHub Pages ou baixar e abrir offline no navegador. No celular, adicionando à tela inicial ela abre como app e funciona sem internet depois da primeira visita.

## O que tem na página

As quatro oficinas ficam nas abas do topo (também acessíveis pelas teclas 1 a 4):

- Forja: armas, armaduras, escudos, focos e instrumentos com os 69 materiais do Guia, 26 modificações, comparador lado a lado, Manutenção Diária no Grupo e Estoque de Matéria-Prima.
- Arcano & Alquimia: criação e encantamento de itens mágicos (p. 169), checagem de StarWood, StarStone e StarMetal, Conjuração da Forja Arcana e Transmutação de Material do Alquimista.
- Bombas: as 18 bombas e bombinhas do Guia, munições (inclusive armas de fogo e canhão) e as 11 pólvoras, com estoque de cargas na mochila.
- Herbalismo: as 23 receitas herbáceas, controle de estoque dos 8 ramos e lista de compras automática.

Na barra do personagem ficam o seletor de perfis (`Alt+P`), nível (1 a 20), arquétipo, BP, Descanso longo, Ficha (`Alt+F`), Resumo p/ Mestre (`Alt+R`), Modo Sessão e Diário. Com a Progressão ligada no topo, a tela mostra só o que o seu personagem já liberou no nível atual.

Os valores aparecem em PO, PP e PC (1 PO = 10 PP = 100 PC), com piso de 1 PC quando a conta fica abaixo disso. Nos campos de preço dá para trocar a moeda clicando direto em PO, PP ou PC.

## Personagens, Mesas, Modo Editor e Ficha

Em Personagens e Mesas (`Alt+P`) você cria vários personagens independentes, transfere ouro, ramos ou itens do Arsenal entre eles e separa campanhas em mesas diferentes. Na aba Mesas ficam as Regras da Casa, o Homebrew (materiais e equipamentos próprios) e o Modo Editor do Catálogo. Ligando o Modo Editor, aparece um ícone de lápis em cada material da Enciclopédia para mudar preço, dureza ou acrescentar regras só naquela mesa, mantendo o nome do livro travado. Se apagar a edição, volta ao padrão do Guia.

Na Ficha (`Alt+F`) ficam a Carteira (PO, PP e PC com histórico, divisão de saque e Desfazer), o Arsenal do Personagem, o Caderno formatado, a Manutenção Diária, as Estatísticas da Oficina, a impressão limpa em PDF e a tabela dos 20 níveis. No Arsenal, cada item mostra se está equipado, na mochila ou guardado (somando o peso pela Força) e tem um botão de Efeitos com espaço para até 25 mil caracteres formatados (`#` título, `##` subtítulo, negrito, itálico, tópicos e modo leitura para itens longos de campanha).

O botão Guia no topo abre um tutorial com prints mostrando onde fica cada função e um atalho para ir direto até ela. Pelo teclado, `Ctrl+K` (ou a lupa no topo) busca qualquer tela do site, e `?` lista os atalhos.

No rodapé ficam o Backup `.json` (v4, com verificação de integridade), a exportação da ficha em `.md` e o Diagnóstico, que inclui a Ponte com a Cozinha do Cozinheiro para trocar Carteira, 8 Ramos e Regras de Economia. Cada dado da página pode ser rolado no app ou digitado com o número da mesa: Trabalho Braçal, o rendimento de munição, pólvora e bombinhas, o Forragear e o Herbolário do dia. Rolando no app, o resultado já vai copiado com cada dado e o total, pronto para colar no Discord.

## Como montar o arquivo e rodar os testes

O `build.py` junta os arquivos de `src/` no `index.html` único, divididos em `data/`, `core/`, `regras/` e `ui/`.

```bash
python build.py
node --test tests/*.test.js
node tests/e2e.js
```

O que está em `src/core/` é igual nas três calculadoras e no molde. Para mudar algo ali, edite numa delas e rode `python tools/sincronizar.py --aplicar`, que copia para as outras e refaz o `index.html` de cada uma. O teste `nucleo.test.js` falha se alguma cópia ficar diferente. Os prints do Guia saem de `node tools/prints-guia.js`.

---

Conteúdo de fã, não oficial. *Dungeons & Dragons* é marca da Wizards of the Coast. A classe Forjador e as regras de materiais, bombas e herbalismo são do *Guia de Xyleff Sualky para Coisas Impensáveis*, de Felix Klaus.
