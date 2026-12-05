---
name: seo-engenharia-reversa
description: Engenharia reversa de SEO, AEO e GEO dos concorrentes, só com fontes gratuitas (busca do Google, sitemaps, HTML público e o Search Console do próprio site), e transforma o achado em plano e em páginas. Use quando o usuário quiser descobrir por que um concorrente aparece no Google ou nas respostas de IA, achar o termo que ele está perdendo, planejar posts de SEO, ou escrever páginas que o Google e o ChatGPT citem. Gatilhos: SEO dos concorrentes, checagem técnica de SEO, nota de GEO baixa, engenharia reversa de SEO, AEO, GEO, por que o concorrente ranqueia, plano de conteúdo, posts de SEO, Search Console, IndexNow.
---

# SEO por engenharia reversa (fontes gratuitas)

Um termo de busca e um site entram. Saem quatro coisas: onde o site está, quem ganha o termo,
**como** quem ganha monta as páginas, e um plano com as páginas a escrever, no ritmo certo.

A ordem importa, e cada etapa explica a de cima:

1. **Onde eu estou** (checagem técnica e Search Console): o que impede o robô de chegar vem antes
   de qualquer hipótese de conteúdo, e sem o Search Console não há antes e depois.
2. **Quem ganha** (busca anônima): os 10 primeiros de cada termo.
3. **Como eles montam o site** (sitemaps): quantas páginas, em que pastas, que série se repete.
4. **Como são as páginas que ganham** (HTML): palavras, H2, tabela, FAQ, dado estruturado, data.
5. **A diferença** entre as páginas deles e as minhas, e o plano em três prazos.
6. **Escrever** no formato que ganha, com fato que se confere.
7. **Publicar e avisar** (sitemap, indexação, IndexNow).
8. **Ritmo e medição**: o que se mede, quando, e quando parar.

## Regras (valem para todas as etapas)

- **Nunca invente número.** Volume de busca, visitas de concorrente e posição só entram se uma
  fonte mostrou. O que não foi medido se escreve "não conferido". Esta skill não tem acesso a
  ferramenta paga de volume (Semrush, Ahrefs, DataForSEO): diga isso no relatório, uma vez.
- **Rótulo honesto em cada achado:** "vimos" (com o link ou a saída do script) ou "palpite" (e
  em que ele se apoia).
- **Falha técnica não é hipótese de conteúdo.** Página fora do ar, noindex, robots bloqueando,
  canonical errado ou texto que só aparece com JavaScript se conserta em minutos e não precisa de
  teste. Texto, formato e tamanho são hipóteses e levam semanas para se provar. No relatório, as
  duas ficam em listas separadas, e a técnica vem primeiro: não adianta reescrever a página que o
  robô não alcança.
- **Só evidência pública.** Não crie conta, não preencha formulário, não fale com ninguém. Página
  bloqueada vira "bloqueada" na tabela, e segue.
- **Poucas requisições, com calma.** Um site de cada vez, nada de varrer milhares de páginas.
- **Data em tudo:** preço, posição e contagem de páginas têm a data em que foram lidos.
- **Linguagem de gente:** o relatório é para o dono do negócio, não para especialista. Nada de
  "SERP", "KD", "etv"; escreva "resultados do Google", "dificuldade", "visitas estimadas".

## Etapa 1 — Onde eu estou

**Primeiro, a checagem técnica.** Rode `scripts/checar-tecnico.mjs` com o domínio e as páginas
que importam (o pilar, a página de preço, as que vendem):

```bash
node scripts/checar-tecnico.mjs meusite.com.br blog/pilar preco
```

Ele confere:

- as quatro portas de entrada (http e https, com e sem www): todas chegam no mesmo endereço,
  com redirecionamento permanente (301 ou 308) e num salto só;
- o robots.txt, lido pela norma, e quais robôs de busca e de IA ele barra;
- o sitemap e o `llms.txt`;
- em cada página: status, noindex, canonical apontando para outro lugar, se ela está no sitemap e
  se o texto existe sem JavaScript.

O que ele acusar abre o relatório, na lista de falhas técnicas. Se a saída for "nenhuma", diga
isso: o problema é de conteúdo ou de autoridade.

**Armadilha:** ferramentas de nota de SEO ou GEO que não seguem redirecionamento dão nota quase
zero ao endereço sem www (ou sem https) e recomendam "criar blog" e "colocar schema" num site que
já tem os dois. Antes de levar a sério a nota de uma ferramenta, rode-a no endereço oficial que
esta checagem mostra.

**Depois, o Search Console.** Peça ao usuário o Search Console (ou que ele abra a tela e cole).
Use-o para priorizar: página com muita impressão e posição ruim é a primeira a mexer, antes de
copiar a estrutura de quem já ranqueia. Anote, com o período:

- cliques, impressões, CTR e posição média do site;
- a **posição do termo principal** da categoria (o que o negócio vende). Costuma estar longe do
  que o dono imagina;
- as páginas que trazem as impressões (muitas vezes um post de topo de funil, longe da venda);
- as consultas já no top 10: são o que o Google já acredita sobre o site;
- páginas indexadas e não indexadas, e por quê.

**Armadilha:** consultas longas como "como COO de uma empresa SaaS, qual…" são robôs de
ferramentas de monitoramento de IA medindo respostas. Inflam impressões, nunca viram clique.
Separe-as antes de concluir qualquer coisa.

Sem Search Console, siga mesmo assim e marque a etapa como "não conferido".

## Etapa 2 — Quem ganha

Escolha de 4 a 8 buscas: o termo principal, o termo com a intenção de compra ("revender X",
"X com Y"), uma variação com o canal, e uma "como fazer". Para cada uma, faça a busca anônima no
país certo (`google.com.br` com `hl=pt-BR&gl=br`) e anote os 10 primeiros domínios. Monte a
tabela busca × topo. Os domínios que aparecem em três ou mais buscas são **os concorrentes de
SEO**, que nem sempre são os concorrentes comerciais.

Se a busca anônima não estiver disponível, peça ao usuário que cole os resultados.

## Etapa 3 — Como eles montam o site

Rode `scripts/mapa-sitemap.mjs` com os domínios da etapa 2:

```bash
node scripts/mapa-sitemap.mjs concorrente1.com.br concorrente2.com --filtro "white|revend|parceir"
```

Ele conta as URLs do sitemap, agrupa por pasta e lista as que casam com o filtro. Procure:

- **a pasta que se repete** (`/perguntas/` com uma pergunta por página, `/comparativos/`,
  `/<produto>-para/<ramo>`): é a estratégia, escrita no endereço;
- quantas páginas o concorrente tem só sobre o seu termo;
- se o site é traduzido (PT, EN, ES), o que multiplica páginas sem multiplicar assunto.

## Etapa 4 — Como são as páginas que ganham

Rode `scripts/ler-paginas.mjs` com as URLs do topo (de 6 a 12):

```bash
node scripts/ler-paginas.mjs https://concorrente.com/pagina https://outro.com/post
```

Ele devolve título, H1, palavras, tabelas, FAQ, tipos de dado estruturado, data, os H2 e as
primeiras 60 palavras. Monte uma tabela com uma linha por página e tire a **fórmula** que se
repete. A forma mais comum em 2026 (confira, não assuma):

- de 1.000 a 2.800 palavras;
- **H2 escrito como a pergunta do leitor** ("Quanto custa?", "Quais os riscos?");
- resposta direta nas primeiras 60 palavras;
- uma tabela comparando opções;
- FAQ no fim, marcada com `FAQPage`;
- ano ou data de revisão à vista.

Rode o mesmo script nas páginas do usuário para o mesmo termo. A diferença entre as duas tabelas
é o diagnóstico. É comum o pilar do próprio site ser o post mais fraco justamente no termo que
ele vende.

## Etapa 5 — O plano

Escreva de 6 a 10 movimentos, cada um ligado a um achado, em três prazos:

- **Curto (dias):** reescrever as páginas do termo principal no formato da etapa 4; preencher os
  temas que os concorrentes ocupam e o site não tem.
- **Médio (semanas):** páginas de pergunta única (cada pergunta do FAQ vira uma URL com a
  resposta no topo, o formato que resposta de IA mais cita); links internos do post que traz
  impressão para as páginas que vendem.
- **Longo (trimestre):** menção fora do site (listas "melhores X", diretórios como G2, Capterra,
  AlternativeTo e Product Hunt, resposta honesta e identificada em fórum). É o que mais pesa em
  resposta de IA e o que o site sozinho não resolve.

Inclua sempre **o que não copiar**: promessa de renda, contador e escassez falsos, página em série
sem conteúdo próprio (trocar só o nome da cidade ou do ramo), comparação com número de
concorrente que não se confere, troca de links.

Use `referencias/modelo-de-relatorio.md` para o formato.

## Etapa 6 — Escrever

Siga `referencias/formula-da-pagina.md`. O essencial:

- **Resposta de 40 a 60 palavras no topo**, que se sustente sozinha (é o trecho que o Google e o
  ChatGPT recortam).
- H2 em pergunta, tabela, FAQ de até 5 perguntas, links internos para o grupo do assunto.
- **Cada post precisa de um fato próprio e conferível**: um dado do produto, um preço público com
  data e fonte, uma cláusula citada, um passo a passo testado. Sem isso, é conteúdo em escala, e
  o Google sabe.
- Concorrente citado só com o que a página pública dele diz, com a data da leitura.
- Nada de promessa de resultado ou de faturamento.

## Etapa 7 — Publicar e avisar

1. Confira que o sitemap lista as páginas novas e que cada uma responde 200.
2. No Search Console: reenviar o sitemap e pedir indexação das páginas mais importantes (o limite
   diário é de cerca de 10; priorize o pilar e as páginas de venda).
3. **IndexNow** para o Bing, que alimenta as buscas do ChatGPT e do Copilot:
   `node scripts/indexnow.mjs --site https://meusite.com --chave <chave> /blog/post-1 /blog/post-2`.
   A chave precisa estar publicada antes em `https://meusite.com/<chave>.txt`. Rode **depois** de
   o deploy terminar, nunca antes, e avise só o que mudou.
4. Confira `robots.txt`: os robôs de IA (GPTBot, OAI-SearchBot, PerplexityBot, ClaudeBot,
   Google-Extended) não podem estar bloqueados se o objetivo é ser citado. Um `llms.txt` na raiz,
   listando as páginas, ajuda as IAs a acharem o conteúdo.

## Etapa 8 — Ritmo e medição

- **Site novo: de 1 a 4 páginas novas por semana**, julgadas depois de 2 a 3 meses. Se o usuário
  pedir "o máximo de posts", avise do risco de o Google ler como conteúdo em escala, e só siga se
  cada página tiver o fato próprio da etapa 6.
- Marque no relatório **a data da próxima medição** (de 2 a 3 semanas para indexação e
  impressões; de 2 a 3 meses para posição) e **o que medir**: posição do termo principal,
  impressões de cada página nova, páginas indexadas.
- Mudou título ou descrição de uma página? Anote a data: é o "antes" da próxima comparação.

## Entrega

1. O relatório (`referencias/modelo-de-relatorio.md`), salvo num arquivo do projeto.
2. As páginas escritas, se o usuário pediu, no formato do site dele.
3. Um encerramento curto: o que foi feito, o que foi conferido (com a saída), o que **não** foi
   conferido e por quê, e a data da próxima medição.
