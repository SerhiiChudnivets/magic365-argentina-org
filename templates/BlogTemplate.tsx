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
  .zdqeyuoyn4e8 {
    font-family: 'Georgia', 'Times New Roman', serif;
    background: #fafafa;
    color: #333;
    min-height: 100vh;
  }

  .lxozsbd0s6un {
    background: #fff;
    border-bottom: 1px solid #eee;
    padding: 1rem 0;
    position: sticky;
    top: 0;
    z-index: 100;
  }

  .bpf649tdg7tv {
    max-width: 700px;
    margin: 0 auto;
    padding: 0 1.5rem;
    display: flex;
    justify-content: space-between;
    align-items: center;
  }

  .gx3rjzok1itu {
    font-family: 'Space Grotesk', sans-serif;
    font-size: 1.25rem;
    font-weight: 700;
    color: #1a1a1a;
    text-decoration: none;
  }

  .de0w2emkd9bi {
    display: flex;
    gap: 1.5rem;
  }

  .de0w2emkd9bi a {
    color: #666;
    text-decoration: none;
    font-size: 0.9rem;
    transition: color 0.3s;
  }

  .de0w2emkd9bi a:hover {
    color: #1a1a1a;
  }

  .qw91huah62rn {
    max-width: 700px;
    margin: 0 auto;
    padding: 3rem 1.5rem;
  }

  .uf15o2231h91 {
    margin-bottom: 3rem;
    padding-bottom: 2rem;
    border-bottom: 1px solid #eee;
  }

  .j793vbalkpt1 {
    display: inline-block;
    background: #f0f0f0;
    color: #666;
    padding: 0.25rem 0.75rem;
    border-radius: 4px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.75rem;
    text-transform: uppercase;
    letter-spacing: 0.05em;
    margin-bottom: 1rem;
  }

  .qw91huah62rn h1 {
    font-size: 2.5rem;
    line-height: 1.2;
    color: #1a1a1a;
    margin-bottom: 1rem;
    font-weight: 400;
  }

  .boxegh2zbv1z {
    font-size: 1.25rem;
    color: #666;
    line-height: 1.6;
    font-style: italic;
  }

  .bn75lgsz4bd0 {
    width: 100%;
    margin: 2rem 0;
    border-radius: 8px;
  }

  .w1mf27s7zf18 {
    font-size: 1.125rem;
    line-height: 1.9;
    color: #444;
  }

  .w1mf27s7zf18 h2 {
    font-size: 1.75rem;
    color: #1a1a1a;
    margin: 3rem 0 1.5rem;
    font-weight: 400;
  }

  .w1mf27s7zf18 h3 {
    font-size: 1.375rem;
    color: #1a1a1a;
    margin: 2.5rem 0 1rem;
    font-weight: 600;
  }

  .w1mf27s7zf18 p {
    margin-bottom: 1.75rem;
  }

  .w1mf27s7zf18 a {
    color: #0066cc;
    text-decoration: underline;
  }

  .w1mf27s7zf18 blockquote {
    border-left: 3px solid #ddd;
    padding-left: 1.5rem;
    margin: 2rem 0;
    font-style: italic;
    color: #666;
  }

  .w1mf27s7zf18 ul, .w1mf27s7zf18 ol {
    margin: 1.5rem 0;
    padding-left: 1.5rem;
  }

  .w1mf27s7zf18 li {
    margin-bottom: 0.75rem;
  }

  .w1mf27s7zf18 img {
    max-width: 100%;
    border-radius: 8px;
    margin: 2rem 0;
  }

  .o35m5jdfqk6t {
    margin: 3rem 0;
    padding: 2rem;
    background: #fff;
    border-radius: 8px;
    box-shadow: 0 2px 10px rgba(0,0,0,0.05);
  }

  .o35m5jdfqk6t h2 {
    font-size: 1.5rem;
    color: #1a1a1a;
    margin-bottom: 1rem;
    font-weight: 600;
    font-family: 'Space Grotesk', sans-serif;
  }

  .ne2n8n3id9ti {
    color: #555;
    line-height: 1.8;
  }

  .o35m5jdfqk6t img {
    width: 100%;
    border-radius: 8px;
    margin-top: 1.5rem;
  }

  .m7lpj82oxqje {
    display: inline-block;
    background: #1a1a1a;
    color: #fff;
    padding: 0.75rem 1.5rem;
    border-radius: 6px;
    font-family: 'Space Grotesk', sans-serif;
    font-size: 0.9rem;
    text-decoration: none;
    margin-top: 1rem;
    transition: background 0.3s;
  }

  .m7lpj82oxqje:hover {
    background: #333;
  }

  .rqupy6ptbl7y {
    background: #fff;
    border-top: 1px solid #eee;
    padding: 2rem;
    text-align: center;
    color: #999;
    font-size: 0.875rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .dnnxm5g52jlq {
    margin: 3rem 0;
  }

  .dnnxm5g52jlq h2 {
    font-size: 1.75rem;
    color: #1a1a1a;
    margin-bottom: 1.5rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .ksvk3j4yce18 {
    padding: 1.5rem 0;
    border-bottom: 1px solid #eee;
  }

  .t493ozvd8zja {
    font-size: 1.125rem;
    font-weight: 600;
    color: #1a1a1a;
    margin-bottom: 0.5rem;
    font-family: 'Space Grotesk', sans-serif;
  }

  .r6om57qq2gec {
    color: #555;
    line-height: 1.7;
  }

  @media (max-width: 768px) {
    .qw91huah62rn h1 { font-size: 1.75rem; }
    .w1mf27s7zf18 { font-size: 1rem; }
    .de0w2emkd9bi { display: none; }
  }
`

export default function BlogTemplate({ page, site }: { page: PageData; site: SiteData }) {
  const siteName = site.site_name || site.name

  return (
    <div className="zdqeyuoyn4e8">
      <style dangerouslySetInnerHTML={{ __html: styles }} />

      <header className="lxozsbd0s6un">
        <div className="bpf649tdg7tv">
          <a href="/" className="gx3rjzok1itu">
            {site.logo?.url ? <img src={site.logo.url} alt={getMediaAlt(site.logo, siteName)} style={{height: '32px'}} /> : siteName}
          </a>
          <nav className="de0w2emkd9bi">
            <a href="/">Home</a>
            {site.pages?.map((p, i) => (
              <a key={i} href={`/${p.slug}`}>{p.title}</a>
            ))}
          </nav>
        </div>
      </header>

      <article className="qw91huah62rn">
        <header className="uf15o2231h91">
          {page.hero_badge && <span className="j793vbalkpt1">{page.hero_badge}</span>}
          <h1>{page.hero_title || page.title}</h1>
          {page.hero_subtitle && <p className="boxegh2zbv1z">{page.hero_subtitle}</p>}
        </header>

        {page.hero_image?.url && (
          <img src={page.hero_image.url} alt={getMediaAlt(page.hero_image, page.title)} className="bn75lgsz4bd0" />
        )}

        {page.content && (
          <div className="w1mf27s7zf18" dangerouslySetInnerHTML={{ __html: page.content }} />
        )}

        {page.sections?.map((section, index) => (
          <div key={section.id || index} className="o35m5jdfqk6t">
            {section.heading && <h2>{section.heading}</h2>}
            {section.text && <div className="ne2n8n3id9ti" dangerouslySetInnerHTML={{ __html: section.text }} />}
            {section.image?.url && <img src={section.image.url} alt={getMediaAlt(section.image, section.heading || '')} />}
            {section.cta_text && section.cta_link && (
              <a href={section.cta_link} className="m7lpj82oxqje">{section.cta_text}</a>
            )}
          </div>
        ))}

        {page.cta_text && page.cta_link && (
          <div style={{textAlign: 'center', marginTop: '3rem'}}>
            <a href={page.cta_link} className="m7lpj82oxqje">{page.cta_text}</a>
          </div>
        )}
        {page.FAQ && page.FAQ.length > 0 && (
          <div className="dnnxm5g52jlq">
            {page.faq_title && <h2>{page.faq_title}</h2>}
            {page.FAQ.map((item, index) => (
              <div key={item.id || index} className="ksvk3j4yce18">
                <div className="t493ozvd8zja">{item.question}</div>
                <div className="r6om57qq2gec">{item.answer}</div>
              </div>
            ))}
          </div>
        )}
      </article>

      <footer className="rqupy6ptbl7y">
        {site.footer_text || `© ${new Date().getFullYear()} ${siteName}`}
      </footer>
    </div>
  )
}
