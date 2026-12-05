#!/usr/bin/env node
/**
 * Lê páginas públicas e devolve o que importa para SEO e para resposta de IA.
 * Sem dependências (Node 18+).
 *
 *   node ler-paginas.mjs https://site.com/pagina https://outro.com/post [--json]
 *
 * Por página: título, descrição, H1, palavras do corpo (sem menu, cabeçalho e rodapé),
 * quantos H2 são perguntas, tabelas, FAQ, tipos de dado estruturado, data publicada ou
 * revisada, os H2 e as primeiras 60 palavras (onde deve estar a resposta curta).
 *
 * A contagem de palavras é aproximada: serve para comparar páginas entre si, não como
 * número absoluto. Página montada só por JavaScript aparece quase vazia; anote como tal.
 */
const args = process.argv.slice(2)
const comoJson = args.includes('--json')
const urls = args.filter((a) => a !== '--json')
if (!urls.length) {
  console.error('uso: node ler-paginas.mjs <url> [<url> ...] [--json]')
  process.exit(1)
}

const CABECALHO = { 'user-agent': 'Mozilla/5.0 (compatible; seo-pesquisa)' }
const ENTIDADES = { amp: '&', lt: '<', gt: '>', quot: '"', nbsp: ' ', '#39': "'" }
const limpar = (s) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/&([a-z]+|#\d+);/gi, (m, e) => ENTIDADES[e.toLowerCase()] ?? (e.startsWith('#') ? String.fromCharCode(Number(e.slice(1))) : ' '))
    .replace(/\s+/g, ' ')
    .trim()
const palavras = (s) => s.split(/\s+/).filter((p) => /[\p{L}\p{N}]/u.test(p))

function ler(html) {
  const semCodigo = html.replace(/<script(?![^>]*ld\+json)[\s\S]*?<\/script>|<style[\s\S]*?<\/style>|<noscript[\s\S]*?<\/noscript>/gi, '')
  const corpo = semCodigo
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<(header|footer|nav|aside)[\s\S]*?<\/\1>/gi, '')
  const principal = corpo.match(/<(main|article)[\s\S]*<\/\1>/i)?.[0] ?? corpo
  const texto = limpar(principal)
  const h2 = [...principal.matchAll(/<h2[^>]*>([\s\S]*?)<\/h2>/gi)].map((m) => limpar(m[1])).filter(Boolean)
  const jsonld = [...html.matchAll(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]).join(' ')
  const tipos = [...new Set([...jsonld.matchAll(/"@type"\s*:\s*\[?\s*"(\w+)"/g)].map((m) => m[1]))]
  const meta = (nome) =>
    limpar(
      html.match(new RegExp(`<meta[^>]+(?:name|property)=["']${nome}["'][^>]+content=["']([^"']*)`, 'i'))?.[1] ??
        html.match(new RegExp(`<meta[^>]+content=["']([^"']*)["'][^>]+(?:name|property)=["']${nome}["']`, 'i'))?.[1] ??
        '',
    )
  const data =
    jsonld.match(/"dateModified"\s*:\s*"(\d{4}-\d{2}-\d{2})/)?.[1] ??
    jsonld.match(/"datePublished"\s*:\s*"(\d{4}-\d{2}-\d{2})/)?.[1] ??
    meta('article:modified_time').slice(0, 10) ??
    ''
  return {
    titulo: limpar(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? ''),
    descricao: meta('description'),
    h1: limpar(principal.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? corpo.match(/<h1[^>]*>([\s\S]*?)<\/h1>/i)?.[1] ?? ''),
    palavras: palavras(texto).length,
    h2Perguntas: h2.filter((t) => t.includes('?')).length,
    tabelas: (principal.match(/<table/gi) || []).length,
    faq: tipos.includes('FAQPage') || /perguntas frequentes|d[uú]vidas frequentes|\bFAQ\b/i.test(texto),
    schema: tipos,
    data: data || meta('article:published_time').slice(0, 10),
    h2,
    inicio: palavras(texto).slice(0, 60).join(' '),
  }
}

const resultados = []
for (const url of urls) {
  try {
    const r = await fetch(url, { headers: CABECALHO, redirect: 'follow', signal: AbortSignal.timeout(20000) })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    resultados.push({ url, ...ler(await r.text()) })
  } catch (e) {
    resultados.push({ url, bloqueada: e.message })
  }
  await new Promise((r) => setTimeout(r, 400))
}

if (comoJson) {
  console.log(JSON.stringify(resultados, null, 2))
} else {
  for (const p of resultados) {
    if (p.bloqueada) {
      console.log(`\n### ${p.url}\n   bloqueada: ${p.bloqueada}`)
      continue
    }
    console.log(`\n### ${p.url}`)
    console.log(`   título: ${p.titulo}`)
    console.log(`   descrição: ${p.descricao}`)
    console.log(`   h1: ${p.h1}`)
    console.log(`   palavras: ${p.palavras} · H2: ${p.h2.length} (${p.h2Perguntas} em pergunta) · tabelas: ${p.tabelas} · FAQ: ${p.faq ? 'sim' : 'não'} · schema: ${p.schema.join(', ') || 'nenhum'} · data: ${p.data || 'não mostra'}`)
    console.log(`   H2: ${p.h2.slice(0, 15).join(' / ')}`)
    console.log(`   primeiras 60 palavras: ${p.inicio}`)
  }
  console.log(`\nlido em ${new Date().toISOString().slice(0, 10)}`)
}
