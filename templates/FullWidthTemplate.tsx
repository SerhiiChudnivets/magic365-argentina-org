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
  .vc3i8njrt9s7 {
    font-family: 'Space Grotesk', -apple-system, BlinkMacSystemFont, sans-serif;
    background: #0a0a0a;
    color: #fff;
    min-height: 100vh;
  }

  .ezw15x6z9r3u {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    padding: 1.5rem 3rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
    z-index: 100;
    background: rgba(10, 10, 10, 0.9);
    backdrop-filter: blur(20px);
  }

  .m0avufzc2j8h {
    font-size: 1.25rem;
    font-weight: 700;
    color: #fff;
    text-decoration: none;
  }

  .sspv8xsu49xw {
    display: flex;
    gap: 2.5rem;
    align-items: center;
  }

  .sspv8xsu49xw a {
    color: rgba(255,255,255,0.7);
    text-decoration: none;
    font-size: 0.9rem;
    font-weight: 500;
    transition: color 0.3s;
  }

  .sspv8xsu49xw a:hover {
    color: #fff;
  }

  .fd0fzp1rd3tf {
    min-height: 100vh;
    display: flex;
    align-items: center;
    position: relative;
    overflow: hidden;
  }

  .dp8137dpwivf {
    position: absolute;
    inset: 0;
    background-size: cover;
    background-position: center;
  }

  .jupey07uibxn {
    position: absolute;
    inset: 0;
    background: linear-gradient(90deg, rgba(10,10,10,0.95) 0%, rgba(10,10,10,0.7) 50%, rgba(10,10,10,0.3) 100%);
  }

  .qcv52fkohntq {
    position: relative;
    padding: 0 3rem;
    max-width: 50%;
  }

  .h401i1z7qden {
    display: inline-block;
    background: linear-gradient(135deg, #ff6b6b, #ff8e53);
    color: #fff;
    padding: 0.5rem 1rem;
    border-radius: 4px;
    font-size: 0.75rem;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.1em;
    margin-bottom: 1.5rem;
  }

  .fd0fzp1rd3tf h1 {
    font-size: 4.5rem;
    font-weight: 700;
    line-height: 1.05;
    margin-bottom: 1.5rem;
    letter-spacing: -0.03em;
  }

  .fd0fzp1rd3tf p {
    font-size: 1.25rem;
    color: rgba(255,255,255,0.7);
    line-height: 1.7;
    margin-bottom: 2.5rem;
    max-width: 500px;
  }

  .fjz14c6u6vu2 {
    display: inline-block;
    background: #fff;
    color: #0a0a0a;
    padding: 1rem 2.5rem;
    font-size: 1rem;
    font-weight: 600;
    text-decoration: none;
    transition: transform 0.3s, box-shadow 0.3s;
  }

  .fjz14c6u6vu2:hover {
    transform: translateY(-2px);
    box-shadow: 0 10px 30px rgba(255,255,255,0.2);
  }

  .jbnfp953zrgh {
    background: transparent;
    border: 1px solid rgba(255,255,255,0.3);
    color: #fff;
    margin-left: 1rem;
  }

  .jbnfp953zrgh:hover {
    background: rgba(255,255,255,0.1);
    box-shadow: none;
  }

  .o7cngzruu8rr {
    min-height: 100vh;
    display: flex;
    position: relative;
  }

  .o7cngzruu8rr:nth-child(even) {
    flex-direction: row-reverse;
  }

  .e09eizylp2x3 {
    width: 50%;
    background-size: cover;
    background-position: center;
  }

  .fom1ylg1ujaw {
    width: 50%;
    display: flex;
    flex-direction: column;
    justify-content: center;
    padding: 4rem 5rem;
    background: #0a0a0a;
  }

  .o7cngzruu8rr:nth-child(even) .fom1ylg1ujaw {
    background: #111;
  }

  .o7cngzruu8rr h2 {
    font-size: 3rem;
    font-weight: 700;
    margin-bottom: 1.5rem;
    letter-spacing: -0.02em;
  }

  .tmv8wtpqn15v {
    font-size: 1.125rem;
    color: rgba(255,255,255,0.7);
    line-height: 1.8;
  }

  .o7cngzruu8rr .fjz14c6u6vu2 {
    margin-top: 2.5rem;
    align-self: flex-start;
  }

  .l6n4086uzhg6 {
    padding: 6rem 3rem;
    max-width: 900px;
    margin: 0 auto;
  }

  .l6n4086uzhg6 h2 {
    font-size: 2rem;
    margin-bottom: 1.5rem;
  }

  .jj5y9qwmpte7 {
    font-size: 1.125rem;
    line-height: 1.9;
    color: rgba(255,255,255,0.8);
  }

  .jj5y9qwmpte7 h2, .jj5y9qwmpte7 h3 {
    color: #fff;
    margin: 2.5rem 0 1rem;
  }

  .jj5y9qwmpte7 p {
    margin-bottom: 1.5rem;
  }

  .jj5y9qwmpte7 a {
    color: #ff8e53;
  }

  .hbv7bcdt07c2 {
    background: #050505;
    padding: 4rem 3rem;
    text-align: center;
  }

  .h9xys12ru8d9 {
    color: rgba(255,255,255,0.4);
    font-size: 0.875rem;
  }

  .nnucws191uf5 {
    padding: 6rem 3rem;
    background: #111;
  }

  .uvd1owhlls4b {
    max-width: 900px;
    margin: 0 auto;
  }

  .nnucws191uf5 h2 {
    font-size: 2.5rem;
    font-weight: 700;
    margin-bottom: 3rem;
    text-align: center;
  }

  .ivcl3e47l42n {
    background: #1a1a1a;
    border: 1px solid #222;
    padding: 1.5rem 2rem;
    margin-bottom: 1rem;
  }

  .yjm3xsn84yj2 {
    font-size: 1.125rem;
    font-weight: 600;
    color: #fff;
    margin-bottom: 0.75rem;
  }

  .gcpgolppaxvt {
    color: rgba(255,255,255,0.6);
    line-height: 1.7;
  }

  @media (max-width: 1024px) {
    .fd0fzp1rd3tf h1 { font-size: 3rem; }
    .qcv52fkohntq { max-width: 70%; }
    .o7cngzruu8rr { flex-direction: column !important; min-height: auto; }
    .e09eizylp2x3 { width: 100%; height: 50vh; }
    .fom1ylg1ujaw { width: 100%; padding: 3rem 2rem; }
    .o7cngzruu8rr h2 { font-size: 2rem; }
  }

  @media (max-width: 768px) {
    .fd0fzp1rd3tf h1 { font-size: 2.25rem; }
    .qcv52fkohntq { max-width: 100%; padding: 0 1.5rem; }
    .sspv8xsu49xw { display: none; }
    .ezw15x6z9r3u { padding: 1rem 1.5rem; }
    .jbnfp953zrgh { margin-left: 0; margin-top: 1rem; display: block; }
  }
`

export default function FullWidthTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="vc3i8njrt9s7">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="ezw15x6z9r3u">
        <a href="/" className="m0avufzc2j8h">
          {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '36px'}} /> : siteName}
        </a>
        <nav className="sspv8xsu49xw">
          <a href="/">Home</a>
          {site.pages?.map((p, i) => (
            <a key={i} href={`/${p.slug}`}>{p.title}</a>
          ))}
          {site.redirect_link && (
            <a href={site.redirect_link} className="fjz14c6u6vu2" style={{padding: '0.6rem 1.5rem', fontSize: '0.85rem'}}>
              {site.register_text || 'Sign Up'}
            </a>
          )}
        </nav>
      </header>

      <section className="fd0fzp1rd3tf">
        {page.hero_image?.url && (
          <div className="dp8137dpwivf" style={{ backgroundImage: `url(${page.hero_image.url})` }} />
        )}
        <div className="jupey07uibxn" />
        <div className="qcv52fkohntq">
          {page.hero_badge && <span className="h401i1z7qden">{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p>{page.hero_subtitle}</p>}
          <div>
            {page.cta_text && page.cta_link && (
              <a href={page.cta_link} className="fjz14c6u6vu2">{page.cta_text}</a>
            )}
            {site.login_text && site.redirect_link && (
              <a href={site.redirect_link} className="fjz14c6u6vu2 jbnfp953zrgh">{site.login_text}</a>
            )}
          </div>
        </div>
      </section>

      {page.content && (
        <div className="l6n4086uzhg6">
          <div className="jj5y9qwmpte7" dangerouslySetInnerHTML={{ __html: page.content }} />
        </div>
      )}

      {page.sections?.map((section, index) => (
        <section key={section.id || index} className="o7cngzruu8rr">
          {section.image?.url ? (
            <div className="e09eizylp2x3" style={{ backgroundImage: `url(${section.image.url})` }} />
          ) : (
            <div className="e09eizylp2x3" style={{ background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)' }} />
          )}
          <div className="fom1ylg1ujaw">
            {section.heading && <h2>{section.heading}</h2>}
            {section.text && <div className="tmv8wtpqn15v" dangerouslySetInnerHTML={{ __html: section.text }} />}
            {section.cta_text && section.cta_link && (
              <a href={section.cta_link} className="fjz14c6u6vu2">{section.cta_text}</a>
            )}
          </div>
        </section>
      ))}

      {page.FAQ && page.FAQ.length > 0 && (
        <section className="nnucws191uf5">
          <div className="uvd1owhlls4b">
            {page.faq_title && <h2>{page.faq_title}</h2>}
            {page.FAQ.map((item, index) => (
              <div key={item.id || index} className="ivcl3e47l42n">
                <div className="yjm3xsn84yj2">{item.question}</div>
                <div className="gcpgolppaxvt">{item.answer}</div>
              </div>
            ))}
          </div>
        </section>
      )}

      <footer className="hbv7bcdt07c2">
        <p className="h9xys12ru8d9">
          {site.footer_text || `© ${new Date().getFullYear()} ${siteName}. All rights reserved.`}
        </p>
      </footer>
    </div>
  )
}
