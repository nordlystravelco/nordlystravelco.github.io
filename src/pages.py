# -*- coding: utf-8 -*-
"""Page bodies. Each function returns a page dict consumed by build.py.
Use {root} for links to other pages — it is replaced with the right relative prefix."""
from content import (SITE, DESTINATIONS, PACKAGES, ARTICLES, FAQ, STORIES, REELS, STRATEGY, MANIFESTO,
                     VALUES, RESPONSIBLE, SEASONS, ADDONS, ACCOMMODATION)
from layout import esc, img, video, px, I, share_button

D = {d["slug"]: d for d in DESTINATIONS}
PK = {p["slug"]: p for p in PACKAGES}


def eur(n):
    return "€{:,}".format(n)


def lines(*parts):
    return "".join(f'<span class="ln"><span>{p}</span></span>' for p in parts)


def page_hero(photo, kicker, title_lines, sub="", ctas="", short=True, video_key=None, alt=""):
    media = video(video_key, poster=photo) if video_key else img(photo, alt or kicker, eager=True)
    return f"""<section class="hero{' hero--short' if short else ''}">
  <div class="hero__media">{media}</div>
  <div class="hero__content wrap">
    <p class="hero__kicker fade-up">{kicker}</p>
    <h1 class="display-2 lines" style="margin-top:16px;max-width:16ch">{lines(*title_lines)}</h1>
    {f'<p class="hero__sub fade-up">{sub}</p>' if sub else ''}
    {f'<div class="hero__ctas row fade-up">{ctas}</div>' if ctas else ''}
  </div>
</section>"""


def stops_text(stops):
    return " · ".join(D[s]["name"] for s in stops)


def total_km(p, plan="a"):
    t = 0
    for d in p["days"]:
        t += (d.get(plan) or d["a"])["km"]
    return t


# ---------------------------------------------------------------- components
def review_cards(reviews, dark=False):
    cards = "".join(
        f'<figure class="review" data-reveal style="--d:{i * .1:.1f}s"><span class="tag">Sample review</span>'
        f'<blockquote>“{esc(r["text"])}”</blockquote><cite>{esc(r["who"])}</cite></figure>'
        for i, r in enumerate(reviews))
    return cards


def article_card(a, big=False):
    return f"""<a class="article-card" href="{{root}}journal/{a['slug']}/" data-reveal>
  <div class="media hover-zoom">{img(a['photo'], a['title'], sizes='(max-width:800px) 100vw, 33vw', widths=(640, 1024, 1600))}</div>
  <p class="eyebrow">{a['kicker']} · {a['read']} min read</p>
  <h3>{esc(a['title'])}</h3>
</a>"""


def route_shell(fixed=None, picker=True, height="100svh", h1=None, embed=True):
    """Explorer UI: 3D map + control panel + destination panel. Logic in assets/js/route-ui.js."""
    attrs = f' data-route-fixed="{fixed}"' if fixed else ""
    title = f'<h1 class="sr-only">{h1}</h1>' if h1 else ""
    return f"""<section class="explore{' explore--embed' if embed else ''}" style="height:{height}" data-explorer{attrs} data-picker="{'1' if picker else '0'}" aria-label="Interactive 3D map of Iceland">
  {title}
  <div class="map3d" data-map3d><div class="map3d__loading">Loading 3D Iceland…</div></div>
  <div class="ctrl-panel" data-route-ui></div>
  <aside class="dest-panel glass" data-dest-panel aria-hidden="true" tabindex="-1"></aside>
</section>"""


def pkg_price_block(p):
    return f'<p class="price"><small>Proposed price · per person</small>from {eur(p["from"])}</p>'


# ---------------------------------------------------------------- HOME
def home():
    rail = "".join(
        f"""<a class="dest-card" href="{{root}}destinations/{d['slug']}/">
  {img(d['photo'], d['name'] + ', Iceland', sizes='(max-width:700px) 80vw, 30vw', widths=(640, 1024))}
  <div class="dest-card__txt"><p class="dest-card__n">{i + 1:02d} — {d['region']}</p><h3 class="dest-card__name">{d['name']}</h3><p class="dest-card__more">{esc(d['short'])}</p></div>
</a>""" for i, d in enumerate(DESTINATIONS))

    routes = "".join(
        f"""<a class="route-row" href="{{root}}journeys/{p['slug']}/" data-reveal>
  <span class="route-row__n">{i + 1:02d}</span>
  <div><h3 class="route-row__name">{p['short_name']}</h3><p class="muted" style="margin:8px 0 0">{p['tagline']}</p></div>
  <p class="route-row__stops">{stops_text(p['stops_a'])}<br><span style="opacity:.7">{p['variants'][0]['days']}–{p['variants'][-1]['days']} days · ~{total_km(p):,} km (Plan A) · Illustrative route</span></p>
  <span class="link">View route</span>
  <div class="route-row__img">{img(p['photo'], p['name'], sizes='240px', widths=(640,))}</div>
</a>""" for i, p in enumerate(PACKAGES))

    sig = PK["weather-switch-adventure"]
    others = [PK["south-coast-escape"], PK["northern-lights-retreat"]]

    def tile(p):
        chips = "".join(f'<span class="chip">{v["label"]}</span>' for v in p["variants"])
        return f"""<article class="pkg-tile" data-tilt data-reveal>
  <a class="media hover-zoom" href="{{root}}journeys/{p['slug']}/" tabindex="-1" aria-hidden="true"><span class="label-chip">Concept package</span>{img(p['photo'], p['name'], sizes='(max-width:900px) 100vw, 50vw', widths=(640, 1024, 1600))}</a>
  <div class="pkg-tile__txt">
    <p class="eyebrow">{p['category']}</p>
    <h3 class="h3"><a href="{{root}}journeys/{p['slug']}/">{p['name']}</a></h3>
    <p class="muted" style="margin:0">{esc(p['description'])}</p>
    <div class="chips">{chips}</div>
    <div class="row between" style="margin-top:auto;padding-top:14px">{pkg_price_block(p)}<a class="btn btn--dark" href="{{root}}journeys/{p['slug']}/">Discover</a></div>
  </div>
</article>"""

    bubbles = "".join(
        f'<button class="story-bubble" type="button" data-story="{s["id"]}"><span class="story-bubble__ring">{img(s["cover"], s["title"] + " story", sizes="84px", widths=(320,))}</span>{s["title"]}</button>'
        for s in STORIES)
    reels = "".join(reel_card(r, i) for i, r in enumerate(REELS[:7]))

    mosaic_items = [("m1", "jokulsarlon2", "Jökulsárlón"), ("m2", "kirkjufell2", "Kirkjufell"), ("m3", "puffin", "Atlantic puffin"),
                    ("m4", "reynisfjara2", "Reynisfjara basalt"), ("m5", "road2", "The road north")]
    mosaic = "".join(
        f'<figure class="{c}" data-reveal style="margin:0;--d:{i * .08:.2f}s"><button type="button" data-lightbox="{px(k, 2200)}" data-cap="{cap}" style="width:100%;height:100%" aria-label="Open photo: {cap}">{img(k, cap, sizes="(max-width:700px) 100vw, 60vw", widths=(640, 1024, 1600))}</button><figcaption>{cap}</figcaption></figure>'
        for i, (c, k, cap) in enumerate(mosaic_items))

    reviews = [PACKAGES[0]["reviews"][0], PACKAGES[1]["reviews"][0], PACKAGES[2]["reviews"][0]]
    resp = "".join(f'<div data-reveal><div><h3>{t}</h3><p>{d}</p></div></div>' for t, d in RESPONSIBLE)
    a0, a1, a2 = ARTICLES[0], ARTICLES[1], ARTICLES[4]

    body = f"""
<section class="hero" data-hero>
  <div class="hero__media">{video('hero', poster='jokulsarlon', attrs='data-hero-video aria-hidden="true"')}</div>
  <div class="hero__content wrap">
    <p class="hero__kicker fade-up">Nordlys Travel Co. — Iceland</p>
    <h1 class="display lines">{lines('Discover', 'Iceland beyond', 'the ordinary.')}</h1>
    <p class="hero__sub fade-up">Thoughtfully designed journeys, extraordinary landscapes and meaningful local experiences.</p>
    <div class="hero__ctas row fade-up"><a class="btn btn--light" href="{{root}}journeys/">Explore our journeys</a><a class="btn btn--ghost" href="{{root}}weather-switch/">Discover Weather-Switch</a></div>
  </div>
  <button class="icon-btn hero-toggle" type="button" data-video-toggle aria-label="Pause background video">{I['pause']}</button>
  <div class="scroll-cue" aria-hidden="true">Scroll</div>
</section>

<section class="section light" aria-labelledby="philo-h">
  <div class="wrap">
    <div class="split" style="align-items:start">
      <div class="sticky-pin">
        <p class="eyebrow">Our philosophy</p>
        <h2 id="philo-h" class="h2" style="margin-top:14px">More than a destination. <em class="i">A journey that adapts.</em></h2>
        <a class="link mt-2" href="{{root}}about/">Read our manifesto</a>
      </div>
      <p class="scrolltext" data-scrolltext>We believe travel is more than ticking places off a list. Nordlys journeys are thoughtfully planned, flexible by design and built around the people and traditions that make Iceland what it is. When the weather changes, your journey adapts — and every day leaves room for one local moment you'll remember long after you're home.</p>
    </div>
  </div>
</section>

<section class="section light" style="padding-top:0" aria-labelledby="dest-h">
  <div class="wrap row between" style="align-items:end;margin-bottom:36px">
    <div><p class="eyebrow">Ten chapters</p><h2 id="dest-h" class="h2" style="margin-top:12px">Featured destinations</h2></div>
    <div class="rail-ctrl"><button type="button" data-rail-prev aria-label="Previous destinations">{I['left']}</button><button type="button" data-rail-next aria-label="Next destinations">{I['right']}</button></div>
  </div>
  <div class="rail" data-rail>{rail}</div>
</section>

<section class="dark" aria-labelledby="map-h">
  <div class="wrap section--tight" style="padding-bottom:40px">
    <div class="split">
      <div><p class="eyebrow">Interactive 3D map</p><h2 id="map-h" class="h2" style="margin-top:12px">Explore Iceland,<br><em class="i">your way.</em></h2></div>
      <div><p class="lead">Every journey tells a different story. Explore the places, discover the moments and find your own route through Iceland.</p><a class="btn btn--light mt-2" href="{{root}}explore/">Start exploring</a></div>
    </div>
  </div>
  <div class="map3d" data-map3d data-mode="preview" data-route="weather-switch-adventure" style="height:min(82svh,820px)"><div class="map3d__loading">Loading 3D Iceland…</div></div>
</section>

<section class="section dark" style="padding-top:clamp(60px,8vw,110px)" aria-labelledby="routes-h">
  <div class="wrap">
    <p class="eyebrow">Featured routes</p>
    <h2 id="routes-h" class="h2" style="margin:12px 0 40px">Three ways to cross Iceland</h2>
    {routes}
  </div>
</section>

<section class="section light" id="weather-switch" aria-labelledby="ws-h">
  <div class="wrap split">
    <div class="ws-stage" data-ws-stage data-reveal="scale">
      {img('skogafoss2', 'Plan A: Skógafoss under clear skies', sizes='(max-width:900px) 100vw, 50vw', cls='a', widths=(640, 1024, 1600))}
      {img('kirkjufell', 'Plan B: Kirkjufell on the Snæfellsnes peninsula', sizes='(max-width:900px) 100vw, 50vw', cls='b', widths=(640, 1024, 1600))}
      <div class="rain"></div>
      <p class="ws-stage__cap" data-ws-cap><b>Plan A</b> — South Coast waterfalls in suitable weather and road conditions.</p>
    </div>
    <div class="stack-lg">
      <p class="eyebrow">The Weather-Switch Passport</p>
      <h2 id="ws-h" class="h2">The weather may change. <em class="i">Your sense of adventure doesn't.</em></h2>
      <div class="switch" data-switch role="group" aria-label="Choose plan">
        <span class="switch__thumb"></span>
        <button type="button" aria-pressed="true" data-plan="a">PLAN A</button>
        <button type="button" aria-pressed="false" data-plan="b">PLAN B</button>
      </div>
      <p class="lead" data-ws-text>Plan A is the preferred route in suitable conditions: Seljalandsfoss, Skógafoss and the black sand coast.</p>
      <div>
        <div class="tabs" role="tablist" aria-label="Weather-Switch elements">
          <button role="tab" aria-selected="true" data-tab="t1">Plan A / Plan B</button>
          <button role="tab" aria-selected="false" data-tab="t2">Local Moments</button>
          <button role="tab" aria-selected="false" data-tab="t3">Digital Passport</button>
        </div>
        <div class="tabpanel mt-1" role="tabpanel" data-panel="t1"><p class="muted">Two daily itinerary options based on weather, road conditions and traveller interests. Decisions follow official information, safety and local advice.</p></div>
        <div class="tabpanel mt-1" role="tabpanel" data-panel="t2" hidden><p class="muted">One cultural experience every day: local food, traditions, crafts and small businesses.</p></div>
        <div class="tabpanel mt-1" role="tabpanel" data-panel="t3" hidden><p class="muted">A digital travel journal concept to save memories, photos, places and stories from the journey.</p></div>
      </div>
      <a class="btn btn--dark" href="{{root}}weather-switch/">Discover Weather-Switch</a>
    </div>
  </div>
</section>

<section class="section paper" aria-labelledby="pkg-h">
  <div class="wrap">
    <div class="row between" style="align-items:end;margin-bottom:40px">
      <div><p class="eyebrow">Travel experiences</p><h2 id="pkg-h" class="h2" style="margin-top:12px">Our journeys</h2></div>
      <a class="link" href="{{root}}journeys/">Compare all journeys</a>
    </div>
    <article class="pkg-hero" data-reveal>
      <a class="media hover-zoom" href="{{root}}journeys/{sig['slug']}/" tabindex="-1" aria-hidden="true"><span class="label-chip">Signature · Concept package</span>{img(sig['photo'], sig['name'], sizes='(max-width:900px) 100vw, 60vw')}</a>
      <div class="pkg-hero__txt">
        <p class="eyebrow">{sig['category']}</p>
        <h3 class="display-2" style="font-size:clamp(2.4rem,4.4vw,4.4rem)"><a href="{{root}}journeys/{sig['slug']}/">{sig['name']}</a></h3>
        <p style="opacity:.8;margin:0">{esc(sig['description'])}</p>
        <div class="chips">{''.join(f'<span class="chip">{v["label"]} · {v["days"]} days</span>' for v in sig['variants'])}</div>
        <div class="row between" style="margin-top:12px">{pkg_price_block(sig)}<a class="btn btn--light" href="{{root}}journeys/{sig['slug']}/">Discover</a></div>
      </div>
    </article>
    <div class="pkg-pair">{tile(others[0])}{tile(others[1])}</div>
  </div>
</section>

<section class="section dark" aria-labelledby="social-h">
  <div class="wrap">
    <div class="split" style="align-items:end">
      <div><p class="eyebrow">{SITE['instagram']}</p><h2 id="social-h" class="h2" style="margin-top:12px">Watch Iceland<br><em class="i">come to life.</em></h2></div>
      <div><p class="lead">Stories, Reels and TikTok-style moments from the road. Tap a circle to open a Story.</p></div>
    </div>
    <div class="story-row mt-3" data-reveal>{bubbles}</div>
    <div class="reels reels--strip mt-2" data-reveal>{reels}</div>
    <div class="row between mt-2"><p class="tiny muted">Demonstration feed built for this website — not connected to a live Instagram or TikTok account.</p><a class="btn btn--light" href="{{root}}stories/">Follow our journey</a></div>
  </div>
</section>

<section class="zoomer light" data-zoomer aria-label="Photography">
  <div class="zoomer__sticky">
    <div class="zoomer__media">{img('diamond', 'Icebergs on Diamond Beach at sunrise', sizes='100vw')}</div>
    <div class="zoomer__txt"><div><p class="eyebrow" style="color:var(--ice)">Visual storytelling</p><p class="display-2" style="margin-top:14px">Every photograph<br>is a chapter.</p></div></div>
  </div>
</section>
<section class="section light" style="padding-top:clamp(40px,6vw,80px)" aria-labelledby="gal-h">
  <div class="wrap">
    <h2 id="gal-h" class="sr-only">Iceland travel photography</h2>
    <div class="mosaic">{mosaic}</div>
  </div>
</section>

<section class="section paper" aria-labelledby="rev-h">
  <div class="wrap">
    <div class="row between" style="align-items:end;margin-bottom:36px">
      <div><p class="eyebrow">What travellers could say</p><h2 id="rev-h" class="h2" style="margin-top:12px">Moments worth sharing</h2></div>
      <p class="sample-note">Sample reviews — illustrative examples created for this project.</p>
    </div>
    <div class="grid g3">{review_cards(reviews)}</div>
  </div>
</section>

<section class="section light" aria-labelledby="journal-h">
  <div class="wrap">
    <div class="row between" style="align-items:end;margin-bottom:40px">
      <div><p class="eyebrow">The Nordlys Journal</p><h2 id="journal-h" class="h2" style="margin-top:12px">Travel inspiration</h2></div>
      <a class="link" href="{{root}}journal/">All articles</a>
    </div>
    <div class="grid g3">{article_card(a0)}{article_card(a1)}{article_card(a2)}</div>
  </div>
</section>

<section class="section dark" aria-labelledby="resp-h">
  <div class="wrap split" style="align-items:start">
    <div class="sticky-pin"><p class="eyebrow">Responsible travel</p><h2 id="resp-h" class="h2" style="margin-top:12px">Love Iceland. <em class="i">Leave it as you found it.</em></h2><a class="link mt-2" href="{{root}}journal/responsible-travel-in-iceland/">Read the guide</a></div>
    <div class="numbered">{resp}</div>
  </div>
</section>

<section class="hero" style="height:88svh" aria-labelledby="final-h">
  <div class="hero__media">{video('aurora_h', poster='aurora3', attrs='aria-hidden="true"')}</div>
  <div class="hero__content wrap center" style="bottom:auto;top:50%;transform:translateY(-50%)">
    <p class="hero__kicker">Begin</p>
    <h2 id="final-h" class="display-2" style="margin:16px auto 0;max-width:14ch" data-reveal>Your Iceland adventure starts here.</h2>
    <div class="row mt-3" style="justify-content:center"><a class="btn btn--light" href="{{root}}journeys/">Explore our experiences</a><a class="btn btn--ghost" href="{{root}}calendar/">Plan your journey</a></div>
    <p class="tiny" style="opacity:.6;margin-top:24px">Northern lights sightings are natural events and cannot be guaranteed.</p>
  </div>
</section>
"""
    return {
        "id": "home", "path": "index.html", "nav": "",
        "title": "Nordlys Travel Co. — Iceland Travel Experiences Beyond the Ordinary",
        "description": "Flexible Iceland travel experiences with Plan A / Plan B routes, local cultural moments and a Digital Travel Passport. Explore our interactive 3D Iceland map.",
        "image": "jokulsarlon",
        "jsonld": {"@context": "https://schema.org", "@type": "TravelAgency", "name": "Nordlys Travel Co.", "slogan": SITE["slogan"],
                   "description": "Fictional boutique Iceland travel agency concept (university project).", "areaServed": "Iceland",
                   "image": px("jokulsarlon", 1200)},
        "body": body,
    }


def reel_card(r, i):
    return (f'<button class="reel-card" type="button" data-reel="{r["id"]}" aria-label="Play reel: {esc(r["title"])}">'
            f'{img(r["poster"], r["title"], sizes="230px", widths=(480, 720))}'
            f'<span class="reel-card__n">{i + 1:02d}</span><span class="reel-card__play">{I["play"]}</span>'
            f'<span class="reel-card__txt"><b>{esc(r["title"])}</b>{esc(r["caption"])}</span></button>')


# ---------------------------------------------------------------- EXPLORE
def explore():
    cards = "".join(
        f"""<a class="dest-card" href="{{root}}destinations/{d['slug']}/" style="aspect-ratio:4/5" data-reveal>
  {img(d['photo'], d['name'], sizes='(max-width:600px) 100vw, (max-width:900px) 50vw, 25vw', widths=(640, 1024))}
  <div class="dest-card__txt"><p class="dest-card__n">{d['chapter'].split(' — ')[0]}</p><h3 class="dest-card__name">{d['name']}</h3><p class="dest-card__more">{d['duration']} · {d['region']}</p></div>
</a>""" for d in DESTINATIONS)
    body = route_shell(h1="Explore Iceland — interactive 3D map", embed=False) + f"""
<section class="section light" aria-labelledby="all-h">
  <div class="wrap">
    <div class="split" style="align-items:end;margin-bottom:48px">
      <div><p class="eyebrow">Explore Iceland, your way</p><h2 id="all-h" class="h2" style="margin-top:12px">Ten chapters of one journey</h2></div>
      <p class="lead">Every journey tells a different story. Drag to rotate the 3D island, select a route, switch between Plan A and Plan B, and open each destination as its own chapter.</p>
    </div>
    <div class="grid g4">{cards}</div>
    <p class="disclaimer mt-3">Routes, distances and driving times are illustrative travel concepts and approximate. This map does not show live navigation, live weather or live road conditions. Always check official sources when travelling in Iceland.</p>
  </div>
</section>"""
    return {"id": "explore", "path": "explore/index.html", "nav": "explore", "solid": True,
            "title": "Interactive 3D Iceland Map — Explore Destinations & Routes | Nordlys",
            "description": "Explore Iceland in 3D: click destinations from Reykjavík to Jökulsárlón, compare routes and switch between Plan A and Plan B itineraries.",
            "image": "kirkjufell", "body": body}


# ---------------------------------------------------------------- JOURNEYS
def journeys():
    blocks = ""
    for i, p in enumerate(PACKAGES):
        rev = i % 2 == 1
        chips = "".join(f'<span class="chip">{v["label"]} · {eur(v["price"])}</span>' for v in p["variants"])
        media = f'<a class="media hover-zoom img-reveal" href="{{root}}journeys/{p["slug"]}/" tabindex="-1" aria-hidden="true" style="aspect-ratio:4/5" data-reveal="fade"><span class="label-chip">Concept package</span>{img(p["photo"], p["name"], sizes="(max-width:900px) 100vw, 50vw")}</a>'
        txt = f"""<div class="stack-lg" data-reveal>
  <p class="eyebrow">{i + 1:02d} — {p['category']}</p>
  <h2 class="h2"><a href="{{root}}journeys/{p['slug']}/">{p['name']}</a></h2>
  <p class="lead">{esc(p['description'])}</p>
  <dl class="kv"><div><dt>Duration</dt><dd>{p['variants'][0]['days']}–{p['variants'][-1]['days']} days</dd></div><div><dt>Season</dt><dd style="font-size:1.1rem">{p['season']}</dd></div><div><dt>Route (Plan A)</dt><dd style="font-size:1.1rem">{stops_text(p['stops_a'])}</dd></div></dl>
  <div class="chips">{chips}</div>
  <div class="row between">{pkg_price_block(p)}<div class="row"><a class="btn btn--dark" href="{{root}}journeys/{p['slug']}/">Discover this journey</a><a class="btn btn--ghost" href="{{root}}calendar/?package={p['slug']}">Choose dates</a></div></div>
  {f'<p class="disclaimer">{p["disclaimer"]}</p>' if p.get('disclaimer') else ''}
</div>"""
        blocks += f'<section class="section {"paper" if rev else "light"}"><div class="wrap split">{txt + media if rev else media + txt}</div></section>'

    rows = [("Category", "category"), ("Duration", None), ("Season", "season"), ("Proposed price", None), ("Accommodation", "accommodation"), ("Transport", "transport"), ("Plan B logic", None)]
    cols = ""
    for p in PACKAGES:
        dl = ""
        for label, key in rows:
            if key:
                v = p[key]
            elif label == "Duration":
                v = " / ".join(f'{x["days"]} days' for x in p["variants"])
            elif label == "Proposed price":
                v = "from " + eur(p["from"]) + " per person"
            else:
                v = p["plan_b_reason"].split(". ")[0] + "."
            dl += f'<div class="compare__row"><dt>{label}</dt><dd>{esc(v)}</dd></div>'
        cols += f"""<div class="compare__col" data-reveal>
  <div class="media">{img(p['gallery'][0], p['name'], sizes='(max-width:860px) 100vw, 33vw', widths=(640, 1024))}</div>
  <h3 class="h3" style="margin-bottom:18px">{p['short_name']}</h3>
  <dl style="margin:0">{dl}</dl>
  <a class="btn btn--dark mt-2" href="{{root}}journeys/{p['slug']}/">Configure</a>
</div>"""

    body = page_hero("road4", "Our journeys", ["Three journeys.", "One way of travelling."],
                     "Flexible by design, local by nature. Every journey includes Plan A / Plan B routes and a cultural moment each day.",
                     f'<a class="btn btn--light" href="#compare">Compare journeys</a><a class="btn btn--ghost" href="{{root}}calendar/">Plan with the calendar</a>') + blocks + f"""
<section class="section light" id="compare" aria-labelledby="cmp-h">
  <div class="wrap">
    <p class="eyebrow">Side by side</p>
    <h2 id="cmp-h" class="h2" style="margin:12px 0 48px">Which journey is yours?</h2>
    <div class="compare">{cols}</div>
    <p class="disclaimer mt-3">All packages, inclusions, availability and prices are proposed concepts for a university project, not verified commercial offers.</p>
  </div>
</section>"""
    return {"id": "journeys", "path": "journeys/index.html", "nav": "journeys",
            "title": "Iceland Travel Packages — Flexible Journeys & Proposed Prices | Nordlys",
            "description": "Compare three Iceland travel package concepts: South Coast Escape, the signature Weather-Switch Adventure and the Northern Lights & Nature Retreat.",
            "image": "road4", "body": body}


def journey(p):
    variants = "".join(
        f'<label class="opt"><input type="radio" name="variant" value="{v["id"]}"{" checked" if j == 0 else ""}><span class="opt__box"><b>{v["label"]}</b><span>{v["days"]} days</span><span class="muted small">{esc(v["note"])}</span><span class="p">{eur(v["price"])} pp</span></span></label>'
        for j, v in enumerate(p["variants"]))
    seasons = "".join(
        f'<label class="opt"><input type="radio" name="season" value="{s["id"]}"{" checked" if s["id"] == ("winter" if p["slug"] == "northern-lights-retreat" else "autumn") else ""}{" disabled" if (p["slug"] == "northern-lights-retreat" and s["id"] == "summer") else ""}><span class="opt__box"><b>{s["name"]}</b><span class="muted small">{"+" + str(round((s["factor"] - 1) * 100)) + "%" if s["factor"] > 1 else "Base price"}{" · not available" if (p["slug"] == "northern-lights-retreat" and s["id"] == "summer") else ""}</span></span></label>'
        for s in SEASONS)
    acc = "".join(
        f'<label class="opt"><input type="radio" name="acc" value="{a["id"]}"{" checked" if j == 0 else ""}><span class="opt__box"><b>{a["label"]}</b><span class="muted small">{a["note"]}</span><span class="p">{"Included" if not a["per_night"] else "+" + eur(a["per_night"]) + " pp / night"}</span></span></label>'
        for j, a in enumerate(ACCOMMODATION))
    addons = "".join(
        f'<label class="opt"><input type="checkbox" name="addon" value="{a["id"]}"><span class="opt__box"><b>{a["label"]}</b><span class="p">+{eur(a["price"])} pp</span></span></label>'
        for a in ADDONS if not (a["id"] == "aurora" and p["slug"] == "south-coast-escape" and False))
    includes = "".join(f"<li>{esc(x)}</li>" for x in p["includes"])
    gal = p["gallery"]
    mosaic = "".join(
        f'<button type="button" class="media hover-zoom" style="aspect-ratio:{"16/10;grid-column:1/-1" if n == 0 else "1"}" data-lightbox="{px(k, 2200)}" data-cap="{p["name"]}" data-reveal aria-label="Open photo">{img(k, p["name"] + " — photo " + str(n + 1), sizes="(max-width:700px) 100vw, 50vw", widths=(640, 1024, 1600))}</button>'
        for n, k in enumerate(gal))
    related = [a for a in ARTICLES if p["slug"] in a["links"]][:3]
    others = [x for x in PACKAGES if x["slug"] != p["slug"]]
    body = f"""
<section class="hero">
  <div class="hero__media">{img(p['photo'], p['name'], eager=True)}</div>
  <div class="hero__content wrap">
    <nav class="breadcrumb fade-up" aria-label="Breadcrumb"><a href="{{root}}">Home</a> / <a href="{{root}}journeys/">Journeys</a> / <span>{p['short_name']}</span></nav>
    <p class="hero__kicker fade-up" style="margin-top:18px">{p['category']} · Concept package</p>
    <h1 class="display-2 lines" style="margin-top:14px;max-width:15ch">{lines(*p['name'].split(' & ') if '&' in p['name'] else [p['name']])}</h1>
    <p class="hero__sub fade-up">{esc(p['tagline'])} From {eur(p['from'])} per person (proposed price).</p>
    <div class="hero__ctas row fade-up"><a class="btn btn--light" href="#configure">Configure your journey</a><a class="btn btn--ghost" href="#route">See the route</a>{share_button(p['name'], p['tagline'], cls='btn btn--ghost')}</div>
  </div>
</section>

<section class="section light" aria-labelledby="ov-h">
  <div class="wrap split" style="align-items:start">
    <div class="stack-lg">
      <p class="eyebrow">Overview</p>
      <h2 id="ov-h" class="h2">{esc(p['tagline'])}</h2>
      <p class="lead">{esc(p['description'])}</p>
      <p class="muted">{esc(p['seo'])}</p>
      {f'<p class="disclaimer">{p["disclaimer"]}</p>' if p.get('disclaimer') else ''}
    </div>
    <dl class="kv" data-reveal>
      <div><dt>Duration</dt><dd>{' / '.join(str(v['days']) for v in p['variants'])} days</dd></div>
      <div><dt>From</dt><dd>{eur(p['from'])} pp</dd></div>
      <div><dt>Season</dt><dd style="font-size:1.15rem">{p['season']}</dd></div>
      <div><dt>Distance (Plan A)</dt><dd>~{total_km(p):,} km</dd></div>
      <div><dt>Accommodation</dt><dd style="font-size:1.05rem">{p['accommodation']}</dd></div>
      <div><dt>Transport</dt><dd style="font-size:1.05rem">{p['transport']}</dd></div>
    </dl>
  </div>
</section>

<div id="route">{route_shell(fixed=p['slug'], picker=False, height='min(100svh, 900px)')}</div>

<section class="section light" id="configure" aria-labelledby="cfg-h">
  <div class="wrap">
    <p class="eyebrow">Configure</p>
    <h2 id="cfg-h" class="h2" style="margin:12px 0 30px">Make it yours</h2>
    <form class="config" data-configurator data-package="{p['slug']}">
      <div>
        <fieldset class="opt-group" style="border-left:0;border-right:0;border-bottom:0;margin:0"><legend class="sr-only">{p['variant_label']}</legend><h3>{p['variant_label']}</h3><div class="opts opts--3">{variants}</div></fieldset>
        <div class="opt-group"><h3>Travellers</h3><p class="muted small">Price is per person; the total updates automatically.</p>
          <div class="stepper mt-1"><button type="button" data-step="-1" aria-label="Fewer travellers">−</button><output name="travellers" aria-live="polite">2</output><button type="button" data-step="1" aria-label="More travellers">+</button></div></div>
        <fieldset class="opt-group" style="border-left:0;border-right:0;border-bottom:0;margin:0"><legend class="sr-only">Season</legend><h3>Season</h3><div class="opts" style="grid-template-columns:repeat(auto-fit,minmax(150px,1fr))">{seasons}</div></fieldset>
        <fieldset class="opt-group" style="border-left:0;border-right:0;border-bottom:0;margin:0"><legend class="sr-only">Accommodation</legend><h3>Accommodation style</h3><div class="opts opts--3">{acc}</div></fieldset>
        <fieldset class="opt-group" style="border-left:0;border-right:0;border-bottom:0;margin:0"><legend class="sr-only">Additional experiences</legend><h3>Additional experiences</h3><div class="opts" style="grid-template-columns:repeat(auto-fit,minmax(230px,1fr))">{addons}</div></fieldset>
      </div>
      <aside class="summary" aria-live="polite" data-summary></aside>
    </form>
  </div>
</section>

<section class="section paper" aria-labelledby="inc-h">
  <div class="wrap split" style="align-items:start">
    <div><p class="eyebrow">Included (concept)</p><h2 id="inc-h" class="h2" style="margin:12px 0 30px">What's in the journey</h2><ul class="checklist">{includes}</ul></div>
    <div class="grid" style="grid-template-columns:repeat(3,1fr);gap:12px">{mosaic}</div>
  </div>
</section>

<section class="section light" aria-labelledby="rv-h">
  <div class="wrap">
    <div class="row between" style="align-items:end;margin-bottom:36px"><h2 id="rv-h" class="h2">Traveller stories</h2><p class="sample-note">Sample reviews — illustrative examples created for this project.</p></div>
    <div class="grid g2">{review_cards(p['reviews'])}</div>
  </div>
</section>

<section class="section dark" aria-labelledby="rel-h">
  <div class="wrap">
    <h2 id="rel-h" class="h3" style="margin-bottom:30px">Read before you go</h2>
    <div class="grid g3">{''.join(article_card(a) for a in related)}</div>
    <div class="pager mt-4" style="border-color:var(--line-dark)">
      <a href="{{root}}journeys/{others[0]['slug']}/"><span class="tiny muted">Another journey</span><b>{others[0]['short_name']}</b></a>
      <a href="{{root}}journeys/{others[1]['slug']}/" style="border-color:var(--line-dark)"><span class="tiny muted">Another journey</span><b>{others[1]['short_name']}</b></a>
    </div>
  </div>
</section>"""
    v0 = p["variants"]
    return {"id": "journey", "path": f"journeys/{p['slug']}/index.html", "nav": "journeys",
            "title": f"{p['name']} — Proposed Itinerary & Price | Nordlys Travel Co.",
            "og_title": f"{p['name']} · from {eur(p['from'])} pp",
            "description": p["seo"][:158],
            "image": p["photo"], "image_alt": p["name"], "og_type": "product",
            "body_attrs": f' data-package="{p["slug"]}"',
            "jsonld": {"@context": "https://schema.org", "@type": "TouristTrip", "name": p["name"], "description": p["description"],
                       "touristType": "Young adults, couples and small groups", "image": px(p["photo"], 1200),
                       "itinerary": {"@type": "ItemList", "itemListElement": [{"@type": "ListItem", "position": i + 1, "name": D[s]["name"]} for i, s in enumerate(p["stops_a"])]},
                       "offers": {"@type": "Offer", "price": v0[0]["price"], "priceCurrency": "EUR", "description": "Proposed concept price for a university project"}},
            "body": body}


# ---------------------------------------------------------------- DESTINATION
def destination(d, i):
    prev_d = DESTINATIONS[i - 1]
    next_d = DESTINATIONS[(i + 1) % len(DESTINATIONS)]
    facts = "".join(f"<li>{esc(x)}</li>" for x in d["facts"])
    acts = "".join(f"<li>{esc(x)}</li>" for x in d["activities"])
    story = "".join(f"<p>{esc(x)}</p>" for x in d["story"])
    gallery = "".join(
        f'<button type="button" class="media hover-zoom" style="aspect-ratio:4/5" data-lightbox="{px(k, 2200)}" data-cap="{d["name"]}" data-reveal aria-label="Open photo">{img(k, d["name"] + " photo", sizes="(max-width:600px) 100vw, 33vw", widths=(640, 1024))}</button>'
        for k in d["gallery"])
    routes = "".join(
        f'<a class="chip" href="{{root}}journeys/{r}/">{PK[r]["short_name"]}</a>' for r in d["routes"])
    safety = "safety" if "SAFETY" in d["tip"] else ""
    body = f"""
<section class="hero">
  <div class="hero__media">{img(d['photo'], d['name'] + ', Iceland', eager=True)}</div>
  <div class="hero__content wrap">
    <nav class="breadcrumb fade-up" aria-label="Breadcrumb"><a href="{{root}}">Home</a> / <a href="{{root}}explore/">Explore</a> / <span>{d['name']}</span></nav>
    <p class="hero__kicker fade-up" style="margin-top:18px">{d['chapter']}</p>
    <h1 class="display lines" style="margin-top:14px">{lines(d['name'])}</h1>
    <p class="hero__sub fade-up">{esc(d['short'])}</p>
    <div class="hero__ctas row fade-up"><a class="btn btn--light" href="{{root}}explore/?d={d['slug']}">See it on the 3D map</a>{share_button(d['name'] + ' — Nordlys Travel Co.', d['short'], cls='btn btn--ghost')}</div>
  </div>
</section>
<section class="section light">
  <div class="wrap article-layout" style="grid-template-columns:minmax(0,1fr) 340px;max-width:var(--max)">
    <div class="prose">
      <p class="eyebrow">The story</p>
      <div class="intro mt-1">{story}</div>
      <h2>Why we recommend visiting</h2><p>{esc(d['why'])}</p>
      <h2>Recommended activities</h2><ul class="checklist">{acts}</ul>
      <h2>Good to know</h2><ul>{facts}</ul>
    </div>
    <aside class="stack-lg">
      <dl class="kv" style="grid-template-columns:1fr 1fr"><div><dt>Region</dt><dd style="font-size:1.15rem">{d['region']}</dd></div><div><dt>Visit</dt><dd style="font-size:1.15rem">{d['duration']}</dd></div></dl>
      <div class="tip-box"><p class="eyebrow">Local moment</p><p>{esc(d['local_moment'])}</p></div>
      <div class="tip-box {safety}"><p class="eyebrow" style="{'color:var(--warn)' if safety else ''}">Travel tip</p><p>{esc(d['tip'])}</p></div>
      <div><p class="eyebrow" style="margin-bottom:10px">Part of these routes</p><div class="chips">{routes}</div></div>
      <button class="reel-card" type="button" data-reel-src="{d['video']}" data-reel-title="{d['name']}" style="width:220px" aria-label="Play {d['name']} reel">{img(d['gallery'][0], d['name'], sizes='220px', widths=(480,))}<span class="reel-card__play">{I['play']}</span><span class="reel-card__txt"><b>Reel</b>{d['name']} in motion</span></button>
    </aside>
  </div>
</section>
<section class="section paper" style="padding-top:clamp(50px,6vw,90px)" aria-label="Gallery">
  <div class="wrap"><div class="grid g3">{gallery}</div>
    <div class="row mt-3"><a class="btn btn--dark" href="{{root}}journeys/{d['routes'][0]}/">Discover this experience</a><a class="btn btn--ghost" href="{{root}}explore/?d={d['slug']}">Explore the route</a></div>
  </div>
</section>
<section class="light"><div class="wrap"><div class="pager">
  <a href="{{root}}destinations/{prev_d['slug']}/"><span class="tiny muted">← Previous chapter</span><b>{prev_d['name']}</b></a>
  <a href="{{root}}destinations/{next_d['slug']}/"><span class="tiny muted">Next chapter →</span><b>{next_d['name']}</b></a>
</div></div></section>"""
    return {"id": "destination", "path": f"destinations/{d['slug']}/index.html", "nav": "explore",
            "title": f"{d['name']}, Iceland — Travel Guide, Tips & Local Moments | Nordlys",
            "og_title": f"{d['name']} — {d['chapter'].split(' — ')[1]}",
            "description": d["short"][:158], "image": d["photo"], "image_alt": d["name"],
            "body_attrs": f' data-dest="{d["slug"]}"',
            "jsonld": {"@context": "https://schema.org", "@type": "TouristAttraction", "name": d["name"], "description": d["short"],
                       "geo": {"@type": "GeoCoordinates", "latitude": d["lat"], "longitude": d["lon"]}, "image": px(d["photo"], 1200)},
            "body": body}


# ---------------------------------------------------------------- WEATHER-SWITCH
def weather_switch():
    sig = PK["weather-switch-adventure"]
    moment_imgs = ["hotspring", "kirkjufell2", "geysir", "soup", "sheep", "jokulsarlon2", "village", "cafe"]
    moments = "".join(
        f'<article class="moment"><div class="media">{img(moment_imgs[n % len(moment_imgs)], day["a"]["moment"], sizes="320px", widths=(480, 720))}</div><p class="moment__day">Day {n + 1} · {day["a"]["title"]}</p><p class="h4">{esc(day["a"]["moment"])}</p></article>'
        for n, day in enumerate(sig["days"]))
    body = f"""
{page_hero('road3', 'The Weather-Switch Passport', ['The weather may change.', 'Your sense of', "adventure doesn't."], 'Your Iceland journey. More flexible. More meaningful.', '<a class="btn btn--light" href="#plans">Try Plan A / Plan B</a><a class="btn btn--ghost" href="#passport">Open the Passport</a>', short=False, video_key='winterdrive')}

<section class="section light" aria-labelledby="three-h">
  <div class="wrap">
    <p class="eyebrow">Our signature concept</p>
    <h2 id="three-h" class="h2" style="margin:12px 0 50px;max-width:18ch">Three ideas. One journey that adapts.</h2>
    <div class="grid g3">
      <article class="stack" data-reveal><div class="media ratio-43 img-reveal">{img('road2', 'Plan A and Plan B routes', sizes='(max-width:900px) 100vw, 33vw', widths=(640, 1024))}</div><h3 class="h3">Plan A / Plan B</h3><p class="muted">Weather-aware route alternatives designed to illustrate flexibility and thoughtful planning — two options every day.</p><a class="link" href="#plans">See it on the map</a></article>
      <article class="stack" data-reveal style="--d:.1s"><div class="media ratio-43 img-reveal">{img('soup', 'Local food moment', sizes='(max-width:900px) 100vw, 33vw', widths=(640, 1024))}</div><h3 class="h3">Local Moments</h3><p class="muted">Discover Icelandic culture, food, traditions and local experiences — one every day.</p><a class="link" href="#moments">Meet the moments</a></article>
      <article class="stack" data-reveal style="--d:.2s"><div class="media ratio-43 img-reveal">{img('diamond', 'Digital Travel Passport', sizes='(max-width:900px) 100vw, 33vw', widths=(640, 1024))}</div><h3 class="h3">Digital Travel Passport</h3><p class="muted">A conceptual travel journal to collect photos, places, memories, stories, local moments and personal notes.</p><a class="link" href="#passport">Open the demo</a></article>
    </div>
  </div>
</section>

<div id="plans">{route_shell(picker=True, height='min(100svh, 920px)')}</div>

<section class="section dark" id="moments" style="padding-left:0;padding-right:0" aria-labelledby="mom-h">
  <div class="wrap split" style="margin-bottom:40px;align-items:end">
    <div><p class="eyebrow">Local Moments</p><h2 id="mom-h" class="h2" style="margin-top:12px">One cultural experience, <em class="i">every day.</em></h2></div>
    <p class="lead">Local food, traditions, crafts and small businesses. Here's how the moments unfold across the {sig['short_name']} (Plan A).</p>
  </div>
  <div class="moments" data-rail>{moments}</div>
  <div class="wrap"><p class="tiny muted mt-1">Illustrative examples. No partnerships with specific businesses are implied.</p></div>
</section>

<section class="section light" id="passport" aria-labelledby="pp-h">
  <div class="wrap center">
    <span class="tag tag--solid">Digital Travel Passport concept</span>
    <h2 id="pp-h" class="h2" style="margin:18px auto 14px;max-width:16ch">Your journey, saved in one place.</h2>
    <p class="lead mx-auto" style="max-width:40rem">Click the pages to turn them. Tap a stamp to collect a place, and write your own note — it's saved only in this browser.</p>
  </div>
  <div class="passport-stage" data-passport></div>
  <div class="book-ctrls"><button class="btn btn--ghost btn--sm" type="button" data-pp-prev>{I['left']} Previous</button><span class="small muted" data-pp-count></span><button class="btn btn--dark btn--sm" type="button" data-pp-next>Next {I['right']}</button></div>
</section>

<section class="section paper" aria-labelledby="ws-faq">
  <div class="wrap wrap--narrow">
    <h2 id="ws-faq" class="h3" style="margin-bottom:24px">Questions about Weather-Switch</h2>
    <div class="acc">{''.join(f'<details><summary>{esc(q)}</summary><div class="acc__body"><p>{esc(a)}</p></div></details>' for q, a in FAQ[:3] + [FAQ[5], FAQ[8]])}</div>
    <div class="row mt-3"><a class="btn btn--dark" href="{{root}}journeys/weather-switch-adventure/">Discover the signature journey</a><a class="link" href="{{root}}faq/">All FAQs</a></div>
  </div>
</section>"""
    return {"id": "weather-switch", "path": "weather-switch/index.html", "nav": "weather-switch",
            "title": "The Weather-Switch Passport — Flexible Iceland Travel | Nordlys",
            "description": "Plan A / Plan B routes, a local cultural moment every day and a Digital Travel Passport: discover Nordlys' flexible approach to Iceland travel.",
            "image": "road3", "body": body}


# ---------------------------------------------------------------- CALENDAR & BOOKING
def calendar():
    seasons = "".join(
        f'<button class="season-card" type="button" data-season="{s["id"]}" aria-pressed="false">{img(s["photo"], s["name"] + " in Iceland", sizes="(max-width:900px) 50vw, 25vw", widths=(640, 1024))}<p class="eyebrow" style="color:var(--aurora)">{["Nov–Mar", "Apr–May", "Jun–Aug", "Sep–Oct"][n]}</p><h3 class="h3">{s["name"]}</h3></button>'
        for n, s in enumerate(SEASONS))
    body = f"""
{page_hero('lupine', 'Travel calendar', ['Choose your season.', 'Plan your journey.'], 'Select dates, travellers and experiences — and watch your proposed price update in real time.', '<a class="btn btn--light" href="#booking">Start planning</a><a class="btn btn--ghost" href="#seasons">Explore the seasons</a>')}

<section class="section light" id="booking" aria-labelledby="bk-h">
  <div class="wrap">
    <div class="row between" style="align-items:end;margin-bottom:30px">
      <div><p class="eyebrow">Booking demonstration</p><h2 id="bk-h" class="h2" style="margin-top:12px">Plan your trip</h2></div>
      <p class="demo-banner" style="max-width:420px">Demo booking — no real reservation or payment is made. Prices are proposed project prices.</p>
    </div>
    <div class="config" data-booking>
      <div>
        <div class="steps" role="list" data-steps></div>
        <div data-step-panels></div>
      </div>
      <aside class="summary" aria-live="polite" data-summary></aside>
    </div>
  </div>
</section>

<section class="section paper" id="seasons" aria-labelledby="se-h">
  <div class="wrap">
    <div class="split" style="align-items:end;margin-bottom:40px">
      <div><p class="eyebrow">Seasonal travel</p><h2 id="se-h" class="h2" style="margin-top:12px">Four seasons, four Icelands</h2></div>
      <p class="lead">Choose a season to see what to expect. We never promise specific weather or northern lights — only thoughtful planning.</p>
    </div>
    <div class="grid g4" data-season-cards>{seasons}</div>
    <div class="split mt-3" style="align-items:start">
      <div class="stack" data-season-detail aria-live="polite"></div>
      <div><p class="eyebrow" style="margin-bottom:14px">Approximate daylight in Reykjavík</p><div class="daylight" data-daylight></div></div>
    </div>
  </div>
</section>"""
    return {"id": "calendar", "path": "calendar/index.html", "nav": "calendar",
            "title": "Iceland Travel Calendar — Seasons, Dates & Trip Planner | Nordlys",
            "description": "Plan an Iceland trip by season: midnight sun, northern lights opportunities, daylight hours and a step-by-step booking demonstration with live proposed prices.",
            "image": "lupine", "body": body}


# ---------------------------------------------------------------- STORIES
def stories():
    bubbles = "".join(
        f'<button class="story-bubble" type="button" data-story="{s["id"]}"><span class="story-bubble__ring">{img(s["cover"], s["title"] + " story", sizes="84px", widths=(320,))}</span>{s["title"]}</button>'
        for s in STORIES)
    reels = "".join(reel_card(r, i) for i, r in enumerate(REELS))
    ig = STRATEGY["instagram"]
    body = f"""
{page_hero('aurora4', SITE['instagram'], ['Watch Iceland', 'come to life.'], 'Stories, Reels and TikTok-style moments — explore our social world without leaving the website.', '<a class="btn btn--light" href="#stories">View Stories</a><a class="btn btn--ghost" href="#reels">Watch Reels</a>', video_key='coast')}

<section class="section dark" id="stories" aria-labelledby="st-h">
  <div class="wrap">
    <div class="split" style="align-items:center">
      <div class="ig-mock" data-reveal>
        <div class="top"><div class="av">{I['logo']}</div><div><b style="font-size:16px">{ig['username']}</b><p style="margin:2px 0 0;color:#555">{ig['display']} · {ig['category']}</p></div></div>
        <p style="margin:14px 0 0;line-height:1.6">{'<br>'.join(esc(b) for b in ig['bio'])}</p>
        <div class="story-row" style="margin-top:16px">{''.join(f'<button class="story-bubble" type="button" data-story="{s["id"]}" style="width:64px;font-size:11px;color:#111"><span class="story-bubble__ring" style="width:60px;height:60px">{img(s["cover"], s["title"], sizes="60px", widths=(320,))}</span>{s["title"]}</button>' for s in STORIES[:5])}</div>
        <p class="tiny" style="color:#777;margin:12px 0 0">Profile concept. Follower counts and statistics intentionally not shown.</p>
      </div>
      <div class="stack-lg">
        <p class="eyebrow">Instagram Stories & Highlights</p>
        <h2 id="st-h" class="h2">Tap a highlight to watch.</h2>
        <p class="lead">Swipe or tap to move between slides, hold to pause, answer polls and quizzes, and follow the links to explore more.</p>
        <div class="story-row">{bubbles}</div>
      </div>
    </div>
  </div>
</section>

<section class="section light" id="reels" aria-labelledby="rl-h">
  <div class="wrap">
    <div class="row between" style="align-items:end;margin-bottom:36px">
      <div><p class="eyebrow">Reels & TikTok</p><h2 id="rl-h" class="h2" style="margin-top:12px">Nine ways to see Iceland</h2></div>
      <p class="small muted" style="max-width:32ch">Hover to preview, click to watch full-screen. Use ↑ ↓ or swipe to move between videos.</p>
    </div>
    <div class="reels" style="grid-template-columns:repeat(auto-fill,minmax(min(100%,220px),1fr))">{reels}</div>
    <p class="tiny muted mt-2">Videos: Pexels (free licence). Demonstration gallery — not connected to live Instagram or TikTok accounts.</p>
    <a class="btn btn--dark mt-2" href="https://www.instagram.com/" target="_blank" rel="noopener">Follow our journey</a>
  </div>
</section>"""
    return {"id": "stories", "path": "stories/index.html", "nav": "stories",
            "title": "Iceland Stories, Reels & Travel Videos | Nordlys Travel Co.",
            "description": "Watch Iceland come to life: interactive Instagram-style Stories, highlights, Reels and TikTok-style vertical travel videos from Nordlys Travel Co.",
            "image": "aurora4", "body": body}


# ---------------------------------------------------------------- JOURNAL
def journal_index():
    f = ARTICLES[0]
    rest = "".join(article_card(a) for a in ARTICLES[1:])
    body = f"""
{page_hero('hiking', 'The Nordlys Journal', ['Stories, guides', 'and travel wisdom.'], 'Practical, honest and beautifully simple guides to travelling Iceland thoughtfully.')}
<section class="section light">
  <div class="wrap">
    <a class="feature-article" href="{{root}}journal/{f['slug']}/" data-reveal>
      <div class="media hover-zoom">{img(f['photo'], f['title'], sizes='(max-width:800px) 100vw, 60vw')}</div>
      <div class="stack"><p class="eyebrow">Featured · {f['kicker']} · {f['read']} min read</p><h2 class="h2">{esc(f['title'])}</h2><p class="muted">{esc(f['intro'])}</p><span class="link">Read the article</span></div>
    </a>
    <hr class="rule mt-4">
    <div class="grid g2 mt-3" style="row-gap:60px">{rest}</div>
  </div>
</section>"""
    return {"id": "journal", "path": "journal/index.html", "nav": "journal",
            "title": "Iceland Travel Tips & Guides — The Nordlys Journal",
            "description": "Iceland travel tips, road-trip planning with Plan A and Plan B, local experiences, responsible travel and a realistic northern lights guide.",
            "image": "hiking", "body": body}


def article(a):
    def sid(t):
        import re
        return re.sub(r"[^a-z0-9]+", "-", t.lower()).strip("-")
    toc = "".join(f'<a href="#{sid(h)}">{esc(h)}</a>' for h, _ in a["sections"])
    secs = "".join(f'<h2 id="{sid(h)}">{esc(h)}</h2>{c}' for h, c in a["sections"])
    tips = "".join(f"<li>{esc(t)}</li>" for t in a["tips"])
    prods = "".join(
        f'<a class="pkg-tile" href="{{root}}journeys/{s}/" style="flex-direction:row;align-items:stretch"><div class="media" style="width:38%;flex:none">{img(PK[s]["photo"], PK[s]["name"], sizes="200px", widths=(480,))}</div><div class="pkg-tile__txt" style="padding:18px"><p class="eyebrow">{PK[s]["category"]}</p><b>{PK[s]["name"]}</b><span class="small muted">from {eur(PK[s]["from"])} pp · proposed</span></div></a>'
        for s in a["links"])
    cta_label, cta_href = a["cta"]
    others = [x for x in ARTICLES if x["slug"] != a["slug"]][:2]
    url_path = f"journal/{a['slug']}/"
    body = f"""
<div class="reading-bar" data-reading-bar></div>
<section class="hero hero--short">
  <div class="hero__media">{img(a['photo'], a['title'], eager=True)}</div>
  <div class="hero__content wrap">
    <nav class="breadcrumb fade-up" aria-label="Breadcrumb"><a href="{{root}}">Home</a> / <a href="{{root}}journal/">Journal</a></nav>
    <p class="hero__kicker fade-up" style="margin-top:16px">{a['kicker']} · {a['read']} min read</p>
    <h1 class="display-2 fade-up" style="margin-top:14px;max-width:20ch;font-size:clamp(2.4rem,5.6vw,5.4rem)">{esc(a['title'])}</h1>
  </div>
</section>
<section class="section light">
  <div class="wrap article-layout">
    <aside><nav class="toc" aria-label="In this article" data-toc><p class="eyebrow" style="margin-bottom:10px">In this article</p>{toc}</nav></aside>
    <article class="prose" data-article>
      <p class="intro">{esc(a['intro'])}</p>
      {secs.replace('{root}', '{root}')}
      <div class="tipbox"><p class="eyebrow">Practical tips</p><ul>{tips}</ul></div>
      <h2 id="conclusion">Conclusion</h2>
      <p>{esc(a['conclusion'])}</p>
      <div class="grid mt-3" style="gap:14px">{prods}</div>
      <div class="row mt-3"><a class="btn btn--dark" href="{{root}}{cta_href}">{cta_label}</a>{share_button(a['title'], a['meta_description'])}</div>
      <details class="seo-box mt-3"><summary>SEO details for this article</summary>
        <dl><dt>SEO meta title</dt><dd>{esc(a['meta_title'])}</dd><dt>Meta description</dt><dd>{esc(a['meta_description'])}</dd><dt>URL slug</dt><dd>/{url_path}</dd><dt>H1</dt><dd>{esc(a['title'])}</dd></dl>
      </details>
    </article>
  </div>
</section>
<section class="section paper"><div class="wrap"><h2 class="h3" style="margin-bottom:30px">Keep reading</h2><div class="grid g2">{''.join(article_card(x) for x in others)}</div></div></section>"""
    return {"id": "article", "path": f"journal/{a['slug']}/index.html", "nav": "journal",
            "title": a["meta_title"], "og_title": a["title"], "description": a["meta_description"],
            "image": a["photo"], "og_type": "article",
            "jsonld": {"@context": "https://schema.org", "@type": "BlogPosting", "headline": a["title"], "description": a["meta_description"],
                       "image": px(a["photo"], 1200), "author": {"@type": "Organization", "name": "Nordlys Travel Co."}},
            "body": body}


# ---------------------------------------------------------------- ABOUT
def about():
    manifesto = "".join(f'<p class="scrolltext" data-scrolltext style="margin:0 0 .6em">{esc(m)}</p>' for m in MANIFESTO)
    values = "".join(f'<div data-reveal><div><h3>{t}</h3><p>{d}</p></div></div>' for t, d in VALUES)
    body = f"""
{page_hero('village2', 'About Nordlys', ['Travel is about how', 'a place makes you feel.'], short=False)}
<section class="section light">
  <div class="wrap split" style="align-items:start">
    <div class="sticky-pin"><p class="eyebrow">Our story</p><h2 class="h2" style="margin-top:12px">More than ticking places off a list.</h2></div>
    <div class="stack-lg">
      <p class="lead">Nordlys Travel Co. is built around the idea that travelling through Iceland should be more than ticking places off a list.</p>
      <p>We want travellers to connect with nature, discover local culture, experience flexibility and collect memories. Our journeys combine nature, adventure and local culture for young adults, couples and small groups looking for an adventurous and unique getaway.</p>
      <p>Our name comes from the Scandinavian word for the northern lights — a natural wonder that can't be scheduled, only welcomed. That's how we think about travel: prepare thoughtfully, stay curious and let the island surprise you.</p>
      <div class="media ratio-169 img-reveal" data-reveal="fade">{img('road', 'Misty road through Iceland', sizes='(max-width:900px) 100vw, 50vw')}</div>
    </div>
  </div>
</section>
<section class="section dark" aria-labelledby="man-h">
  <div class="wrap wrap--narrow">
    <p class="eyebrow">Brand manifesto</p>
    <h2 id="man-h" class="sr-only">Brand manifesto</h2>
    <div class="mt-2">{manifesto}</div>
    <p class="display-2 mt-3" style="font-size:clamp(2rem,4vw,3.4rem)">Discover Iceland beyond the ordinary.<br><em class="i" style="color:var(--glacier-2)">Explore thoughtfully. Travel meaningfully.</em></p>
  </div>
</section>
<section class="section light" aria-labelledby="val-h">
  <div class="wrap split" style="align-items:start">
    <div class="sticky-pin"><p class="eyebrow">What we stand for</p><h2 id="val-h" class="h2" style="margin-top:12px">Our values</h2></div>
    <div class="numbered">{values}</div>
  </div>
</section>
<section class="section paper" aria-labelledby="why-h">
  <div class="wrap split">
    <div class="media ratio-34 img-reveal" data-reveal="fade">{img('kirkjufell2', 'Kirkjufell — a Plan B favourite', sizes='(max-width:900px) 100vw, 50vw')}</div>
    <div class="stack-lg">
      <p class="eyebrow">Why Nordlys?</p>
      <h2 id="why-h" class="h2">The Weather-Switch Passport</h2>
      <p class="lead">Our signature concept combines three things no standard sightseeing itinerary offers together.</p>
      <div class="numbered">
        <div><div><h3>Route alternatives</h3><p>Plan A and Plan B every day, based on weather, road conditions, safety and local advice.</p></div></div>
        <div><div><h3>Local moments</h3><p>One cultural experience daily — food, traditions, crafts and small businesses.</p></div></div>
        <div><div><h3>Personal travel memories</h3><p>A Digital Travel Passport concept that keeps your photos, places and notes.</p></div></div>
      </div>
      <p class="muted small">We never claim to control the weather, guarantee specific activities or guarantee northern lights sightings.</p>
      <a class="btn btn--dark" href="{{root}}weather-switch/">Discover Weather-Switch</a>
    </div>
  </div>
</section>
<section class="section dark" aria-labelledby="resp-h2">
  <div class="wrap">
    <p class="eyebrow">Responsible travel</p>
    <h2 id="resp-h2" class="h2" style="margin:12px 0 40px">Love Iceland. Leave it as you found it.</h2>
    <div class="grid g3">{''.join(f'<div class="stack" data-reveal style="--d:{i*.06:.2f}s"><h3 class="h3" style="font-size:1.7rem">{t}</h3><p class="muted">{d}</p></div>' for i, (t, d) in enumerate(RESPONSIBLE))}</div>
    <p class="tiny muted mt-3">Nordlys Travel Co. is a fictional brand created for a university project. We do not list employees, offices, awards, certifications or business history.</p>
    <a class="link mt-1" href="{{root}}strategy/">Behind the brand: our marketing strategy</a>
  </div>
</section>"""
    return {"id": "about", "path": "about/index.html", "nav": "about",
            "title": "About Nordlys Travel Co. — Our Story, Manifesto & Values",
            "description": "Travel is about how a place makes you feel. Discover the Nordlys philosophy, our brand manifesto, values and approach to responsible Iceland travel.",
            "image": "village2", "body": body}


# ---------------------------------------------------------------- STRATEGY (from presentation)
def strategy():
    S = STRATEGY
    funnel = "".join(
        f'<a href="{{root}}{h}" style="--w:{100 - i * 14}%" data-reveal><b>{n}</b><span>{t}</span><span class="link" style="color:var(--ice)">See it</span></a>'
        for i, (n, t, h) in enumerate(S["funnel"]))
    seg = "".join(f"<tr><th scope=\"row\">{a}</th><td>{b}</td></tr>" for a, b in S["segmentation"])
    comp_rows = [("Main focus", "focus"), ("Customer value", "value"), ("Content opportunity", "content"), ("Brand challenge", "challenge")]
    comp = "<tr><th>Criteria</th>" + "".join(f'<th class="{"us" if c.get("us") else ""}">{c["name"]}</th>' for c in S["competitors"]) + "</tr>"
    for label, k in comp_rows:
        comp += f"<tr><th scope=\"row\">{label}</th>" + "".join(f'<td class="{"us" if c.get("us") else ""}">{c[k]}</td>' for c in S["competitors"]) + "</tr>"
    smart = "".join(f'<div class="stack" data-reveal><p class="eyebrow">{a}</p><p class="h3">{b}</p><p class="muted small">KPI: {c}</p></div>' for a, b, c in S["smart"])
    mix = "".join(f'<div data-reveal class="stack" style="margin-bottom:22px"><div class="row between"><b>{n}</b><span class="serif" style="font-size:1.8rem">{v}%</span></div><div class="bar"><i style="--v:{v}%"></i></div><p class="small muted" style="margin:0">{e}</p></div>' for v, n, e in S["mix"])
    weeks = "".join(f"<tr><th scope=\"row\">{w}</th><td>{s}</td><td>{f}</td><td><span class=\"tag\">{o}</span></td></tr>" for w, s, f, o in S["stories_plan"])
    op = "".join(f"<tr><th scope=\"row\">{a}</th><td>{b}</td><td>{c}</td></tr>" for a, b, c in S["organic_paid"])
    per = S["persona"]
    body = f"""
{page_hero('hiking2', 'Behind the brand', ['Digital marketing', 'strategy.'], f'How Nordlys Travel Co. reaches, inspires and converts travellers — from the project by {S["authors"]}.')}
<section class="section light"><div class="wrap wrap--narrow center"><p class="eyebrow">Positioning statement</p><p class="scrolltext mt-2" data-scrolltext>{esc(S['positioning'])}</p></div></section>
<section class="section dark" aria-labelledby="fun-h"><div class="wrap">
  <div class="split" style="margin-bottom:40px;align-items:end"><div><p class="eyebrow">Marketing funnel</p><h2 id="fun-h" class="h2" style="margin-top:12px">From discovering to booking</h2></div><p class="lead">Main goal: use Instagram to inspire people to discover Iceland and guide them from discovering the destination → considering the trip → booking the experience. Each stage links to the part of this website that serves it.</p></div>
  <div class="funnel">{funnel}</div>
</div></section>
<section class="section light" aria-labelledby="tm-h"><div class="wrap split" style="align-items:start">
  <div><p class="eyebrow">Target market</p><h2 id="tm-h" class="h2" style="margin:12px 0 30px">Who we travel for</h2><div class="table-wrap"><table class="table" style="min-width:0"><tbody>{seg}</tbody></table></div></div>
  <article class="stack" data-reveal style="background:var(--midnight);color:var(--ice);padding:clamp(24px,3vw,40px)">
    <div class="media ratio-43">{img(per['photo'], 'Buyer persona illustration', sizes='(max-width:900px) 100vw, 45vw', widths=(640, 1024))}</div>
    <p class="eyebrow">Buyer persona</p><h3 class="h2">{per['name']}, {per['age']}</h3>
    <dl class="kv" style="grid-template-columns:1fr 1fr"><div><dt>Background</dt><dd style="font-size:1.05rem">{per['background']}</dd></div><div><dt>Goals</dt><dd style="font-size:1.05rem">{per['goals']}</dd></div><div><dt>Pain points</dt><dd style="font-size:1.05rem">{per['pains']}</dd></div><div><dt>Motivations</dt><dd style="font-size:1.05rem">{per['motivations']}</dd></div><div style="grid-column:1/-1"><dt>Platforms</dt><dd style="font-size:1.05rem">{per['platforms']}</dd></div></dl>
  </article>
</div></section>
<section class="section paper" aria-labelledby="cb-h"><div class="wrap">
  <p class="eyebrow">Competitor benchmarking</p><h2 id="cb-h" class="h2" style="margin:12px 0 36px">Where Nordlys stands out</h2>
  <div class="table-wrap"><table class="table"><tbody>{comp}</tbody></table></div>
  <p class="tiny muted mt-1">Summary based on publicly visible positioning; for academic comparison only.</p>
</div></section>
<section class="section light" aria-labelledby="ig-h"><div class="wrap split">
  <div class="stack-lg"><p class="eyebrow">Instagram profile setup</p><h2 id="ig-h" class="h2">{S['instagram']['username']}</h2>
    <dl class="kv" style="grid-template-columns:1fr 1fr"><div><dt>Display name</dt><dd style="font-size:1.1rem">{S['instagram']['display']}</dd></div><div><dt>Category</dt><dd style="font-size:1.1rem">{S['instagram']['category']}</dd></div><div style="grid-column:1/-1"><dt>Highlights</dt><dd style="font-size:1.1rem">{' · '.join(S['instagram']['highlights'])}</dd></div><div style="grid-column:1/-1"><dt>Tone of voice</dt><dd style="font-size:1.1rem">{S['instagram']['tone']}</dd></div></dl>
    <a class="btn btn--dark" href="{{root}}stories/">See the Stories experience</a></div>
  <div class="ig-mock" data-reveal style="margin:0 auto"><div class="top"><div class="av">{I['logo']}</div><div><b style="font-size:16px">{S['instagram']['username']}</b><p style="margin:2px 0 0;color:#555">{S['instagram']['display']}</p></div></div><p style="margin:14px 0 0;line-height:1.7">🗻 {S['instagram']['bio'][0]}<br>📍 {S['instagram']['bio'][1]}<br>🌿 {S['instagram']['bio'][2]}</p></div>
</div></section>
<section class="section dark" aria-labelledby="sm-h"><div class="wrap">
  <p class="eyebrow">3 SMART objectives</p><h2 id="sm-h" class="h2" style="margin:12px 0 40px">Measurable from day one</h2>
  <div class="grid g3">{smart}</div><p class="tiny muted mt-3">{S['smart_note']}</p>
</div></section>
<section class="section light" aria-labelledby="mx-h"><div class="wrap split" style="align-items:start">
  <div><p class="eyebrow">Content calendar · November</p><h2 id="mx-h" class="h2" style="margin:12px 0 30px">Content mix</h2>{mix}</div>
  <div><p class="eyebrow" style="margin-bottom:14px">Instagram Stories — four-week plan</p><div class="table-wrap"><table class="table" style="min-width:520px"><thead><tr><th>Week</th><th>Story sequence</th><th>Interactive feature</th><th>Objective</th></tr></thead><tbody>{weeks}</tbody></table></div></div>
</div></section>
<section class="section paper" aria-labelledby="op-h"><div class="wrap">
  <p class="eyebrow">Organic and paid strategy</p><h2 id="op-h" class="h2" style="margin:12px 0 36px">Build trust, then extend reach</h2>
  <div class="table-wrap"><table class="table"><thead><tr><th>Area</th><th>Organic social media</th><th>Paid social media</th></tr></thead><tbody>{op}</tbody></table></div>
  <p class="lead mt-3" style="max-width:52rem">{S['paid_note']}</p>
</div></section>"""
    return {"id": "strategy", "path": "strategy/index.html", "nav": "",
            "title": "Behind the Brand — Digital Marketing Strategy | Nordlys Travel Co.",
            "description": "The Nordlys digital marketing strategy: funnel, target market, buyer persona, competitor benchmarking, SMART objectives, content mix and organic vs paid social.",
            "image": "hiking2", "body": body}


# ---------------------------------------------------------------- CONTACT / FAQ / CHECKOUT
def contact():
    opts = "".join(f"<option>{o}</option>" for o in ["Nature & landscapes", "Adventure", "Local culture", "Northern lights", "Flexible route experience"])
    body = f"""
{page_hero('vik', 'Contact', ["Let's plan your", 'Iceland adventure.'])}
<section class="section light">
  <div class="wrap split" style="align-items:start">
    <div class="stack-lg">
      <p class="eyebrow">Enquiry</p>
      <h2 class="h2">Tell us about your dream journey.</h2>
      <p class="lead">Share your dates, travellers and the experience you're looking for. In a real launch, a Nordlys planner would reply with a personal proposal.</p>
      <div class="demo-banner">This is a demonstration enquiry form for a university project. Nothing is sent or stored.</div>
      <div class="media ratio-43 img-reveal" data-reveal="fade">{img('vik2', 'Vík church above the black beach', sizes='(max-width:900px) 100vw, 45vw', widths=(640, 1024, 1600))}</div>
      <p class="small muted">Looking for quick answers? Read the <a class="link" href="{{root}}faq/">FAQ</a></p>
    </div>
    <form class="form-grid" data-contact novalidate>
      <div class="field"><label for="c-name">Name</label><input class="input" id="c-name" name="name" required autocomplete="name"><span class="err">Please enter your name.</span></div>
      <div class="field"><label for="c-email">Email</label><input class="input" id="c-email" name="email" type="email" required autocomplete="email"><span class="err">Please enter a valid email.</span></div>
      <div class="field"><label for="c-dates">Travel dates or preferred season</label><input class="input" id="c-dates" name="dates" placeholder="e.g. September 2026 or winter"></div>
      <div class="field"><label for="c-trav">Number of travellers</label><select class="select" id="c-trav" name="travellers">{''.join(f'<option>{n}</option>' for n in range(1, 9))}<option>9+</option></select></div>
      <div class="field full"><label for="c-exp">Preferred experience</label><select class="select" id="c-exp" name="experience" required><option value="">Choose an experience</option>{opts}</select><span class="err">Please choose an experience.</span></div>
      <div class="field full"><label for="c-msg">Message</label><textarea class="textarea" id="c-msg" name="message" placeholder="What would make this trip unforgettable for you?"></textarea></div>
      <div class="full row between"><span class="tiny muted">Demo enquiry form</span><button class="btn btn--dark" type="submit">Send your enquiry</button></div>
    </form>
  </div>
</section>"""
    return {"id": "contact", "path": "contact/index.html", "nav": "contact",
            "title": "Contact Nordlys Travel Co. — Plan Your Iceland Adventure",
            "description": "Let's plan your Iceland adventure: share your dates, travellers and preferred experience with Nordlys Travel Co. (demonstration form).",
            "image": "vik", "body": body}


def faq():
    items = "".join(f'<details><summary>{esc(q)}</summary><div class="acc__body"><p>{esc(a)}</p></div></details>' for q, a in FAQ)
    body = f"""
{page_hero('glacier2', 'FAQ', ['Questions,', 'answered honestly.'])}
<section class="section light"><div class="wrap wrap--narrow">
  <div class="acc" data-reveal>{items}</div>
  <div class="row mt-3"><a class="btn btn--dark" href="{{root}}contact/">Ask us something else</a><a class="link" href="{{root}}weather-switch/">How Weather-Switch works</a></div>
</div></section>"""
    return {"id": "faq", "path": "faq/index.html", "nav": "",
            "title": "FAQ — Weather-Switch, Northern Lights, Prices & Routes | Nordlys",
            "description": "Clear answers about the Weather-Switch Passport, changing weather, northern lights, customising your journey, prices and our illustrative routes.",
            "image": "glacier2",
            "jsonld": {"@context": "https://schema.org", "@type": "FAQPage", "mainEntity": [
                {"@type": "Question", "name": q, "acceptedAnswer": {"@type": "Answer", "text": a}} for q, a in FAQ]},
            "body": body}


def checkout():
    body = f"""
<section class="section light" style="padding-top:calc(var(--nav-h) + 60px)">
  <div class="wrap">
    <p class="eyebrow">Demo checkout</p>
    <h1 class="h2" style="margin:12px 0 30px">Review your journey</h1>
    <div class="config" data-checkout>
      <div data-checkout-items></div>
      <aside class="summary" data-checkout-summary></aside>
    </div>
  </div>
</section>"""
    return {"id": "checkout", "path": "checkout/index.html", "nav": "", "solid": True,
            "title": "Demo Checkout — Your Iceland Journey | Nordlys Travel Co.",
            "description": "Review your selected Iceland journey concepts in the Nordlys demo checkout. No payment is taken.",
            "image": "road2", "body": body}


def not_found():
    body = f"""{page_hero('footprints', '404', ['This path', 'leads nowhere.'], "Even in Iceland, some roads close. Let's find another way.", '<a class="btn btn--light" href="{root}">Back home</a><a class="btn btn--ghost" href="{root}explore/">Open the map</a>', short=False)}"""
    return {"id": "404", "path": "404.html", "nav": "", "title": "Page not found | Nordlys Travel Co.",
            "description": "This page doesn't exist.", "image": "footprints", "body": body}


def all_pages():
    pages = [home(), explore(), journeys(), weather_switch(), calendar(), stories(), journal_index(), about(), strategy(), contact(), faq(), checkout(), not_found()]
    pages += [journey(p) for p in PACKAGES]
    pages += [destination(d, i) for i, d in enumerate(DESTINATIONS)]
    pages += [article(a) for a in ARTICLES]
    return pages
