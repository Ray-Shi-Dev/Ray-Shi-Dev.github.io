"""Static site generator. Run: python3 build.py  -> writes HTML into this folder."""
import json, html, re, os, sys
from pathlib import Path
from PIL import Image
from content import (SITE, GROUPS, PROJECTS, VENTURES, ABOUT, EXPERIENCE,
                     EDUCATION, TOOLKIT, CREDENTIALS, SERVICE)
from viz import VIZ, bench, DEFS
from art import ART, CAPTIONS
from cases import CASES
from posts import POSTS
from pygments import highlight
from pygments.lexers import PythonLexer
from pygments.formatters import HtmlFormatter

ROOT = Path(os.environ.get("SITE_OUT") or Path(__file__).parent)
DRAFTS = "--drafts" in sys.argv
BUILD_DATE = __import__("datetime").date.today().isoformat()
IMG = ROOT / "assets" / "img"
e = html.escape
YEAR = 2026
import hashlib as _hl
VERSION = _hl.sha1(b"".join((Path(__file__).parent / f).read_bytes() for f in ("assets/site.css", "enfilade/figures.css") if (Path(__file__).parent / f).exists())).hexdigest()[:10]

ICON_OUT = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5 11L11 5M6 5h5v5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
ICON_CODE = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M5.5 4.5L2 8l3.5 3.5M10.5 4.5L14 8l-3.5 3.5" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'
ICON_DOWN = '<svg viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2.5v8M4.5 7L8 10.5 11.5 7M3 13.5h10" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>'


def size(path):
    with Image.open(ROOT / path.lstrip("/")) as im:
        return im.size


def sheets(slug):
    return sorted(p.name for p in (IMG / slug).glob("sheet-*-sm.webp"))


def chips(text, n=6):
    parts = [x.strip() for x in text.split(",") if x.strip()]
    return "".join(f'<li class="chip">{e(x)}</li>' for x in parts[:n])


ENF_MARK = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="4 26 92 48"><path d="M4.0534 48.4A24 24 0 0 1 51.9466 48.4ZM4.0534 51.6A24 24 0 0 0 51.9466 51.6ZM56.0641 48.4A20 20 0 0 1 95.9359 48.4ZM56 51.6H76.0V74.0H56ZM79.2 51.6H96V74.0H79.2Z" fill="currentColor"/></svg>'.replace("<svg ", '<svg class="enf-mk" aria-hidden="true" ', 1)


# the product's icons; ?v= changes when the files change, so browsers drop a cached old logo
_IV = _hl.sha1(b"".join((Path(__file__).parent / "assets" / "enfilade" / f).read_bytes() for f in ("favicon.svg", "favicon.ico", "apple-touch-icon.png"))).hexdigest()[:8]
ENF_ICONS = (f'<link rel="icon" href="/assets/enfilade/favicon.svg?v={_IV}" type="image/svg+xml">\n<link rel="alternate icon" href="/assets/enfilade/favicon.ico?v={_IV}" sizes="any">\n'
             f'<link rel="apple-touch-icon" href="/assets/enfilade/apple-touch-icon.png?v={_IV}">\n<link rel="manifest" href="/assets/enfilade/site.webmanifest?v={_IV}">')


def head(title, desc, path, og, extra="", brand=False):
    """brand=True: an enfilade page, which carries the product's own icon instead of the site's."""
    url = SITE["url"] + path
    icons = (ENF_ICONS if brand else
             '<link rel="icon" href="/assets/favicon.svg" type="image/svg+xml">\n<link rel="apple-touch-icon" href="/assets/apple-touch-icon.png">')
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{e(title)}</title>
<meta name="description" content="{e(desc)}">
<meta name="author" content="Ray Shi">
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Ray Shi">
<meta property="og:title" content="{e(title)}">
<meta property="og:description" content="{e(desc)}">
<meta property="og:url" content="{url}">
<meta property="og:image" content="{SITE['url']}{og}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#070709">
<meta name="color-scheme" content="dark">
{icons}
<link rel="preload" href="/assets/fonts/instrument-sans-latin-wght-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/site.css?v={VERSION}">
{feed_link()}{verify_tag()}{analytics_tag()}
<script>document.documentElement.classList.add('js');setTimeout(function(){{var h=document.querySelector('.hero');h&&h.classList.add('is-ready')}},3000)</script>
{extra}</head>"""


def feed_link():
    return '\n<link rel="alternate" type="application/atom+xml" title="Ray Shi, writing" href="/feed.xml">' if LIVE_POSTS else ""


def verify_tag():
    v = SITE.get("google_site_verification")
    return f'\n<meta name="google-site-verification" content="{e(v)}">' if v else ""


def analytics_tag():
    g = SITE.get("goatcounter")
    return f'\n<script data-goatcounter="https://{e(g)}.goatcounter.com/count" async src="//gc.zgo.at/count.js"></script>' if g else ""


LIVE_POSTS = sorted((p for p in POSTS if DRAFTS or not p.get("draft")), key=lambda p: p["date"], reverse=True)
NAV = [("Work", "/#work")] + ([("Writing", "/writing/")] if LIVE_POSTS else []) + [("Experience", "/#experience"), ("About", "/#about"), ("CV", "/cv/")]


def nav(current="", clear=False):
    links = "".join(
        f'<a href="{h}"{" aria-current=\"page\"" if t == current else ""}>{t}</a>' for t, h in NAV)
    return f"""{DEFS}
<div class="guides" aria-hidden="true"></div>
<a class="skip" href="#main">Skip to content</a>
<header class="nav{' nav--clear' if clear else ''}">
  <div class="container nav-inner">
    {'' if clear else '<a class="nav-home" href="/">Index</a>'}
    <nav class="nav-links" aria-label="Primary">{links}<a class="nav-enf" href="/enfilade/">{ENF_MARK}enfilade</a><a class="nav-cta" href="mailto:{SITE['email']}">Contact</a></nav>
  </div>
</header>"""


def contact_block():
    cta = f"""<p class="plate-text">Open to conversations about data science, machine learning and software engineering roles.</p>
    <div class="hero-cta">
      <a class="btn btn-primary" href="mailto:{SITE['email']}">Email me</a>
      <a class="btn" href="{SITE['linkedin']}" rel="me">LinkedIn {ICON_OUT}</a>
      <a class="btn" href="{SITE['github']}" rel="me">GitHub {ICON_OUT}</a>
    </div>"""
    return f"""<section class="contact" id="contact" aria-labelledby="contact-title">
  {plate("moire", "04", "Contact", "contact-title", "Let's work on something with data.", "Interference. Two ring fields, one fixed on Tainan, one following you.", cta)}
</section>
<script src="/assets/plates.js?v={VERSION}" defer></script>"""


def footer():
    return f"""<footer class="foot">
  <div class="container foot-inner">
    <span>© {YEAR} Ray Shi, Tainan</span>
    <nav aria-label="Footer"><a href="/#work">Work</a><a href="/cv/">CV</a><a href="{SITE['github']}">GitHub</a><a href="{SITE['linkedin']}">LinkedIn</a><a href="mailto:{SITE['email']}">Email</a></nav>
  </div>
</footer>
<nav class="dock" aria-label="Quick links"><a href="/#work" data-sec="work">Work</a><a href="/#experience" data-sec="experience">Experience</a><a href="/cv/">CV</a><a class="dock-cta" href="mailto:{SITE['email']}" data-goatcounter-click="dock-email">Email</a></nav>
<script src="/assets/mobile.js?v={VERSION}" defer></script>"""


def img_tag(slug, alt, sizes="100vw", eager=False):
    big = f"/assets/img/{slug}/cover.webp"
    sm = f"/assets/img/{slug}/cover-sm.webp"
    w, h = size(big)
    ws, _ = size(sm)
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    return (f'<img src="{sm}" srcset="{sm} {ws}w, {big} {w}w" sizes="{sizes}" width="{w}" height="{h}" '
            f'alt="{e(alt)}" {load} decoding="async">')


def facts_block(facts):
    def val(k, v):
        return f'<a href="https://{e(v)}">{e(v.split("/")[-1])}</a>' if k == "Code" else e(v)
    rows = "".join(f"<div><dt>{e(k)}</dt><dd>{val(k, v)}</dd></div>" for k, v in facts)
    return f'<dl class="facts">{rows}</dl>'


def stack(text, n=8):
    parts = [x.strip() for x in text.split(",") if x.strip()][:n]
    return f'<p class="stack">{"".join(f"<span>{e(x)}</span>" for x in parts)}</p>'


def count_attr(val):
    """data attributes for the count-up animation, e.g. '72%' or '1.4 GB'."""
    m = re.match(r"^([^0-9]*)([0-9]+(?:\.[0-9]+)?)(.*)$", val)
    if not m:
        return ""
    pre, num, suf = m.groups()
    dec = len(num.split(".")[1]) if "." in num else 0
    return f' data-count="{num}" data-dec="{dec}" data-pre="{e(pre)}" data-suf="{e(suf)}"'


_FMT = HtmlFormatter(nowrap=True, classprefix="t-")


def hl_lines(code):
    return highlight(code, PythonLexer(), _FMT).rstrip("\n").split("\n")


def code_window(file, inner, label=""):
    return f"""<figure class="code-win">
  <figcaption class="code-bar"><span class="code-file">{e(file)}</span><span class="code-label">{e(label)}</span></figcaption>
  <pre tabindex="0"><code>{inner}</code></pre>
</figure>"""


def code_block(file, code):
    lines = hl_lines(code)
    inner = "".join(f'<span class="ln"><span class="ln-n" aria-hidden="true">{i}</span>{l or " "}</span>' for i, l in enumerate(lines, 1))
    return code_window(file, inner, "Python")


def _diff_inner(before, after):
    b, a = hl_lines(before), hl_lines(after)
    inner = "".join(f'<span class="ln del"><span class="ln-n" aria-hidden="true">−</span>{l or " "}</span>' for l in b)
    inner += "".join(f'<span class="ln add"><span class="ln-n" aria-hidden="true">+</span>{l or " "}</span>' for l in a)
    return inner, len(b), len(a)


def diff_block(file, before, after):
    inner, nb, na = _diff_inner(before, after)
    return code_window(file, inner, f"−{nb} +{na}")


def diff_switch(steps):
    tabs, panels = "", ""
    for i, st in enumerate(steps):
        inner, nb, na = _diff_inner(st["before"], st["after"])
        sel = "true" if i == 0 else "false"
        tabs += f'<button class="diff-tab" type="button" role="tab" id="dt-{i}" aria-selected="{sel}" aria-controls="dp-{i}" tabindex="{0 if i == 0 else -1}">{e(st["file"])}</button>'
        panels += f'<div class="diff-panel" role="tabpanel" id="dp-{i}" aria-labelledby="dt-{i}"{" hidden" if i else ""}><pre tabindex="0"><code>{inner}</code></pre></div>'
    return f"""<figure class="code-win diff-switch">
  <figcaption class="code-bar"><span class="diff-tabs" role="tablist" aria-label="Before and after">{tabs}</span><span class="code-label">diff, before and after</span></figcaption>
  {panels}
</figure>"""


def featured_card(p):
    f = dict(p["facts"])
    c = CASES[p["slug"]]
    diff_steps = [x for x in c["approach"] if x.get("before")]
    metrics = "".join(f'<div><dt>{e(lab)}</dt><dd{count_attr(val)}>{e(val)}</dd></div>' for val, lab in c["metrics"])
    return f"""<article class="lead">
  <p class="lead-top"><span class="idx"><b>01</b> / Featured case study</span><span class="idx">{e(p['repo'])}</span></p>
  <div class="lead-head">
    <h3><a href="/work/{p['slug']}/">{e(p['title'])}</a></h3>
    <div class="lead-side"><p class="lead-kind">{e(f['Type'])}</p><p class="lead-sum">{e(p['summary'])}</p>{stack(f['Stack'], 7)}
      <a class="ex-more" href="/work/{p['slug']}/">Read the case study {ICON_OUT}</a></div>
  </div>
  <figure class="lead-art">
    <div class="lead-frame" data-plate="molnar"><canvas class="plate-art" aria-hidden="true"></canvas></div>
    <figcaption><span class="idx">Fig. 01</span><span>{e(CAPTIONS[p['slug']])}</span></figcaption>
  </figure>
  <dl class="lead-metrics">{metrics}</dl>
  <div class="lead-evidence">
    {diff_switch(diff_steps)}
    <div class="viz-wrap">{bench(compact=True)}</div>
  </div>
</article>"""


def bento_card(p, n):
    f = dict(p["facts"])
    return f"""<li class="sw"><a href="/work/{p['slug']}/">
  <figure class="sw-art">{ART[p['slug']]()}</figure>
  <p class="sw-top"><span class="idx"><b>{n:02d}</b></span><span class="idx">{e(p['repo'])}</span></p>
  <h3>{e(p['title'])}</h3>
  <p class="sw-kind">{e(f['Type'])}</p>
  <p class="sw-sum">{e(p['summary'])}</p>
  {stack(f['Stack'], 5)}
  <p class="sw-cap"><span class="idx">Fig. {n:02d}</span> {e(CAPTIONS[p['slug']])}</p>
</a></li>"""


FOCUS = {"sme-spatial-analysis-taipei": "50% 62%", "remote-sensing-west-coast": "50% 38%", "arup-energy-climate-modelling": "50% 30%"}


def plate_item(p, n, sizes, cls=""):
    loc = dict(p["facts"]).get("Location", "")
    return f"""<li class="pl{cls}"><a href="/work/{p['slug']}/">
  <figure class="pl-fig" style="--pos:{FOCUS.get(p['slug'], '50% 50%')}">{img_tag(p['slug'], p['cover_alt'], sizes=sizes)}</figure>
  <div class="pl-cap">
    <p class="pl-meta"><span class="idx"><b>Fig. {n:02d}</b></span><span class="idx">{e(loc)}</span></p>
    <h3>{e(p['title'])}</h3>
    {f'<p class="pl-sum">{e(p["summary"])}</p>' + stack(p['tags']) if not cls else ''}
  </div>
</a></li>"""


def timeline(items, now_first=False):
    out = ""
    for k, x in enumerate(items):
        tag = '<span class="now-tag">Now</span>' if now_first and k == 0 and "now" in x["years"] else ""
        a, _, b = x["years"].partition("–")
        s0 = float(a.strip()); s1 = 2026.95 if "now" in b else float(b.strip()) + 0.5
        pa = (s0 + 0.5 - 2016) / 11 * 100 if "now" not in b else (2026.75 - 2016) / 11 * 100
        pb = (s1 - 2016) / 11 * 100
        span = f'<span class="tl-span{" is-now" if "now" in b else ""}" aria-hidden="true"><i style="left:{pa:.1f}%;width:{max(1.2, pb - pa):.1f}%"></i></span>'
        out += f"""<li class="tl">
  <p class="tl-years">{e(x['years'])}{span}</p>
  <div><h4>{e(x['role'])}{tag}</h4><p class="tl-org">{e(x['org'])}</p></div>
  <p class="tl-text">{e(x['text'])}</p>
</li>"""
    return out


def pairs(items):
    return "".join(f"<li><span class='a'>{e(a)}</span><span class='b'>{e(b)}</span></li>" for a, b in items)


PERSON_ID = SITE["url"] + "/#person"


def jsonld():
    person = {
        "@type": "Person", "@id": PERSON_ID, "name": "Ray Shi",
        "alternateName": "Chun-Rui Shi", "jobTitle": SITE["role"], "url": SITE["url"],
        "email": f"mailto:{SITE['email']}", "image": SITE["url"] + "/assets/img/ray-shi-cut.webp",
        "sameAs": [SITE["linkedin"], SITE["github"]],
        "affiliation": {"@type": "CollegeOrUniversity", "name": "National Cheng Kung University"},
        "alumniOf": [{"@type": "CollegeOrUniversity", "name": n} for n in
                     ["The University of Manchester", "National Cheng Kung University", "National University of Kaohsiung"]],
        "knowsAbout": ["Data science", "Machine learning", "Python", "Time-series analysis", "Spatial statistics",
                       "GIS", "Building energy simulation", "Computational geometry"],
        "description": SITE["description"],
    }
    data = {"@context": "https://schema.org", "@type": "ProfilePage", "url": SITE["url"] + "/", "name": SITE["title"],
            "dateModified": BUILD_DATE, "mainEntity": person}
    return f'<script type="application/ld+json">{json.dumps(data)}</script>\n'


MODES = [
    ("01", "Spatial Data Science", "Is the surface clustered, and where? Every point is a 2 km cell tested with local Moran's I and Getis–Ord Gi*."),
    ("02", "Physics-Based Simulation", "Wind and sun on a twisted tower in Tainan at the summer solstice: pressure from potential flow, irradiance from the sun path."),
    ("03", "Representation Learning", "A network untangles a rolled manifold layer by layer, keeping only the strongest weights as it goes."),
]


def sec_head(n, label, title_id, title, lede="", link=""):
    return f"""<header class="sec-head">
    <p class="idx"><b>{n}</b> / {e(label)}</p>
    <h2 id="{title_id}" class="sec-title">{e(title)}</h2>
    {f'<p class="sec-lede">{e(lede)}</p>' if lede else ''}
    {link}
  </header>"""


def sub_head(n, title, lede, hid=""):
    return f"""<header class="sub-head"{f' id="{hid}"' if hid else ''}><p class="idx">{n}</p><h3 class="sub-title">{e(title)}</h3><p>{e(lede)}</p></header>"""


# Career events for the Experience plate's year ruler: (start, end, label, current)
CAREER = [
    (2016.7, 2020.5, "Bachelor of Architecture, Kaohsiung", False),
    (2020.7, 2023.5, "MSc Urban Planning, NCKU", False),
    (2021.0, 2022.9, "Research assistant, urban planning, NCKU", False),
    (2022.7, 2023.7, "MSc Urban Design, Manchester", False),
    (2024.45, 2026.55, "Graduate consultant, Arup", False),
    (2024.45, 2025.45, "AI trainer, Outlier", False),
    (2026.75, 2027.0, "Research assistant, computer science, NCKU", True),
]


def plate(kind, n, label, hid, title, caption, extra="", data=""):
    return f"""<div class="plate plate--{kind}" data-plate="{kind}"{data}>
  <canvas class="plate-art" aria-hidden="true"></canvas>
  <div class="container plate-inner">
    <p class="idx plate-idx"><b>{n}</b> / {e(label)}</p>
    <div class="plate-foot"><h2 id="{hid}" class="plate-title">{e(title)}</h2>{extra}</div>
    <p class="plate-cap">{caption}</p>
  </div>
</div>"""


def sec_intro(lede, link=""):
    return f"""<div class="sec-intro">{f'<p class="sec-lede">{e(lede)}</p>' if lede else ''}{link}</div>"""


def home():
    soft = [p for p in PROJECTS if p["group"] == "software"]
    sim = [p for p in PROJECTS if p["group"] == "simulation"]
    des = [p for p in PROJECTS if p["group"] == "design"]
    g = {k: (l, d) for k, l, d in GROUPS}

    if VENTURES:
        vitems = "".join(f"""<li class="venture"><a href="{e(v['url'])}"><h3>{e(v['name'])}</h3><p>{e(v['text'])}</p></a></li>""" for v in VENTURES)
        ventures = f'<ul class="ventures">{vitems}</ul>'
    else:
        ventures = '<p class="ventures-empty">Products I\'m building on my own will be listed here as they launch.</p>'

    cred = "".join(f'<li{" class=\"now\"" if k == 0 else ""}><span class="org">{e(a)}</span><span class="what">{e(b)}</span><span class="yrs">{e(c)}</span></li>' for k, (a, b, c) in enumerate(SITE["affiliations"]))
    modes = "".join(f'<button class="morph-tab" type="button" aria-pressed="{"true" if i == 0 else "false"}" data-story="{e(s)}"><span class="idx">{n}</span><span class="lab">{e(t)}</span></button>' for i, (n, t, s) in enumerate(MODES))
    bio = "".join(f"<p>{e(x)}</p>" for x in ABOUT["bio"])
    toolkit = "".join(f"""<li class="tk"><h4>{e(k)}</h4>{stack(v, 20)}</li>""" for k, v in TOOLKIT)
    proof = "".join(f"<li><b>{e(a)}</b> {e(t)}</li>" for a, t in SITE["proof"])
    career = e(json.dumps([{"s": s, "e": en, "t": t, "now": now} for s, en, t, now in CAREER]))

    page = head(SITE["title"], SITE["description"], "/", "/assets/og/home.jpg", jsonld())
    page += f"""
<body class="home">
{nav(clear=True)}
<main id="main">
<section class="hero" aria-label="Introduction">
  <canvas class="gl" aria-hidden="true"></canvas>
  <div class="probe-layer" aria-hidden="true"></div>
  <p class="hero-hint" aria-hidden="true"><i></i><span class="on-hover">The model is live. Hover any point for its reading, click to pin it, or open a numbered tag.</span><span class="on-touch">Live model. Tap any point to read it.</span></p>
  <div class="container hero-inner">
    <div class="hero-main">
      <h1 class="hero-title reveal">Ray Shi</h1>
      <div class="hero-row reveal">
        <div class="hero-copy">
          <p class="hero-sub">{e(SITE['hero_sub'])}</p>
          <ul class="hero-proof">{proof}</ul>
        </div>
        <div class="hero-cta">
          <a class="btn btn-primary" href="mailto:{SITE['email']}" data-goatcounter-click="hero-email">Email me</a>
          <a class="btn" href="/cv/" data-goatcounter-click="hero-cv">CV</a>
          <a class="btn" href="{SITE['github']}" data-goatcounter-click="hero-github">GitHub {ICON_OUT}</a>
          <p class="hero-open"><i aria-hidden="true"></i>{e(SITE['open_to'])}</p>
        </div>
      </div>
    </div>
    <div class="modes reveal">
      <p class="story" aria-live="polite"></p>
      <div class="mode-list" role="group" aria-label="3D scene">{modes}</div>
      <p class="coord">22.9997° N, 120.2170° E</p>
    </div>
  </div>
</section>
<section class="container cred-band" aria-label="Experience and education">
  <ul class="cred">{cred}</ul>
</section>

<section class="pv-home" id="enfilade" aria-labelledby="pv-title">
  <div class="container">
    <p class="crumb">Now building</p>
    <h2 class="pv-brand pv-brand--home" id="pv-title"><img src="/assets/enfilade/enfilade-lockup-display-on-dark.svg" alt="enfilade" width="781" height="170"></h2>
    <p class="pv-tag">The program drafts, you approve.</p>
    <p class="p-sum">An AI agent I design and build for LEED energy modelling. Point it at a project's drawing folder and it reads the drawings, builds and runs the models, fills in the LEED calculator and drafts the reply to every review comment. Every number traces back to its source, every step can go out to your own software and come back, and the engineer approves. Today the checking and submittal part is free to download; the full lifecycle shown here is the prototype I am building toward.</p>
    <div class="hero-cta" style="margin-top:1.5rem">
      <a class="btn btn-primary" href="/enfilade/">About enfilade</a>
      <a class="btn" href="{PV_DOWNLOAD}" data-os data-goatcounter-click="enfilade-download">Download</a>
    </div>
    {enfilade_demo()}
    {_pv_strip()}
  </div>
</section>
{PV_OS}

<section class="section" id="work" aria-labelledby="work-title">
  {plate("ridge", "01", "Work", "work-title", g['software'][0], "Meter field. 72 hourly load traces over one year, one carrying an injected anomaly. Move across it to scan.")}
  <div class="paper">
  <div class="container">
  {sec_intro(g['software'][1], f'<a class="btn sec-link" href="{SITE["github"]}">All repositories {ICON_OUT}</a>')}
  {featured_card(soft[0])}
  <ol class="sw-list">{''.join(bento_card(p, n) for n, p in enumerate(soft[1:], 2))}</ol>

  {sub_head("01.2", g['simulation'][0], g['simulation'][1])}
  <ol class="pl-grid">{''.join(plate_item(p, 5 + k, "(max-width: 860px) 100vw, 50vw") for k, p in enumerate(sim))}</ol>

  {sub_head("01.3", g['design'][0], g['design'][1])}
  <ol class="pl-grid pl-grid--3">{''.join(plate_item(p, 9 + k, "(max-width: 860px) 100vw, 33vw", " pl--sm") for k, p in enumerate(des))}</ol>
  </div>
  </div>
</section>

{writing_home()}
<section class="section" id="experience" aria-labelledby="exp-title">
  {plate("braid", "02", "Experience", "exp-title", "From building physics to computer science.", "Braid, 2016 to 2026. Strands of practice carried through each role and drawn together into one point. Hover to read the year.", data=f" data-events='{career}'")}
  <div class="container">
  {sec_intro("Ten years across architecture, urban planning and building-energy consulting, now spent on computer science research at NCKU.", '<a class="btn sec-link" href="/cv/">Full CV</a>')}
  <div class="xp-group"><h3>Work</h3><ol>{timeline(EXPERIENCE, now_first=True)}</ol></div>
  <div class="xp-group"><h3>Education</h3><ol>{timeline(EDUCATION)}</ol></div>
  {sub_head("02.3", "Toolkit", "Languages, libraries and tools I use in practice.")}
  <ul class="toolkit">{toolkit}</ul>
  </div>
</section>

<section class="section container" id="about" aria-labelledby="about-title">
  {sec_head("03", "About", "about-title", "Trained to design. Now I write the code.")}
  <div class="about">
    <figure class="portrait-card"><img src="/assets/img/ray-shi-cut.webp" alt="Portrait of Ray Shi" width="820" height="820" loading="lazy" decoding="async"><figcaption>Tainan, Taiwan</figcaption></figure>
    <div class="about-body">{bio}</div>
    <div class="about-side">
      <div><h3>Certificates and membership</h3><ul class="pairs">{pairs(CREDENTIALS)}</ul></div>
      <div><h3>Service</h3><ul class="pairs">{pairs(SERVICE)}</ul></div>
    </div>
  </div>
  {sub_head("03.2", "Ventures", "Independent products.", "ventures")}
  {ventures}
</section>
</main>
{contact_block()}
{footer()}
<script src="/assets/site.js?v={VERSION}" defer></script>
<script src="/assets/hero-gl.js?v={VERSION}" defer></script>
</body></html>"""
    (ROOT / "index.html").write_text(page)


def project_page(i, p):
    slug = p["slug"]
    nxt = PROJECTS[(i + 1) % len(PROJECTS)]
    prv = PROJECTS[i - 1]
    software = p.get("kind") == "software"
    if software:
        items = [(f"/assets/img/{g.removesuffix('.webp')}.webp", f"/assets/img/{g.removesuffix('.webp')}-sm.webp", cap) for g, cap in p.get("gallery", [])]
    else:
        items = [(f"/assets/img/{slug}/{s.replace('-sm', '')}", f"/assets/img/{slug}/{s}", None) for s in sheets(slug)]

    def thumb(n, full, sm, cap):
        w, hh = size(sm)
        alt = cap or f"Portfolio sheet {n} of {len(items)} for {p['title']}"
        capt = f"<figcaption>{e(cap)}</figcaption>" if cap else ""
        return f"""<li><figure><button class="sheet" type="button" data-full="{full}" aria-label="Open image {n} of {len(items)} full size"><img src="{sm}" alt="{e(alt)}" loading="lazy" decoding="async" width="{w}" height="{hh}"></button>{capt}</figure></li>"""

    if items:
        gtitle = "Screenshots" if software else "Portfolio sheets"
        glede = ("Select an image to view it full size." if software else
                 f"{len(items)} original presentation boards. Select one to view it full size.")
        gallery_section = f"""<section class="container p-gallery" aria-labelledby="sheets-title">
    <div class="p-gallery-head"><h2 id="sheets-title">{gtitle}</h2><p>{glede}</p></div>
    <ul class="sheets{' sheets--shots' if software else ''}">{''.join(thumb(n, *it) for n, it in enumerate(items, 1))}</ul>
  </section>"""
    else:
        gallery_section = ""

    results = ""
    if p.get("results"):
        hd = "".join(f'<th scope="col">{e(x)}</th>' for x in p["results_head"])
        rows = "".join("<tr>" + f'<th scope="row">{e(r[0])}</th>' + "".join(f"<td>{e(c)}</td>" for c in r[1:]) + "</tr>" for r in p["results"])
        results = f'<figure class="results"><figcaption>Benchmark results</figcaption><div class="tbl"><table><thead><tr>{hd}</tr></thead><tbody>{rows}</tbody></table></div></figure>'
    body = ""
    for h, t in p["body"]:
        body += (f"<h3>{e(h)}</h3>" if h else "") + f"<p>{e(t)}</p>"
    if p.get("code"):
        body += f'<figure class="code"><figcaption>Google Earth Engine: water mask and turbidity</figcaption><pre tabindex="0"><code>{e(p["code"])}</code></pre></figure>'
    rel = ""
    for r in p.get("related", []):
        other = next(x for x in PROJECTS if x["slug"] == r)
        rel += f'<p class="related">Related tool: <a href="/work/{r}/">{e(other["title"])}</a></p>'
    hl = "".join(f"<li>{e(x)}</li>" for x in p["highlights"])
    group_label = dict((k, l) for k, l, _ in GROUPS)[p["group"]]
    if software:
        visual = f'<div class="viz-wrap">{bench(compact=True) if slug == "vectorized-timeseries-scaling" else VIZ[slug]()}</div>'
        actions = f'<div class="p-actions"><a class="btn btn-primary" href="{SITE["github"]}/{p["repo"]}">View the code {ICON_OUT}</a></div>'
    else:
        visual = f'<figure>{img_tag(slug, p["cover_alt"], sizes="(max-width: 1200px) 100vw, 1200px", eager=True)}</figure>'
        actions = ""
    if software:
        c = CASES[slug]
        metrics_band = '<dl class="metrics-band">' + "".join(f'<div><dt>{e(lab)}</dt><dd{count_attr(val)}>{e(val)}</dd></div>' for val, lab in c["metrics"]) + "</dl>"
        steps = ""
        for n, st in enumerate(c["approach"], 1):
            code = ""
            if st.get("before"):
                code = diff_block(st["file"], st["before"], st["after"])
            elif st.get("code"):
                code = code_block(st["file"], st["code"])
            steps += f"""<li class="step"><p class="step-n">{n:02d}</p><div><h3>{e(st['title'])}</h3><p>{e(st['text'])}</p>{code}</div></li>"""
        toc = "".join(f'<li><a href="#{a}">{t}</a></li>' for a, t in [("problem", "Problem"), ("approach", "Approach"), ("results", "Results"), ("role", "My role")])
        main_body = f"""<div class="container case">
    <nav class="case-toc" aria-label="On this page"><p>On this page</p><ol>{toc}</ol></nav>
    <div class="case-main">
      <section id="problem" class="case-sec"><h2>Problem</h2>{''.join(f'<p>{e(x)}</p>' for x in c['problem'])}</section>
      <section id="approach" class="case-sec"><h2>Approach</h2><ol class="steps">{steps}</ol></section>
      <section id="results" class="case-sec"><h2>Results</h2>{''.join(f'<p>{e(x)}</p>' for x in c['results'])}{results}</section>
      <section id="role" class="case-sec"><h2>My role</h2><p>{e(c['role'])}</p></section>
    </div>
  </div>"""
    else:
        metrics_band = ""
        main_body = f"""<div class="container p-body">
    <aside class="p-high"><h2>Highlights</h2><ul>{hl}</ul>{rel}</aside>
    <div class="prose">{body}{results}</div>
  </div>"""
    page = head(f"{p['title']} | Ray Shi", p["summary"], f"/work/{slug}/", f"/assets/og/{slug}.jpg")
    page += f"""
<body class="project">
{nav("Work")}
<main id="main">
<article>
  <header class="container p-head">
    <p class="crumb"><a href="/#work">Work</a><span aria-hidden="true">/</span>{e(group_label)}</p>
    <h1 class="p-title">{e(p['title'])}</h1>
    <p class="p-sum">{e(p['summary'])}</p>
    {facts_block(p['facts'])}
    {actions}
    {metrics_band}
    <div class="p-visual">{visual}</div>
  </header>
  {main_body}
  {gallery_section}
  <nav class="container p-next" aria-label="More projects">
    <a class="prev" href="/work/{prv['slug']}/"><span>Previous</span><strong>{e(prv['title'])}</strong></a>
    <a class="next" href="/work/{nxt['slug']}/"><span>Next</span><strong>{e(nxt['title'])}</strong></a>
  </nav>
</article>
</main>
<dialog class="viewer" aria-label="Image viewer">
  <img alt="">
  <div class="viewer-bar">
    <button type="button" data-act="prev">Previous</button>
    <span class="viewer-count" aria-live="polite"></span>
    <button type="button" data-act="next">Next</button>
    <button type="button" data-act="close">Close</button>
  </div>
</dialog>
{contact_block()}
{footer()}
<script src="/assets/site.js?v={VERSION}" defer></script>
<script src="/assets/viewer.js?v={VERSION}" defer></script>
</body></html>"""
    d = ROOT / "work" / slug
    d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(page)


def cv_page():
    def block(items):
        return "".join(f"""<li><div class="cv-row"><h3>{e(x['role'])}</h3><p class="cv-years">{e(x['years'])}</p></div><p class="cv-org">{e(x['org'])}</p><p class="cv-text">{e(x['text'])}</p></li>""" for x in items)
    projects = "".join(f"""<li><div class="cv-row"><h3><a href="/work/{p['slug']}/">{e(p['title'])}</a></h3><p class="cv-years">{e(dict(p['facts']).get('Location', 'GitHub'))}</p></div><p class="cv-text">{e(p['summary'])}</p></li>""" for p in PROJECTS)
    tk = "".join(f"<div><dt>{e(k)}</dt><dd>{e(v)}</dd></div>" for k, v in TOOLKIT)
    page = head("CV | Ray Shi", f"Curriculum vitae of Ray Shi, {SITE['role']}.", "/cv/", "/assets/og/home.jpg")
    page += f"""
<body class="cvpage">
{nav("CV")}
<main id="main" class="container cv">
  <header class="cv-head">
    <div>
      <h1 class="cv-name">Ray (Chun-Rui) Shi</h1>
      <p class="cv-role">{e(SITE['role'])}</p>
    </div>
    <ul class="cv-contact">
      <li><a href="mailto:{SITE['email']}">{SITE['email']}</a></li>
      <li><a href="{SITE['linkedin']}">linkedin.com/in/ray-shi-b633302a8</a></li>
      <li><a href="{SITE['github']}">github.com/Ray-Shi-Dev</a></li>
      <li><a href="{SITE['url']}">ray-shi-dev.github.io</a></li>
    </ul>
    <button class="btn cv-print" type="button" onclick="window.print()">{ICON_DOWN} Print or save as PDF</button>
  </header>
  <section class="cv-sec"><h2>Experience</h2><ol>{block(EXPERIENCE)}</ol></section>
  <section class="cv-sec"><h2>Education</h2><ol>{block(EDUCATION)}</ol></section>
  <section class="cv-sec cv-projects"><h2>Selected projects</h2><ol>{projects}</ol></section>
  <section class="cv-sec"><h2>Toolkit</h2><dl class="cv-tk">{tk}</dl></section>
  <section class="cv-sec cv-two">
    <div><h2>Certificates and membership</h2><ul class="pairs">{pairs(CREDENTIALS)}</ul></div>
    <div><h2>Service</h2><ul class="pairs">{pairs(SERVICE)}</ul></div>
  </section>
</main>
{footer()}
<script src="/assets/site.js?v={VERSION}" defer></script>
</body></html>"""
    d = ROOT / "cv"
    d.mkdir(exist_ok=True)
    (d / "index.html").write_text(page)


def extras():
    urls = [("/", BUILD_DATE), ("/cv/", BUILD_DATE), ("/enfilade/", BUILD_DATE), ("/tools/enfilade/", BUILD_DATE)] + [(f"/work/{p['slug']}/", BUILD_DATE) for p in PROJECTS]
    if LIVE_POSTS:
        urls += [("/writing/", LIVE_POSTS[0]["date"])] + [(f"/writing/{p['slug']}/", p.get("updated", p["date"])) for p in LIVE_POSTS if not p.get("draft")]
    sm = "".join(f"<url><loc>{SITE['url']}{u}</loc><lastmod>{d}</lastmod></url>" for u, d in urls)
    (ROOT / "sitemap.xml").write_text(f'<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">{sm}</urlset>')
    (ROOT / "robots.txt").write_text(f"User-agent: *\nAllow: /\nSitemap: {SITE['url']}/sitemap.xml\n")
    page = head("Page not found | Ray Shi", "This page doesn't exist.", "/404.html", "/assets/og/home.jpg")
    page += f"""<body class="project">{nav()}<main id="main" class="container nf"><h1 class="p-title">This page doesn't exist</h1><p class="p-sum">The link may be out of date. Go to the <a href="/">home page</a> or see <a href="/#work">selected work</a>.</p></main>{footer()}</body></html>"""
    (ROOT / "404.html").write_text(page)
    (ROOT / ".nojekyll").write_text("")


# ---- tools --------------------------------------------------------------------------------
TOOL_DIR = ROOT / "tools" / "enfilade"
ENFILADE_REPO = "Ray-Shi-Dev/enfilade"


def _short_hash(data):
    return __import__("hashlib").sha256(data).hexdigest()[:10]


def enfilade_bundle():
    """Zip the enfilade package for the web tool. Built from a sibling checkout of enfilade
    (or $ENFILADE_SRC) when one exists; otherwise the committed bundle is kept as it is."""
    import zipfile, io
    src = Path(os.environ.get("ENFILADE_SRC") or Path(__file__).parent.parent / "enfilade" / "src" / "enfilade")
    manifest = TOOL_DIR / "bundle.json"
    if (src / "__init__.py").is_file():
        buf = io.BytesIO()
        with zipfile.ZipFile(buf, "w", zipfile.ZIP_DEFLATED) as z:
            for f in sorted(src.rglob("*.py")):
                info = zipfile.ZipInfo("enfilade/" + f.relative_to(src).as_posix(), (2020, 1, 1, 0, 0, 0))
                info.compress_type = zipfile.ZIP_DEFLATED
                z.writestr(info, f.read_bytes())
        data = buf.getvalue()
        name = f"enfilade-{_short_hash(data)}.zip"
        version = re.search(r'__version__\s*=\s*"([^"]+)"', (src / "__init__.py").read_text()).group(1)
        TOOL_DIR.mkdir(parents=True, exist_ok=True)
        for old in TOOL_DIR.glob("enfilade-*.zip"):
            if old.name != name:
                old.unlink()
        (TOOL_DIR / name).write_bytes(data)
        manifest.write_text(json.dumps({"bundle": name, "version": version}) + "\n")
    return json.loads(manifest.read_text())


PV_DOWNLOAD = "https://github.com/Ray-Shi-Dev/enfilade/releases/latest/download/enfilade.zip"
PV_OS = """<script>(function(){var p=(navigator.userAgentData&&navigator.userAgentData.platform)||navigator.platform||"";var os=/win/i.test(p)?"Windows":/mac/i.test(p)?"macOS":/linux/i.test(p)?"Linux":"";if(os)document.querySelectorAll("[data-os]").forEach(function(a){a.textContent="Download for "+os;});})();</script>"""


def _pv_try():
    """The clickable prototype, full width, after the stations."""
    P = "/enfilade/prototype"
    return f"""
    <div class="pv-proto" id="try">
      <div class="pv-proto-bar"><span>Start by choosing the folder, or let the guide walk you through it.</span><a class="pv-open" href="{P}/?lang=en" target="_blank" rel="noopener">Open full screen {ICON_OUT}</a></div>
      <div class="pv-win pv-win--light"><iframe src="{P}/?embed=1&lang=en" title="enfilade prototype by Ray Shi, on a sample 45-storey office tower" loading="lazy"></iframe><img src="{P}/poster.jpg" alt="enfilade prototype on a sample 45-storey office tower" width="1600" height="900" loading="lazy"></div>
    </div>"""


def enfilade_demo(eager=False, live=False):
    """The full-lifecycle prototype: a silent film loop up front, the 3-minute film and the clickable prototype one click away."""
    P = "/enfilade/prototype"
    return f"""<div class="pv-stage" id="live">
    <figure class="pv-film">
      <div class="pv-screen">
        <video class="pv-loop" src="{P}/video/enfilade-demo-60s-en.mp4" poster="{P}/poster.jpg" muted loop playsinline autoplay preload="metadata" aria-label="One-minute silent preview of enfilade: from a project folder to a LEED submittal"></video>
        <button class="pv-play" type="button" data-film="{P}/video/enfilade-demo-3min-en.mp4" data-goatcounter-click="enfilade-film"><span class="pv-tri" aria-hidden="true"></span><span><b>Watch the 3-minute film</b><small>with sound, from folder to review reply</small></span></button>
      </div>
      <figcaption class="pv-cap"><span><b>From a project's drawing folder to the LEED energy submittal.</b> Every number traces back to its source; any step can go out to your own software and come back.</span><span>Prototype. Sample project, every number invented.</span></figcaption>
    </figure>
    <div class="hero-cta pv-acts">
      <a class="btn btn-primary" href="{'#try' if live else '/enfilade/#try'}" data-goatcounter-click="enfilade-try">Try the interactive prototype</a>
      <button class="btn" type="button" data-film="{P}/video/enfilade-demo-3min-en.mp4">Watch the 3-minute film</button>
    </div>
  </div>
  <dialog class="pv-dlg" aria-label="enfilade, the 3-minute film"><video controls playsinline preload="none"></video><button class="pv-x" type="button" aria-label="Close">&times;</button></dialog>
  <script>(function(){{var d=document.querySelector('.pv-dlg');if(!d||d.dataset.on)return;d.dataset.on=1;var v=d.querySelector('video');document.querySelectorAll('[data-film]').forEach(function(b){{b.addEventListener('click',function(){{v.src=b.dataset.film;d.showModal();v.play();}});}});function c(){{v.pause();d.close();}}d.querySelector('.pv-x').addEventListener('click',c);d.addEventListener('click',function(e){{if(e.target===d)c();}});d.addEventListener('close',function(){{v.pause();}});var l=document.querySelector('.pv-loop');if(l&&window.matchMedia('(prefers-reduced-motion: reduce)').matches){{l.removeAttribute('autoplay');l.pause();}}}})();</script>"""


def _pv_data():
    """The path (from the program's own source) and the sample results the page quotes."""
    out = ROOT / "enfilade"
    src = Path(os.environ.get("ENFILADE_SRC") or Path(__file__).parent.parent / "enfilade" / "src" / "enfilade") / "ui" / "app.html"
    if src.exists():
        t = src.read_text(encoding="utf-8"); a = t.index("const MAP=") + len("const MAP=")
        (out / "path.json").write_text(json.dumps(json.JSONDecoder().raw_decode(t[a:])[0], ensure_ascii=False, indent=1), encoding="utf-8")
        (out / "figures.css").write_text(t[t.index("/*FIGCSS*/"):t.index("/*END FIGCSS*/")] + "/*END FIGCSS*/\n", encoding="utf-8")
        a = t.index("const FIG=") + len("const FIG=")
        (out / "figures.json").write_text(json.dumps(json.JSONDecoder().raw_decode(t[a:])[0], ensure_ascii=False, indent=1), encoding="utf-8")
    way = json.loads((out / "path.json").read_text(encoding="utf-8"))
    global PV_FIG
    PV_FIG = json.loads((out / "figures.json").read_text(encoding="utf-8"))
    t = (out / "demo" / "index.html").read_text(encoding="utf-8")
    demo = json.JSONDecoder().raw_decode(t[re.search(r"window\.__DEMO__\s*=\s*", t).end():])[0]
    return way, demo


PV_FIG = {}


def _fig(sid):
    return f'<svg class="fig" viewBox="0 0 320 132" role="img" aria-hidden="true">{PV_FIG[sid]}</svg>' if sid in PV_FIG else ""


def _pv_way(way):
    total = sum(len(x[3]) for x in way); ready = sum(r == 1 for x in way for r, _, _ in x[3])
    tabs, panels = "", ""
    for i, (sid, name, ask, items) in enumerate(way):
        n = sum(r == 1 for r, _, _ in items); cls = "all" if n == len(items) else "some" if any(r for r, _, _ in items) else "none"
        on = sid == "diag"
        ticks = "".join(f'<u class="{"y" if r == 1 else "p" if r else ""}"></u>' for r, _, _ in items)
        tabs += (f'<button class="way-st {cls}" style="--k:{i}" data-sid="{sid}" role="tab" id="way-t{i}" aria-controls="way-p{i}" aria-selected="{"true" if on else "false"}" '
                 f'tabindex="{0 if on else -1}"><i></i><b>{e(name)}</b><span class="way-ticks" aria-hidden="true">{ticks}</span>'
                 f'<small>{n} of {len(items)}</small><em class="way-go" aria-hidden="true">Open</em></button>')
        rows = "".join(f'<li class="{"y" if r == 1 else "p" if r else ""}"><span class="t">{e(q)}</span><span class="a">{e(a)}</span>'
                       f'<span class="s">{"Works today" if r == 1 else "In part" if r else "Planned"}</span></li>' for r, q, a in items)
        panels += (f'<div class="way-p{" on" if on else ""}" role="tabpanel" id="way-p{i}" aria-labelledby="way-t{i}">'
                   f'<div class="way-q"><span class="way-n">{i + 1:02d} / {len(way):02d}&ensp;{e(name)}</span><p>{e(ask)}</p>'
                   f'<span class="way-c">{"All" if n == len(items) else n if n else "None"} of {len(items)} work today</span>'
                   f'<div class="way-fig">{_fig(sid)}</div>'
                   f'<p class="way-nav"><button type="button" data-go="{i - 1}" {"disabled" if i == 0 else ""}>&larr; {e(way[i - 1][1]) if i else ""}</button>'
                   f'<button type="button" data-go="{i + 1}" {"disabled" if i == len(way) - 1 else ""}>{e(way[i + 1][1]) if i < len(way) - 1 else ""} &rarr;</button></p></div>'
                   f'<ol class="way-rows"><li class="way-hd" aria-hidden="true"><span>What goes wrong</span><span>What enfilade does</span><span></span></li>{rows}</ol></div>')
    strata = [("One project file", "Values, sources, states and drawing revisions live in one place. Models and documents are produced from it, so a change recomputes only what depends on it."),
              ("No number without a source", "A value with no source is shown as open, and every result lists the open values it rests on. Nothing is filled in by guesswork."),
              ("Nothing leaves your computer", "Served from your computer to your computer. No account, no upload, no outbound connection.")]
    return total, ready, f"""<div class="way" data-way>
      <p class="way-hint"><span><svg class="way-hand" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 8.5V3.2a1.1 1.1 0 0 1 2.2 0V7m0-.6V5.6a1.1 1.1 0 0 1 2.2 0V7.4m0-.8a1.1 1.1 0 0 1 2.2 0v3.1c0 2.6-1.8 4.3-4.2 4.3-1.7 0-2.7-.7-3.6-2L3.2 9.6a1.1 1.1 0 0 1 1.7-1.3L6 9.5" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span><b>Click any station</b> to see what it guards against</span></span><span class="way-seen" aria-live="polite"><i class="way-dots" aria-hidden="true">{"<u></u>" * len(way)}</i><em>1</em> of {len(way)} opened</span></p>
      <div class="way-line" role="tablist" aria-label="The nine stations">{tabs}</div>
      <div class="way-panels">{panels}</div>
      <p class="way-more"><button type="button" class="way-all" data-n="{total}">Show all {total} on one sheet</button><span><i class="k y"></i>Works today<i class="k"></i>Planned</span></p>
      <div class="way-strata"><p class="way-sl">Underneath every station</p>{"".join(f'<div><b>{e(a)}</b><span>{e(b)}</span></div>' for a, b in strata)}</div>
    </div>
    <script>(function(){{var w=document.querySelector("[data-way]");if(!w)return;w.classList.add("js");
      var t=[].slice.call(w.querySelectorAll(".way-st")),p=[].slice.call(w.querySelectorAll(".way-p")),b=w.querySelector(".way-all");
      function pick(i,f){{t.forEach(function(x,k){{x.setAttribute("aria-selected",k===i);x.tabIndex=k===i?0:-1;p[k].classList.toggle("on",k===i);}});if(f)t[i].focus();}}
      t.forEach(function(x,i){{x.addEventListener("click",function(){{pick(i);if(w.classList.contains("all"))p[i].scrollIntoView({{block:"center",behavior:"smooth"}});}});
        x.addEventListener("keydown",function(ev){{var d=ev.key==="ArrowRight"?1:ev.key==="ArrowLeft"?-1:0;if(d){{ev.preventDefault();pick((i+d+t.length)%t.length,true);}}}});}});
      [].forEach.call(w.querySelectorAll(".way-nav button"),function(x){{x.addEventListener("click",function(){{pick(+x.dataset.go);}});}});
      b.addEventListener("click",function(){{var a=w.classList.toggle("all");b.textContent=a?"Show one station at a time":"Show all "+b.dataset.n+" on one sheet";}});
      var seen={{}},dots=[].slice.call(w.querySelectorAll(".way-dots u")),em=w.querySelector(".way-seen em");
      function mark(i){{seen[i]=1;t[i].classList.add("seen");dots[i].classList.add("on");var n=Object.keys(seen).length;em.textContent=n;w.classList.toggle("done",n===t.length);}}
      var pick0=pick;pick=function(i,f){{pick0(i,f);mark(i);}};
      var h=(location.hash.match(/^#s-([a-z0-9_-]+)/)||[])[1],hi=t.findIndex(function(x){{return x.dataset.sid===h;}});
      pick(hi>=0?hi:t.findIndex(function(x){{return x.getAttribute("aria-selected")==="true";}}));
      if(hi>=0)setTimeout(function(){{w.closest("section").scrollIntoView({{block:"start"}});}},60);
      if("IntersectionObserver"in window&&!matchMedia("(prefers-reduced-motion: reduce)").matches){{var o=new IntersectionObserver(function(en){{if(en[0].isIntersecting){{w.classList.add("wave");o.disconnect();}}}},{{threshold:.5}});o.observe(w.querySelector(".way-line"));}}
    }})();</script>"""


def _pv_strip(home=True):
    way, _ = _pv_data(); total = sum(len(x[3]) for x in way); ready = sum(r == 1 for x in way for r, _, _ in x[3])

    def word(it):
        n = sum(r == 1 for r, _, _ in it)
        return ("all", "works today") if n == len(it) else ("some", "partly today") if any(r for r, _, _ in it) else ("none", "planned")
    st = "".join(f'<a class="way-st {word(it)[0]}" style="--k:{k}" href="/enfilade/#s-{sid}"><i></i><b>{e(n)}</b>'
                 f'<span class="way-ticks" aria-hidden="true">{"".join(f"""<u class="{'y' if r == 1 else 'p' if r else ''}"></u>""" for r, _, _ in it)}</span><small>{word(it)[1]}</small><em class="way-go" aria-hidden="true">Open</em></a>' for k, (sid, n, _, it) in enumerate(way))
    return (f'<div class="way way-home{"" if home else " way-hero"}" data-wave><p class="way-hint"><span><svg class="way-hand" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 8.5V3.2a1.1 1.1 0 0 1 2.2 0V7m0-.6V5.6a1.1 1.1 0 0 1 2.2 0V7.4m0-.8a1.1 1.1 0 0 1 2.2 0v3.1c0 2.6-1.8 4.3-4.2 4.3-1.7 0-2.7-.7-3.6-2L3.2 9.6a1.1 1.1 0 0 1 1.7-1.3L6 9.5" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round"/></svg><span><b>Nine stations</b>, from the drawing folder to the review reply. Click one to open it.</span></span></p><div class="way-line">{st}</div>'
            f'<p class="way-more"><a class="way-all" href="/enfilade/#path">See all {total} things it guards against, station by station</a><span>{ready} of {total} work today</span></p></div>'
            '<script>(function(){var w=document.querySelector("[data-wave]");if(!w||!("IntersectionObserver"in window)||matchMedia("(prefers-reduced-motion: reduce)").matches)return;var o=new IntersectionObserver(function(en){if(en[0].isIntersecting){w.classList.add("wave");o.disconnect();}},{threshold:.6});o.observe(w);})();</script>')


def _pv_specimens(demo):
    pay = demo["payload"]; num = lambda v, d=0: f"{v:,.{d}f}"
    f = next(x for x in pay["findings"] if x["status"] == "FAIL")
    hours = re.match(r"([\d,.]+)", f["message"]); cap = re.search(r"Capacity is ([\d,]+) W, (\d+)% of its design size \(([\d,]+)\)", f["message"])
    zone = re.search(r"Main contributor: (\S+)", f["message"]); coil = re.search(r"“([^”]+)”", f["message"])
    s1 = f'<p class="spec-h"><i class="d fail"></i><b>{e(f["title"])}</b><span>{e(f["rule_id"])}</span></p>'
    if hours:
        h = float(hours.group(1).replace(",", "")); lim = 300
        s1 += (f'<div class="spec-meter"><div class="spec-big">{e(hours.group(1))}<small>hours outside setpoint</small></div>'
               f'<div class="spec-track"><i style="width:100%"></i><u style="left:{lim / h * 100:.1f}%"><span>limit {lim}</span></u></div></div>')
    if cap and zone:
        s1 += (f'<div class="spec-cause"><p>Traced to <b>{e(zone.group(1))}</b>{": the cooling coil is fixed at " if cap else ""}<b>{e(cap.group(2))}%</b> of the size the room needs.</p>'
               f'<div class="spec-bars"><span>Design size</span><i style="width:100%"></i><em>{e(cap.group(3))} W</em>'
               f'<span>Entered</span><i class="hot" style="width:{e(cap.group(2))}%"></i><em>{e(cap.group(1))} W</em></div></div>')
    s1 += f'<p class="spec-f">{e(f["clause"].split(" — ")[0])}</p>'
    ev = [r for r in f["evidence"] if re.match(r"[\d,.]+$", str(r.get("Hours", "")))]
    vals = [float(str(r["Hours"]).replace(",", "")) for r in ev]; top = max(vals + [300.0])
    short = lambda m: re.sub(r"\s*\(.*$", "", m.replace(" — judged", ""))
    s2 = (f'<div class="spec-read"><p class="spec-lim" style="--x:{300 / top * 100:.1f}%"><span>limit 300 h</span></p>' + "".join(
        f'<div class="{"j" if "judged" in r["Metric"] else ""}"><span>{e(short(r["Metric"]))}</span><i><u style="width:{v / top * 100:.1f}%"></u></i><b>{e(r["Hours"])}</b><em>{"the one judged" if "judged" in r["Metric"] else ""}</em></div>'
        for r, v in zip(ev, vals)) + "</div>")
    s3 = ('<div class="spec-tools" data-tools><div class="spec-tabs">' + "".join(f'<button type="button" class="{"on" if i == 0 else ""}">{e(k)}</button>' for i, k in enumerate(f["where"]))
          + "</div>" + "".join(f'<p class="{"on" if i == 0 else ""}">{e(v)}</p>' for i, v in enumerate(f["where"].values()))
          + """</div><script>(function(){var w=document.querySelector("[data-tools]");if(!w)return;w.classList.add("js");var b=[].slice.call(w.querySelectorAll("button")),p=[].slice.call(w.querySelectorAll("p"));
          b.forEach(function(x,i){x.addEventListener("click",function(){b.forEach(function(y,k){y.classList.toggle("on",k===i);p[k].classList.toggle("on",k===i);});});});})();</script>""")
    low = {"edition": "90.1 edition", "heating_source": "heating source", "lighting_building_type": "building type", "rate_electricity": "electricity rate"}
    prow = pay["package"]["performance"]
    how = lambda r: str(r["How it was obtained"]).replace("AnnualBuildingUtilityPerformanceSummary › End Uses", "EnergyPlus annual summary, end uses")
    s4 = ('<table class="spec-x"><tr><th></th><th>A</th><th>B</th><th>C</th><th>D</th></tr><tr class="hd"><th>1</th><td>Figure</td><td>Value</td><td>Unit</td><td>How it was obtained</td></tr>'
          + "".join(f'<tr><th>{i + 2}</th><td>{e(r["Figure"])}</td><td class="n">{num(r["Value"], 2 if abs(r["Value"]) < 100 else 0)}</td><td>{e("" if r["Unit"] == "–" else r["Unit"])}</td><td>{e(how(r))}</td></tr>' for i, r in enumerate(prow))
          + '</table><div class="spec-tabs2"><b>Performance</b><span>Energy by end use</span><span>Unmet hours</span><span>Inputs</span><span>Calculator map</span><span>Sign-off</span></div>')
    if pay["assumed"]:
        s4 += '<p class="spec-flag">Rests on values not yet confirmed: ' + ", ".join(f'{low.get(a["key"], a["key"])} {e(str(a["value"]))}' for a in pay["assumed"]) + ".</p>"
    facts = demo["state"]["facts"]; st = {"confirmed": "Confirmed", "assumed": "Assumed", "to_confirm": "To confirm"}
    labels = {"floors_above_grade": "Floors above grade", "climate_zone": "Climate zone", "heating_source": "Heating source", "lighting_building_type": "Building type"}
    st = {"confirmed": "Confirmed", "assumed": "Assumed", "to_confirm": "To confirm"}
    facts = demo["state"]["facts"]
    cnt = {k: sum(1 for f in facts.values() if (f["state"] if f.get("value") not in ("", None) else "to_confirm") == k) for k in st}
    opn = cnt["assumed"] + cnt["to_confirm"]
    s5h = (f'<div class="spec-sum"><b>{opn}</b><span>of {len(facts)} values<br>still need a person</span><div><p class="mixb">'
           + "".join(f'<i class="{k}" style="flex:{v} 0 8px"></i>' for k, v in cnt.items() if v) + '</p><p class="leg">'
           + "".join(f'<span class="{k}">{v} {lab.lower()}</span>' for (k, v), lab in zip(cnt.items(), ("Confirmed, with a source", "Assumed for now", "To confirm"))) + "</p></div></div>")
    s5 = '<div class="spec-form">' + "".join(
        f'<div class="{facts[k]["state"]}"><b>{labels[k]}</b><i class="in">{e(str(facts[k]["value"]))}</i><span class="seg">' + "".join(f'<u class="{"on " + sk if facts[k]["state"] == sk else ""}">{sv}</u>' for sk, sv in st.items())
        + f'</span><i class="in src{"" if facts[k]["source"] else " none"}">{e(facts[k]["source"]) or "Source: drawing, sheet, clause…"}</i></div>'
        for k in ("lighting_building_type", "heating_source", "climate_zone", "floors_above_grade") if k in facts) + "</div>"
    s5 = s5h + s5 + '<p class="spec-flag">Every result that uses an open value says so: “Rests on ' + str(len(pay["assumed"])) + ' values not yet confirmed”.</p>'
    s1 += '<p class="spec-sub">Where to fix it, in the tool you use</p>' + s3
    rows = [("The cause, not the symptom", "Which room, which coil, with the numbers behind it, the section it rests on, and where to change it in your tool.", "enfilade  ·  Diagnosis", s1),
            ("Counted the way the standard counts", "One run gives five different counts of unmet hours. All five are shown; the one the standard means is the one judged.", "enfilade  ·  Evidence", s2),
            ("The workbook you hand in", "Every figure for the rating system's calculator, each with how it was obtained, in an Excel workbook with a sign-off sheet.", "submittal.xlsx", s4),
            ("No invented numbers", "What the models cannot tell is asked for once, with its source. You see at a glance how many are still open.", "enfilade  ·  Project facts", s5)]
    return "".join(f'<div class="pv-ev"><div><h3>{e(h)}</h3><p>{e(t)}</p></div><div class="spec"><div class="spec-bar"><i></i><i></i><i></i><span>{e(w)}</span></div><div class="spec-in">{sp}</div></div></div>' for h, t, w, sp in rows)


_PV_IC = {
    "browser": '<rect x="3" y="5" width="18" height="14" rx="1.5"/><path d="M3 9.5h18M6 7.3h.01M8.6 7.3h.01"/>',
    "file": '<path d="M7 3h7l4 4v14H7zM14 3v4h4M11 12.5 9.3 14.3 11 16M14 12.5l1.7 1.8L14 16"/>',
    "folder": '<path d="M3 7a1 1 0 0 1 1-1h5l2 2h9a1 1 0 0 1 1 1v9a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z"/>',
    "nonet": '<circle cx="12" cy="12" r="8.5"/><ellipse cx="12" cy="12" rx="3.6" ry="8.5"/><path d="M3.5 12h17"/><path class="x" d="M4 4l16 16"/>',
    "local": '<path d="M4 5h16v11H4zM9 20h6M12 16v4"/><path d="M10 11.2l1.5 1.5 3-3.2"/>',
    "code": '<path d="M8.5 7.5 4 12l4.5 4.5M15.5 7.5 20 12l-4.5 4.5M13.3 5.5l-2.6 13"/>',
    "eye": '<path d="M2.5 12s3.5-6 9.5-6 9.5 6 9.5 6-3.5 6-9.5 6-9.5-6-9.5-6z"/><circle cx="12" cy="12" r="2.6"/>',
    "down": '<path d="M12 4v11M7.5 10.5 12 15l4.5-4.5M5 19.5h14"/>',
    "start": '<path d="M6.5 4.5 18 11l-5 1.4-2 5.1zM4 3l1 1.6M9.5 2.5 9.2 4.3M2.8 8l1.8.3"/>',
}


def _pv_ic(name):
    return (f'<svg class="pv-ic" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" '
            f'stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{_PV_IC[name]}</svg>')


def enfilade_page():
    title = "enfilade: the program drafts, you approve"
    desc = ("enfilade by Ray Shi drafts the review and the submittal figures of a LEED or ASHRAE 90.1 Appendix G energy "
            "model from finished EnergyPlus runs, each figure with its source, for the engineer to approve. Free, "
            "open source, and it runs on your own computer.")
    page = head(f"{title} | Ray Shi", desc, "/enfilade/", "/assets/enfilade/og.png", brand=True)
    way, demo = _pv_data()
    total, ready, way_html = _pv_way(way)
    steps = [("down", "Download and unzip", f'One small folder. No installer and no administrator rights. <a href="{PV_DOWNLOAD}">Download enfilade.zip</a>'),
             ("start", "Double-click Start enfilade", "It opens in your browser. It needs Python 3.9 or later, and finds the one that comes with Ladybug Tools or Rhino 8 if you have no other."),
             ("folder", "Choose your results folders", "The proposed run and its baseline runs, wherever they already are. OpenStudio, DesignBuilder, Honeybee and plain EnergyPlus all work.")]
    it = [("local", "Local only", "Served on 127.0.0.1 with a key generated at each start. It makes no outbound connection."),
          ("file", "Only Python needed", "One file of plain Python with no third-party packages. It needs Python 3.9 or later, which Ladybug Tools and Rhino 8 already bring; nothing else is installed."),
          ("code", "Readable source", "Every line is on GitHub under AGPL-3.0. A commercial licence is available for closed-source use."),
          ("eye", "Your files are only read", "Models and results stay where they are. Reports are written next to them.")]
    page += f"""
<body class="project pv">
<link rel="stylesheet" href="/enfilade/figures.css?v={VERSION}">
{nav()}
<main id="main">
<article>
  <header class="container p-head">
    <p class="crumb"><a href="/#enfilade">Ray Shi</a><span aria-hidden="true">/</span>Ventures<span aria-hidden="true">/</span>enfilade</p>
    <h1 class="pv-brand"><img src="/assets/enfilade/enfilade-lockup-display-on-dark.svg" alt="enfilade" width="781" height="170"></h1>
    <p class="pv-byline">by Ray Shi</p>
    <p class="pv-tag">The program drafts. You approve.</p>
    <p class="p-sum">enfilade is an AI agent I build for LEED and ASHRAE 90.1 Appendix G energy models. Point it at a project's drawing folder and it reads the drawings, builds and runs the models, fills in the LEED calculator and drafts the reply to every review comment. Every number traces back to its source, every step can go out to your own software and come back, and the engineer approves. The part you can download today checks your finished EnergyPlus runs: the findings a reviewer would raise, a corrected baseline file where the standard leaves one answer, and the figures to submit. The rest of the lifecycle is the prototype below, marked as planned.</p>
    <p class="pv-name"><b>enfilade</b>, noun, architecture: a row of rooms whose doors line up, so that from the first you can see through to the last.</p>
    <div class="hero-cta">
      <a class="btn btn-primary" href="{PV_DOWNLOAD}" data-os data-goatcounter-click="enfilade-download">Download enfilade</a>
      <a class="btn" href="#start">How to start</a>
      <a class="btn" href="https://github.com/{ENFILADE_REPO}">Source on GitHub {ICON_OUT}</a>
    </div>
    <p class="pv-by">Free and open source. Runs on your own computer; nothing is uploaded.</p>
    <p class="pv-live">The whole life of a model, from the drawing folder to the review reply. Watch it, then try it.</p>
    {enfilade_demo(eager=True, live=True)}
  </header>

  <section class="container pv-sec" id="path">
    <div class="pv-top"><h2 class="pv-h2">Nine stations, and what each one guards against</h2>
    <p class="pv-lede"><b>{total}</b> things that go wrong on real LEED and Appendix G projects, and what enfilade does about each one. <b>{ready}</b> work today. The rest are planned and built in the open.</p></div>
    {way_html}
  </section>

  <section class="container pv-sec" id="try-sec">
    <div class="pv-top"><h2 class="pv-h2">Now try the whole thing</h2>
    <p class="pv-lede">The prototype runs right here, on a sample 45-storey office tower. Every number in it is invented.</p></div>
    {_pv_try()}
  </section>

  <section class="container pv-sec" id="get">
    <div class="pv-top"><h2 class="pv-h2">What you get back</h2>
    <p class="pv-lede">Every panel here is the program's real output for the sample office above, not a mock-up.</p></div>
    <div class="pv-evs">{_pv_specimens(demo)}</div>
  </section>

  <section class="container pv-sec" id="it">
    <div class="pv-top"><h2 class="pv-h2">Built to pass an IT review</h2>
    <p class="pv-lede">Project files are confidential and office computers are locked down. So it needs only a Python that is already there, and nothing is sent.</p></div>
    <div class="pv-net" role="img" aria-label="Your browser talks to enfilade on your own computer; enfilade only reads your results folders; no connection is made to the internet.">
      <div class="pv-box"><span class="pv-box-l">Your computer</span>
        <div class="pv-node">{_pv_ic("browser")}<b>Your browser</b><small>the interface</small></div>
        <div class="pv-link"><small>127.0.0.1, new key at each start</small></div>
        <div class="pv-node on">{_pv_ic("file")}<b>enfilade</b><small>one Python file</small></div>
        <div class="pv-link"><small>reads only</small></div>
        <div class="pv-node">{_pv_ic("folder")}<b>Your results folders</b><small>stay where they are</small></div>
      </div>
      <div class="pv-cut"><small>no connection is made</small></div>
      <div class="pv-node off">{_pv_ic("nonet")}<b>Internet</b><small>no account, no upload</small></div>
    </div>
    <div class="pv-four">{"".join(f"<div>{_pv_ic(i)}<b>{e(a)}</b><span>{e(b)}</span></div>" for i, a, b in it)}</div>
  </section>

  <section class="container pv-sec pv-end" id="start">
    <div class="pv-top"><h2 class="pv-h2" id="download">Run it on a model you have already finished</h2>
    <p class="pv-lede">Three steps, a few minutes, starting with the part that works today. It supports your judgement; it does not certify a model. <a href="/tools/enfilade/">The checking step alone also runs in the browser.</a></p></div>
    <div class="pv-cols">{"".join(f'<div><span class="pv-n">{_pv_ic(n)}<b>{i}</b></span><h3>{e(h)}</h3><p>{t}</p></div>' for i, (n, h, t) in enumerate(steps, 1))}</div>
    <div class="hero-cta" style="margin-top:2.5rem">
      <a class="btn btn-primary" href="{PV_DOWNLOAD}" data-os data-goatcounter-click="enfilade-download">Download enfilade</a>
      <a class="btn" href="https://github.com/{ENFILADE_REPO}/issues/new/choose">Report a problem {ICON_OUT}</a>
      <a class="btn" href="https://github.com/{ENFILADE_REPO}/blob/main/CONTRIBUTING.md">Contribute {ICON_OUT}</a>
    </div>
  </section>
</article>
</main>
{footer()}
{PV_OS}
</body>
</html>"""
    out = ROOT / "enfilade"
    out.mkdir(exist_ok=True)
    (out / "index.html").write_text(page, encoding="utf-8")


def tool_page():
    b = enfilade_bundle()
    ver = lambda f: _short_hash((TOOL_DIR / f).read_bytes())
    base = "/tools/enfilade/"
    title = "Check an EnergyPlus model for LEED, in the browser"
    desc = ("Check EnergyPlus proposed and Appendix G baseline runs the way a LEED reviewer would, before you submit. "
            "Runs in your browser: your model files are never uploaded.")
    inline = "document.documentElement.classList.add('js');setTimeout(function(){var h=document.querySelector('.hero');h&&h.classList.add('is-ready')},3000)"
    sha = __import__("base64").b64encode(__import__("hashlib").sha256(inline.encode()).digest()).decode()
    csp = ("default-src 'self'; script-src 'self' 'wasm-unsafe-eval' 'sha256-" + sha + "'; "
           "style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; font-src 'self'; connect-src 'self'; "
           "worker-src 'self'; frame-src 'self' blob: data:; form-action 'none'; base-uri 'none'; object-src 'none'")
    extra = (f'<meta http-equiv="Content-Security-Policy" content="{csp}">\n'
             f'<link rel="stylesheet" href="{base}tool.css?v={ver("tool.css")}">\n')
    facts = [("Runs in", "Your browser, offline once loaded"), ("Reads", ".sql, .err and .idf of each run"),
             ("Standard", "ASHRAE 90.1-2010 / 2016 App. G"), ("Status", f"Beta, v{b['version']}")]
    checks = [
        ("Unmet load hours", "Proposed and every baseline against the 300-hour limit, counted from the timestep data, with the zones and hours that drive it."),
        ("Simulation health", "Severe errors, warnings that change results, and a plain-language fix for each common .err message."),
        ("Baseline and proposed match", "Schedules, internal loads, outdoor air, infiltration, areas, design days and weather file that must be the same in both."),
        ("Baseline rules", "System type, fan power, efficiencies, envelope, window-to-wall ratio and the four rotations, for 90.1-2010 and 2016."),
    ]
    check_html = "".join(f"<li><h3>{e(h)}</h3><p>{e(t)}</p></li>" for h, t in checks)
    radio = lambda name, opts, cur: "".join(
        f'<label class="pr-opt"><input type="radio" name="{name}" value="{v}"{" checked" if v == cur else ""}><span>{e(l)}</span></label>' for v, l in opts)
    page = head(f"{title} | Ray Shi", desc, base, "/assets/enfilade/og.png", extra, brand=True)
    page += f"""
<body class="project tool">
{nav()}
<main id="main">
<article>
  <header class="container p-head">
    <p class="crumb"><a href="/#ventures">Ventures</a><span aria-hidden="true">/</span>Building energy</p>
    <h1 class="p-title">Check an EnergyPlus model for LEED, <span class="nw">in the browser</span></h1>
    <p class="p-sum">Find the review comments before the reviewer does. Drop in your proposed and baseline EnergyPlus runs and get the issues a LEED energy reviewer is likely to flag, each with its evidence and a fix.</p>
    {facts_block(facts)}
    <p class="p-sum">This is one part of enfilade, a tool for LEED energy models. <a href="/enfilade/">Try the interface and download it.</a></p>
  </header>

  <section class="container pr" id="pr-app" aria-label="Checker"
    data-bundle="{base}{b['bundle']}" data-version="{e(b['version'])}" data-worker="{base}worker.js?v={ver('worker.js')}"
    data-repo="{ENFILADE_REPO}" data-email="{e(SITE['email'])}">
    <p class="pr-privacy"><strong>Your files stay on your computer.</strong> They are read inside this browser tab and never uploaded; the page loads only its own code from this site and makes no other connection. Close the tab and everything is gone.</p>

    <ol class="pr-steps">
      <li class="pr-step">
        <p class="pr-n">01</p>
        <div class="pr-body">
          <h2>Proposed run</h2>
          <p class="pr-help">The EnergyPlus output folder of the proposed model: the one with <code>eplusout.sql</code> and <code>eplusout.err</code> (OpenStudio: the <code>run</code> folder). Include <code>in.idf</code> for the checks that read inputs.</p>
          <div class="pr-zone" data-zone="proposed">
            <p>Drop the folder here, or</p>
            <label class="btn">Choose folder<input type="file" webkitdirectory multiple hidden></label>
            <label class="btn">Choose files<input type="file" multiple accept=".sql,.err,.idf,.expidf" hidden></label>
          </div>
          <p class="pr-note" data-note="proposed" role="status" hidden></p>
          <ul class="pr-runs" data-list="proposed"></ul>
        </div>
      </li>
      <li class="pr-step">
        <p class="pr-n">02</p>
        <div class="pr-body">
          <h2>Baseline runs</h2>
          <p class="pr-help">One folder per orientation (0°, 90°, 180°, 270°). Drop them together, or choose the parent folder that holds them. Rotations are read from the results.</p>
          <div class="pr-zone" data-zone="baselines">
            <p>Drop the folders here, or</p>
            <label class="btn">Choose folder<input type="file" webkitdirectory multiple hidden></label>
            <label class="btn">Choose files<input type="file" multiple accept=".sql,.err,.idf,.expidf" hidden></label>
          </div>
          <p class="pr-note" data-note="baselines" role="status" hidden></p>
          <ul class="pr-runs" data-list="baselines"></ul>
        </div>
      </li>
      <li class="pr-step">
        <p class="pr-n">03</p>
        <div class="pr-body">
          <h2>Project facts</h2>
          <p class="pr-help">What the models alone can't tell. Leave a field empty if you're not sure: the checks that need it are marked for review instead of failing.</p>
          <form id="pr-form" class="pr-form" onsubmit="return false">
            <label class="pr-field pr-field--wide"><span>Project name <em>(only shown in your report)</em></span><input name="name" type="text" autocomplete="off" placeholder="Untitled project"></label>
            <fieldset class="pr-field pr-field--wide"><legend>Standard</legend>{radio("edition", [("2010", "90.1-2010 (LEED v4)"), ("2016", "90.1-2016 (LEED v4.1)")], "2010")}</fieldset>
            <label class="pr-field"><span>Building type</span><select name="building_type"><option value="">Not sure</option><option value="nonresidential">Nonresidential</option><option value="residential">Residential</option><option value="retail">Retail</option><option value="public_assembly">Public assembly</option><option value="hospital">Hospital</option><option value="heated_only_storage">Heated-only storage</option></select></label>
            <label class="pr-field"><span>Floors above grade</span><input name="floors" type="number" min="1" max="200" inputmode="numeric" placeholder="e.g. 12"></label>
            <label class="pr-field" data-ed="2010"><span>Proposed heating source</span><select name="heating_source"><option value="">Not sure</option><option value="fossil">Fossil fuel, hybrid or purchased heat</option><option value="electric">Electric</option></select></label>
            <label class="pr-field" data-ed="2016" hidden><span>Climate zone (ASHRAE 169)</span><input name="climate_zone" type="text" maxlength="3" placeholder="e.g. 1A, 2A, 4C" autocomplete="off"></label>
            <label class="pr-check pr-field--wide"><input type="checkbox" name="rotation_exception"><span>Orientation is fixed by the site and the rating authority has accepted one baseline instead of four</span></label>
          </form>
        </div>
      </li>
    </ol>

    <div class="pr-go">
      <button class="btn btn-primary" id="pr-go" type="button" disabled>Check the runs</button>
      <p class="pr-hint" id="pr-hint"></p>
      <p class="pr-status" id="pr-status" role="status" aria-live="polite"></p>
    </div>

    <section class="pr-result" id="pr-result" hidden aria-labelledby="pr-result-title">
      <div class="pr-result-head">
        <h2 id="pr-result-title">Report</h2>
        <dl class="pr-counts" id="pr-counts"></dl>
        <p class="pr-meta" id="pr-meta"></p>
        <div class="pr-actions">
          <button class="btn" id="pr-dl-html" type="button">Download report {ICON_DOWN}</button>
          <button class="btn" id="pr-dl-json" type="button">Download JSON {ICON_DOWN}</button>
        </div>
      </div>
      <iframe class="pr-frame" id="pr-frame" title="enfilade report" sandbox="allow-same-origin allow-popups allow-popups-to-escape-sandbox"></iframe>
      <div class="pr-feedback">
        <h3>Wrong, missing or unclear?</h3>
        <p>Tell me which rule got it wrong, or what a reviewer flagged that this missed. Both links open a prefilled note with only the rule ids and counts, no file contents or project name, and you can edit it before sending.</p>
        <div class="pr-actions">
          <a class="btn btn-primary" id="pr-fb-gh" href="https://github.com/{ENFILADE_REPO}/issues/new" rel="noopener" target="_blank">Open a GitHub issue {ICON_OUT}</a>
          <a class="btn" id="pr-fb-mail" href="mailto:{e(SITE['email'])}">Email Ray</a>
        </div>
      </div>
    </section>
  </section>

  <div class="container p-body pr-about">
    <aside class="p-high"><h2>Links</h2><ul>
      <li><a href="{base}sample-report.html">Sample report</a> from a test building with planted mistakes</li>
      <li><a href="https://github.com/{ENFILADE_REPO}">Source code and command-line version</a></li>
      <li><a href="https://github.com/{ENFILADE_REPO}/blob/main/docs/RULES.md">Every rule and its reference</a></li>
    </ul></aside>
    <div class="prose">
      <h3>What it checks</h3>
      <ul class="pr-checks">{check_html}</ul>
      <h3>What it doesn't do</h3>
      <p>It reads results you have already simulated; it does not run EnergyPlus (the command-line version can). It covers the checks that can be made from the outputs and the IDF, not drawings or the energy cost budget, and it can be wrong: treat a FAIL as a strong hint and a REVIEW as something to look at, and keep your own judgement.</p>
      <h3>Where the rules come from</h3>
      <p>ASHRAE 90.1-2010 and 2016 Appendix G as used by LEED v4 and v4.1, and the review comments energy modellers keep receiving. Each rule was tested by planting the mistake in a model and confirming it is caught, with no false alarms on the clean models; the scorecards are in the repository.</p>
      <p class="pr-small">enfilade <span id="pr-version"></span>. Python runs in the browser through <a href="https://pyodide.org">Pyodide</a> (MPL-2.0), served from this site.</p>
    </div>
  </div>
</article>
</main>
{footer()}
<script src="/assets/site.js?v={VERSION}" defer></script>
<script src="{base}app.js?v={ver('app.js')}" defer></script>
</body></html>"""
    (TOOL_DIR / "index.html").write_text(page)


# ---- writing ------------------------------------------------------------------------------
def inline(t):
    """Escape, then allow `code` spans and [label](url) links."""
    t = e(t)
    t = re.sub(r"`([^`]+)`", r"<code>\1</code>", t)
    return re.sub(r"\[([^\]]+)\]\((https?://[^)\s]+|/[^)\s]*)\)", r'<a href="\2">\1</a>', t)


def fmt_date(d):
    import datetime
    return datetime.date.fromisoformat(d).strftime("%-d %B %Y")


def read_min(p):
    words = 0
    for blk in p["body"]:
        for x in blk[1:]:
            if isinstance(x, str): words += len(x.split())
            elif isinstance(x, list): words += sum(len(str(y).split()) for y in x)
    return max(1, round(words / 230))


def post_body(p):
    out, toc = "", []
    for blk in p["body"]:
        k = blk[0]
        if k == "p": out += f"<p>{inline(blk[1])}</p>"
        elif k == "h2":
            hid = re.sub(r"[^a-z0-9]+", "-", blk[1].lower()).strip("-")
            toc.append((hid, blk[1])); out += f'<h2 id="{hid}">{e(blk[1])}</h2>'
        elif k == "ul": out += "<ul>" + "".join(f"<li>{inline(x)}</li>" for x in blk[1]) + "</ul>"
        elif k == "diff": out += diff_block(blk[1], blk[2], blk[3])
        elif k == "code": out += code_block(blk[1], blk[2])
        elif k == "bench": out += f'<div class="viz-wrap">{bench(compact=True)}</div>'
        elif k == "note": out += f'<p class="post-note">{inline(blk[1])}</p>'
        elif k == "table":
            hd = "".join(f'<th scope="col">{e(x)}</th>' for x in blk[1])
            rows = "".join("<tr>" + f'<th scope="row">{e(r[0])}</th>' + "".join(f"<td>{e(c)}</td>" for c in r[1:]) + "</tr>" for r in blk[2])
            out += f'<figure class="results"><figcaption>{e(blk[3])}</figcaption><div class="tbl"><table><thead><tr>{hd}</tr></thead><tbody>{rows}</tbody></table></div></figure>'
    return out, toc


def post_ld(p):
    url = f"{SITE['url']}/writing/{p['slug']}/"
    data = {"@context": "https://schema.org", "@type": "BlogPosting", "headline": p["title"], "description": p["dek"],
            "datePublished": p["date"], "dateModified": p.get("updated", p["date"]), "url": url, "mainEntityOfPage": url,
            "author": {"@type": "Person", "@id": PERSON_ID, "name": "Ray Shi", "url": SITE["url"] + "/"},
            "keywords": ", ".join(p["tags"]), "image": SITE["url"] + f"/assets/og/{p.get('project', 'home')}.jpg"}
    return f'<script type="application/ld+json">{json.dumps(data)}</script>\n'


def post_page(p):
    body, toc = post_body(p)
    proj = next((x for x in PROJECTS if x["slug"] == p.get("project")), None)
    og = f"/assets/og/{proj['slug']}.jpg" if proj else "/assets/og/home.jpg"
    extra = post_ld(p) + '<meta property="article:published_time" content="' + p["date"] + '">\n' + ('<meta name="robots" content="noindex">\n' if p.get("draft") else "")
    page = head(f"{p['title']} | Ray Shi", p["dek"], f"/writing/{p['slug']}/", og, extra)
    toc_html = "".join(f'<li><a href="#{a}">{e(t)}</a></li>' for a, t in toc)
    related = f'<p class="post-rel">Project: <a href="/work/{proj["slug"]}/">{e(proj["title"])}</a></p>' if proj else ""
    page += f"""
<body class="project post">
{nav("Writing")}
<main id="main">
<article>
  <header class="container p-head">
    <p class="crumb"><a href="/writing/">Writing</a><span aria-hidden="true">/</span><time datetime="{p['date']}">{fmt_date(p['date'])}</time><span aria-hidden="true">/</span>{read_min(p)} min read</p>
    <h1 class="p-title">{e(p['title'])}</h1>
    <p class="p-sum">{e(p['dek'])}</p>
    {stack(", ".join(p['tags']))}
  </header>
  <div class="container case">
    <nav class="case-toc" aria-label="On this page"><p>On this page</p><ol>{toc_html}</ol></nav>
    <div class="case-main post-body">{body}{related}</div>
  </div>
</article>
</main>
{contact_block()}
{footer()}
<script src="/assets/site.js?v={VERSION}" defer></script>
</body></html>"""
    d = ROOT / "writing" / p["slug"]
    d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(page)


def post_card(p, n):
    return f"""<li class="wr"><a href="/writing/{p['slug']}/">
  <p class="wr-meta"><span class="idx"><b>{n:02d}</b></span><time datetime="{p['date']}">{fmt_date(p['date'])}</time><span>{read_min(p)} min</span></p>
  <h3>{e(p['title'])}</h3><p class="wr-dek">{e(p['dek'])}</p><span class="ex-more">Read {ICON_OUT}</span></a></li>"""


def writing_home():
    if not LIVE_POSTS:
        return ""
    items = "".join(post_card(p, i) for i, p in enumerate(LIVE_POSTS[:3], 1))
    return f"""<section class="section container writing" id="writing" aria-labelledby="writing-title">
  {sec_head("01.4", "Writing", "writing-title", "Notes from the work.", "Case studies with the numbers, the code and what I would change.", '<a class="btn sec-link" href="/writing/">All writing</a>')}
  <ol class="wr-list">{items}</ol>
</section>
"""


def writing_index():
    if not LIVE_POSTS:
        return
    items = "".join(post_card(p, i) for i, p in enumerate(LIVE_POSTS, 1))
    page = head("Writing | Ray Shi", "Case studies and notes on data pipelines, machine learning and spatial data by Ray Shi.", "/writing/", "/assets/og/home.jpg")
    page += f"""
<body class="project">
{nav("Writing")}
<main id="main" class="container">
  <header class="p-head"><h1 class="p-title">Writing</h1><p class="p-sum">Case studies and notes from the work: what I built, what it measured, and what I would change. Subscribe with the <a href="/feed.xml">Atom feed</a>.</p></header>
  <ol class="wr-list">{items}</ol>
</main>
{contact_block()}
{footer()}
<script src="/assets/site.js?v={VERSION}" defer></script>
</body></html>"""
    d = ROOT / "writing"
    d.mkdir(parents=True, exist_ok=True)
    (d / "index.html").write_text(page)
    for p in LIVE_POSTS:
        post_page(p)
    ents = ""
    for p in LIVE_POSTS:
        url = f"{SITE['url']}/writing/{p['slug']}/"
        ents += f"""<entry><title>{e(p['title'])}</title><link href="{url}"/><id>{url}</id><published>{p['date']}T00:00:00Z</published><updated>{p.get('updated', p['date'])}T00:00:00Z</updated><summary>{e(p['dek'])}</summary></entry>"""
    (ROOT / "feed.xml").write_text(f"""<?xml version="1.0" encoding="utf-8"?><feed xmlns="http://www.w3.org/2005/Atom"><title>Ray Shi, writing</title><link href="{SITE['url']}/writing/"/><link rel="self" href="{SITE['url']}/feed.xml"/><id>{SITE['url']}/writing/</id><updated>{LIVE_POSTS[0].get('updated', LIVE_POSTS[0]['date'])}T00:00:00Z</updated><author><name>Ray Shi</name><uri>{SITE['url']}/</uri></author>{ents}</feed>""")


def moved_pages():
    """The tool was first published as prereview; its old addresses lead to the new ones."""
    for old, new in (("prereview", "/enfilade/"), ("prereview/demo", "/enfilade/demo/"), ("tools/eplus-prereview", "/tools/enfilade/")):
        d = Path(__file__).parent / old; d.mkdir(parents=True, exist_ok=True)
        (d / "index.html").write_text(
            f'<!doctype html><html lang="en"><head><meta charset="utf-8"><title>Moved to enfilade</title>'
            f'<link rel="canonical" href="{SITE["url"]}{new}"><meta name="robots" content="noindex">'
            f'<meta http-equiv="refresh" content="0; url={new}"></head>'
            f'<body><p>This page moved. <a href="{new}">Continue to enfilade</a>.</p></body></html>\n', encoding="utf-8")


if __name__ == "__main__":
    home()
    for i, p in enumerate(PROJECTS):
        project_page(i, p)
    cv_page()
    tool_page()
    enfilade_page()
    writing_index()
    extras()
    moved_pages()
    print("built", len(PROJECTS), "projects")
