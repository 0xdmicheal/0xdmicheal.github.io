import { useEffect, useMemo, useRef, useState } from "react";
import { FaArrowLeft, FaArrowRight } from "react-icons/fa6";
import { ARTICLES, articleHref, formatDate, getArticle, renderMarkdown } from "../../lib/articles.js";

export function ArticleView() {
  const slug = new URLSearchParams(window.location.search).get("p") || "";
  const article = getArticle(slug);
  const html = useMemo(() => (article ? renderMarkdown(article.body) : ""), [article]);

  const index = article ? ARTICLES.indexOf(article) : -1;
  const next = index >= 0 ? ARTICLES[index + 1] || ARTICLES[0] : null;

  // Contents: the article's ## headings, clickable, with the one in view highlighted.
  const body = useRef(null);
  const [toc, setToc] = useState([]);
  const [current, setCurrent] = useState("");
  useEffect(() => {
    const root = body.current;
    if (!root) return;
    const heads = [...root.querySelectorAll("h2")];
    heads.forEach((h, i) => {
      if (!h.id) h.id = `s${i + 1}-${h.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`;
    });
    setToc(heads.map((h) => ({ id: h.id, text: h.textContent })));
    const onScroll = () => {
      let id = heads[0]?.id || "";
      for (const h of heads) if (h.getBoundingClientRect().top < window.innerHeight * 0.35) id = h.id;
      setCurrent(id);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [html]);

  useEffect(() => {
    if (!article) return;
    document.title = `${article.title} — Michael`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && article.summary) meta.setAttribute("content", article.summary);
  }, [article]);

  if (!article) {
    return (
      <section className="wrap" style={{ paddingTop: "2rem", paddingBottom: "4rem" }}>
        <p className="kicker">Writing</p>
        <h1 className="font-serif text-[clamp(2.4rem,1.4rem+4vw,4.4rem)] leading-[0.95] tracking-tight text-[#111111]">
          Article not found.
        </h1>
        <a className="btn btn--ghost" href="/writing.html" style={{ marginTop: "1.5rem" }}>
          All writing
        </a>
      </section>
    );
  }

  return (
    <article className="wrap article" style={{ paddingTop: "1.5rem", paddingBottom: "3rem" }}>
      <header className="article-head">
        <a href="/writing.html" className="article-back">
          <FaArrowLeft className="size-3" /> Writing
        </a>
        <h1 className="article-title">{article.title}</h1>
        {article.summary && <p className="article-summary">{article.summary}</p>}
      </header>

      {article.cover && (
        <figure className="article-cover">
          <img src={article.cover} alt="" />
        </figure>
      )}

      <div className="article-layout">
        <aside className="article-rail">
          <p className="article-meta">
            <span>{formatDate(article.date)}</span>
            {article.tag && <span>{article.tag}</span>}
            <span>{article.minutes} min read</span>
            {article.draft && <span style={{ color: "#111111" }}>Draft</span>}
          </p>
          {toc.length > 1 && (
            <nav className="article-toc" aria-label="Contents">
              {toc.map((t, i) => (
                <a key={t.id} href={`#${t.id}`} className={t.id === current ? "is-current" : undefined}>
                  <span>{String(i + 1).padStart(2, "0")}</span>
                  {t.text}
                </a>
              ))}
            </nav>
          )}
        </aside>

        <div ref={body} className="article-body" dangerouslySetInnerHTML={{ __html: html }} />
      </div>

      {next && next !== article && (
        <nav className="article-next" aria-label="Next article">
          <a className="article-next__all" href="/writing.html">
            <FaArrowLeft className="size-3" /> All writing
          </a>
          <a className="article-next__link" href={articleHref(next.slug)}>
            <span className="article-next__label">Next</span>
            <span className="article-next__title">
              {next.title.split(" ").slice(0, -1).join(" ")}{" "}
              <span className="article-next__last">
                {next.title.split(" ").slice(-1)[0]}
                <FaArrowRight className="article-next__arrow" />
              </span>
            </span>
          </a>
        </nav>
      )}
    </article>
  );
}
