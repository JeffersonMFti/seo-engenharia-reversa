#!/usr/bin/env node
/**
 * Avisa o Bing (e Yandex, Seznam, Naver) pelo IndexNow de que páginas mudaram.
 * Sem dependências (Node 18+).
 *
 *   node indexnow.mjs --site https://meusite.com --chave <chave> /blog/post-1 /blog/post-2
 *   node indexnow.mjs --site https://meusite.com --chave <chave> --sitemap
 *
 * Por que importa: o índice do Bing é o que alimenta a busca do ChatGPT e do Copilot. Página
 * que o Bing não leu não é citada por eles. O IndexNow não pede conta: só a chave publicada em
 * https://meusite.com/<chave>.txt (o arquivo contém a própria chave), que prova que o aviso
 * vem do dono do domínio. Gere uma chave com: node -e "console.log(crypto.randomUUID().replaceAll('-',''))"
 *
 * Rode DEPOIS de publicar: o Bing busca as páginas logo que recebe o aviso. Avise só o que
 * mudou; mandar o site inteiro a cada deploy ensina o Bing a ignorar o aviso.
 */
const args = process.argv.slice(2)
const opcao = (nome) => {
  const i = args.indexOf(nome)
  if (i === -1) return undefined
  const valor = args[i + 1]
  args.splice(i, 2)
  return valor
}
const site = (opcao('--site') || process.env.INDEXNOW_SITE || '').replace(/\/$/, '')
const chave = opcao('--chave') || process.env.INDEXNOW_CHAVE
const usarSitemap = args.includes('--sitemap')
const caminhos = args.filter((a) => a !== '--sitemap')

if (!site || !chave || (!usarSitemap && !caminhos.length)) {
  console.error('uso: node indexnow.mjs --site https://meusite.com --chave <chave> (/caminho ... | --sitemap)')
  process.exit(1)
}
const host = new URL(site).host
const localDaChave = `${site}/${chave}.txt`

// Sem process.exit depois de um fetch: no Windows ele derruba o Node com uma asserção do libuv.
const falhar = () => {
  process.exitCode = 1
}

async function avisar() {
  const publicada = await fetch(localDaChave).catch(() => null)
  if (!publicada?.ok || (await publicada.text()).trim() !== chave) {
    console.error(`indexnow: ${localDaChave} não devolve a chave. Publique o arquivo antes de avisar.`)
    return falhar()
  }

  let urls
  if (usarSitemap) {
    const xml = await (await fetch(`${site}/sitemap.xml`)).text()
    urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim())
  } else {
    urls = caminhos.map((c) => new URL(c, site + '/').href)
  }
  const fora = urls.filter((u) => new URL(u).host !== host)
  if (fora.length) {
    console.error(`indexnow: endereço fora de ${host}: ${fora.join(', ')}`)
    return falhar()
  }

  const resposta = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host, key: chave, keyLocation: localDaChave, urlList: urls }),
  })
  // 200 e 202 são aceite. 403: a chave não confere. 422: URL de outro host. 429: aviso demais.
  if (resposta.status !== 200 && resposta.status !== 202) {
    console.error(`indexnow: ${resposta.status} ${await resposta.text()}`)
    return falhar()
  }
  console.log(`indexnow: ${urls.length} endereço(s) avisado(s) (${resposta.status}).`)
}

await avisar()
