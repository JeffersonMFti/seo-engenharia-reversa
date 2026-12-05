#!/usr/bin/env node
/**
 * Mapa do site de um concorrente pelo sitemap público. Sem dependências (Node 18+).
 *
 *   node mapa-sitemap.mjs dominio1.com.br dominio2.com [--filtro "regex"] [--listar 25]
 *
 * Para cada domínio: lê sitemap.xml (ou sitemap_index.xml, ou o que o robots.txt aponta),
 * desce até 20 sitemaps filhos, conta as URLs, agrupa pela primeira pasta e lista as que
 * casam com o filtro. A pasta que se repete é a estratégia de conteúdo, escrita no endereço.
 */
const args = process.argv.slice(2)
const opcao = (nome, padrao) => {
  const i = args.indexOf(nome)
  if (i === -1) return padrao
  const valor = args[i + 1]
  args.splice(i, 2)
  return valor
}
const filtro = new RegExp(opcao('--filtro', '.^'), 'i')
const listar = Number(opcao('--listar', '25'))
const dominios = args.map((d) => d.replace(/^https?:\/\//, '').replace(/\/.*$/, ''))
if (!dominios.length) {
  console.error('uso: node mapa-sitemap.mjs dominio.com [outro.com] [--filtro "regex"] [--listar 25]')
  process.exit(1)
}

const CABECALHO = { 'user-agent': 'Mozilla/5.0 (compatible; seo-pesquisa)' }
const espera = (ms) => new Promise((r) => setTimeout(r, ms))

async function pegar(url) {
  try {
    const r = await fetch(url, { headers: CABECALHO, redirect: 'follow', signal: AbortSignal.timeout(20000) })
    return r.ok ? await r.text() : ''
  } catch {
    return ''
  }
}

const locs = (xml) => [...xml.matchAll(/<loc>\s*(?:<!\[CDATA\[)?([^<\]]+)/g)].map((m) => m[1].trim())

async function sitemapRaiz(dominio) {
  for (const base of [`https://${dominio}`, `https://www.${dominio}`]) {
    for (const caminho of ['/sitemap.xml', '/sitemap_index.xml']) {
      const xml = await pegar(base + caminho)
      if (xml.includes('<loc>')) return xml
    }
    const robots = await pegar(base + '/robots.txt')
    const apontado = robots.match(/^sitemap:\s*(\S+)/im)?.[1]
    if (apontado) {
      const xml = await pegar(apontado)
      if (xml.includes('<loc>')) return xml
    }
  }
  return ''
}

for (const dominio of dominios) {
  const raiz = await sitemapRaiz(dominio)
  if (!raiz) {
    console.log(`\n## ${dominio}: sitemap não encontrado ou bloqueado`)
    continue
  }
  const todos = locs(raiz)
  const filhos = todos.filter((l) => /\.xml(\.gz)?($|\?)/.test(l))
  const urls = todos.filter((l) => !filhos.includes(l))
  for (const filho of filhos.slice(0, 20)) {
    await espera(300)
    urls.push(...locs(await pegar(filho)).filter((l) => !/\.(xml|jpe?g|png|webp|gif|svg)($|\?)/i.test(l)))
  }
  const unicas = [...new Set(urls)]
  const pastas = {}
  for (const u of unicas) {
    let partes
    try {
      partes = new URL(u).pathname.split('/').filter(Boolean)
    } catch {
      continue
    }
    const chave = partes.length > 1 ? `/${partes[0]}/` : '(raiz)'
    pastas[chave] = (pastas[chave] || 0) + 1
  }
  const ordem = Object.entries(pastas).sort((a, b) => b[1] - a[1]).slice(0, 10)
  const casam = unicas.filter((u) => filtro.test(u))
  console.log(`\n## ${dominio} — ${unicas.length} URLs (${filhos.length} sitemaps filhos${filhos.length > 20 ? ', lidos 20' : ''})`)
  console.log('   pastas: ' + ordem.map(([k, v]) => `${k} ${v}`).join(' · '))
  if (casam.length) {
    console.log(`   casam com o filtro: ${casam.length}`)
    for (const u of casam.slice(0, listar)) console.log('     ' + u.replace(/^https?:\/\/[^/]+/, ''))
  }
}
console.log(`\nlido em ${new Date().toISOString().slice(0, 10)}`)
