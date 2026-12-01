import { TOP_ARTICLES, TOP_WIKIS, type TopWiki } from './topArticles'

export interface PickedArticle {
  lang: string
  title: string
}

/**
 * Uniform pick across the whole pool (20 wikis × 100 articles), so every
 * article is equally likely — not every wiki first, then an article.
 */
export function randomTopArticle(): PickedArticle {
  const pool = TOP_WIKIS.flatMap((wiki) =>
    (TOP_ARTICLES[wiki.lang] ?? []).map((a) => ({ lang: wiki.lang, title: a.title })),
  )
  return pool[Math.floor(Math.random() * pool.length)]
}

export function topWiki(lang: string): TopWiki | undefined {
  return TOP_WIKIS.find((wiki) => wiki.lang === lang)
}

const RTL_LANGS = new Set(['ar', 'arz', 'fa', 'he', 'ur', 'azb', 'ckb', 'ps', 'yi', 'sd'])

export function langDir(lang: string): 'ltr' | 'rtl' {
  return topWiki(lang)?.dir ?? (RTL_LANGS.has(lang) ? 'rtl' : 'ltr')
}
