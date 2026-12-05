#!/usr/bin/env node
/**
 * Checagem técnica antes de qualquer hipótese de conteúdo. Sem dependências (Node 18+).
 *
 *   node checar-tecnico.mjs meusite.com.br [/blog/post /preco ...]
 *
 * Página que o robô não alcança não ranqueia, por melhor que seja o texto. Por isso esta
 * checagem vem antes de comparar conteúdo com concorrente: o que ela acha é FALHA TÉCNICA
 * (conserta-se em minutos e não precisa de teste), e o que a etapa 4 acha é HIPÓTESE DE
 * CONTEÚDO (precisa de semanas para se provar).
 *
 * Confere:
 *   - as quatro portas de entrada (http/https, com e sem www): todas chegam no mesmo endereço,
 *     com redirecionamento permanente e em poucos saltos?
 *   - cada página: status final, noindex (meta e cabeçalho X-Robots-Tag), canonical apontando
 *     para outro endereço, se está no sitemap, e se o texto existe sem JavaScript;
 *   - robots.txt: quais robôs de busca e de IA estão bloqueados;
 *   - sitemap.xml e llms.txt: existem?
 */
const args = process.argv.slice(2)
const dominio = (args[0] || '').replace(/^https?:\/\//, '').replace(/^www\./, '').replace(/\/.*$/, '')
if (!dominio) {
  console.error('uso: node checar-tecnico.mjs meusite.com.br [/caminho ...]')
  process.exit(1)
}
const CABECALHO = { 'user-agent': 'Mozilla/5.0 (compatible; seo-pesquisa)' }
const ROBOS = [
  'Googlebot', 'bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot',
  'PerplexityBot', 'Google-Extended', 'Applebot-Extended', 'CCBot', 'meta-externalagent',
]
const achados = []
const falha = (texto) => achados.push(texto)

async function pedir(url, redirect = 'manual') {
  try {
    return await fetch(url, { headers: CABECALHO, redirect, signal: AbortSignal.timeout(20000) })
  } catch (e) {
    return { status: 0, erro: e.cause?.code || e.message, headers: new Headers() }
  }
}

// Segue os redirecionamentos um a um, para mostrar cada salto e o tipo dele.
async function caminho(url) {
  const saltos = []
  let atual = url
  for (let i = 0; i < 8; i++) {
    const r = await pedir(atual)
    saltos.push({ url: atual, status: r.status, erro: r.erro })
    const destino = r.headers.get('location')
    if (r.status < 300 || r.status > 399 || !destino) return { saltos, final: atual, status: r.status, resposta: r }
    atual = new URL(destino, atual).href
  }
  return { saltos, final: atual, status: -1 }
}

// robots.txt pela norma (RFC 9309): User-agent seguidos formam um grupo só, o grupo mais
// específico vence o "*", e entre Allow e Disallow vence a regra mais longa.
function lerRobots(texto) {
  const grupos = []
  let atual = null
  let ultimaFoiAgente = false
  for (const bruta of texto.split(/\r?\n/)) {
    const linha = bruta.replace(/#.*/, '').trim()
    const m = linha.match(/^([\w-]+)\s*:\s*(.*)$/)
    if (!m) continue
    const campo = m[1].toLowerCase()
    const valor = m[2].trim()
    if (campo === 'user-agent') {
      if (!ultimaFoiAgente) grupos.push((atual = { agentes: [], regras: [] }))
      atual.agentes.push(valor.toLowerCase())
      ultimaFoiAgente = true
    } else if ((campo === 'allow' || campo === 'disallow') && atual) {
      if (valor) atual.regras.push({ permite: campo === 'allow', padrao: valor })
      ultimaFoiAgente = false
    } else {
      ultimaFoiAgente = false
    }
  }
  return grupos
}
const casa = (padrao, caminho) => {
  const re = '^' + padrao.replace(/[.+?^{}()|[\]\\]/g, '\\$&').replace(/\*/g, '.*')
  return new RegExp(re.endsWith('\\$') ? re.slice(0, -2) + '$' : re).test(caminho)
}
function bloqueado(grupos, robo, caminhoUrl) {
  const nome = robo.toLowerCase()
  const proprio = grupos.filter((g) => g.agentes.some((a) => a !== '*' && nome.startsWith(a)))
  const valem = proprio.length ? proprio : grupos.filter((g) => g.agentes.includes('*'))
  const regras = valem.flatMap((g) => g.regras).filter((r) => casa(r.padrao, caminhoUrl))
  if (!regras.length) return false
  regras.sort((a, b) => b.padrao.length - a.padrao.length || (a.permite ? -1 : 1))
  return !regras[0].permite
}

// 1. As quatro portas de entrada
console.log(`\n## ${dominio} — checagem técnica (${new Date().toISOString().slice(0, 10)})\n`)
console.log('### Portas de entrada')
const portas = [`http://${dominio}/`, `https://${dominio}/`, `http://www.${dominio}/`, `https://www.${dominio}/`]
const finais = new Set()
let base = null
for (const porta of portas) {
  const c = await caminho(porta)
  const trilha = c.saltos.map((s) => `${s.status || 'sem resposta' + (s.erro ? ` (${s.erro})` : '')}`).join(' → ')
  console.log(`   ${porta} → ${c.final}  [${trilha}]`)
  if (c.status === 200) {
    finais.add(c.final)
    base ??= c.final
  }
  if (c.status !== 200) falha(`${porta} não termina em 200 (${trilha}).`)
  if (c.saltos.length > 3) falha(`${porta} leva ${c.saltos.length - 1} saltos até a página: o ideal é um.`)
  const temporario = c.saltos.find((s) => s.status === 302 || s.status === 307)
  if (temporario) falha(`${temporario.url} redireciona com ${temporario.status} (temporário): use 301 ou 308.`)
}
if (finais.size > 1) falha(`As portas terminam em endereços diferentes: ${[...finais].join(' e ')}. Escolha um e redirecione o resto.`)
if (!base) {
  console.log('\nNenhuma porta respondeu 200. Se o navegador abre o site, é bloqueio a robôs (403 de firewall):')
  console.log('confira se ele barra também o Googlebot e os robôs de IA. Se nem o navegador abre, pare aqui.')
  process.exitCode = 1
} else {
  const origem = new URL(base).origin
  console.log(`   endereço oficial: ${origem}`)
  if (finais.size === 1 && portas.some((p) => p !== base))
    console.log('   (ferramenta que não segue redirecionamento lê as outras portas como site fora do ar: teste sempre o endereço oficial)')

  // 2. robots.txt, sitemap e llms.txt
  console.log('\n### robots.txt, sitemap e llms.txt')
  const robots = await pedir(`${origem}/robots.txt`, 'follow')
  const grupos = robots.status === 200 ? lerRobots(await robots.text()) : []
  console.log(`   robots.txt: ${robots.status === 200 ? 'existe' : `status ${robots.status}`}`)
  const barrados = ROBOS.filter((r) => bloqueado(grupos, r, '/'))
  console.log(`   robôs bloqueados na página inicial: ${barrados.join(', ') || 'nenhum'}`)
  for (const r of barrados) falha(`robots.txt bloqueia ${r} na página inicial.`)

  const mapa = await pedir(`${origem}/sitemap.xml`, 'follow')
  const xml = mapa.status === 200 ? await mapa.text() : ''
  const noMapa = new Set([...xml.matchAll(/<loc>\s*([^<\s]+)/g)].map((m) => m[1].replace(/\/$/, '')))
  console.log(`   sitemap.xml: ${mapa.status === 200 ? `${noMapa.size} endereços` : `status ${mapa.status}`}`)
  if (mapa.status !== 200) falha('Sem sitemap.xml na raiz (ou ele não responde 200).')
  if (xml.includes('<sitemapindex')) console.log('   (é um índice de sitemaps: a conferência "está no sitemap" olha só o primeiro nível)')

  const llms = await pedir(`${origem}/llms.txt`, 'follow')
  console.log(`   llms.txt: ${llms.status === 200 ? 'existe' : 'não existe (opcional)'}`)

  // 3. Cada página
  // No Git Bash do Windows, "/blog/x" vira "C:/Program Files/Git/blog/x": aceite "blog/x" também.
  const caminhos = ['/', ...args.slice(1).map((c) => (/^https?:/.test(c) ? new URL(c).pathname : '/' + c.replace(/^\//, '')))]
  console.log('\n### Páginas')
  for (const c of caminhos) {
    const url = new URL(c, origem + '/').href
    const r = await caminho(url)
    const linha = [`   ${c}: ${r.status}`]
    if (r.status !== 200) {
      falha(`${c} responde ${r.status || 'sem resposta'}.`)
      console.log(linha.join(''))
      continue
    }
    if (r.final !== url) linha.push(` (redireciona para ${r.final})`)
    const html = await r.resposta.text()
    const xRobots = r.resposta.headers.get('x-robots-tag') || ''
    const metaRobots = html.match(/<meta[^>]+name=["']robots["'][^>]*>/i)?.[0] || ''
    if (/noindex/i.test(xRobots + metaRobots)) {
      linha.push(' · NOINDEX')
      falha(`${c} está marcada como noindex: o Google não a mostra.`)
    }
    const canonical = html.match(/<link[^>]+rel=["']canonical["'][^>]*>/i)?.[0]?.match(/href=["']([^"']+)/)?.[1]
    if (!canonical) linha.push(' · sem canonical')
    else if (new URL(canonical, r.final).href.replace(/\/$/, '') !== r.final.replace(/\/$/, '')) {
      linha.push(` · canonical aponta para ${canonical}`)
      falha(`${c} diz ao Google que a versão oficial é ${canonical}.`)
    }
    if (bloqueado(grupos, 'Googlebot', new URL(r.final).pathname)) falha(`robots.txt bloqueia o Googlebot em ${c}.`)
    if (noMapa.size && !noMapa.has(r.final.replace(/\/$/, '')) && !xml.includes('<sitemapindex')) {
      linha.push(' · fora do sitemap')
      falha(`${c} não está no sitemap.`)
    }
    const texto = html
      .replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<[^>]+>/gi, ' ')
      .split(/\s+/)
      .filter((p) => /[\p{L}]/u.test(p)).length
    linha.push(` · ${texto} palavras sem JavaScript`)
    if (texto < 150) falha(`${c} tem só ${texto} palavras no HTML: o texto deve depender de JavaScript, e robô de IA não roda JavaScript.`)
    console.log(linha.join(''))
  }
}

console.log('\n### Falhas técnicas')
if (achados.length) for (const a of achados) console.log(`   - ${a}`)
else console.log('   nenhuma: o problema, se houver, é de conteúdo ou de autoridade, não técnico.')
if (achados.length) process.exitCode = 1
