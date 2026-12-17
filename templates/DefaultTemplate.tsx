import React from 'react'

interface MediaFile {
  id?: number
  name?: string
  url?: string
  alt?: string
  alternativeText?: string
}

interface ContentSection {
  id?: number
  heading?: string
  text?: string
  image?: MediaFile
  cta_text?: string
  cta_link?: string
  layout?: string
}

interface PageData {
  title: string
  slug: string
  content?: string
  seo_title?: string
  seo_description?: string
  html_head?: string
  hero_title?: string
  hero_subtitle?: string
  hero_badge?: string
  hero_image?: MediaFile
  cta_text?: string
  cta_link?: string
  sections?: ContentSection[]
  template?: string
  faq_title?: string
  FAQ?: { id?: number; question: string; answer: string }[]
}

interface SiteData {
  name: string
  url: string
  site_name?: string
  accent_color?: string
  footer_text?: string
  allow_indexing?: boolean
  logo?: MediaFile
  login_text?: string
  register_text?: string
  redirect_link?: string
  pages?: PageData[]
  header_menu?: any[]
  footer_menu?: any[]
}

const getMediaAlt = (media?: MediaFile | null, fallback = '') => {
  if (!media) return fallback
  return media.alt || media.alternativeText || media.name || fallback
}

const styles = `
  .xbb9ljwpitsg {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #1a1a2e;
    color: #f5f5f5;
    min-height: 100vh;
  }

  .qc1r6x038mkm {
    background: rgba(26, 26, 46, 0.95);
    backdrop-filter: blur(10px);
    border-bottom: 1px solid #2a2a4a;
    padding: 1rem 0;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .hlcycjvv03g7 {
    max-width: 1200px;
    margin: 0 auto;
    padding: 0 1rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .zgrvihug5ojo {
    font-size: 1.5rem;
    font-weight: 700;
    color: #ffd700;
    text-decoration: none;
  }

  .pkfpabkddzur {
    display: flex;
    gap: 1.5rem;
  }

  .pkfpabkddzur a {
    color: #a0a0a0;
    text-decoration: none;
    transition: color 0.3s;
  }

  .pkfpabkddzur a:hover {
    color: #ffd700;
  }

  .pn71o2870h7m {
    padding: 4rem 1rem;
    text-align: center;
    background: linear-gradient(180deg, #2a2a4a 0%, #1a1a2e 100%);
    position: relative;
  }

  .jsk31pqqermh {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
    opacity: 0.2;
  }

  .q9yi0i3a2zj8 {
    position: relative;
    max-width: 800px;
    margin: 0 auto;
  }

  .pn71o2870h7m h1 {
    font-size: 3rem;
    color: #ffd700;
    margin-bottom: 1rem;
  }

  .pn71o2870h7m p {
    font-size: 1.25rem;
    color: #a0a0a0;
    margin-bottom: 2rem;
  }

  .viwe6kk0up0l {
    display: inline-block;
    background: #ffd700;
    color: #1a1a2e;
    padding: 0.75rem 2rem;
    border-radius: 8px;
    font-weight: 600;
    text-decoration: none;
    transition: transform 0.3s, opacity 0.3s;
  }

  .viwe6kk0up0l:hover {
    transform: translateY(-2px);
    opacity: 0.9;
  }

  .yzx8lzakiq0c {
    max-width: 900px;
    margin: 0 auto;
    padding: 3rem 1rem;
  }

  .yzx8lzakiq0c h1, .yzx8lzakiq0c h2, .yzx8lzakiq0c h3 {
    color: #ffd700;
    margin: 2rem 0 1rem;
  }

  .yzx8lzakiq0c p {
    color: #c0c0c0;
    line-height: 1.8;
    margin-bottom: 1.5rem;
  }

  .yzx8lzakiq0c a {
    color: #ffd700;
  }

  .ihoaqej2rha1 {
    padding: 3rem 1rem;
    max-width: 1200px;
    margin: 0 auto;
  }

  .ag16x6h7e75w {
    display: grid;
    grid-template-columns: 1fr 1fr;
    gap: 3rem;
    align-items: center;
  }

  .ag16x6h7e75w.cc2yhm2vyb8j {
    direction: rtl;
  }

  .ag16x6h7e75w.cc2yhm2vyb8j > * {
    direction: ltr;
  }

  .ihoaqej2rha1 h2 {
    font-size: 2rem;
    color: #ffd700;
    margin-bottom: 1rem;
  }

  .ihoaqej2rha1 p {
    color: #a0a0a0;
    line-height: 1.8;
  }

  .ihoaqej2rha1 img {
    width: 100%;
    border-radius: 12px;
    box-shadow: 0 10px 40px rgba(0,0,0,0.3);
  }

  .ehruyytghq9i {
    background: #0f0f1a;
    border-top: 1px solid #2a2a4a;
    padding: 2rem 1rem;
    text-align: center;
    color: #606060;
  }

  .qiyv34orqo9w {
    max-width: 900px;
    margin: 0 auto;
    padding: 3rem 1rem;
  }

  .qiyv34orqo9w h2 {
    font-size: 2rem;
    color: #ffd700;
    margin-bottom: 2rem;
    text-align: center;
  }

  .trk3dohgbs1c {
    background: #1e1e3a;
    border: 1px solid #2a2a4a;
    border-radius: 8px;
    margin-bottom: 1rem;
    padding: 1.25rem 1.5rem;
  }

  .niom77zjgfmr {
    font-size: 1.125rem;
    font-weight: 600;
    color: #ffd700;
    margin-bottom: 0.75rem;
  }

  .fctwhw7hv42w {
    color: #a0a0a0;
    line-height: 1.7;
  }

  @media (max-width: 768px) {
    .pn71o2870h7m h1 { font-size: 2rem; }
    .ag16x6h7e75w { grid-template-columns: 1fr; }
    .pkfpabkddzur { display: none; }
  }
`

export default function DefaultTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="xbb9ljwpitsg">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="qc1r6x038mkm">
        <div className="hlcycjvv03g7">
          <a href="/" className="zgrvihug5ojo">
            {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '40px'}} /> : siteName}
          </a>
          <nav className="pkfpabkddzur">
            <a href="/">Home</a>
            {site.pages?.map((p, i) => (
              <a key={i} href={`/${p.slug}`}>{p.title}</a>
            ))}
          </nav>
        </div>
      </header>

      <section className="pn71o2870h7m">
        {page.hero_image?.url && (
          <div className="jsk31pqqermh" style={{ backgroundImage: `url(${page.hero_image.url})` }} />
        )}
        <div className="q9yi0i3a2zj8">
          {page.hero_badge && <span style={{background: 'rgba(255,215,0,0.2)', color: '#ffd700', padding: '0.25rem 1rem', borderRadius: '20px', fontSize: '0.875rem'}}>{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p>{page.hero_subtitle}</p>}
          {page.cta_text && page.cta_link && (
            <a href={page.cta_link} className="viwe6kk0up0l">{page.cta_text}</a>
          )}
        </div>
      </section>

      {page.content && (
        <div className="yzx8lzakiq0c" dangerouslySetInnerHTML={{ __html: page.content }} />
      )}

      {page.sections?.map((section, index) => (
        <section key={section.id || index} className="ihoaqej2rha1">
          <div className={`ag16x6h7e75w ${section.layout === 'text-right' ? 'cc2yhm2vyb8j' : ''}`}>
            <div>
              {section.heading && <h2>{section.heading}</h2>}
              {section.text && <div dangerouslySetInnerHTML={{ __html: section.text }} />}
              {section.cta_text && section.cta_link && (
                <a href={section.cta_link} className="viwe6kk0up0l" style={{marginTop: '1rem'}}>{section.cta_text}</a>
              )}
            </div>
            {section.image?.url && (
              <div>
                <img src={section.image.url} alt={getMediaAlt(section.image, section.heading || '')} />
              </div>
            )}
          </div>
        </section>
      ))}

      {page.FAQ && page.FAQ.length > 0 && (
        <div className="qiyv34orqo9w">
          {page.faq_title && <h2>{page.faq_title}</h2>}
          {page.FAQ.map((item, index) => (
            <div key={item.id || index} className="trk3dohgbs1c">
              <div className="niom77zjgfmr">{item.question}</div>
              <div className="fctwhw7hv42w">{item.answer}</div>
            </div>
          ))}
        </div>
      )}

      <footer className="ehruyytghq9i">
        {site.footer_text || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`}
      </footer>
    </div>
  )
}
