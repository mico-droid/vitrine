// Busca a lista atual da vitrine na Shopee e grava dentro do index.html (bloco SNAP).
// Roda no GitHub Actions; sem dependências (Node 18+).
import { readFileSync, writeFileSync } from 'node:fs';
const SUFFIX = 'nironjcg917';
const API = 'https://collshp.com/api/v3/gql/graphql?q=StorefrontProductListQuery';
const QUERY = 'query StorefrontProductListQuery($urlSuffix: String, $sortType: SortType, $page: LinktreelandingpagePaginationInput, $uuId: String, $cid: String, $language: String) { storefrontProductList(urlSuffix: $urlSuffix, sortType: $sortType, page: $page, uuId: $uuId, cid: $cid, language: $language) { itemList { link linkName itemCard } pagination { hasMore totalCount } } }';
const items = []; let offset = 0;
for (let k = 0; k < 20; k++) {
  const r = await fetch(API, { method: 'POST', headers: { 'content-type': 'application/json', 'user-agent': 'Mozilla/5.0' },
    body: JSON.stringify({ operationName: 'StorefrontProductListQuery', query: QUERY, variables: { urlSuffix: SUFFIX, cid: 'br', language: 'pt-BR', uuId: crypto.randomUUID(), page: { offset: String(offset), limit: '100' }, sortType: 'LATEST_DESC' } }) });
  const d = await r.json();
  const L = d?.data?.storefrontProductList;
  if (!L) throw new Error('Resposta sem dados: ' + JSON.stringify(d).slice(0, 300));
  for (const x of L.itemList) {
    const a = x.itemCard?.itemCardDisplayedAsset || {}, it = x.itemCard?.itemData || {};
    if (it.isAdult) continue;
    const code = String(x.link || '').split('/').pop(); if (!code) continue;
    items.push([code, String(x.linkName || '').trim(), a.images?.[0] || '', (+(a.displayPrice?.price) || 0) / 100000,
      a.discountTag?.discountText || '', String(a.soldCount?.text || '').replace(/\s*Vendido\(s\)/, '')]);
  }
  offset += L.itemList.length;
  if (!L.pagination.hasMore || !L.itemList.length) break;
}
if (!items.length) { console.log('Lista vazia, nada alterado.'); process.exit(0); }
const html = readFileSync('index.html', 'utf8');
const old = (html.match(/,items:\[\n([\s\S]*?)\n\]\};/) || [])[1] || '';
if (old === items.map(i => JSON.stringify(i)).join(',\n')) { console.log('Sem mudanças.'); process.exit(0); }
const snap = 'const SNAP={at:' + JSON.stringify(new Date().toISOString()) + ',items:[\n' + items.map(i => JSON.stringify(i)).join(',\n') + '\n]};';
const out = html.replace(/const SNAP=\{[\s\S]*?\n\]\};/, snap);
if (out === html) throw new Error('Bloco SNAP não encontrado');
writeFileSync('index.html', out);
console.log(items.length + ' produtos gravados.');
