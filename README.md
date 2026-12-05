# SEO por engenharia reversa: uma skill para o Claude

Uma skill aberta que ensina o Claude a descobrir **por que o seu concorrente aparece no Google e
nas respostas de IA**, a achar onde o seu site está perdendo, e a transformar isso em plano e em
páginas, **só com fontes gratuitas**: a busca do Google, os sitemaps e o HTML público dos
concorrentes, e o seu Search Console.

Ela cobre as três siglas do momento:

- **SEO**: aparecer nos resultados do Google;
- **AEO** (*answer engine optimization*): ser o trecho que o Google, o ChatGPT e o Perplexity
  recortam para responder;
- **GEO** (*generative engine optimization*): ser citado quando alguém pergunta a uma IA qual
  ferramenta usar.

```
você: faça a engenharia reversa do SEO dos meus concorrentes em "crm white label"
      e me diga o que escrever. Meu site é meusite.com.br
```

---

## Instalar

**Claude Code** (terminal, app de desktop ou extensão de IDE):

```bash
git clone https://github.com/JeffersonMFti/seo-engenharia-reversa.git
# para todos os projetos:
cp -r seo-engenharia-reversa/seo-engenharia-reversa ~/.claude/skills/
# ou só para um projeto:
cp -r seo-engenharia-reversa/seo-engenharia-reversa .claude/skills/
```

No Windows (PowerShell):

```powershell
Copy-Item -Recurse seo-engenharia-reversa\seo-engenharia-reversa "$HOME\.claude\skills\"
```

**Claude.ai / app do Claude:** compacte a pasta `seo-engenharia-reversa/` (a de dentro, a que tem
o `SKILL.md`) num `.zip` e envie em *Configurações → Capacidades → Skills*.

A skill é chamada sozinha quando o pedido combina com ela ("SEO dos concorrentes", "por que ele
ranqueia", "plano de posts"), ou pelo nome: `/seo-engenharia-reversa`.

Os scripts precisam de **Node 18 ou mais novo** e não têm dependência nenhuma.

## O que tem aqui

```
seo-engenharia-reversa/
  SKILL.md                      as 8 etapas e as regras
  referencias/
    formula-da-pagina.md        o esqueleto da página que ranqueia e é citada, e por que cada parte existe
    modelo-de-relatorio.md      o formato do relatório final
  scripts/
    checar-tecnico.mjs          redirecionamento, robots, noindex, canonical, sitemap e texto sem JavaScript
    mapa-sitemap.mjs            conta e agrupa as páginas do concorrente pelo sitemap
    ler-paginas.mjs             mede palavras, H2, tabela, FAQ, schema e data de cada página
    indexnow.mjs                avisa o Bing (e, por ele, o ChatGPT e o Copilot) das páginas novas
```

Os scripts também funcionam sozinhos, sem o Claude:

```bash
node seo-engenharia-reversa/scripts/checar-tecnico.mjs meusite.com.br blog/pilar preco
node seo-engenharia-reversa/scripts/mapa-sitemap.mjs concorrente.com.br --filtro "white|revend"
node seo-engenharia-reversa/scripts/ler-paginas.mjs https://concorrente.com.br/blog/post
```

---

## O raciocínio por trás

### De onde veio

A ideia nasceu de um post no X que divulgava o **REA SEO**, da [Treg](https://treg.to/rea-seo),
um roteiro de engenharia reversa de SEO e de respostas de IA. O roteiro é muito bom, mas roda
sobre uma plataforma paga (dados de palavra-chave, de links e de respostas de IA, cobrados por
chamada). A pergunta foi: **quanto desse método dá para fazer de graça, com o que qualquer dono de
site já tem?**

A resposta, testada numa noite inteira sobre um site B2B brasileiro de verdade (a
[Vetora](https://www.vetoracrm.com), um CRM white label), foi: quase tudo o que muda a decisão. O
que fica de fora é o volume de busca e as visitas estimadas do concorrente. E a skill diz isso no
relatório, em vez de inventar.

Esta skill **não copia** o texto do REA SEO. É uma versão própria, em português, com outro
foco: fontes gratuitas, o seu próprio site e a escrita das páginas.

### Por que esta ordem

Cada etapa explica a de cima, e por isso nenhuma pode ser pulada:

1. **Primeiro, onde você está.** Começa pela checagem técnica: página que o robô não alcança não
   ranqueia, por melhor que seja o texto. Depois, o Search Console. Sem a posição de hoje não
   existe "antes", e nenhuma mudança se prova depois. Na prática, o termo principal costuma estar muito mais longe
   do que o dono imagina. No caso que deu origem a esta skill, estava depois da 70ª posição, e
   quase todas as impressões vinham de um post de topo de funil, longe da venda.
2. **Depois, quem ganha.** Os concorrentes de SEO raramente são os concorrentes comerciais. Quem
   aparece em três ou mais buscas do seu assunto é quem você precisa estudar.
3. **Como eles montam o site.** O sitemap é a estratégia escrita no endereço. Uma pasta
   `/perguntas/` com uma pergunta por página, uma série `/<produto>-para/<ramo>`, uma pasta
   inteira com o nome do seu termo: nada disso aparece lendo uma página só.
4. **Como são as páginas que ganham.** É aqui que sai a fórmula: tamanho, H2 escrito como a
   pergunta do leitor, tabela, FAQ marcada, data à vista. E é aqui que aparece o diagnóstico mais
   comum e mais doloroso: **o seu pilar é o post mais fraco justamente no termo que você vende**.
5. **Só então o plano**, em três prazos, cada movimento ligado a um achado.
6. **Escrever** no formato que ganha, mas com um fato próprio em cada página.
7. **Publicar e avisar**, porque página que ninguém avisou espera semanas para ser lida.
8. **Ritmo e medição**, porque SEO se julga em meses, e não na noite em que se publica.

### As decisões, uma por uma

**"Nunca invente número."** É a regra que mais pesa. Uma IA escrevendo sobre SEO tende a
preencher lacuna com número plausível: "esse termo tem 2.400 buscas por mês". Sem ferramenta paga,
esse número não existe. A skill obriga a escrever "não conferido" e a separar "vimos" (com link)
de "palpite" (com o motivo). Um relatório honesto com buracos vale mais que um completo e falso.

**Falha técnica separada de hipótese de conteúdo.** Redirecionamento quebrado, noindex, robots
bloqueando ou texto que só aparece com JavaScript se conserta em minutos e não precisa de teste.
Texto, formato e tamanho são hipóteses e levam semanas para se provar. Misturar as duas leva a
reescrever uma página que o robô nem alcança. O sitemap e o HTML mostram o que existe, e o Search
Console diz por onde começar: página com muita impressão e posição ruim vem antes de copiar a
estrutura de quem já ranqueia. A ideia veio de uma resposta de
[Matheus Santos](https://x.com/Matheus_Builder) no X, e o caso real apareceu no mesmo dia: uma
ferramenta de nota de GEO deu 25 de 100 ao endereço sem "www" da Vetora, e 80 ao endereço oficial.
Ela não seguia o redirecionamento, e por isso recomendava "criar um blog" a um site com mais de 90
posts.

**A resposta curta no topo (40 a 60 palavras).** É o trecho que o Google usa no destaque e na
resposta de IA, e o que o ChatGPT e o Perplexity recortam para citar. Ela precisa fazer sentido
fora da página. Isso é AEO na prática: escrever o parágrafo que a máquina vai copiar.

**H2 em forma de pergunta.** As páginas que ganham não têm "Benefícios" como título de seção. Têm
"Quanto custa?" e "Quais os riscos?". A pergunta do H2 casa com a pergunta que a pessoa digitou ou
falou para o assistente.

**O fato próprio obrigatório.** Hoje qualquer um gera 100 posts numa tarde, e o Google sabe
disso. O que separa uma página útil de "conteúdo em escala" é ter algo que só ela tem: um dado do
seu produto, um preço público com fonte e data, uma cláusula citada, um passo a passo executado.
Sem isso, a skill não deve escrever a página.

**Concorrente só com o que a página dele diz, e com data.** Comparação com número que não se
confere é risco jurídico e de reputação. E é o tipo de afirmação que a IA não cita.

**IndexNow.** O Google acha página nova pelo sitemap, no tempo dele. O Bing também, a menos que
alguém avise. E é o índice do Bing que alimenta a busca do ChatGPT e do Copilot. O aviso é
gratuito, não pede conta, e leva um segundo. Para GEO, é o passo mais barato que existe.

**Os robôs de monitoramento de IA.** Uma descoberta do caso real: no Search Console apareciam
consultas como "como COO de uma empresa SaaS B2B, qual…". Não são pessoas. São ferramentas que
perguntam à IA do Google para medir quem ela cita. Elas inflam impressões e nunca clicam. Sem
separar essas consultas, você tira conclusão errada sobre o que o público procura.

**O ritmo: de 1 a 4 páginas novas por semana.** Esta foi a lição mais cara. Na noite do teste, o
pedido foi "o máximo de posts possível", e saíram 39 de uma vez, cada um com um fato próprio. O
próprio método recomenda, para site novo, de 1 a 4 por semana, julgadas depois de 2 a 3 meses.
Publicar dezenas de uma vez num site novo é um sinal que o Google pode ler como escala. A skill
avisa disso antes, e não depois.

**O que não copiar.** Os concorrentes que ranqueiam nem sempre ganham pelo que deveriam. Promessa
de renda, contador falso, "últimas vagas" e página em série que só troca o nome da cidade
funcionam até o dia em que deixam de funcionar, e às vezes levam o domínio junto. O plano sempre
traz essa lista.

**Linguagem de gente.** O relatório é para o dono do negócio. Nada de "SERP", "KD" ou "etv":
"resultados do Google", "dificuldade", "visitas estimadas".

### O que a skill não faz

- Não mede volume de busca nem visitas de concorrente. Isso pede Semrush, Ahrefs, DataForSEO ou
  a plataforma da Treg.
- Não pergunta de verdade ao ChatGPT, ao Gemini e ao Perplexity quem eles recomendam. Dá para
  fazer à mão, e o relatório tem lugar para isso, mas não é automático.
- Não lê página montada só por JavaScript (ela aparece quase vazia, e a skill anota assim).
- Não cria conta, não preenche formulário e não fala com ninguém.

---

## Créditos e licença

- Método inspirado no **REA SEO**, da [Treg](https://treg.to/rea-seo). Para volume de busca,
  links e respostas de IA medidas, use a versão deles.
- Escrita e testada por [Jefferson Monteiro](https://github.com/JeffersonMFti) com o Claude,
  aplicada na [Vetora](https://www.vetoracrm.com).
- Licença [MIT](LICENSE): use, modifique e redistribua à vontade.

Achou um erro, ou tem uma etapa que funcionou melhor no seu site? Abra uma *issue* ou um *pull
request*.
