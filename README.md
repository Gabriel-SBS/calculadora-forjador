# Calculadora do Forjador

Fiz esta calculadora para a minha mesa de D&D 5e, onde jogo com a classe **Forjador** do *Guia de Xyleff Sualky para Coisas Impensáveis*, escrito por Felix Klaus. A regra de materiais do Guia é ótima, mas na hora de forjar uma espada no meio da sessão ninguém quer ficar multiplicando PDE por material, aplicando desconto, dividindo a mão de obra e somando horas por tier. A calculadora faz essa conta e mostra de onde saiu cada número.

**Usar online:** https://gabriel-sbs.github.io/calculadora-forjador/

É um único arquivo HTML, sem instalação. Também dá para baixar o `index.html` e abrir direto no navegador, inclusive sem internet. No celular, dá para adicionar à tela inicial e ela abre como app; depois da primeira visita, ela continua abrindo mesmo sem internet.

## Como usar

No topo da página ficam o switch de **Progressão** (ligado por padrão), a barra de **Nível e Arquétipo** do personagem e as quatro abas do Guia:

- **Forja:** armas, armaduras, escudos, focos de conjuração e instrumentos musicais, com materiais, modificações, comparador lado a lado, materiais e equipamentos homebrew, **Manutenção Diária no Grupo** (*Aprimoramento Meticuloso*, p. 126–127), **Estoque de Matéria-Prima** (com busca por tier, ajuste rápido de kg e botão para descontar o item atual ao forjar), **Carteira** de moedas, **Economia de Ação** e tabela 1–20.
- **Arcano & Alquimia:** criação e encantamento de **Itens Mágicos** (p. 169) com vínculo ao item da Forja, checagem automática de StarWood/StarStone/StarMetal, **Conjuração da Forja Arcana** (CD/Ataque com INT) e **Transmutação de Material** do Alquimista (p. 130–131, com campo opcional de PDE avulso), com painel de custo/tempo próprio e envio para a Lista da sessão.
- **Bombas:** as 16 bombas e bombinhas (p. 216–220) com barra tática unificada e estoque de cargas de pólvora na mochila, munições (inclusive de armas de fogo e canhão, p. 159–160) e as 11 pólvoras do Guia.
- **Herbalismo:** as 23 receitas herbáceas, controle de estoque dos 8 ramos (com botão `+2` para forragear e opção *Do estoque* com desconto em 1 clique), lista de compras automática com botão de copiar e destaque dos ramos usados na tabela.

Logo abaixo das abas fica a barra de **Perfil do Forjador** com **Nível (1–20)**, **Arquétipo** (*Forjado na Batalha*, *Forja Arcana* ou *Alquimista*), **BP**, botão **Descanso longo (+1d)** (limpa aprimoramentos expirados de 24h) e **Talentos de Arquétipo** (*Arquétipo Extra* p. 211 e *Arquétipo Duplo* p. 214). Com **Progressão** ligada no topo, a tela mostra só o que o seu personagem já liberou e impede que habilidades acima do nível entrem na conta.

Na **Forja de Equipamento**:

1. Em **Equipamento do Guia**, clique no campo para ver a lista completa ou digite parte do nome ("espada longa", "cota de malha", "orbe") ou a categoria ("armas", "armaduras", "escudos", "focos", "instrumentos"). O PDE, o tipo e o peso são preenchidos sozinhos. Todas as buscas da calculadora abrem a lista completa ao clicar e contam com botão **limpar item** para começar outra peça sem apagar as opções do personagem.
2. Em **Materiais**, busque pelo nome ("aço", "prata", "coral", "pedra filosofal"), pelo tier ("tier d" a "tier s") ou pelo tipo ("metal", "vegetal", "geologico", "organico"). Dá para juntar até 4 materiais no mesmo item (ou até 6 na **Excalibur**, do 20º nível) ou cadastrar materiais e equipamentos próprios da mesa nos blocos **Homebrew** (com suporte a Material Vivo, peso `÷2`/`×2` e exportação/importação `.json`).
3. Em **O Forjador**, ligue o que vale para o seu personagem. Em **Custo** ficam o talento Artesão (com escolha entre duas compras de −36% ou uma de −20%, sincronizada com *Bombas e Munições*) e se você já tem os materiais; em **Tempo e qualidade**, Pressa, Obra-Prima, **Com ajudante** (que corta o tempo pela metade no painel e na lista) e o bloco **Nível alto (14–20)** com O Melhor dos Melhores, Criações Automáticas e Excalibur.
4. Em **Finalidade**, escolha entre **Uso próprio**, **Para venda** (com margem de lucro e atalhos rápidos de `25%`, `50%` e `100%`) ou **Consertar quebrado** (metade do valor do item, p. 173, com a mão de obra dividida por 2 pelo Trabalhador Itinerante).
5. O custo e o tempo aparecem no painel de resultado (no computador ele fica fixo na lateral; no celular, uma barra no rodapé mostra os dois enquanto você rola). Logo abaixo vêm a conta passo a passo, a comparação com loja, alquimista ou ferreiro comum e os detalhes de vantagens, receitas ou tempo de produção.

Os valores aparecem em moedas do D&D: peças de ouro (PO), prata (PP) e cobre (PC), com 1 PO = 10 PP = 100 PC, arredondados para a peça de cobre. Uma flecha, por exemplo, custa 5 PC, e não 0,05 PO. Como não existe moeda menor, **1 PC é o menor custo possível**: um item que dá 0,32 PC na conta sai a 1 PC, e a conta mostra essa linha. Electro e platina ficam de fora porque o Livro do Jogador diz que são incomuns em transações.

Os campos de preço (PDE, PDE da munição e custo do encantamento) têm um seletor **PO / PP / PC** ao lado. Dá para digitar `5` em PC em vez de `0,05` em PO; a calculadora converte sozinha, e o link compartilhado guarda a moeda escolhida.

Os valores ficam salvos no navegador e dá para exportar ou importar um **backup completo em `.json` (v4, com verificação de integridade e escolha entre um personagem, a mesa ou tudo)** no rodapé (levando estado, lista, carteira, estoque de ramos, estoque de pólvora, estoque de matéria-prima, manutenção do grupo, favoritos, sintonizados, caderno, regras da casa e itens homebrew entre celular e PC), **exportar ficha (`.md`)** para Obsidian/Notion ou abrir o painel **diagnóstico** (uso do armazenamento por bloco, Ponto de Recuperação automático, verificação/reparo e limpeza só da sessão).

Se a sua mesa usar ajustes próprios, o bloco **Regras da Casa** (100% igual ao Guia por padrão) permite configurar horas de trabalho por dia (`4h`–`12h`), desconto do talento Artesão (`0%`–`50%`), investimento de Trabalho Braçal, multiplicador de economia da campanha (`0,5×`–`2×`) e limite de Sintonização, exibindo um selo discreto no topo sempre que houver alguma regra alterada.

### Copiar, compartilhar, lista, favoritos e carteira

- **Copiar resultado** gera um texto pronto para colar no Discord ou no WhatsApp da mesa, com item, materiais, custo, tempo, modificador e dureza.
- **Cartão PNG** gera uma carta visual do item atual em 2× HD nos temas das 4 oficinas (**Forja**, **Arcano**, **Bombas**, **Herbalismo**), **Pergaminho** ou **Carta Mítica**, com 10 ícones vetoriais (Espada, Machado, Arco, Armadura, Escudo, Cajado, Anel, Bomba, Poção e Lira — detectados automaticamente ou escolhidos à mão), 6 cores de destaque personalizadas (Ouro, Rubi, Esmeralda, Safira, Ametista e Obsidiana), efeitos visuais de cada modo, download em `.png`, **Copiar imagem** (para colar com `Ctrl+V` no Discord/WhatsApp), Markdown e **JSON (VTT)** para Foundry/Roll20.
- **Explorar catálogo** (na seção Materiais) abre a **Enciclopédia de Materiais** com filtros por função, tier, categoria, peso leve, Material Vivo, indestrutível e receitas conhecidas, além de botão para aplicar direto na Forja.
- **Copiar link** gera um endereço (`?s=...`) com a oficina, o item, os materiais e as opções preenchidos. Quem abrir o link vê a mesma conta no navegador (links da Calculadora do Cozinheiro são ignorados com aviso).
- **Adicionar à lista** guarda o item atual na **Lista da sessão**, que soma custo, tempo e peso em kg de todas as oficinas. Dá para ajustar quantidade (`−` e `+`), clicar em **Abrir** (mantendo o perfil atual do personagem), **Copiar** um item isolado, copiar toda a lista formatada para o **Discord**, baixar em **CSV** (Excel / Google Sheets), usar os botões de **Downtime** (`+4h`, `+8h`, `+12h / 1 dia` gerais ou `+4h` em um item específico), marcar o que já ficou pronto, enviar a lista por link (`?l=...`) e apagar só os concluídos.
- **Projetos Favoritos** guarda receitas frequentes de qualquer oficina com campo de busca para recarregar em 1 clique sem misturar com as encomendas pendentes da sessão.
- **Carteira (PO, PP e PC)** acompanha o ouro do personagem em todas as 4 abas, com ajuste rápido (`Receber +` / `Gastar −`), histórico recente, botão para pagar o item atual (ou receber venda) e quitar os itens pendentes da Lista da sessão, sempre com opção de Desfazer.
- **Novidades** no topo e no rodapé abre o histórico completo de versões direto na página.

### Personagens, mesas e campanha

- **Personagens:** o seletor no começo da barra do Perfil troca de personagem (ou `Alt+P`). Cada um tem Carteira, Lista, Estoques, Arsenal, Caderno e Diário próprios. Em **Gerenciar...** dá para criar, duplicar, renomear, escolher uma cor e excluir (com Desfazer e lixeira).
- **Mesas:** juntam personagens da mesma campanha. Cada mesa tem as próprias Regras da Casa e o próprio Homebrew. O **Pacote da Mesa** exporta só isso para o resto do grupo, e o botão **Link** de cada personagem gera um endereço (`?p=...`) para abrir a ficha em outro aparelho.
- **Modo Sessão:** **Iniciar sessão** guarda uma foto do personagem; **Encerrar sessão** compara com o estado de agora e lista ouro, itens concluídos, matéria-prima, ramos, pólvora, durabilidade, Trabalho Braçal e descansos. Dá para pôr título e notas, copiar para o Discord, baixar `.md` ou guardar no **Diário de Campanha**, que tem busca, filtro e exportação. As três últimas sessões também saem na Ficha `.md`.
- **Arsenal:** cada item diz se está equipado, na mochila ou guardado, com peso e origem. Preenchendo a Força, a calculadora mostra a carga (`Força × 7,5 kg`; o que está guardado não pesa). Pelo card dá para sintonizar, gerar o Cartão PNG, consertar na Forja e vender pelo preço da Forja direto para a Carteira.
- **Planejar dias e Orçamento (na Lista):** o planejador distribui as horas pendentes pelos dias de folga, na ordem que você escolher, e avisa quando falta ouro, matéria-prima, ramos ou pólvora; **Aplicar dias** conclui o que fecha e lança as horas do resto. O orçamento usa margem sobre o custo, sinal e prazo em dias, em texto para o Discord ou recibo PNG.
- **Forja inteligente:** com um item montado, a Enciclopédia mostra quanto cada material custaria e filtra por **Cabe na minha Carteira** e **Tenho no Estoque**. **Comparar Projetos (A vs B)** salva o item atual como A e coloca lado a lado com o que você montar depois.
- **Atalhos:** `Ctrl+K` (ou a lupa no topo) abre a paleta de comandos, que também troca de personagem; `?` mostra todos os atalhos. O **Cartão PNG do personagem** (em Gerenciar personagens ou na paleta) resume nível, ouro, equipamento e a última sessão numa imagem.
- **Bancada Multiversal, impressão e VTT:** no **Diagnóstico** dá para exportar e importar o pacote `bancada-pacote-v1` (Carteira PO/PP/PC, Estoque dos 8 Ramos e Regras de Economia) direto com a Calculadora do Cozinheiro; em **Personagens e Mesas** dá para transferir ouro, ramos e itens do Arsenal entre personagens locais com Desfazer. Na **Ficha** há botão de **Imprimir / PDF** (folha limpa em preto e branco) e **Estatísticas da Oficina**; no **Cartão PNG** há botões de **Macro Roll20** e **Macro Foundry**. Abrir com `?embed=1` ativa o modo compacto e o protocolo `postMessage` para rodar dentro do site da Bancada Multiversal.

Nenhum desses recursos rola dados: o Modo Sessão, o Planejador e o Trabalho Braçal só registram o que você rolou na mesa.

## Aparência

No topo da página há quatro controles:

- **Tema (lua / sol):** troca entre o tema diurno e o noturno, numa onda que sai do botão. Na primeira visita a calculadora segue o tema do seu sistema; depois lembra a sua escolha.
- **Progressão:** mostra só os recursos liberados para o nível e arquétipo atuais ou abre tudo para consulta livre.
- **Mostrar dureza:** esconde a Dureza do item pronto, para mesas que não usam a regra opcional de quebra de equipamentos.
- **Modo forja / arcano / pólvora / jardim:** liga a animação ambiente no fundo da página, mudando conforme a oficina ativa (**brasas** na Forja, **faíscas arcanas** em Arcano & Alquimia, **névoa de pólvora** em Bombas e **folhas botânicas** em Herbalismo). Vem desligado e é só enfeite: não muda nenhuma conta.

Se o sistema estiver com "reduzir movimento" ligado, a troca de tema é instantânea e as brasas ficam paradas. No Firefox a troca de tema também é instantânea, porque ele ainda não tem suporte à animação.

## O que ela calcula

**Custo**
- PDE × multiplicador do material, com o Trabalhador Itinerante do Forjador (paga só a matéria-prima, ou seja, metade) e o desconto de 20% do talento Artesão.
- Modos "Para venda" (com margem de lucro) e "Consertar quebrado" (metade do valor do item, p. 173, pagando só a matéria-prima pelo Trabalhador Itinerante).
- As 26 modificações de armas e equipamentos (p. 163–167). Elas entram no valor-base antes de multiplicar pelo material, como o livro manda. Se o item já existe, a calculadora cobra só a modificação vezes o material.
- Munições custam o preço de 4 unidades e rendem 2d4. Pólvoras custam 2 unidades e rendem 1d4 (p. 171).
- As 8 modificações de munição (p. 160), uma por munição: preço fixo por munição transformada (a Assobiante sai 5 PO a cada 5), fora do multiplicador do material. Dá para modificar munições novas, somando ao custo da criação, ou só transformar as que você já tem.

**Tempo**
- 24h, 48h, 96h ou 192h conforme o tier, somando quando há mais de um material (regra de junção).
- Leve tira 8 horas, Pesado soma 8 horas, Pressa corta pela metade e o item sai com −1.
- O Forjador trabalha em 2/3 do tempo e aguenta 12 horas por dia. Também aparece o tempo com um ajudante, com a ferramenta automatizada de **Criações Automáticas** (17º nível da Forja Arcana, que corta pela metade o tempo de materiais raros e itens mágicos, p. 130; a calculadora considera raros os Tier A e S, como na p. 128) e o de alguém de outra classe, para comparar.

**O item pronto**
- Peso final em kg (com os pesos oficiais das p. 155–162), ajustando sozinho quando o material dobra (*Ouro*, *Iron-Wood*, *Pedra Anã Refinada*), corta pela metade (*Mithral*, *Ébano*, *Aço Verde Baatoriano*, *Ossos*, *Quitina*) ou recebe a modificação *Estrutura Leve* (`−25%`).
- Dureza e modificador finais, indicando onde o bônus se aplica (p. 169: ataque e dano, só ataque em armas com munição, ataque de magia em focos, CA em armaduras/escudos ou teste em instrumentos), contando Obra-Prima (+1, até +3) e O Melhor dos Melhores (nível 14).
- Avisos sem bloqueio quando alguma modificação conflita com o item escolhido (como *Estrutura Ocultável* em item Pesado ou *Câmara Expandida* fora de arma de fogo) e chips de requisito para *Mithral* e materiais que tornam o item Pesado (`+2` Força).
- Conserto de **Material Vivo** (p. 173): zera o custo em PO e lembra que exige magia de ressurreição.
- **Excalibur** (20º nível, p. 128): permite combinar até 6 materiais (4 Tier S + 2 Tier A ou mais baixo) numa arma ou foco de conjuração, com o tempo de criação de um único material Tier S e encantamento Lendário sem exigir StarMetal (+0h).
- Aviso de equipamento SS ou SA quando os materiais passam do que a regra permite.
- Vantagens e desvantagens dos 69 materiais do livro completo (incluindo a **Pedra Filosofal**, exclusiva do Alquimista de 17º nível, p. 131).

**Itens mágicos, transmutação e comparador**
- Custo e horas do encantamento por raridade (p. 169), tempo total somado à fabricação do item e o material exigido: StarWood para raro, StarStone para muito raro, StarMetal para lendário.
- Habilidades do Forjador que mexem nisso: Perito, Especialista, Criações Automáticas, Versado, Excalibur e a energia de um item desencantado.
- Transmutação do Forjador Alquimista no 3º, 7º e 13º nível (p. 130–131).
- Gaveta **Comparar Materiais Lado a Lado** para testar até 3 materiais no item atual e ver custo, tempo do Forjador, modificador, dureza e peso lado a lado, com botão **Usar este** para aplicar direto no formulário.

**Bombas, Munições e Herbalismo**
- As 16 bombas do Guia (inteira ou bombinhas com peso `0,1 kg/un.`, 2d4 por lote ou ¼ do preço), troca de carga para as 11 pólvoras (p. 217, incluindo o dobro de raio da Pólvora Poderosa no chip do resultado), fabricação de lotes de pólvora (1d4 cargas em 8h base), nota do talento *Especialista em Pólvora* (p. 212) e CD de detonação (8 + DES, somando proficiência quando *Mestre das Bombas* está ligado).
- Munições comuns, bala de arma de fogo e bala colossal de canhão (p. 159), com peso do lote, custo médio por unidade ou carga nos lotes aleatórios e as 8 modificações da p. 160 (com atalhos de `5`, `10` e `20` munições).
- As 23 receitas herbáceas e a tabela dos 8 ramos (p. 148–150), comprando ramos (com aviso quando comprar pronto na loja sai mais barato), forrageando ou comprando pronto, ramos multiplicados pela quantidade de lotes, distinção automática entre *Kit de Herbalismo* e *Kit de Venenos*, modo Para venda com margem de lucro e referência de limite de receitas memorizadas (p. 148–149).

## Desconto do Artesão: 36% ou 20%?

O talento Artesão dá 20% de desconto na compra de itens não-mágicos. A dúvida é quantas compras o Forjador faz, e por isso a calculadora tem um botão para escolher (sincronizado entre Forja e Bombas; ligar ou desligar o talento vale nas três abas):

- **Duas compras (−36%)**, como jogamos na nossa mesa. O Forjador compra a matéria-prima de um NPC e depois paga a fabricação do item, e cada uma recebe os 20%. Descontos seguidos se multiplicam, não se somam: 0,8 × 0,8 = 0,64. Você paga 64% do preço, ou seja, 36% de desconto, e não 40%.
- **Uma compra (−20%)**, a leitura literal do talento. Como o próprio Forjador fabrica o item, a única compra é a da matéria-prima, e o desconto entra uma vez só. No Herbalismo só existe uma compra direta (os ramos ou a poção pronta), então o desconto entra uma vez só.

Exemplo com uma espada longa de aço (PDE 50 × 30 de Aço = 1.500 PO cheio, ÷ 2 pelo Trabalhador Itinerante): 480 PO com duas compras, 600 PO com uma. Combine com o seu Mestre qual vale.

## Como montar o arquivo e rodar os testes

O `build.py` junta tudo de `src/` no `index.html` único. O código fica em quatro pastas, e a ordem importa porque uma camada só usa o que vem antes dela:

- `data/`: os catálogos do Guia (materiais, equipamentos, bombas, pólvoras, receitas e os 8 ramos, que ficam sozinhos em `ramos.js` para o Cozinheiro reaproveitar).
- `core/`: o que não é regra de jogo. `util.js` tem busca sem acento, moedas e links; `icones.js`, os ícones da interface; `combo.js`, o campo de busca com sugestões; `campo-moeda.js`, o campo de preço com seletor PO / PP / PC.
- `regras/`: as contas. Recebem o estado e devolvem números, sem tocar na tela. `estado.js` guarda o estado padrão e o `APP_ID` usado nos links; `comum.js`, as regras que valem para mais de uma classe (o desconto do Artesão).
- `ui/`: cada oficina lê o formulário, chama `regras/` e desenha o resultado.

`core/`, `data/ramos.js`, `regras/comum.js`, `ui/controles.js` e `ui/tema.js` são os mesmos arquivos usados na Calculadora do Cozinheiro e não podem citar nada da Forja; um teste confere isso. O tema guarda a escolha na chave indicada em `data-tema-key`, no `<html>` do template.

Os testes carregam `data/`, `core/util.js` e `regras/` e chamam as funções de verdade, então uma conta quebrada aparece no teste:

```bash
python build.py --sync
node --test tests/calc.test.js
```

## Limites

A calculadora não decide nada que o Guia deixa para o Mestre: o tempo de itens que não são armas, armaduras ou munições, a CD dos testes de criação e as receitas secretas dos materiais Tier A e S. Ela também não substitui o livro; os números de página estão aí para conferir.

Achou um número diferente do livro? Abra uma issue dizendo o item, os materiais e a página.

## O que mudou em cada versão

### v9.1
- **Seletor de personagem** refeito: placa com a inicial na cor do personagem e um menu com nível, arquétipo e ouro de cada um, separado por mesa. As listas do dia a dia (arquétipo, tier, raridade, munição, Arsenal) usam o mesmo menu, e a moeda virou os botões **PO / PP / PC**.
- Botão **Ficha** (`Alt+F`) com Carteira, Arsenal, Manutenção, Caderno e referência do nível, que saíram do fim das quatro abas.
- **Regras da Casa** e **Homebrew** foram para a aba Mesas, junto da mesa a que pertencem.
- Na Forja, os dois comparadores viraram a seção **Comparar**, e Vantagens e Tempo de Produção só aparecem com material escolhido. No Herbalismo, estoque, tabela e forrageamento ficaram juntos em **Ramos**.
- O *Desfazer* aparece por cima das janelas abertas.

### v9.0
- **Personagens e Mesas** no mesmo navegador, com troca segura (a aba congela se outra aba trocar de personagem) e o personagem antigo migrado como o primeiro da lista.
- **Backup v4** com escopo (personagem, mesa ou tudo), importação como cópias, **Pacote da Mesa** e **link de personagem** (`?p=`). Backups v1 a v3 continuam abrindo.
- **Modo Sessão** com resumo automático e **Diário de Campanha**; o **Descanso longo** passou a dizer o que venceu.
- **Arsenal do Personagem** no lugar da Durabilidade, **Planejar dias** e **Orçamento** na Lista.
- **Enciclopédia inteligente**, **Comparar Projetos (A vs B)**, **Cartão PNG do personagem**, paleta `Ctrl+K` e janela de atalhos (`?`).

### v8.9
- **Diagnóstico** no rodapé: mostra quanto do armazenamento cada bloco ocupa, conta os erros da sessão, verifica e repara dados quebrados e limpa só a sessão sem apagar ficha, carteira, estoques, receitas e homebrew.
- **Ponto de Recuperação:** antes de qualquer ação que apaga dados (Restaurar padrão, importar backup substituindo, Reparar ou Limpar sessão), a calculadora guarda uma cópia interna que volta com um clique, mesmo depois de fechar a aba.
- **Campo Personagem** na barra do topo: o nome entra no cabeçalho do *Resumo p/ Mestre*, no título da Ficha `.md` e na assinatura do Cartão PNG.
- **Backup `.json` v3** com verificação de integridade, ainda abrindo backups v1 e v2.
- Salvamento mais leve no celular (Caderno e prévia do Cartão) e testes ampliados para 67 unitários e 10 fluxos E2E.

### v8.8
- **Cartão PNG 2× HD personalizado:** 10 ícones de tipo de item (detectados sozinhos ou escolhidos à mão), 6 cores de destaque, **Copiar imagem** para colar no Discord e **JSON (VTT)** para Foundry/Roll20.
- **Regras da Casa:** horas de trabalho por dia, desconto do Artesão, investimento do Trabalho Braçal, multiplicador de economia e limite de Sintonização, com um selo no topo quando alguma regra foi mudada.
- **CSV** na Lista da sessão e **exportar ficha (`.md`)** no rodapé, com a oficina inteira para guardar no Obsidian ou no Notion.
- **Homebrew:** campo de Desvantagens, botão **Duplicar** e busca a partir de 3 materiais salvos.
- Subtítulos longos no Cartão quebram linha sem estourar a borda.

### v8.7
- **Trabalho Braçal (p. 126) na Carteira:** disponível a partir do 2º nível (ou sem Progressão), mostra os dados do nível (`1d100` a `5d100` para rolar na mesa), calcula o líquido sobre os `25 PO` investidos, lança na Carteira e marca automaticamente o uso em *Economia de Ação* com *Desfazer*.
- **Caderno da Oficina e Campanha (nas 4 abas):** anotações livres + checklist rápido de lembretes, integrados ao Backup `.json` v2 (com *Mesclar*), à sincronia entre abas e ao *Resumo p/ Mestre*.
- **Óleo de Linhaça (7 dias, p. 149) em Durabilidade:** botão `Óleo (7d)` por item com contagem regressiva automática (`−1d`) ao clicar em **Descanso longo (+1d)**, avisando quais peças expiraram (com *Desfazer*).
- **Itens Mágicos Sintonizados (p. 129) em Arcano & Alquimia:** rastreador com limite automático de 3 slots (subindo para 4 no 10º nível por *Perito em Itens Mágicos*), salvo no Backup `.json` e incluído no *Resumo p/ Mestre*.

### v8.6.1
- Corrigi o estouro horizontal no celular (390 px) nos itens da Lista da sessão (`.li-qty` agora quebra linha) e mantive a barra das 4 oficinas fixa (`sticky`) apenas acima de 640 px para não ocupar espaço ao rolar no telefone.
- Em *Arcano & Alquimia*, os atalhos de custo mágico agora ficam ocultos e bloqueados quando a raridade trava o campo de custo (só aparecem em *Personalizado*).
- Limpei referências órfãs de `getElementById`, unifiquei todas as gravações de estado em `safeStorageSet` e adicionei teste automático de integridade HTML/JS (55 testes unitários).

### v8.6
- **Navegação rápida e Resumo p/ Mestre:** barra das 4 oficinas fixa (`sticky`) ao rolar, atalhos de teclado (`1`–`4` para oficinas, `Alt+C` Carteira, `Alt+L` Lista, `Alt+E` Enciclopédia, `Alt+R` Resumo p/ Mestre) e botão **Resumo p/ Mestre** no topo copiando o estado consolidado da sessão para o Discord.
- **Carteira rápida:** chips `+10`, `+25`, `+50`, `+100`, `−5` e `−10 PO`, botão **Dividir saque** (`÷2` a `÷6`) e botão **Converter troco** quando houver `PP >= 10` ou `PC >= 10`, sempre com *Desfazer*.
- **Atalhos nas 4 oficinas:** presets de PDE e botão **Salvar favorito** no painel de resultado; **Inverter ⇄** na Transmutação e presets de custo mágico em *Arcano & Alquimia*; **Copiar ficha tática** (CD, raio e efeito para o chat de combate) e chip `2` em *Bombas*; chips de acesso em 1 clique para *Óleo de Linhaça*, *Cura Menor*, *Cura Maior*, *Antitoxina* e *Pomada Revitalizante* em *Herbalismo*.

### v8.5.1
- **Receitas Descobertas** agora aparece também na aba **Arcano & Alquimia** (junto com encantamentos e transmutação) e **Manutenção Diária no Grupo** ficou acessível nas 4 abas (respeitando a trava do 3º nível da Progressão).
- **Herbalismo e Bombas:** filtros *Todos (8)*, *Na mochila* e *Faltam p/ Lista* no Estoque dos 8 Ramos; atalho `+5` e botão **zerar** (com *Desfazer*) no Estoque de Pólvora.

### v8.5
- **Conclusão integrada na Lista da sessão:** botões **Concluir** (por item) e **Concluir pendentes** (em lote) aplicam de uma vez **Carteira**, **Estoque de Matéria-Prima** (Forja), **Estoque dos 8 Ramos** (Herbalismo), **Estoque de Pólvora** (Bombas/Pólvora) e registro automático em **Durabilidade**, sempre com **Desfazer** único. O rodapé da Lista também avisa quando falta ouro na Carteira para os itens pendentes.
- **Cartão PNG e `+ Lista` sem sair da conta atual:** botões **Cartão** direto na Lista e nos Projetos Favoritos, além de **`+ Lista`** nos Favoritos para encomendar receitas em 1 clique.
- **Pontes de Durabilidade e Enciclopédia:** itens *Quebrados* em Durabilidade oferecem **Consertar na Forja** (já abrindo no modo *Consertar quebrado*) e **`+ Manut.`** envia direto para a Manutenção Diária; na Enciclopédia, materiais presentes no Estoque exibem **`Mochila: X kg`** e ganharam **`+ Comparar`** para preencher o Comparador Lado a Lado.

### v8.4
- **Receitas Descobertas:** chips *Todas*, *Descobertas* e *Faltam* e campo editável de origem/observação para cada material Tier A/S marcado (exibido também na Enciclopédia e preservado no Backup `.json`).
- **Carteira:** histórico ampliado de 8 para 20 movimentações, com filtros *Tudo*, *Entradas (+)* e *Saídas (−)*, busca por motivo e barra de resumo (entradas, saídas e líquido).
- **Durabilidade e Manutenção Diária:** busca por nome, filtros *Todos / Desgastados / Quebrados* e botão **Reparar todos** (com *Desfazer*) em Durabilidade; busca por item/dono/aprimoramento e atalho **Usar item da Forja** em Manutenção Diária.

### v8.3
- **Backup `.json` v2:** exporta arquivo datado incluindo as preferências do Cartão PNG e mostra a data do último backup no rodapé. Ao importar, abre um modal de prévia com seleção por bloco, opção de **Mesclar** (somando listas, estoques, receitas e homebrew sem perder o que já existe), **Substituir** e **Desfazer**, além de validação e limpeza de campos quebrados (mantendo compatibilidade com backups v1).
- **Links compartilháveis e cópia Discord:** links `?s=` e `?l=` cortados ou corrompidos agora são limpos com aviso; abrir `?s=` oferece **Voltar à minha conta**; abrir `?l=` soma à lista existente com **Desfazer** (e avisa se a URL ficar longa demais). Corrigi também a cópia da Lista para Discord, que exibia `0 PO`.
- **Persistência e PWA offline:** gravação segura no `localStorage` com aviso único em caso de cota cheia, sincronia automática entre abas abertas, pré-cache do `manifest.webmanifest` no `sw.js`, checagem de atualização ao voltar para a aba e indicador leve de modo offline/online. A suíte subiu para 47 testes unitários e 8 fluxos no Playwright (incluindo recarga offline real do Service Worker).

### v8.2
- No celular, os botões do Estoque (`−1`, `−0,5`, `+0,5`, `+1`), os círculos de uso por descanso, as receitas descobertas e os botões de apagar ganharam área maior de toque; os campos `PO`, `PP` e `PC` da Carteira ficam em 3 colunas lado a lado, o preview do **Cartão PNG** sobe para o topo e a barra de atualização fica acima do resumo fixo.
- Na Enciclopédia de Materiais, entrou o botão **Limpar filtros** quando há busca ou filtro ativo, com foco automático na busca ao abrir e retorno de foco ao fechar os modais.
- O histórico da Carteira destaca entradas em verde e saídas em vermelho, os contadores usam dígitos tabulares e os botões ganharam resposta tátil ao toque, hover restrito a dispositivos com mouse, `:focus-visible` padronizado e suporte completo a `prefers-reduced-motion`.

### v8.1
- Dividi o antigo `src/ui/init.js` em módulos menores por assunto (`homebrew.js`, `inventario.js`, `sessao.js`, `backup.js` e `init.js`) e separei as regras puras de Carteira, Durabilidade e Estoque em `src/regras/inventario.js`.
- A suíte unitária subiu para 42 testes (cobrindo troco, saldo negativo, degraus de durabilidade, consumo de estoque em lotes e integridade do `build.py`), e entrou o teste ponta a ponta no navegador em `tests/e2e.js`.

### v8.0
- Botão **Cartão PNG** no painel de resultado para gerar uma carta do item em 2× HD nos 6 visuais (*Forja*, *Arcano*, *Bombas*, *Herbalismo*, *Pergaminho* e *Carta Mítica*), com os efeitos reais de cada modo (brasas, cristais e éter, ondas de pólvora e folhas), filtro automático das propriedades pelo tipo de item, download em `.png` e cópia em Markdown para Discord e Obsidian/VTT.
- Botão **Explorar catálogo** na Forja abrindo a Enciclopédia com os 69 materiais (+ Homebrew), filtros por função, tier, categoria, peso leve (`÷2`), Material Vivo, indestrutível (`∞`) e receitas conhecidas, além de botão **Usar na Forja**.
- Bloco de **Receitas Descobertas (p. 128)** para marcar quais materiais Tier A e S o personagem já achou na campanha e anotar diagramas de itens mágicos, tudo salvo no Backup `.json`.
- Consertei o preço de venda quando *Já tenho os materiais* está ligado (Forja, Comparador e Bombas), usando o valor de referência + margem de lucro para não zerar. Também entrou o `manifest.webmanifest` próprio e um aviso na tela quando sai atualização nova no site.

### v7.6
- Caixinhas de usos por descanso dentro de *Economia de Ação* (Trabalho Braçal, Aprimoramento Meticuloso e espaços de magia da Forja Arcana do 1º ao 4º círculo), zerando junto com **Descanso longo (+1d)**.
- Bloco de **Durabilidade dos Itens (p. 172–173)** para acompanhar o desgaste (`d100 → d4 → Quebrado`), com importação direta da Forja atual e botões de desgastar, reparar e restaurar.
- No Herbalismo, entrou **Comprar pela Carteira** para pagar e somar os ramos faltantes de uma vez; no Estoque de Matéria-Prima, **Forjar + Pagar** desconta os quilos e o ouro juntos (tudo com Desfazer e salvo no Backup `.json`).

### v7.5
- **Carteira (PO, PP e PC)** nas 4 abas com edição direta das moedas, ajuste rápido com motivo e histórico das últimas 8 movimentações, pagamento do item atual (ou recebimento de venda), quitação da Lista pendente, trava de saldo negativo, Desfazer e Backup `.json`.
- **Estoque de Matéria-Prima** com busca agrupada por categoria e tier, selos coloridos nos cards, filtro por nome/tier/categoria/nota, botões `−1`, `−0,5`, `+0,5` e `+1` kg e botão **Forjar item atual**, que abate o peso final em kg direto da mochila (incluindo *Estrutura Leve* e o dobro em *O Melhor dos Melhores*).
- Blocos recolhíveis reorganizados nas 4 abas: uso diário em cima; Economia de Ação, Referência Rápida (agora visíveis nas 4 abas), Tabela dos 8 Ramos e cadastros Homebrew no final.

### v7.4
- Atalhos nas 4 oficinas: botão **Encantar item →** e busca em Favoritos na Forja; aviso automático de StarWood, StarStone e StarMetal em Arcano & Alquimia; barra tática e contador de pólvora na mochila em Bombas; botão **Copiar lista de compras** e destaque dos ramos usados em Herbalismo; botão **Discord** na Lista da sessão.
- Ajustei a Progressão para esconder Arquétipo, Manutenção Diária e Descanso Longo abaixo do 3º nível, Energia de item desencantado fora de Forja Arcana e menção a Prodígio no 1º nível.

### v7.3
- Ondas de choque duplas nas explosões do modo pólvora em Bombas (anel largo nos clarões de fundo e micro-onda rápida nos grãos acesos).

### v7.2
- Janela **O que tem de novo** no topo e no rodapé com o histórico de versões e ponto de aviso quando há atualização nova.
- Acertos de contraste no botão de confirmação, destaque da aba ativa no celular, folga no Estoque dos 8 Ramos e contadores alinhados à direita nos blocos recolhíveis.

### v7.1
- **Manutenção Diária no Grupo (Aprimoramento Meticuloso, p. 126–127):** cadastre armas, armaduras, escudos e focos do grupo, marque até 2 aprimoramentos por item (filtrados pelo nível e arquétipo), veja quantas horas o grupo precisa no descanso e copie o resumo para o chat.
- **Estoque de Matéria-Prima (Mochila de Forja) e Equipamentos Homebrew:** controle seus quilos de minérios, ossos e quitina (com *Kit nv. 1* de 15 kg e botão *Usar na Forja* já marcando *Já tenho os materiais*) e cadastre, edite e exporte equipamentos próprios da mesa em `.json`. Materiais Homebrew agora também suportam **Material Vivo**, **multiplicador de peso** (`÷2`/`×2`) e **Força Pesado (+8h)**.
- **Arquétipos oficiais, Talentos de Arquétipo e Descanso longo:** o perfil passou a usar os 3 arquétipos oficiais do livro (*Forjado na Batalha*, *Forja Arcana* e *Alquimista*), ganhou suporte a *Arquétipo Extra* (p. 211) e *Arquétipo Duplo* (p. 214), botão **Descanso longo (+1d)** no topo e bloqueio seguro na Progressão (baixar o nível não deixa mais habilidades antigas ativas no cálculo).
- **Arcano & Alquimia, Comparador e Lista mais práticos:** switch *Criações Automáticas* direto na aba Arcano, bloco de **Conjuração da Forja Arcana** (CD/Ataque com INT), resumo da Forja e campo de PDE avulso em Transmutação, vantagens resumidas e botão *Usar material atual* no Comparador, **Economia de Ação**, tabela 1–20 completa sem campo duplicado, botão **Copiar** e **`+4h`** individuais na Lista da sessão, **Abrir** preservando o perfil do personagem, **`+2` (Forragear)** no estoque de ramos e *Desfazer* ao remover material na Forja.

### v7.0
- **4ª aba Arcano & Alquimia:** Itens Mágicos (p. 169) e Transmutação do Alquimista (p. 130–131) saíram do rodapé da Forja e ganharam oficina própria com paleta arcana, resumo do item montado na Forja, painel lateral de custo/tempo, cópia para o chat, link compartilhado e envio direto para a *Lista da sessão*.
- **Perfil do Forjador e Modo Progressão:** barra de **Nível (1–20)** e **Arquétipo** (*Geral*, *Forja Arcana*, *Alquimista* e *Mestre das Bombas*) combinada com o switch **Progressão** no topo. Com Progressão ligada, a tela exibe apenas os recursos já liberados pelo nível/arquétipo e sincroniza automaticamente o BP de Bombas e o nível de Transmutação; desligando, tudo fica livre para consulta.
- **Buscas completas ao tocar:** todos os campos de busca das 4 oficinas agora abrem a lista completa ao clicar, mesmo vazios.

### v6.3
- **Estoque dos 8 Ramos e Lista de Compras no Herbalismo:** entrou a opção *Do estoque* junto a *Comprar ramos*, *Forrageados* e *Comprar pronto*, com controle de quantidade por ramo na mochila, desconto em 1 clique (com *Desfazer*) e lista automática dos ramos que faltam comprar para as receitas pendentes na *Lista da sessão*.
- **Downtime na Lista da sessão:** botões `+4h`, `+8h` e `+12h (1 dia)` abatem horas trabalhadas nos projetos pendentes em sequência, mostrando o progresso por item e marcando como fabricado quando o tempo fecha.
- **Projetos Favoritos e `limpar item`:** dá para salvar receitas frequentes de qualquer oficina para recarregar em 1 clique, e limpar só o item atual sem apagar as opções do personagem (Artesão, DES/BP e recursos de nível alto).
- **Materiais Homebrew:** bloco na Forja para cadastrar, editar, aplicar direto no formulário e exportar/importar materiais da mesa em `.json` (sem duplicar ao reimportar), aparecendo também na busca de munições e no Comparador Lado a Lado.
- **Referência Rápida do Forjador (1–20):** tabela recolhível com o BP e os marcos da classe e botão para sincronizar automaticamente *Perito*, *O Melhor dos Melhores*, *Versado* e o BP de Bombas conforme o nível.
- **Backup completo `.json` e polimentos:** exportação e restauração de todos os dados no rodapé, listas curtas (Bombas, Pólvoras e Receitas Herbáceas) abrindo ao tocar no campo vazio, aviso amigável ao abrir link de outra calculadora (`?s=`/`?l=`), `mergeEstado()` unificado e checagem de visibilidade no atalho `/`.

### v6.2
- Só organização, nada muda na tela nem nas contas: os arquivos que o Cozinheiro vai copiar deixaram de depender da Forja. `APP_ID` foi para `regras/estado.js`, os ícones para `core/icones.js`, o desconto do Artesão para `regras/comum.js`, e o `tema.js` lê a chave do tema no `<html>` e a cor da barra do navegador direto do CSS.

### v6.1
- As moedas aparecem com sigla em maiúsculas: PO, PP e PC.
- Seletor PO / PP / PC nos campos de preço, para digitar o valor direto em prata ou cobre.
- 1 PC passou a ser o menor custo. Antes, um item de osso com PDE de 1 PC (0,32 PC depois dos descontos) aparecia como 0 PO.

### v6
- A busca de equipamento agora funciona pelo teclado (setas, Enter e Esc), como as outras. As quatro buscas da calculadora viraram um componente só, e o leitor de tela anuncia a opção destacada.
- PDE negativo deixou de gerar custo negativo, e um PDE abaixo de 1 po (como o de uma clava) não vira mais 1 po. O piso de 1 po continua só para a *Remoção de Maestria*, que é onde o Guia pede (p. 163).
- O Comparador de Materiais passou a bater com o painel: *Obra-Prima* e *O Melhor dos Melhores* dão o mesmo +1 e não somam, e *Criações Automáticas* corta o tempo só de material Tier A ou S nos dois lugares.
- Abas com a semântica certa para leitor de tela, um `<main>` que vale para as três oficinas, switches com área de toque de 44 px no celular e contraste corrigido na unidade da moeda e no estado vazio.
- Os links `?s=` e `?l=` agora dizem de qual calculadora vieram; links antigos continuam abrindo.
- O ícone de Bombas ganhou tampa e pavio aceso (antes parecia o símbolo ♂), e a página tem favicon.
- O código foi reorganizado em `data/`, `core/`, `regras/` e `ui/`, e os testes passaram a chamar as contas reais (23 testes). Cache offline em `forjador-v6`.

### v5
- Entrou o **peso real em kg** de todos os 143 equipamentos do Guia (p. 155–162) na busca, no resultado, no resumo copiado, no Comparador de Materiais, nas munições e na Lista da sessão (que agora soma o peso total e pendente).
- O peso recalcula sozinho conforme o material escolhido (`×2` em Ouro, Iron-Wood e Pedra Anã Refinada; `÷2` em Mithral, Ébano, Aço Verde Baatoriano, Ossos e Quitina) e com a modificação *Estrutura Leve* (`−25%`). Materiais que tornam o item Pesado (*Iron-Wood* e *Pedra Anã Refinada*) também marcam o botão **Pesado (+8h)** sozinhos.
- Novas regras do Guia aplicadas direto na conta e nos avisos: conserto de **Material Vivo** zerando o custo em po e avisando sobre magia de ressurreição (p. 173), indicação de onde o modificador se aplica no item (p. 169), nota de hora extra e exaustão (p. 125 e 170), peso da **Bombinha** (`0,1 kg/un.`, p. 216), nota de *Especialista em Pólvora* (p. 212) e limite de receitas memorizadas no Herbalismo (p. 148–149).
- Vantagens e desvantagens dos materiais agora filtram pelo tipo de item escolhido (arma corpo a corpo, arma com munição, armadura, escudo, foco ou munição), ajustam o texto para não citar munições na Forja nem armas em Munições e separam cada benefício em sua própria linha de `+` (e cada desvantagem em `−`).
- A lista das 26 modificações na Forja filtra automaticamente pelo equipamento escolhido (com botão para exibir todas caso o Mestre libere exceção), mantendo avisos não bloqueantes quando alguma modificação conflita com o item e chips de requisito para *Mithral* e materiais que aumentam requisito de Força.
- Na sub-aba de Pólvoras, cada pólvora agora mostra em linhas separadas o efeito em **armas de fogo** (p. 159) e o efeito em **bombas** (p. 217).
- No modo **Para venda**, as três abas destacam o **Lucro líquido** em po direto nos selos do resultado e ganharam atalhos rápidos de margem (`25%`, `50%` e `100%`), além de atalhos de quantidade em Bombas, Munições (`5`, `10` e `20`), Pólvoras e Herbalismo.
- Na **Lista da sessão**, agora dá para clicar em **Abrir** para recarregar um item salvo na calculadora e em **Copiar link** (`?l=...`) para enviar a lista inteira pro grupo.
- Na aba **Forja**, entraram o switch **Com ajudante** (metade do tempo no painel, na lista e no comparador), o botão **Usar este** no Comparador de Materiais, os recursos de nível alto (14–20) recolhíveis com contador de ativos, a unificação de *Criações Automáticas* e o modificador do material direto na busca (`×30 · +1`).
- Em **Bombas e Munições**, o chip de Raio agora reflete `(×2 Poderosa)` com Pólvora Poderosa, os lotes aleatórios (`2d4` e `1d4`) mostram o custo médio por unidade ou carga, *Bônus de Proficiência* aparece só quando *Mestre das Bombas* está ligado e *Munição* e *Pólvora* ganharam o switch **Com ajudante**.
- Em **Herbalismo**, receitas da categoria *Venenos* agora mostram **Kit de Venenos**, as pílulas de ramos multiplicam pela quantidade de lotes escolhida, receitas mais baratas prontas na loja exibem um aviso direto e entrou também o switch **Com ajudante**.
- Entraram também a colinha rápida de **Teste de dureza** (p. 172–173) no *Como funciona?* da Forja, exemplos clicáveis dentro de *Como funciona a pesquisa?*, resumos em chips compactos nas três abas e o atalho de teclado `/` para pular direto para a busca da aba aberta.
- Ajustes práticos na interface: botão `×` (com área maior para toque no celular) para limpar qualquer busca em um toque, botão **limpar concluídos** na Lista da sessão (com Desfazer), cabeçalho mais limpo, listas de opções com divisórias leves, contraste revisado no botão **Adicionar à lista** nos temas claro e escuro, estado vazio mais limpo no painel de resultado e retirada dos roladores automáticos do Herbalismo para deixar a tabela dos 8 ramos pronta para quem rola presencialmente ou no Discord.
- Cache offline (`sw.js`) atualizado para `forjador-v5` e novos testes de peso e materiais vivos em `tests/calc.test.js`.

### v4
- A calculadora ganhou três abas no topo: **Forja de Equipamento**, **Bombas e Munições** e **Herbalismo e Poções**. Cada uma tem paleta própria, ícone no cabeçalho e animação de fundo diferente (brasas na Forja, névoa com clarões e grãos de pólvora em Bombas, e folhas caindo no Herbalismo), calibradas no tema claro e no escuro.
- Munições e pólvoras saíram da Forja e foram para **Bombas e Munições**, junto com as 16 bombas (inteira ou bombinhas 2d4), as 11 pólvoras (como carga ou lote 1d4), bala de arma de fogo e bala colossal (p. 159), CD de detonação com Mestre das Bombas e o modo do talento Artesão sincronizado com a Forja.
- Entrou a aba **Herbalismo e Poções** (p. 148–150) com as 23 receitas, a tabela dos 8 ramos, cálculo comprando ramos, forrageando ou comprando pronto, modo Para venda e roladores de Forragear e Estoque do Herbolário.
- Todas as buscas agora seguem o mesmo padrão da Forja: começam vazias (inclusive PDE e materiais, deixando só o Artesão ligado), só abrem a lista quando você digita, limpam ao apagar o texto e têm o botão *Como funciona a pesquisa?* logo ao lado.
- Entraram o comparador de até 3 materiais lado a lado na Forja, o botão *Copiar link* (`?s=...`) para mandar a receita pronta no chat e melhorias na Lista da sessão (quantidade `−` / `+` e marcar itens já fabricados).
- Separei o código em `src/` com `build.py` para gerar o `index.html` único sem dependências, adicionei testes de fórmula em `tests/calc.test.js` e atualizei o cache offline (`sw.js`) para `forjador-v4`.

### v3
- As moedas de ouro (`po`), prata (`pp`) e cobre (`pc`) agora têm cores e selos próprios no resultado principal, para bater o olho e separar o ouro dos trocados.
- Cada tier (`D` a `S`) ganhou uma etiqueta colorida nas vantagens e um friso da mesma cor no campo do material escolhido. Quando a Excalibur está ligada, aparece também um selo roxo de Artefato no resultado.
- Entraram um ícone de bigorna no topo (que acende junto com o Modo forja), fio duplo de livro-caixa nos totais do recibo e da lista, barra em cor de brasa com a porcentagem economizada no comparativo e relevo nos botões e interruptores.
- Os botões de seleção (*Arma / Armadura / Munição / Pólvora*, *Peso* e *Finalidade*) agora têm uma pílula que desliza de uma opção para outra no clique, mas muda na hora quando você usa as setas do teclado.
- As gavetas de Modificações e de Itens Mágicos abrem e fecham deslizando (`220ms` para abrir, `165ms` para fechar), as linhas saem suavemente quando você apaga um material ou item da lista e os botões de copiar e adicionar mostram um `✓` de confirmação.
- No celular, a barra do topo cabe sempre numa linha só, o menu de busca de materiais e equipamentos foi ajustado para não ficar atrás do teclado virtual, a barra fixa de custo ganhou fundo translúcido e o aviso de *Desfazer* também pausa quando você encosta nele.

### v2
- Conferi os 68 materiais com o livro completo de 239 páginas (p. 174–197), atualizando os efeitos de armas com a propriedade Munição e a regra *Despertar* da Samambaia Metamórfica.
- Entraram a Pedra Filosofal (o 69º material, Tier S do Alquimista de 17º nível, p. 131), o instrumento musical (`75 po`, p. 162 e 170) e o carregador de munição (`5 po`, p. 166).
- Adicionei as 8 modificações de munição da p. 160 (*Alquímica*, *Assobiante*, *Contundente*, *Farpada*, *Incendiária*, *Perfurante*, *Pesada* e *Serrilhada*), com campo de quantidade e opção de só transformar munições que você já tem.
- Entraram o modo Consertar quebrado em Finalidade (metade do valor do item, p. 173, pagando só a matéria-prima pelo Trabalhador Itinerante), Criações Automáticas do 17º nível (corta pela metade o tempo de materiais raros e itens mágicos, p. 130) e a Excalibur do 20º nível (até 6 materiais em armas ou focos, tempo de 1 Tier S e encantamento Lendário sem StarMetal, p. 128).
- Corrigi o tempo da Transmutação Avançada (7º nível) ao trocar de categoria entre materiais Tier D e C (p. 130–131) e somei o tempo de fabricação ao de encantamento nos Itens Mágicos.
- Os preços passaram a sair em moedas do D&D (`po`, `pp` e `pc`), entrou o botão *Como funciona?* com o resumo das regras por tipo de item, o que não vale para o tipo escolhido fica escondido e o aviso de *Desfazer* pausa enquanto o mouse está em cima ou você troca de aba.

### v1
- Primeira versão: conta de custo com PDE × até 4 materiais, Trabalhador Itinerante (`÷2`), talento Artesão (uma compra de `−20%` ou duas de `−36%`), fração fixa opcional para armaduras e modo Para venda com margem de lucro.
- Tempo de produção por tier e peso do item, com o tempo do Forjador sozinho, com ajudante (12h por dia) e o de alguém de outra classe (8h por dia).
- Dureza e modificador finais do item (com Pressa, Obra-Prima e O Melhor dos Melhores), avisos da Junção de Materiais (Tier SS e SA), lista de equipamentos do Guia, as 26 modificações de armas e equipamentos, Itens Mágicos e Transmutação.
- Recibo com a conta passo a passo, barras de comparação com um ferreiro comum, barra fixa de custo no celular, botão de copiar para o chat da mesa, Lista da sessão para somar encomendas do grupo, tema claro/escuro em onda, Modo forja com brasas no fundo e funcionamento sem internet (`sw.js`).

---

Conteúdo de fã, não oficial. *Dungeons & Dragons* é marca da Wizards of the Coast. As regras de materiais, classes e equipamentos são do *Guia de Xyleff Sualky para Coisas Impensáveis*, de Felix Klaus.
