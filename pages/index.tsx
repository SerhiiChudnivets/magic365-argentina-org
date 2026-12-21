import React, { useState, useEffect } from 'react'
import Head from 'next/head'
import { renderSeoMarkup } from '../templates/seoMarkup'
import { getImageSize, ImageSize } from '../templates/imageSize'
import {array} from "prop-types";

/**
 * Внутрішні посилання в контенті (поле content з Постмаксу) → просте <a href="/шлях/">текст</a>.
 * Внутрішнє = відносний шлях ("/games/", "#anchor") або повний URL на домен сайту
 * ("https://site.com/games/" → "/games/"). Прибираються target, rel, class та інші атрибути.
 * Посилання на інші сайти лишаються без змін.
 */
function cleanInternalLinks(html: string, siteUrl?: string): string {
  if (!html || !/<a\b/i.test(html)) return html
  const host = String(siteUrl || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/[/?#].*$/, '')
    .toLowerCase()

  return html.replace(/<a\b([^>]*)>/gi, (tag, attrs: string) => {
    const hrefMatch = attrs.match(/\bhref\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+))/i)
    if (!hrefMatch) return tag
    const href = (hrefMatch[1] ?? hrefMatch[2] ?? hrefMatch[3] ?? '').trim()

    let path: string | null = null
    if (/^\/(?!\/)/.test(href) || href.startsWith('#')) {
      path = href
    } else if (host) {
      const abs = href.match(/^(?:https?:)?\/\/([^/?#]+)(.*)$/i)
      const linkHost = abs ? abs[1].toLowerCase().replace(/^www\./, '').replace(/:\d+$/, '') : ''
      if (abs && linkHost === host) path = abs[2] || '/'
    }
    if (path === null) return tag // посилання на інший сайт — без змін
    if (!path.startsWith('/') && !path.startsWith('#')) path = `/${path}`
    return `<a href="${path.replace(/"/g, '&quot;')}">`
  })
}

/**
 * Ділить HTML-контент (поле content з Постмаксу) на <section> по H2:
 * кожен H2 верхнього рівня + усе до наступного H2 → <section>. Контент до першого H2 лишається як є.
 * H2, вкладені в інші блоки, не чіпаються. <section> без стилів — візуально нічого не змінюється.
 */
const H2_SECTION_VOID_TAGS = new Set([
  'area', 'base', 'br', 'col', 'embed', 'hr', 'img', 'input',
  'link', 'meta', 'param', 'source', 'track', 'wbr',
])

function wrapH2Sections(html: string): string {
  if (!html || !/<h2[\s>]/i.test(html)) return html

  // Позиції H2, що стоять на верхньому рівні контенту (глибина вкладеності 0)
  const splitPoints: number[] = []
  const tagRegex = /<!--[\s\S]*?-->|<(\/?)([a-zA-Z][\w:-]*)\b[^>]*?(\/?)>/g
  let depth = 0
  let match: RegExpExecArray | null

  while ((match = tagRegex.exec(html)) !== null) {
    if (match[0].startsWith('<!--')) continue
    const isClosing = match[1] === '/'
    const tag = match[2].toLowerCase()
    const selfClosing = match[3] === '/' || H2_SECTION_VOID_TAGS.has(tag)

    if (isClosing) {
      depth = Math.max(0, depth - 1)
    } else {
      if (tag === 'h2' && depth === 0) splitPoints.push(match.index)
      if (!selfClosing) depth += 1
    }
  }

  if (splitPoints.length === 0) return html

  let result = html.slice(0, splitPoints[0])
  splitPoints.forEach((start, i) => {
    const end = i + 1 < splitPoints.length ? splitPoints[i + 1] : html.length
    result += `<section>${html.slice(start, end)}</section>`
  })
  return result
}


interface MediaFile {
  id?: number
  name?: string
  url?: string
  alt?: string
  alternativeText?: string
  formats?: any
}

interface Slot {
  id?: number
  Name?: string
  name?: string
  logo?: MediaFile | MediaFile[] | string
  logo_alt?: string
  link?: string
}

interface SubmenuItem {
  id?: number
  label: string
  url: string
  link?: string
  open_in_new_tab?: boolean
  openInNewTab?: boolean
}

interface MenuItem {
  id?: number
  label: string
  url: string
  link?: string
  open_in_new_tab?: boolean
  openInNewTab?: boolean
  submenu?: SubmenuItem[]
}

interface Bonus {
  id?: number
  Name?: string
  name?: string
  logo?: MediaFile | MediaFile[] | string
  logo_alt?: string
  link?: string
}

interface FaqItem {
  id?: number
  question: string
  answer: string
}

interface FooterImage {
  id?: number
  link?: string
  alt?: string
  image_alt?: string
  image?: string | MediaFile | MediaFile[] | null
}

interface CasinoData {
  // Базові поля
  name: string
  html_head?: string
  htmlHead?: string
  seoTitle?: string
  seo_title?: string
  seoDescription?: string
  seo_description?: string
  url: string
  template?: string
  language_code: string
  allow_indexing: boolean
  redirect_404s_to_homepage: boolean
  use_www_version: boolean
  
  // Уніфіковані поля шаблонів
  site_name?: string
  hero_title?: string
  hero_subtitle?: string
  hero_badge?: string
  cta_text?: string
  logo?: { url: string; name?: string; alt?: string; alternativeText?: string } | null
  accent_color?: string
  tagline?: string
  features_list?: string
  footer_text?: string
  popup_text?: string
  faq_title?:string
  login_text?: string
  register_text?: string
  slots_title?: string
  bonus_title?: string
  get_bonus_btn_text?: string
  redirect_link?: string
  
  // Колірні теми
  main_background?: string
  secondary_background?: string
  button_background?: string
  button_text?: string
  button_text_color?: string
  text_color?: string
  color_highlight_text?: string
  color_main_btn_text?: string
  
  // Rich text content
  content?: string
  
  // Repeatable components
  Slots?: Slot[]
  slots?: Slot[]
  Bonuses?: Bonus[]
  bonuses?: Bonus[]
  header_menu?: MenuItem[]
  footer_menu?: MenuItem[]
  footer_images?: FooterImage[]
  footerImages?: FooterImage[]
  
  // Metadata
  _generated_at?: string
  _version?: string
  
  // Allow any other fields
  [key: string]: any
}

const styles = `
  @import url('https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@300;400;500;600;700&display=swap');
  
  * {
    margin: 0;
    padding: 0;
    box-sizing: border-box;
  }
  
  html, body {
  
  width: 100%;
}

  body {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
    background: var(--background);
    color: var(--foreground);
    line-height: 1.6;
  }

  .djb37np9zml7 {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem;
  }

  /* Header Styles */
  .s6ybhtqla0y3 {
    position: sticky;
    top: 0;
    z-index: 50;
    background: var(--secondary);
    backdrop-filter: blur(12px);
   
  }

  .xzeeyg9guajf {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem 0;
  }
  
  .ac4k2askz4bi {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }
  .fn94xx5yubve{
    width: 100%;
    height: 45px;
  }
  .logo-icon {
    width: 2rem;
    height: 2rem;
    color: var(--button-bg);
  }

  .xk2qvgajj2s0 {
    font-size: 1.5rem;
    font-weight: 700;
    color: var(--button-bg);
  }

  .z6w7ayeubh1v {
    display: flex;
    gap: 0.75rem;
  }

  .og0ydehq2c7o,
  .znydfcu90wpp {
    display: none;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border: 1px solid var(--border);
    border-radius: 0.5rem;
    background: transparent;
    color: var(--foreground);
    cursor: pointer;
  }

  .hcl6h0cowz29 {
    padding: 0.5rem 1.5rem;
    font-weight: 600;
    border-radius: calc(var(--radius) * 1);
    cursor: pointer;
    transition: all 0.3s;
    border: none;
    font-size: 0.95rem;
  }

  .s1x9irbmrhcz {
    background: transparent;
    border: 1px solid var(--primary);
    color: var(--primary);
  }

  .s1x9irbmrhcz:hover {
    background: var(--primary);
    color: var(--primary-foreground);
  }

  .dljudefjsar3 {
    background: var(--button-bg);
    color: var(--button-text-color);
  }

  .dljudefjsar3:hover {
    opacity: 0.9;
  }

  .eenexrqbb2cl {
    padding: 1rem 2rem;
    font-size: 1.125rem;
  }

  /* Navigation Styles */
  .cz79trkbjne1 li{
    list-style-type: none;
  }

  .cz79trkbjne1 {
    display: flex;
    align-items: center;
    justify-content: center;
    gap: 2rem;
    overflow-x: auto;
     color: var(--primary);
  }

  .manu7bobrtts {
    position: relative;
  }

  .diquz30bc8oz {
    color: var(--muted-foreground);
    text-decoration: none;
    font-weight: 500;
    white-space: nowrap;
    transition: color 0.3s;
    display: flex;
    align-items: center;
    gap: 0.25rem;
  }

  .diquz30bc8oz:hover {
    color: var(--primary);
  }

  .df585w8j07sl {
    font-size: 10px;
    transition: transform 0.3s;
  }

  .manu7bobrtts:hover .df585w8j07sl {
    transform: rotate(180deg);
  }

  .hs0t73wth6rb {
    position: absolute;
    top: 100%;
    left: 0;
    background: var(--secondary);
    border: 1px solid var(--border);
    border-radius: 8px;
    padding: 0.5rem 0;
    min-width: 200px;
    z-index: 1000;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-10px);
    transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }

  .manu7bobrtts:hover .hs0t73wth6rb {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  .hs0t73wth6rb a {
    display: block;
    color: var(--muted-foreground);
    text-decoration: none;
    padding: 0.5rem 1rem;
    transition: all 0.3s;
    white-space: nowrap;
  }

  .hs0t73wth6rb a:hover {
    background: var(--accent);
    color: var(--primary);
  }

  .ti7l7z2qmdcp .cz79trkbjne1 {
    padding: 1rem 0;
    font-size: 0.875rem;
  }

  .ti7l7z2qmdcp .diquz30bc8oz {
    font-size: 0.875rem;
  }


  /* Hero Banner Styles */
  .xyvpqx1qidjk {
    position: relative;
    width: 100%;
    height: auto;
    overflow: hidden;
    padding: 5rem;
    background-size: cover;
    background-position: center center; 
  }

  .ydm5dzhow5uh {
    position: absolute;
    inset: 0;
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .uojcdm52cgpn {
    position: absolute;
    inset: 0;
    
  }
  
  .ro8yobep2cqi { 
    position: absolute;
    background: linear-gradient(180deg, rgba(25, 25, 25, 0.00) 0%, #191919 100%); 
    height: 30px;
    width: 100%;
    bottom: -1px; 
    left: 0;
    z-index: 1; 
  }
  
  .patcyan1y3ng{
    background: rgba(0, 0, 0, 0.75);
    padding: 1.5rem;
    border-radius: 1rem;
    margin-bottom:1rem;
  }

  .ihydx790tckw {
    position: relative;
    height: 100%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    max-width: 40rem;
  }
 

  .zqkuvkz1wgev {
    display: inline-block;
    background: rgba(0, 0, 0, 0.8);
    color: var(--primary);
    padding: 0.25rem 1rem;
    border-radius: 9999px;
    font-size: 0.875rem;
    font-weight: 600;
    margin-bottom: 1rem;
    width: fit-content;
  }

  .f8z6uxbd3dga {
    font-size: 3.5rem;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 1rem;
    line-height: 1.1;
  }

  .ccp65ama09cs {
   
  }

  .o5rfchkb8j20 {
    font-size: 1.25rem;
    color: var(--primary);
    margin-bottom: 0.5rem;
  }

  .taqf03frm6q7 {
    color: var(--muted-foreground);
    margin-bottom: 2rem;
  }

  .q6g9kvh2xp2p {
    background: var(--cta-bg);
    box-shadow: 0 0 30px hsla(var(--button-bg), 0.4);
  }

  .f83i0qxb9c4e .ptk2wtaxk8wa {
    background: var(--cta-bg);
  }
  
  .ptk2wtaxk8wa{
     color: var(--color-main-btn);
     box-shadow: 0 0 10px var(--primary);
  }

  /* Slots Section */
  .klnholzwh2qr {
    padding: 2rem 0 4rem;
    background: var(--background);
  }
  
 .ehqxatbe09px {
    width: 100%;
    height: 100%;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    padding: 1rem;
    gap: 1rem;
    text-align: center;
}

  .ra2l0bu698zt {
    background: transparent;
    box-shadow: none;
    font-size: 2.5rem;
    line-height: 1;
    padding: 0;
}

  .kz22qu1ixa5o {
    line-height: 1.25;
    text-align: center;
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary);
    margin-bottom: 2rem;
  }

  .z3ch4sokpzvw {
    position: relative;
  }

  .w08gnakub7ma {
    position: absolute;
    top: 50%;
    transform: translateY(-50%);
    z-index: 10;
    background: var(--card);
    border: 1px solid var(--border);
    border-radius: 50%;
    padding: 0.5rem;
    cursor: pointer;
    transition: all 0.3s;
  }

  .w08gnakub7ma:hover {
    background: var(--secondary);
  }

  .w08gnakub7ma:disabled {
    opacity: 0.3;
    cursor: not-allowed;
  }

  .a0dsugw6lhzf {
    left: -1rem;
  }

  .n4ay5ewwoveb {
    right: -1rem;
  }

  .ixtegexzp6zw {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    padding: 0 2rem;
  }

  .tfwgj3hfqioh {
    position: relative;
    border-radius: 0.75rem;
    overflow: hidden;
    cursor: pointer;
    transition: transform 0.3s;
  }

  .tfwgj3hfqioh:hover {
    transform: scale(1.05);
  }

  .yp4cdg8yi55h {
    display: block;
    width: 100%;
    aspect-ratio: 1;
    object-fit: cover;
  }

  .goisup5nlfir {
    position: absolute;
    inset: 0;
    background: rgba(0, 0, 0, 0.7);
    opacity: 0;
    transition: opacity 0.3s;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    gap: 0.75rem;
  }

  .tfwgj3hfqioh:hover .goisup5nlfir {
    opacity: 1;
  }

  .ntzey7d2w5nq {
    color: #fff;
    font-weight: 700;
    font-size: 1.125rem;
  }

  /* Bonuses Section */
  .zaq2owmw8g40 {
    padding: 2rem 0 4rem;
    background: var(--secondary);
  }

  .ksf4nr4m1xqi {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
    gap: 1rem;
    padding: 0 2rem;
  }

  .fg7bxlhuz8vc {
    display: flex;
    flex-direction: column;
    height: 100%;
    border-radius: 0.75rem;
    overflow: hidden;
    border: 1px solid var(--border);
    transition: all 0.3s;
    background: var(--background);
  }
  .fg7bxlhuz8vc img{
    max-width: 100%;
    max-height: 80px;
    object-fit: cover;
  }

  .fg7bxlhuz8vc:hover {
    border-color: var(--primary);
    box-shadow: 0 0 20px hsla(var(--primary), 0.2);
  }

  .atzlz9ajh3ha {
    height: 6rem;
    display: flex;
    align-items: center;
    justify-content: center;
    background: #00000070;
  }

  .s9renvavl3ig {
    width: 3rem;
    height: 3rem;
    color: white;
  }

  .jnaj1zkcv885 {
    padding: 1rem;
    display: flex;
    flex-direction: column;
    flex: 1;
    text-align: center;
    background: var(--background);
    border-radius: 0 0 0.75rem 0.75rem;
  }

  .whme5zpalfrl {
    color: var(--primary);
    font-weight: 700;
    font-size: 1.125rem;
    margin-bottom: 0.25rem;
  }

  .bonus-text {
    color: var(--button-bg);
    font-size: 0.875rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  .jnaj1zkcv885 .hcl6h0cowz29 {
    margin-top: auto;
    border-radius: 0.5rem;
  }

  /* Custom Content Section */
  .gwvtoqskl406 {
    padding: 2rem 0;
    background: var(--background);
  }

  .rnne1v56m893 {
    max-width: none;
    margin: 0 auto;
    padding: 0 2rem; /* aligned with .ixtegexzp6zw / .ksf4nr4m1xqi */
    color: var(--foreground);
    line-height: 1.5;
    font-size: 1rem;
  }

  .rnne1v56m893 h1, .rnne1v56m893 h2, .rnne1v56m893 h3, .rnne1v56m893 h4 {
    line-height: 1.25;
    color: var(--primary);
    margin: 1.5rem 0 0.75rem;
    font-weight: 700;
    text-align: center;
  }

  .rnne1v56m893 h1 { font-size: 2.5rem; }
  .rnne1v56m893 h2 { font-size: 2rem; }
  .rnne1v56m893 h3 { font-size: 1.5rem; }

  .rnne1v56m893 p {
    margin-bottom: 1rem;
    color: var(--muted-foreground);
    line-height: 1.5;
    font-size: 1rem;
    font-weight: 200;
  }

  .rnne1v56m893 a {
    color: var(--button-bg);
    text-decoration: underline;
  }

  .rnne1v56m893 a:hover {
    opacity: 0.8;
  }

  /* Внутрішня перелінковка — кольором заголовків */
  .rnne1v56m893 a[href^="/"],
  .rnne1v56m893 a[href^="#"] {
    color: var(--primary);
  }

  .rnne1v56m893 img {
    display: block;
    max-width: 100%;
    height: auto;
    object-fit: contain;
    border-radius: 0.5rem;
  }

  .rnne1v56m893 ul, .rnne1v56m893 ol {
    margin: 1rem 0;
    padding-left: 1.25rem;
    color: var(--muted-foreground);
  }

  .rnne1v56m893 table {
    width: 100%;
    border-collapse: separate;
    border-spacing: 0;
    margin: 1rem 0;
    background: var(--background);
    border-radius: 10px;
    overflow: hidden;
  }

  .rnne1v56m893 thead th {
    background: var(--secondary);
    color: var(--primary);
    text-align: left;
    font-weight: 700;
    font-size: 1rem;
    line-height: 1.4;
    padding: 1rem;
  }

  .rnne1v56m893 tbody td {
    color: var(--muted-foreground);
    font-size: 1.05rem;
    line-height: 1.45;
    padding: 0.95rem 1rem;
    vertical-align: top;
    transition: background-color 0.2s ease;
  }

  .rnne1v56m893 thead tr {
    border-bottom: 1px solid var(--border);
  }

  .rnne1v56m893 tbody tr:not(:last-child) td {
    border-bottom: 1px solid var(--border);
  }

  .rnne1v56m893 tbody tr:hover td {
    background: var(--secondary);
    box-shadow: inset 0 0 0 9999px rgba(255, 255, 255, 0.06);
    color: var(--foreground);
  }

 

  .rnne1v56m893 li {
    margin-bottom: 0.25rem;
  }

  .rnne1v56m893 blockquote {
    border-left: 4px solid var(--primary);
    padding-left: 1.5rem;
    margin: 1.5rem 0;
    font-style: italic;
    color: var(--muted-foreground);
  }
  .pqts2sm6dz5j {
    padding: 0 0 4rem 0;
    background: var(--background);
  }
  .pqts2sm6dz5j .rnne1v56m893{
    line-height: unset;
  } 
  
  .f2jx5p0hma6v {
    line-height: 1.25;
    font-size: 2rem;
    font-weight: 700;
    color: var(--primary);
    text-align: center;
  }
  
  .jss7a8xaazz7 {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }
  
  .txqswj3iufb6 {
    background: var(--card);
    border-radius: 1.75rem;
    padding: 1rem;
    cursor: pointer;
    box-shadow: 0 0 5px var(--primary);
    transition: all 0.3s ease;
  }
  
  .usuj0p94ckl7 {
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--primary);
    display: flex;
    justify-content: space-between;
    align-items: center;
    cursor: pointer;
    transition: background 0.3s ease;
  }
  
  .usuj0p94ckl7:hover {
    background-color: var(--secondary);
  }
  
  .fti5ons877nl {
    padding: 0; 
    color: var(--muted-foreground);
    line-height: 1.6;
    height: 0;
    overflow: hidden;
    opacity: 0;
    transition: height 0.3s ease-out, opacity 0.3s ease-out;
    max-height: 1000px; 
  }
  
  .fti5ons877nl.utkeqscq4aw5 {
    height: auto;
    opacity: 1;
  }
  
  .lugv7uj238qi {
    display: flex;
    margin-left: 1rem;
    transition: transform 0.3s ease;
  }
  
  .lugv7uj238qi svg {
    transition: transform 0.3s ease;
  }
  
  
  
  .lugv7uj238qi.utkeqscq4aw5 {
    transform: rotate(180deg); 
  }


  /* Footer */
  .ti7l7z2qmdcp {
    background: var(--secondary);
    border-top: 1px solid var(--border);
    padding: 2rem 0 7rem 0;
  }

  .e23656zdufga {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .nr6x35gcziyc {
    display: flex;
    align-items: center;
    justify-content: space-between;
    flex-wrap: wrap;
    gap: 1.5rem;
  }

  .gycms8hczntb {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    flex-wrap: wrap;
  }

  .vp9rk0fsxa78 {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }

  .fd8mwoo1h6t4 {
    display: flex;
    align-items: center;
    line-height: 0;
    transition: opacity 0.2s ease;
  }

  .fd8mwoo1h6t4:hover {
    opacity: 0.8;
  }

  .oxxyae0oleot {
    display: block;
    max-width: 160px;
    max-height: 42px;
    object-fit: contain;
  }

  .z1lsgivfx1ow {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 2.5rem;
    height: 2.5rem;
    border-radius: 50%;
    border: 2px solid hsl(0 84% 60%);
    color: hsl(0 84% 60%);
    font-weight: 700;
    font-size: 0.875rem;
  }

  .vi1y02kxck1g {
    display: flex;
    align-items: center;
    gap: 1.5rem;
    flex-wrap: wrap;
  }

  .vf3m4v29o9hi {
    color: var(--muted-foreground);
    text-decoration: none;
    font-size: 0.875rem;
    transition: color 0.3s;
  }

  .vf3m4v29o9hi:hover {
    color: var(--primary);
  }
  
  .nxivracof0ok {
    position: relative;
    list-style-type: none;
  }

  .meqg5a9xwyfm {
    position: absolute;
    top: 100%;
    left: 0;
    background: var(--secondary);
    
    border-radius: 8px;
    padding: 0.5rem 0;
    min-width: 160px;
    z-index: 1000;
    opacity: 0;
    visibility: hidden;
    transform: translateY(-10px);
    transition: all 0.3s ease;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.3);
  }

  .nxivracof0ok:hover .meqg5a9xwyfm {
    opacity: 1;
    visibility: visible;
    transform: translateY(0);
  }

  .meqg5a9xwyfm a {
    display: block;
    color: var(--muted-foreground);
    text-decoration: none;
    padding: 0.5rem 1rem;
    transition: all 0.3s;
    white-space: nowrap;
  }

  .meqg5a9xwyfm a:hover {
    background: var(--accent);
    color: var(--primary);
  }

  .ch682pj46vrh {
    padding-top: 1.5rem;
    border-top: 1px solid var(--border);
    text-align: center;
  }

  .dqcd038bhafx {
    color: var(--muted-foreground);
    font-size: 0.875rem;
  }

  /* Bonus Popup */
  .f83i0qxb9c4e {
    position: fixed;
    bottom: 0;
    left: 0;
    right: 0;
    z-index: 50;
    background: var(--card);
    border-top: 1px solid hsla(var(--primary), 0.3);
    box-shadow: 0 -2px 15px var(--primary);
    animation: slideUp 0.3s ease-out;
  }

  .f83i0qxb9c4e.debl01utnzyu {
    display: none;
  }

  @keyframes slideUp {
    from {
      transform: translateY(100%);
    }
    to {
      transform: translateY(0);
    }
  }

  .tqs4culldclt {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1rem;
    gap: 1rem;
  }

  .quihjcrwvxko {
    font-size: 1.125rem;
    font-weight: 700;
    color: var(--primary);
    flex: 1;
    text-align: center;
  }

  .icx24549yhut {
    display: flex;
    align-items: center;
    gap: 0.5rem;
  }

  .cwe9ddp73fq8 {
    padding: 0.25rem;
    color: var(--muted-foreground);
    background: transparent;
    border: none;
    cursor: pointer;
    transition: color 0.3s;
  }

  .cwe9ddp73fq8:hover {
    color: var(--foreground);
  }

  /* Responsive */
  /* Tablets: slots 2 per row instead of 3+1 */
  @media (max-width: 1100px) {
    .ixtegexzp6zw { grid-template-columns: repeat(2, 1fr); }
  }

  /* Mobile: side paddings halved */
  @media (max-width: 768px) {
    .djb37np9zml7 { padding: 0 0.5rem; }
    .ixtegexzp6zw, .ksf4nr4m1xqi, .rnne1v56m893 { padding: 0 1rem; }
    .patcyan1y3ng { padding: 1.5rem 0.75rem; }
    .a0dsugw6lhzf { left: -0.5rem; }
    .n4ay5ewwoveb { right: -0.5rem; }
    .w08gnakub7ma { display: none; } /* cards stack, all shown */
  }

  /* Desktop: show only the current slider window */
  @media (min-width: 769px) {
    .nc7fjaf1a4jc { display: none !important; }
  }

  @media (max-width: 768px) {
    html,
    body {
      overflow-x: hidden;
    }

    .s6ybhtqla0y3 {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      backdrop-filter: none;
      z-index: 6000;
    }

    .s6ybhtqla0y3 + * {
      margin-top: 150px;
    }

    .xzeeyg9guajf {
      position: relative;
      flex-direction: column;
      justify-content: center;
      gap: 0.75rem;
      padding: 1rem 3.25rem 1rem;
    }

    .xzeeyg9guajf .ac4k2askz4bi {
      justify-content: center;
    }

    .z6w7ayeubh1v {
      justify-content: center;
      flex-wrap: wrap;
      order: 2;
    }

    .og0ydehq2c7o {
      display: flex;
      position: absolute;
      top: 1rem;
      right: 0;
      z-index: 1001;
    }

    .y6pi6iir113c {
      position: fixed;
      top: 0;
      right: -100%;
      bottom: 0;
      width: min(82vw, 320px);
      height: 100vh;
      min-height: 100dvh;
      max-height: 100dvh;
      padding: 4.5rem 1.25rem 1.25rem;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
      border-left: 1px solid var(--border);
      box-shadow: -18px 0 40px rgba(0, 0, 0, 0.35);
      transition: right 0.25s ease;
      z-index: 5000;
      isolation: isolate;
      overflow-y: auto;
    }

    .y6pi6iir113c::before {
      content: '';
      position: absolute;
      inset: 0;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
      z-index: -1;
    }

    .y6pi6iir113c.utkeqscq4aw5 {
      right: 0;
    }

    .znydfcu90wpp {
      display: flex;
      position: absolute;
      top: 1rem;
      right: 1rem;
    }

    .cz79trkbjne1 {
      flex-direction: column;
      align-items: flex-start;
      justify-content: flex-start;
      gap: 1rem;
      overflow: visible;
      position: relative;
      z-index: 1;
      background: color-mix(in srgb, var(--secondary) 92%, #000);
    }

    .manu7bobrtts {
      width: 100%;
    }

    .diquz30bc8oz {
      width: 100%;
      font-size: 1.05rem;
    }

    .hs0t73wth6rb {
      position: static;
      min-width: 0;
      margin-top: 0.5rem;
      padding: 0 0 0 1rem;
      background: transparent;
      border: 0;
      border-radius: 0;
      box-shadow: none;
      opacity: 1;
      visibility: visible;
      transform: none;
    }

    .f8z6uxbd3dga {
      font-size: 2.5rem;
    }

    .xyvpqx1qidjk {
      padding: 2rem 1rem;
    }

    .ixtegexzp6zw {
      grid-template-columns: repeat(2, 1fr);
    }

    .ksf4nr4m1xqi {
      grid-template-columns: 1fr;
    }
    .fg7bxlhuz8vc {
      min-height: 220px;
      border-radius: 0.75rem;
    }
    .atzlz9ajh3ha {
      border-radius: 0.75rem 0.75rem 0 0;
    }
    .jnaj1zkcv885 {
      border-radius: 0 0 0.75rem 0.75rem;
    }
    .tqs4culldclt{
      padding: 1rem 0;
    }
    .tqs4culldclt .fn94xx5yubve{
      height: 30px;
    }
    .quihjcrwvxko {
      font-size: 0.775rem;
    }
    .tqs4culldclt .hcl6h0cowz29{
      font-size: 0.75rem;
    } 
    
      .rnne1v56m893 table {
    overflow-x: auto;
    white-space: nowrap;
    display: block;
    text-align:left;
  }
  .rnne1v56m893 td, .rnne1v56m893 th {
    width: 1%;
  }

    .z6w7ayeubh1v .hcl6h0cowz29 {
      padding: 0.375rem 1rem;
      font-size: 0.875rem;
    }

    .rnne1v56m893 {
      font-size: 1rem;
    }

    .rnne1v56m893 img {
      float: none !important;
      margin: 1.25rem auto !important;
      max-width: 100%;
      height: auto;
    }

    .jss7a8xaazz7, .kz22qu1ixa5o{
      width: 100%;
    }
    .pqts2sm6dz5j .djb37np9zml7{
      flex-direction: column;
    }
  }
`;
export async function getStaticProps() {
  const data = require('../data.json')
  const logoSize = await getImageSize(data.logo, data)
  return { props: { logoSize } }
}

export default function TupchiyTemplate({ logoSize = null }: { logoSize?: ImageSize | null }) {
  const data: CasinoData = require('../data.json')
  const htmlHeadContent = data.html_head || data.htmlHead || '';
  const extractMetaDescription = (html: string): string => {
    if (!html) return ''
    const descriptionMatch =
        html.match(/<meta[^>]*name=["']description["'][^>]*content=["']([^"']*)["'][^>]*>/i) ||
        html.match(/<meta[^>]*content=["']([^"']*)["'][^>]*name=["']description["'][^>]*>/i)
    return descriptionMatch?.[1]?.trim() || ''
  }
  const pageSeoDescription = data.seoDescription || data.seo_description || ''
  const pageSeoTitle = data.seoTitle || data.seo_title || ''
  const metaDescription = pageSeoDescription || extractMetaDescription(htmlHeadContent)

  // Функція для парсингу htmlHeadContent
  const renderHeadTags = (html: string) => {
    const normalizeAttributeName = (name: string) => {
      if (name === 'charset') return 'charSet'
      if (name === 'http-equiv') return 'httpEquiv'
      if (name === 'crossorigin') return 'crossOrigin'
      return name
    }

    const parseAttributes = (source: string) => {
      const attrs: Record<string, string | boolean> = {}
      const attrRegex = /([\w:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/g
      let match: RegExpExecArray | null

      while ((match = attrRegex.exec(source)) !== null) {
        const name = normalizeAttributeName(match[1].toLowerCase())
        attrs[name] = match[2] ?? match[3] ?? match[4] ?? true
      }

      return attrs
    }

    const tags: React.ReactNode[] = []
    const tagRegex = /<script\b([^>]*)>([\s\S]*?)<\/script>|<(meta|link)\b([^>]*)\/?>/gi
    let match: RegExpExecArray | null

    while ((match = tagRegex.exec(html)) !== null) {
      const isScript = match[1] !== undefined
      const tagName = isScript ? 'script' : match[3]?.toLowerCase()
      const attrs = parseAttributes(isScript ? match[1] : match[4])
      const key = tags.length

      if (tagName === 'meta') {
        const metaName = typeof attrs.name === 'string' ? attrs.name.toLowerCase() : ''
        if (metaName === 'description') continue
        tags.push(<meta key={key} {...attrs} />)
      }

      if (tagName === 'link') {
        tags.push(<link key={key} {...attrs} />)
      }

      if (tagName === 'script') {
        tags.push(
            <script
                key={key}
                {...attrs}
                dangerouslySetInnerHTML={{ __html: match[2] || '' }}
            />
        )
      }
    }

    return tags
  };
  const [slotStartIndex, setSlotStartIndex] = useState(0)
  const [bonusStartIndex, setBonusStartIndex] = useState(0)
  const [showPopup, setShowPopup] = useState(false)
  const [isPopupDismissed, setIsPopupDismissed] = useState(false)
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  // Отримуємо кольори з data або використовуємо дефолтні
  const mainBackground = data.main_background || '#1a202c' // default dark blue
  const secondaryBackground = data.secondary_background || '#2d3748' // default darker blue
  const buttonBackground = data.button_background || '#f59e0b' // default amber
  const ctaBackground = data.cta_background || buttonBackground
  const buttonText = data.button_text || '#1a202c' // default dark
  const buttonTextColor = data.button_text_color || data.button_text || '#1a202c'
  const textColor = data.text_color || '#f7fafc' // default light
  const colorHighlightText = data.color_highlight_text || '#f59e0b'
  const colorMainBtnText = data.color_main_btn_text || 'fff'


  // Функція для заміни змінних у content
  const replaceVariables = (content: string): string => {
    if (!content) return content

    let result = content
    const variableRegex = /\{\{([^}]+)\}\}/g

    result = result.replace(variableRegex, (match, variableName) => {
      const trimmedName = variableName.trim()
      if (data[trimmedName] !== undefined && data[trimmedName] !== null) {
        return String(data[trimmedName])
      }
      return match
    })

    return result
  }

  const processedContent = data.content ? replaceVariables(data.content) : ''

  const siteName = data.site_name || data.name || 'LuckySpin'
  const heroTitle = data.hero_title || 'Get 200% Bonus'
  const heroSubtitle = data.hero_subtitle || 'Up to €1,000 + 100 Free Spins'
  const dataHeroBadge = Object.prototype.hasOwnProperty.call(data, 'heroBadge') ? data.heroBadge : data.hero_badge
  const heroBadge = typeof dataHeroBadge === 'string' ? dataHeroBadge.trim() : ''
  const ctaText = data.cta_text || 'Play Now'
  const popupText = data.popup_text || '🎁 Welcome Bonus: 100% up to $500 + 200 Free Spins!'
  // New variable
  const normalizeUrl = (url?: string) => {
    if (!url) return '#'
    if (/^https?:\/\//i.test(url)) return url
    return `https://${url}`
  }
  const urlSite = data.url || '/'
  const year = new Date().getFullYear();
  const faqTitle = data.faq_title
  const faqs = Array.isArray(data.FAQ) ? data.FAQ : []
  const loginText = data.login_text
  const registerText = data.register_text
  const slotsTitle = data.slots_title
  const bonusTitle = data.bonus_title
  const getBonusBtn = data.get_bonus_btn_text || 'Get Bonus'
  const redirectLink = data.redirect_link || ''



  // Генеруємо динамічні стилі з кольорами
  const dynamicStyles = `
    :root {
      --background: ${mainBackground};
      --foreground: ${textColor};
      --card: ${secondaryBackground};
      --primary: ${colorHighlightText};
      --primary-foreground: ${buttonText};
      --secondary: ${secondaryBackground};
      --muted: ${mainBackground};
      --muted-foreground: ${textColor}cc; /* with opacity */
      --border: ${colorHighlightText}33; /* with opacity */
      --radius: 0.5rem;
      --button-bg: ${buttonBackground};
      --cta-bg: ${ctaBackground};
      --button-text: ${buttonText};
      --button-text-color: ${buttonTextColor};
      --color-main-btn: ${colorMainBtnText};
    }
  `;

  // Mock slots data if not provided
  const slots = Array.isArray(data.Slots) && data.Slots.length > 0
      ? data.Slots
      : Array.isArray(data.slots) ? data.slots : []

  const dataBonusFallbacks = Array.isArray(data.bonuses) ? data.bonuses : []
  const bonuses = Array.isArray(data.Bonuses) && data.Bonuses.length > 0
      ? data.Bonuses
      : dataBonusFallbacks

  useEffect(() => {
    const handleScroll = () => {
      if (!isPopupDismissed && window.scrollY > window.innerHeight * 0.5) {
        setShowPopup(true)
      }
    }

    window.addEventListener('scroll', handleScroll)
    return () => window.removeEventListener('scroll', handleScroll)
  }, [isPopupDismissed])


  const visibleSlots = 5
  const visibleBonuses = 5

  const handleSlotPrev = () => {
    setSlotStartIndex((prev) => Math.max(0, prev - 1))
  }

  const handleSlotNext = () => {
    setSlotStartIndex((prev) => Math.min(slots.length - visibleSlots, prev + 1))
  }

  const handleBonusPrev = () => {
    setBonusStartIndex((prev) => Math.max(0, prev - 1))
  }

  const handleBonusNext = () => {
    setBonusStartIndex((prev) => Math.min(bonuses.length - visibleBonuses, prev + 1))
  }

  const getLogoUrl = (slot: Slot) => {
    if (!slot.logo) return ''
    if (typeof slot.logo === 'string') return slot.logo
    if (Array.isArray(slot.logo) && slot.logo.length > 0) return slot.logo[0].url || ''
    if (typeof slot.logo === 'object' && 'url' in slot.logo) return slot.logo.url || ''
    return ''
  }
  const getMediaUrl = (media?: MediaFile | MediaFile[] | string) => {
    if (!media) return ''
    if (typeof media === 'string') return media
    if (Array.isArray(media) && media.length > 0) return media[0].url || ''
    if (typeof media === 'object' && 'url' in media) return media.url || ''
    return ''
  }
  const getMediaAlt = (media?: MediaFile | MediaFile[] | string | null, fallback = '') => {
    if (!media) return fallback
    if (typeof media === 'string') return fallback
    if (Array.isArray(media)) return getMediaAlt(media[0], fallback)
    return media.alt || media.alternativeText || media.name || fallback
  }

  const getSlotDisplayName = (slot: Slot, fallbackIndex: number) => {
    const rawName = slot.logo_alt || slot.Name || slot.name || `Slot ${fallbackIndex + 1}`
    const trimmedName = rawName.trim()
    return trimmedName ? `${trimmedName.charAt(0).toUpperCase()}${trimmedName.slice(1)}` : `Slot ${fallbackIndex + 1}`
  }
  const footerImages = (Array.isArray(data.footer_images) ? data.footer_images : data.footerImages || [])
      .map((item, index) => ({
        ...item,
        imageUrl: getMediaUrl(item.image || undefined),
        imageAlt: item.alt || item.image_alt || getMediaAlt(item.image || undefined, `Footer certification ${index + 1}`),
      }))
      .filter((item) => item.imageUrl)

    const backgroundImage = getMediaUrl(data.main_background_img);




  return (
    <>
      <Head>
        <meta charSet="UTF-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>{pageSeoTitle || data.site_name || data.name}</title>
        {metaDescription && <meta name="description" content={metaDescription} />}
        <meta
            name="robots"
            content={data.allow_indexing ? 'index,follow' : 'noindex,nofollow'}
        />

        {/* Вставка всіх тегів з html_head */}
        {htmlHeadContent && renderHeadTags(htmlHeadContent)}
        {renderSeoMarkup({
          data,
          isHomepage: true,
          title: pageSeoTitle || data.site_name || data.name,
          description: metaDescription,
          h1: heroTitle,
          logoSize,
          lang: data.language_code,
          image: data.main_background_img || data.heroImage || data.hero_image,
          htmlHead: htmlHeadContent,
          faqs,
          faqSchema: Boolean(data.faq_schema),
        })}
      </Head>


      <style dangerouslySetInnerHTML={{ __html: dynamicStyles }} />
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <div>
        {/* Header */}
        <header className="s6ybhtqla0y3">
          <div className="djb37np9zml7">
            <div className="xzeeyg9guajf">
              <div className="ac4k2askz4bi">
                <a href={normalizeUrl(urlSite)}>
                  <img src={getMediaUrl(data.logo)} alt={getMediaAlt(data.logo, siteName)} className="fn94xx5yubve"/>
                </a>
              </div>
              <nav className={`y6pi6iir113c ${isMobileMenuOpen ? 'utkeqscq4aw5' : ''}`}>
                <button
                    type="button"
                    className="znydfcu90wpp"
                    aria-label="Close menu"
                    onClick={() => setIsMobileMenuOpen(false)}
                >
                  <svg width="22" height="22" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <ul className="cz79trkbjne1">
                  {data.header_menu && data.header_menu.length > 0 ? (
                      data.header_menu.map((item, index) => (
                          <li key={item.id || index} className="manu7bobrtts">
                            <a
                                href={item.link && item.link.trim() ? item.link : redirectLink}
                                className="diquz30bc8oz"
                            >
                              {item.label}
                              {item.submenu && item.submenu.length > 0 && (
                                  <span className="df585w8j07sl">▼</span>
                              )}
                            </a>
                            {item.submenu && item.submenu.length > 0 && (
                                <div className="hs0t73wth6rb">
                                  {item.submenu.map((subitem, subindex) => (
                                      <a
                                          key={subitem.id || subindex}
                                          href={subitem.link && subitem.link.trim() ? subitem.link : redirectLink}
                                      >
                                        {subitem.label}
                                      </a>
                                  ))}
                                </div>
                            )}
                          </li>
                      ))
                  ) : (
                      <>
                        <li><a href="#home" className="diquz30bc8oz">Home</a></li>
                        <li><a href="#slots" className="diquz30bc8oz">Slots</a></li>
                        <li><a href="#bonuses" className="diquz30bc8oz">Bonuses</a></li>
                      </>
                  )}
                </ul>
              </nav>
              <div className="z6w7ayeubh1v">
                {loginText && (
                    <button
                        className="hcl6h0cowz29 s1x9irbmrhcz"
                        onClick={() => {
                          const link = redirectLink ? redirectLink : '/';
                          window.location.href = link;
                        }}
                    >
                      {loginText}
                    </button>
                )}

                {registerText && (
                    <button
                        className="hcl6h0cowz29 dljudefjsar3"
                        onClick={() => {
                          const link = redirectLink ? redirectLink : '/';
                          window.location.href = link;
                        }}
                    >
                      {registerText}
                    </button>
                )}
              </div>
              <button
                  type="button"
                  className="og0ydehq2c7o"
                  aria-label="Open menu"
                  aria-expanded={isMobileMenuOpen}
                  onClick={() => setIsMobileMenuOpen(true)}
              >
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
            </div>
          </div>
        </header>

        <main>
        {/* Hero Banner */}
        <section
            id="home"
            className="xyvpqx1qidjk"
            style={{
              backgroundImage: backgroundImage
                  ? `url(${backgroundImage})`
                  : `linear-gradient(135deg, var(--secondary) 0%, var(--background) 100%)`,
            }}
        >
          <div className="ro8yobep2cqi"></div>
          <div className="ydm5dzhow5uh"></div>
          <div className="uojcdm52cgpn"></div>
          <div className="djb37np9zml7">
            <div className="ihydx790tckw">
              {heroBadge && <span className="zqkuvkz1wgev">{heroBadge}</span>}
              <div className="patcyan1y3ng">
                <h1 className="f8z6uxbd3dga">
                  <span className="ccp65ama09cs">{heroTitle}</span>
                </h1>
                <p className="o5rfchkb8j20">{heroSubtitle}</p>
                <p className="taqf03frm6q7">
                  {data.tagline || 'Start your winning journey today with the best welcome offer in online gaming!'}
                </p>
              </div>
              <button
                  className="hcl6h0cowz29 dljudefjsar3 eenexrqbb2cl q6g9kvh2xp2p ptk2wtaxk8wa"
                  onClick={() => {
                    const link = redirectLink ? redirectLink : '/';
                    window.location.href = link;
                  }}
              >
                {ctaText}
              </button>
            </div>
          </div>
        </section>

        {/* Slots Section */}
        {slots.length > 0 && (
            <section id="slots" className="klnholzwh2qr">
              <div className="djb37np9zml7">
                {slotsTitle && (
                    <h2 className="kz22qu1ixa5o">
                      {slotsTitle}
                    </h2>
                )}
                <div className="z3ch4sokpzvw">
                  {slots.length > visibleSlots && (
                  <button
                      onClick={handleSlotPrev}
                      disabled={slotStartIndex === 0}
                      className="w08gnakub7ma a0dsugw6lhzf"
                  >
                    <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                  </button>
                  )}

                  <div className="ixtegexzp6zw">
                    {slots.map((slot, slotIndex) => {
                      const index = slotIndex
                      const isSlotHidden = slotIndex < slotStartIndex || slotIndex >= slotStartIndex + visibleSlots
                      const logoUrl = getLogoUrl(slot)
                      const slotName = getSlotDisplayName(slot, slotIndex)
                      return (
                          <div key={slot.id || index} className={`tfwgj3hfqioh${isSlotHidden ? ' nc7fjaf1a4jc' : ''}`}>
                            {logoUrl ? (
                                <img src={logoUrl} alt={slot.logo_alt || getMediaAlt(slot.logo, slotName)} className="yp4cdg8yi55h" />
                            ) : (
                                <div className="yp4cdg8yi55h" style={{ background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '3rem' }}>
                                  🎰
                                </div>
                            )}
                            <div className="goisup5nlfir">
                              <div className="ehqxatbe09px">
                                <span className="ntzey7d2w5nq">{slotName}</span>
                                <button className="hcl6h0cowz29 dljudefjsar3 ra2l0bu698zt" aria-label="Play" onClick={() => slot.link && (window.location.href = slot.link)}>
                                  ▶️
                                </button>
                              </div>
                            </div>
                          </div>
                      )
                    })}
                  </div>

                  {slots.length > visibleSlots && (
                  <button
                      onClick={handleSlotNext}
                      disabled={slotStartIndex >= slots.length - visibleSlots}
                      className="w08gnakub7ma n4ay5ewwoveb"
                  >
                    <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </button>
                  )}
                </div>
              </div>
            </section>
        )}

        {/* Bonuses Section */}
        {bonuses.length > 0 && (
        <section id="bonuses" className="zaq2owmw8g40">
          <div className="djb37np9zml7">
            {bonusTitle && (
            <h2 className="kz22qu1ixa5o">
              {bonusTitle}
            </h2>
            )}
            <div className="z3ch4sokpzvw">
              {bonuses.length > visibleBonuses && (
              <button
                onClick={handleBonusPrev}
                disabled={bonusStartIndex === 0}
                className="w08gnakub7ma a0dsugw6lhzf"
              >
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
              )}

              <div className="ksf4nr4m1xqi">
                {bonuses.map((bonus, bonusIndex) => {
                  const index = bonusIndex
                  const isBonusHidden = bonusIndex < bonusStartIndex || bonusIndex >= bonusStartIndex + visibleBonuses
                  const fallbackBonus = dataBonusFallbacks[bonusIndex]
                  const bonusLogo = getMediaUrl(bonus.logo)
                  const bonusName = bonus.Name || bonus.name || fallbackBonus?.Name || fallbackBonus?.name || `Bonus ${bonusIndex + 1}`

                  return (
                      <div key={bonus.id || index} className={`fg7bxlhuz8vc${isBonusHidden ? ' nc7fjaf1a4jc' : ''}`}>
                        <div className="atzlz9ajh3ha">
                          {bonusLogo ? (
                              <img
                                  src={bonusLogo}
                                  alt={bonus.logo_alt || getMediaAlt(bonus.logo, bonusName)}

                              />
                          ) : (
                              <svg className="s9renvavl3ig" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" />
                              </svg>
                          )}
                        </div>

                        <div className="jnaj1zkcv885">
                          <h3 className="whme5zpalfrl">{bonusName}</h3>

                          <button
                              className="hcl6h0cowz29 dljudefjsar3"
                              style={{ width: '100%', padding: '0.5rem' }}
                              onClick={() => bonus.link && (window.location.href = bonus.link)}
                          >
                            {getBonusBtn}
                          </button>
                        </div>
                      </div>
                  )
                })}
              </div>

              {bonuses.length > visibleBonuses && (
              <button
                onClick={handleBonusNext}
                disabled={bonusStartIndex >= bonuses.length - visibleBonuses}
                className="w08gnakub7ma n4ay5ewwoveb"
              >
                <svg width="24" height="24" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
              )}
            </div>
          </div>
        </section>
        )}

        {/* Custom Content Section */}
        {processedContent && (
          <section className="gwvtoqskl406">
            <div className="djb37np9zml7">
              <div className="rnne1v56m893" dangerouslySetInnerHTML={{ __html: wrapH2Sections(cleanInternalLinks(processedContent, data.url || data.name)) }} />
            </div>
          </section>
        )}

        {/* FAQ */}
        {faqs.length > 0 && (
            <section id="faq" className="pqts2sm6dz5j">
              <div className="djb37np9zml7">
                <div className="rnne1v56m893">
                  <h2 className="f2jx5p0hma6v">{faqTitle}</h2>
                  <div className="jss7a8xaazz7">
                    {faqs.map((item, index) => {
                      const [isOpen, setIsOpen] = useState(false);
                      const toggleAnswer = () => {
                        setIsOpen(!isOpen);
                      };

                      return (
                          <div key={item.id || index} className="txqswj3iufb6">
                            <div className="usuj0p94ckl7" onClick={toggleAnswer}>
                              {item.question}
                              <span className={`lugv7uj238qi ${isOpen ? 'utkeqscq4aw5' : ''}`}>
                    {isOpen ? (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="yr2564ucpr98 v2x8svy7o7wf ca3xikph3fbc nqip3kbtu6jb l0cqxtuqyzo6 o66iarpt0i5u cer8plbah2o4"
                        >
                          <path d="m6 9 6 6 6-6"></path>
                        </svg>
                    ) : (
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="24"
                            height="24"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            className="yr2564ucpr98 v2x8svy7o7wf ca3xikph3fbc nqip3kbtu6jb l0cqxtuqyzo6 o66iarpt0i5u cer8plbah2o4"
                        >
                          <path d="m6 9 6 6 6-6"></path>
                        </svg>
                    )}
                  </span>
                            </div>
                            <div className={`fti5ons877nl ${isOpen ? 'utkeqscq4aw5' : ''}`}>{item.answer}</div>
                          </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </section>
        )}

        </main>

        {/* Footer */}
        <footer className="ti7l7z2qmdcp">
          <div className="djb37np9zml7">
            <div className="e23656zdufga">
              <div className="nr6x35gcziyc">
                <div className="ac4k2askz4bi">
                  <a href={normalizeUrl(urlSite)}>
                    <img src={getMediaUrl(data.logo)} alt={getMediaAlt(data.logo, siteName)} className="fn94xx5yubve"/>
                  </a>
                </div>

                <div className="gycms8hczntb">
                  {footerImages.length > 0 ? (
                      footerImages.map((item, index) => (
                          <a
                              key={item.id || index}
                              href={item.link || '#'}
                              className="fd8mwoo1h6t4"
                              target="_blank"
                              rel="nofollow"
                          >
                            <img
                                src={item.imageUrl}
                                alt={item.imageAlt}
                                className="oxxyae0oleot"
                            />
                          </a>
                      ))
                  ) : (
                      <>
                        <div className="vp9rk0fsxa78">
                          <svg width="32" height="32" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                          </svg>
                          <span>FairPlay</span>
                        </div>
                        <div className="z1lsgivfx1ow">18+</div>
                      </>
                  )}
                </div>

                <div className="vi1y02kxck1g">
                  {data.footer_menu && data.footer_menu.length > 0 && (
                      data.footer_menu.map((item, index) => (
                          <div key={item.id || index} className="nxivracof0ok">
                            <a
                                href={item.link && item.link.trim() ? item.link : redirectLink}
                                className="vf3m4v29o9hi"
                            >
                              {item.label}
                            </a>
                            {item.submenu && item.submenu.length > 0 && (
                                <div className="meqg5a9xwyfm">
                                  {item.submenu.map((subitem, subindex) => (
                                      <a
                                          key={subitem.id || subindex}
                                          href={subitem.link && subitem.link.trim() ? subitem.link : redirectLink}
                                      >
                                        {subitem.label}
                                      </a>
                                  ))}
                                </div>
                            )}
                          </div>
                      ))
                  )}
                </div>
              </div>

              <div className="ch682pj46vrh">
                <p className="dqcd038bhafx">
                  {data.footer_text ||
                      `© ${year}. All rights reserved. ${siteName} Casino.`}
                </p>
              </div>
            </div>
          </div>
        </footer>

        {/* Bonus Popup */}
        <div className={`f83i0qxb9c4e ${showPopup ? '' : 'debl01utnzyu'}`}>
          <div className="djb37np9zml7">
            <div className="tqs4culldclt">
              {getMediaUrl(data.popup_logo) && (
                  <div className="ac4k2askz4bi">
                    <img
                        src={getMediaUrl(data.popup_logo)}
                        alt={getMediaAlt(data.popup_logo, 'Logo')}
                        className="fn94xx5yubve"
                    />
                  </div>
              )}
              <div className="quihjcrwvxko">{popupText}</div>

              <div className="icx24549yhut">
                <button
                    className="hcl6h0cowz29 dljudefjsar3 ptk2wtaxk8wa"
                    onClick={() => {
                      const link = redirectLink ? redirectLink : '/';
                      window.location.href = link;
                    }}
                >
                  {getBonusBtn}
                </button>
                <button
                    className="cwe9ddp73fq8"
                    onClick={() => {
                      setShowPopup(false)
                      setIsPopupDismissed(true)
                    }}
                >
                  <svg width="20" height="20" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}
