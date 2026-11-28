# -*- coding: utf-8 -*-
"""Shared HTML helpers, icons, <head>, navigation and footer."""
import html as _html
import json
from content import SITE, P, V

esc = _html.escape


def px(key, w=1600):
    pid = P[key] if isinstance(key, str) else key
    return f"https://images.pexels.com/photos/{pid}/pexels-photo-{pid}.jpeg?auto=compress&cs=tinysrgb&w={w}"


def img(key, alt, sizes="100vw", widths=(640, 1024, 1600, 2200), cls="", eager=False, attrs=""):
    srcset = ", ".join(f"{px(key, w)} {w}w" for w in widths)
    load = 'fetchpriority="high"' if eager else 'loading="lazy"'
    c = f' class="{cls}"' if cls else ""
    return (f'<img{c} src="{px(key, widths[min(2, len(widths)-1)])}" srcset="{srcset}" sizes="{sizes}" '
            f'alt="{esc(alt)}" {load} decoding="async" {attrs}>')


def video(key, poster=None, cls="", autoplay=True, attrs=""):
    p = f' poster="{px(poster, 1280)}"' if poster else ""
    a = "autoplay muted loop playsinline" if autoplay else "muted loop playsinline"
    c = f' class="{cls}"' if cls else ""
    return f'<video{c} {a} preload="metadata"{p} {attrs}><source src="{V[key]}" type="video/mp4"></video>'


I = {
    "logo": '<svg viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 25 10.5 14.5l4.8 6 5.2-8.5L29 25"/><path d="M4.5 10.5C10 5 22 5 27.5 10.5" opacity=".8"/><path d="M8 13.2c5-3.6 11-3.6 16 0" opacity=".5"/></svg>',
    "cart": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8z"/><path d="M9 8V6a3 3 0 0 1 6 0v2"/></svg>',
    "menu": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path class="l1" d="M4 9h16"/><path class="l2" d="M4 15h16"/></svg>',
    "close": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>',
    "share": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3v12M7.5 7.5 12 3l4.5 4.5"/><path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/></svg>',
    "left": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
    "right": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 5l7 7-7 7"/></svg>',
    "play": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M8 5.5v13l11-6.5z"/></svg>',
    "pause": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 5h3.5v14H7zM13.5 5H17v14h-3.5z"/></svg>',
    "sound": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 0 1 0 7"/></svg>',
    "mute": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M17 9l4 6M21 9l-4 6"/></svg>',
    "link": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>',
    "whatsapp": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8s-.4-.1-.6.1-.7.8-.8 1-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.3-.4.3-.4.7-1.4.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6a2.7 2.7 0 0 0 1.8-1.2 2.2 2.2 0 0 0 .1-1.3c0-.1-.2-.2-.4-.3z"/></svg>',
    "x": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M17.8 3h3.1l-6.8 7.7 8 10.3h-6.2l-4.9-6.3L5.4 21H2.3l7.2-8.3L1.8 3h6.4l4.4 5.8zm-1.1 16.2h1.7L7.4 4.7H5.6z"/></svg>',
    "facebook": '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M13.5 21v-8h2.7l.4-3.2h-3.1V7.8c0-.9.3-1.5 1.6-1.5h1.6V3.4a22 22 0 0 0-2.4-.1c-2.4 0-4 1.4-4 4.1v2.4H7.7V13h2.6v8z"/></svg>',
    "mail": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/></svg>',
    "check": '<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="32" cy="32" r="29"/><path d="M20 33l8 8 16-17"/></svg>',
    "plus": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    "minus": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
    "reset": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 12a8 8 0 1 0 2.4-5.7L4 8.5"/><path d="M4 4v4.5h4.5"/></svg>',
    "rotate": '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12a9 9 0 1 1-3-6.7L21 8"/><path d="M21 3v5h-5"/></svg>',
}

NAV = [
    ("explore/", "Explore Iceland", "explore"),
    ("journeys/", "Our Journeys", "journeys"),
    ("weather-switch/", "Weather-Switch", "weather-switch"),
    ("calendar/", "Travel Calendar", "calendar"),
    ("stories/", "Stories", "stories"),
    ("journal/", "Journal", "journal"),
    ("about/", "About", "about"),
    ("contact/", "Contact", "contact"),
]


def share_button(title, text="", label="Share", cls="btn btn--ghost btn--sm", down=False):
    d = " down" if down else ""
    return (f'<div class="share" data-share data-title="{esc(title)}" data-text="{esc(text)}">'
            f'<button class="{cls}" type="button" aria-haspopup="true" aria-expanded="false">{I["share"]}<span>{label}</span></button>'
            f'<div class="share-menu{d}" role="menu">'
            f'<button type="button" data-act="copy" role="menuitem">{I["link"]} Copy link</button>'
            f'<a data-act="whatsapp" role="menuitem" target="_blank" rel="noopener">{I["whatsapp"]} WhatsApp</a>'
            f'<a data-act="x" role="menuitem" target="_blank" rel="noopener">{I["x"]} X / Twitter</a>'
            f'<a data-act="facebook" role="menuitem" target="_blank" rel="noopener">{I["facebook"]} Facebook</a>'
            f'<a data-act="email" role="menuitem">{I["mail"]} Email</a>'
            f'</div></div>')


def head(page, root):
    title = page["title"]
    desc = page["description"]
    image = px(page.get("image", "jokulsarlon"), 1200)
    canon = ""
    if SITE["url"]:
        url = SITE["url"].rstrip("/") + "/" + page["path"].replace("index.html", "")
        canon = f'<link rel="canonical" href="{url}">\n<meta property="og:url" content="{url}">'
    ld = ""
    if page.get("jsonld"):
        ld = '<script type="application/ld+json">' + json.dumps(page["jsonld"], ensure_ascii=False) + '</script>'
    return f"""<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>{esc(title)}</title>
<meta name="description" content="{esc(desc)}">
<meta name="theme-color" content="#102F35">
<meta property="og:type" content="{page.get('og_type', 'website')}">
<meta property="og:site_name" content="Nordlys Travel Co.">
<meta property="og:title" content="{esc(page.get('og_title', title))}">
<meta property="og:description" content="{esc(desc)}">
<meta property="og:image" content="{image}">
<meta property="og:image:width" content="1200">
<meta property="og:image:alt" content="{esc(page.get('image_alt', page.get('og_title', title)))}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{esc(page.get('og_title', title))}">
<meta name="twitter:description" content="{esc(desc)}">
<meta name="twitter:image" content="{image}">
{canon}
<link rel="icon" href="{root}assets/img/favicon.svg" type="image/svg+xml">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="preconnect" href="https://images.pexels.com">
<link href="https://fonts.googleapis.com/css2?family=Caveat:wght@500&family=Instrument+Serif:ital@0;1&family=Inter:wght@400;500;600;700&display=swap" rel="stylesheet">
<link rel="stylesheet" href="{root}assets/css/style.css">
<script type="importmap">{{"imports":{{"three":"https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js","three/addons/":"https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/"}}}}</script>
{ld}
</head>"""


def nav(active, root, solid=False):
    cur = ' aria-current="page"'
    links = "".join(
        f'<a href="{root}{h}"{cur if k == active else ""}>{t}</a>' for h, t, k in NAV)
    mlinks = "".join(f'<a href="{root}{h}" style="transition-delay:{.05 + i * .04:.2f}s">{t}</a>' for i, (h, t, k) in enumerate(NAV))
    return f"""<a class="skip" href="#main">Skip to content</a>
<header class="nav{' nav--solid' if solid else ''}" data-nav{' data-solid' if solid else ''}>
  <div class="nav__in">
    <a class="brand" href="{root}" aria-label="Nordlys Travel Co. — home">{I['logo']}<span>NORDLYS</span></a>
    <nav class="nav__links" aria-label="Main">{links}</nav>
    <div class="nav__tools">
      <button class="icon-btn cart-btn" type="button" data-cart-open aria-label="Open cart">{I['cart']}<span class="cart-count" data-cart-count>0</span></button>
      <button class="icon-btn menu-btn" type="button" data-menu aria-label="Open menu" aria-expanded="false">{I['menu']}</button>
    </div>
  </div>
</header>
<div class="mobile-menu" id="mobile-menu" aria-hidden="true">
  <a href="{root}" style="transition-delay:0s">Home</a>{mlinks}
  <a class="small" href="{root}faq/" style="margin-top:24px">FAQ</a>
  <a class="small" href="{root}strategy/">Behind the brand — marketing strategy</a>
</div>"""


def footer(root):
    return f"""<footer class="footer">
  <div class="wrap">
    <p class="footer__big">Discover Iceland<br><em class="i">beyond the ordinary.</em></p>
    <div class="footer__cols">
      <div>
        <h4>Newsletter</h4>
        <p class="small" style="opacity:.75;max-width:32ch">Seasonal travel notes, new routes and local moments. Once a month, never more.</p>
        <form class="newsletter" data-newsletter novalidate>
          <label class="sr-only" for="nl-email">Email address</label>
          <input id="nl-email" type="email" placeholder="Your email" required autocomplete="email">
          <button class="btn btn--light btn--sm" type="submit">Subscribe</button>
        </form>
        <p class="tiny" style="opacity:.5;margin-top:10px">Demonstration form — no email is stored or sent.</p>
      </div>
      <div>
        <h4>Explore</h4>
        <a href="{root}explore/">Interactive map</a>
        <a href="{root}journeys/">Our journeys</a>
        <a href="{root}weather-switch/">Weather-Switch Passport</a>
        <a href="{root}calendar/">Travel calendar</a>
      </div>
      <div>
        <h4>Inspiration</h4>
        <a href="{root}stories/">Stories &amp; Reels</a>
        <a href="{root}journal/">Journal</a>
        <a href="{root}about/">About Nordlys</a>
        <a href="{root}strategy/">Behind the brand</a>
      </div>
      <div>
        <h4>Help</h4>
        <a href="{root}contact/">Contact</a>
        <a href="{root}faq/">FAQ</a>
        <a href="{root}checkout/">Your trip cart</a>
        <a href="https://www.instagram.com/" target="_blank" rel="noopener">{SITE['instagram']} (concept)</a>
      </div>
    </div>
    <div class="footer__legal">
      <span>© Nordlys Travel Co. — {SITE['disclaimer']}</span>
      <span>Photos &amp; videos: Pexels (free licence). Map data: Natural Earth (public domain).</span>
    </div>
  </div>
</footer>
<div class="scrim" data-scrim></div>
<aside class="drawer" data-drawer aria-label="Your trip cart" aria-hidden="true">
  <div class="drawer__head"><h2 class="h4">Your trip cart</h2><button class="icon-btn" type="button" data-cart-close aria-label="Close cart">{I['close']}</button></div>
  <div class="drawer__body" data-cart-items></div>
  <div class="drawer__foot" data-cart-foot></div>
</aside>
<div class="toast" role="status" aria-live="polite" data-toast></div>"""


def page_html(page):
    depth = page["path"].count("/")
    root = "../" * depth
    body = page["body"].replace("{root}", root)
    return (head(page, root) +
            f'\n<body data-page="{page["id"]}" data-root="{root}"{page.get("body_attrs", "")}>\n' +
            nav(page.get("nav", ""), root, page.get("solid", False)) +
            f'\n<main id="main">\n{body}\n</main>\n' +
            footer(root) +
            f'\n<script type="module" src="{root}assets/js/site.js"></script>\n</body>\n</html>\n')
