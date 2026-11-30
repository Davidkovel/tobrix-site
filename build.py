# Збирає index.html (UA) і en.html (EN) з даних нижче. Запуск: python build.py
# Усе, що треба міняти (ціни, акція, телефон), — у блоці НАЛАШТУВАННЯ.
import html, pathlib, json, urllib.parse

# ───────────────────────── НАЛАШТУВАННЯ ─────────────────────────
TEL = "093 265 17 14"
TEL_INT = "380932651714"
YOUTUBE = "https://www.youtube.com/@tobrix8"

# Акція. Щоб вимкнути: ON = False.
PROMO = {
    "ON": True,
    "PCT": 10,                              # знижка на машини, %
    "END": "2026-12-31T23:59:59+02:00",     # кінець акції (час Києва)
    "GIFT_EUR": 75,                         # подарунок: рулон BOPP (ціна для «економії»)
}

# Ціни в євро. ТИМЧАСОВІ: зараз це ціни постачальника (selofan.com, листопад 2026).
# Поставте свої — і запустіть python build.py.
PRICE = {
    "vacuum": 6800, "nirvana": 3550, "integrated": 1500, "premium": 1100, "semiauto": 2500,
    "dekor": 1100, "classic": 500, "envelope": 800, "bopp": 75, "bopp-big": 110, "tape": 60,
}

# Комплекти: (id, назва UA, назва EN, для кого UA, для кого EN, [товари], ціна комплекту €)
KITS = [
    ("start", "Старт", "Starter", "Перший цех: набити і запакувати", "First workshop: fill and wrap",
     ["nirvana", "integrated", "bopp", "tape"], 4490),
    ("pro", "Повна лінія", "Full line", "Великий обсяг без компромісів", "High volume, no compromises",
     ["vacuum", "integrated", "semiauto", "bopp-big", "tape"], 9490),
]
# ────────────────────────────────────────────────────────────────

e = html.escape

CATS = [
    ("nabyvannia", "01", ("Набивання", "Filling"), ("Машини, що набивають гільзи тютюном", "Machines that fill tubes with tobacco")),
    ("tselofan", "02", ("Пакування", "Packaging"), ("Целофанатори та запайка плівки", "Overwrappers and film sealers")),
    ("materialy", "03", ("Матеріали", "Materials"), ("Плівка й відривна стрічка", "Film and tear tape")),
]

# id, категорія, назва, тип, число, одиниця, опис, фото, характеристики, мітка
P = [
    ("vacuum", "nabyvannia", ("Вакуумна набивна машина", "Vacuum filling machine"),
     ("Електрична · для великого обсягу", "Electric · for high volume"), 9000, ("шт/год", "pcs/h"),
     ("Найшвидша в лінійці. Для великих партій.", "The fastest in the range. For big batches."),
     "vacuum-filling-machine-electricity",
     [(("Продуктивність", "Output"), ("до 9 000 шт/год", "up to 9,000 pcs/h")), (("Гільза", "Tube"), ("king size, 8,0 мм", "king size, 8.0 mm")),
      (("Привід", "Drive"), ("електричний", "electric")), (("Система різу", "Cutting"), ("алмазна", "diamond")),
      (("Ножі", "Blades"), ("термооброблена сталь", "heat-treated steel")), (("Основа", "Base"), ("алюміній", "aluminium"))],
     ("Найшвидша", "Fastest")),
    ("nirvana", "nabyvannia", ("Набивна машина Nirvana", "Nirvana filling machine"),
     ("Механічна · гільзи king size", "Mechanical · king size tubes"), 5600, ("шт/год", "pcs/h"),
     ("Механіка без компресора. Алмазний різ.", "Pure mechanics, no compressor. Diamond cut."),
     "filling-machine-nirvana",
     [(("Продуктивність", "Output"), ("до 5 600 шт/год", "up to 5,600 pcs/h")), (("Гільза", "Tube"), ("king size, фільтр 8,0 мм", "king size, 8.0 mm filter")),
      (("Система різу", "Cutting"), ("алмазна", "diamond")), (("Ножі", "Blades"), ("термооброблена сталь", "heat-treated steel")),
      (("Основа", "Base"), ("алюміній", "aluminium"))],
     ("Хіт продажу", "Best seller")),
    ("integrated", "tselofan", ("Целофанатор напівавтоматичний", "Semi-automatic overwrapper"),
     ("Інтегрована модель · загортання країв", "Integrated model · folds the edges"), 900, ("пачок/год", "packs/h"),
     ("Сам загортає краї плівки. Від розетки 220 В.", "Folds the film edges by itself. Runs on 220 V."),
     "cellophane-semi-automatic-integrated-model",
     [(("Продуктивність", "Output"), ("900 пачок/год", "900 packs/h")), (("Тип", "Type"), ("напівавтомат", "semi-automatic")),
      (("Живлення", "Power"), ("220 В", "220 V")), (("Корпус", "Body"), ("нержавіюча сталь", "stainless steel")), (("Вага", "Weight"), ("20 кг", "20 kg"))],
     ("Хіт продажу", "Best seller")),
    ("premium", "tselofan", ("Целофанатор Premium", "Premium overwrapper"),
     ("Конвертного типу · ручне пакування", "Envelope type · manual wrapping"), 19, ("кг", "kg"),
     ("Пачки, парфуми, косметика. Стоїть на столі.", "Packs, perfume, cosmetics. Fits on a table."),
     "packaging-machine-cellophane-premium-model",
     [(("Тип", "Type"), ("конвертний, ручний", "envelope, manual")), (("Вали", "Rollers"), ("алюміній", "aluminium")),
      (("Корпус", "Body"), ("нержавіюча сталь", "stainless steel")), (("Живлення", "Power"), ("220 В", "220 V")), (("Вага", "Weight"), ("19 кг", "19 kg"))],
     None),
    ("semiauto", "tselofan", ("Пакувальна машина напівавтомат", "Semi-automatic packaging machine"),
     ("Для пачок і коробок", "For packs and boxes"), 45, ("кг", "kg"),
     ("Пакує коробки сама. Тиха, можна вдома.", "Wraps boxes by itself. Quiet enough for home."),
     "semi-automatic-packaging-machine",
     [(("Тип", "Type"), ("напівавтомат", "semi-automatic")), (("Живлення", "Power"), ("220 В", "220 V")),
      (("Шум", "Noise"), ("тиха", "quiet")), (("Вага", "Weight"), ("45 кг", "45 kg")), (("Плівка", "Film"), ("є в наявності", "in stock"))],
     None),
    ("dekor", "tselofan", ("Пакувальна машина Dekor", "Dekor packing machine"),
     ("Пакування в плівку", "Film wrapping"), None, ("", ""),
     ("Компактна. Характеристики скажемо телефоном.", "Compact. Ask us for the full specs."),
     "dekor-packing-machine",
     [(("Тип", "Type"), ("пакувальна машина", "packing machine")), (("Характеристики", "Specs"), ("за запитом", "on request"))],
     None),
    ("classic", "tselofan", ("Апарат для запайки Classic", "Classic sealing machine"),
     ("Настільний", "Tabletop"), 35, ("см робоча зона", "cm working area"),
     ("Настільний, з дисплеєм температури.", "Tabletop, with a temperature display."),
     "gelatin-machine-classic-model",
     [(("Робоча ширина", "Working width"), ("до 35 см", "up to 35 cm")), (("Температура", "Temperature"), ("регулюється, дисплей", "adjustable, display")),
      (("Індикатор нагріву", "Heat indicator"), ("є", "yes")), (("Корпус", "Body"), ("нержавіюча сталь", "stainless steel")),
      (("Формат", "Format"), ("настільний", "tabletop"))],
     ("Найдоступніша", "Lowest price")),
    ("envelope", "tselofan", ("Конвертний апарат для запайки", "Envelope sealing machine"),
     ("Парфуми · мило · косметика", "Perfume · soap · cosmetics"), 2, ("робочі місця", "work stations"),
     ("Двоє працюють одночасно.", "Two people work at once."),
     "envelope-type-gelatin-machine-perfume-packaging",
     [(("Робоча зона", "Working area"), ("до 30 см", "up to 30 cm")), (("Запайка", "Sealing"), ("точкова", "spot")),
      (("Температура", "Temperature"), ("регулюється, дисплей", "adjustable, display")),
      (("Корпус", "Body"), ("нержавіюча сталь", "stainless steel")), (("Вага", "Weight"), ("16 кг", "16 kg"))],
     None),
    ("bopp", "materialy", ("Плівка BOPP", "BOPP film"), ("Для однієї пачки", "For a single pack"), 12.5, ("см ширина", "cm wide"),
     ("Прозора плівка для поштучного пакування пачок.", "Clear film for wrapping packs one by one."), None,
     [(("Призначення", "Use"), ("одна пачка", "single pack")), (("Ширина", "Width"), ("12,5 см", "12.5 cm")), (("Продаж", "Sold as"), ("рулон", "roll"))],
     None),
    ("bopp-big", "materialy", ("Плівка BOPP, великий рулон", "BOPP film, big roll"), ("Для блоків", "For cartons"), 10, ("пачок у блоці", "packs per carton"),
     ("Широкий рулон для блоку з десяти пачок.", "Wide roll for a carton of ten packs."), None,
     [(("Призначення", "Use"), ("блок 10 пачок", "carton of 10")), (("Продаж", "Sold as"), ("рулон", "roll"))],
     None),
    ("tape", "materialy", ("Відривна стрічка", "Tear tape"), ("Нитка для легкого відкривання", "Easy-open strip"), 6000, ("м у рулоні", "m per roll"),
     ("Смужка, за яку покупець відкриває пачку.", "The strip your customer pulls to open the pack."), None,
     [(("Довжина", "Length"), ("6 000 м", "6,000 m")), (("Ширина", "Width"), ("2 мм", "2 mm")), (("Продаж", "Sold as"), ("рулон", "roll"))],
     None),
]
BY = {p[0]: p for p in P}
MACHINES = [p for p in P if p[1] != "materialy"]

VIDEOS = [("8m4XbjEc7zs", ("Набивання до 8000 шт/год", "Filling up to 8,000 pcs/h")),
          ("W5ccOzmd4oE", ("Целофанатор у роботі", "Overwrapper at work")),
          ("ajmGqmzQUH0", ("Пакування гільз у пакети", "Bagging the tubes")),
          ("lWKtS33xzOQ", ("Набивання 1800 шт/год", "Filling 1,800 pcs/h"))]

# Тексти інтерфейсу: (UA, EN)
S = {
    "title": ("TOBRIX — обладнання для виробництва гільз. Ціни в €", "TOBRIX — cigarette tube production equipment. Prices in €"),
    "meta": ("Набивні машини до 9 000 шт/год, целофанатори, апарати для запайки, плівка BOPP. Ціни на сайті. Продаж, сервіс і ремонт.",
             "Filling machines up to 9,000 pcs/h, overwrappers, sealers, BOPP film. Prices on the site. Sales, service and repair."),
    "offer": ("Зимова пропозиція: −{pct}% на всі машини та рулон плівки BOPP у подарунок. До 31 грудня.",
              "Winter offer: −{pct}% on every machine and a BOPP film roll included. Until 31 December."),
    "offer_s": ("−{pct}% на машини до 31.12", "−{pct}% on machines until 31.12"),
    "left": ("Залишилось", "Ends in"),
    "d": ("д", "d"), "h": ("год", "h"), "m": ("хв", "m"), "s": ("с", "s"),
    "nav": (["Машини", "Комплекти", "Матеріали", "Контакт"], ["Machines", "Bundles", "Materials", "Contact"]),
    "eyebrow": ("Обладнання для виробництва гільз", "Cigarette tube production equipment"),
    "h1": ("Від порожньої гільзи до запакованого блоку", "From empty tube to sealed carton"),
    "lead": ("Набивні машини, целофанатори, запайка і плівка. Ціни відкриті, сервіс і ремонт — наші.",
             "Filling machines, overwrappers, sealers and film. Open prices, and we do the service and repair."),
    "see": ("Каталог і ціни", "Catalogue & prices"),
    "order": ("Замовити", "Order"),
    "live_k": ("Поки ви на цій сторінці", "Since you opened this page"),
    "live_v": ("вакуумна машина зробила б", "the vacuum machine would have filled"),
    "live_u": ("гільз", "tubes"),
    "callouts": ([("Алмазний різ", "Diamond cut"), ("Алюмінієва основа", "Aluminium base"), ("до 9 000 шт/год", "up to 9,000 pcs/h")]),
    "facts": ([("9 000", "гільз на годину"), ("8", "машин у каталозі"), ("450 €", "найнижча ціна"), ("Сервіс", "ремонт і запчастини")],
              [("9,000", "tubes per hour"), ("8", "machines in stock list"), ("€450", "lowest price"), ("Service", "repair and spare parts")]),
    "cat_k": ("Каталог", "Catalogue"),
    "cat_h": ("Вісім машин. Кожна з ціною", "Eight machines. Every one priced"),
    "specs": ("Усі характеристики", "Full specs"),
    "save": ("Ви економите", "You save"),
    "incl": ("+ рулон BOPP у подарунок", "+ BOPP roll included"),
    "shift_k": ("Одна машина за місяць", "One machine, one month"),
    "shift": ([("9 000", "за годину"), ("72 000", "за зміну, 8 год"), ("1 584 000", "за місяць, 22 зміни")],
              [("9,000", "per hour"), ("72,000", "per 8-hour shift"), ("1,584,000", "per month, 22 shifts")]),
    "shift_note": ("Вакуумна набивна машина на максимальній продуктивності «до 9 000 шт/год».",
                   "Vacuum filling machine at its rated maximum of “up to 9,000 pcs/h”."),
    "kits_k": ("Комплекти", "Bundles"),
    "kits_h": ("Цілий цех однією покупкою", "A whole workshop in one purchase"),
    "kit_sum": ("Окремо", "Separately"),
    "kit_cta": ("Замовити комплект", "Order bundle"),
    "mat_k": ("Матеріали", "Materials"),
    "mat_h": ("Плівка і стрічка в наявності", "Film and tape in stock"),
    "vid_k": ("У роботі", "At work"),
    "vid_h": ("Кожна машина — на відео", "Every machine, on video"),
    "why_k": ("Чому TOBRIX", "Why TOBRIX"),
    "why": ([("Ціни відкриті", "Не треба дзвонити, щоб дізнатися ціну."),
             ("Сервіс і ремонт", "Налаштуємо, відремонтуємо, підкажемо після продажу."),
             ("Запчастини в наявності", "Ножі, вали і деталі без місяця очікування."),
             ("Реальні відео", "Кожну машину видно в роботі на нашому YouTube.")],
            [("Open prices", "No need to call just to hear a price."),
             ("Service & repair", "We set up, repair and advise after the sale."),
             ("Spare parts in stock", "Blades, rollers and parts without a month of waiting."),
             ("Real videos", "Every machine is filmed at work on our YouTube.")]),
    "faq_k": ("Питання", "Questions"),
    "faq": ([("Ціни остаточні?", "Ціни в євро. Точну суму з доставкою підтвердимо в Telegram чи Viber."),
             ("Що входить у зимову пропозицію?", "−{pct}% на будь-яку машину і рулон плівки BOPP у подарунок. До 31 грудня."),
             ("Чи є сервіс?", "Так: обслуговування, ремонт і запчастини."),
             ("Як замовити?", "Натисніть «Замовити» і оберіть Telegram, Viber або дзвінок. Текст замовлення копіюється сам.")],
            [("Are the prices final?", "Prices are in euros. We confirm the total with delivery on Telegram or Viber."),
             ("What is in the winter offer?", "−{pct}% on any machine plus a BOPP film roll included. Until 31 December."),
             ("Do you offer service?", "Yes: maintenance, repair and spare parts."),
             ("How do I order?", "Press “Order” and choose Telegram, Viber or a call. Your order text is copied for you.")]),
    "end_k": ("Контакт", "Contact"),
    "end_h": ("Ціна, наявність і доставка — за одне повідомлення", "Price, stock and delivery in one message"),
    "end_offer": ("Зимова ціна діє ще", "Winter price ends in"),
    "sheet_h": ("Як вам зручніше?", "How would you like to order?"),
    "copied": ("Текст замовлення скопійовано. Вставте його в чат.", "Order text copied. Paste it into the chat."),
    "call": ("Подзвонити", "Call"),
    "close": ("Закрити", "Close"),
    "msg": ("Вітаю! Хочу замовити: {item}. Ціна на сайті: {price}.", "Hello! I'd like to order: {item}. Price on the site: {price}."),
    "foot": ("Продаж, обслуговування та ремонт обладнання для гільз", "Sales, service and repair of tube production equipment"),
    "vat": ("Ціни в євро, доставка окремо.", "Prices in euros, delivery extra."),
    "skip": ("До каталогу", "To the catalogue"),
}


def fmt(n, L):
    if n is None:
        return ""
    if isinstance(n, float):
        return str(n).replace(".", "," if L == 0 else ".")
    return f"{n:,}".replace(",", " " if L == 0 else ",")


def eur(n, L):
    return "€" + fmt(int(n), L) if L == 1 else fmt(int(n), L) + " €"


def promo_price(pid):
    base = PRICE[pid]
    if not PROMO["ON"] or BY[pid][1] == "materialy":
        return base, base
    return base, int(round(base * (100 - PROMO["PCT"]) / 100 / 5) * 5)


def price_html(pid, L):
    old, new = promo_price(pid)
    s = '<div class="pr">'
    s += f'<strong>{eur(new, L)}</strong>'
    if new < old:
        s += f'<s>{eur(old, L)}</s>'
    s += "</div>"
    if new < old:
        s += f'<p class="pr-n">{S["save"][L]} {eur(old - new, L)} {S["incl"][L]}</p>'
    return s


def order_btn(pid_or_name, price_txt, L, cls="b b-ink", label=None):
    return (f'<button class="{cls}" type="button" data-pedido="{e(pid_or_name)}" data-preco="{e(price_txt)}">'
            f'<span>{label or S["order"][L]}</span><i aria-hidden="true">→</i></button>')


def machine(i, p, L):
    pid, cat, name, kind, n, unit, desc, img, specs, tag = p
    _, new = promo_price(pid)
    rows = "".join(f"<li><span>{e(k[L])}</span><span>{e(v[L])}</span></li>" for k, v in specs)
    key = "".join(f"<li><span>{e(k[L])}</span><b>{e(v[L])}</b></li>" for k, v in specs[:3])
    t = f'<em class="tag">{e(tag[L])}</em>' if tag else ""
    return f'''
    <article class="m" id="m-{pid}" data-m="{i}">
      <figure class="m-img"><img src="img/cut/{img}.webp" alt="{e(name[L])}" loading="lazy" decoding="async"></figure>
      <p class="m-n">{i + 1:02d} <span>/ {len(MACHINES):02d}</span> {t}</p>
      <h3>{e(name[L])}</h3>
      <p class="m-k">{e(kind[L])}</p>
      <p class="m-d">{e(desc[L])}</p>
      <ul class="m-key">{key}</ul>
      {price_html(pid, L)}
      <div class="m-a">{order_btn(name[L], eur(new, L), L)}
        <details class="m-s"><summary>{S["specs"][L]}</summary><ul>{rows}</ul></details></div>
    </article>'''


def kits_html(L):
    out = []
    for kid, nu, ne, fu, fe, items, kprice in KITS:
        total = sum(PRICE[x] for x in items)
        lis = "".join(
            '<li>' + (f'<img src="img/cut/{BY[x][7]}.webp" alt="" loading="lazy">' if BY[x][7] else '<i class="roll" aria-hidden="true"></i>')
            + f'<span>{e(BY[x][2][L])}</span><em>{eur(PRICE[x], L)}</em></li>' for x in items)
        nome = (nu, ne)[L]
        out.append(f'''<article class="kit">
      <header><p>{e((fu, fe)[L])}</p><h3>{e(nome)}</h3></header>
      <ul>{lis}</ul>
      <footer><div class="pr"><strong>{eur(kprice, L)}</strong><s>{eur(total, L)}</s></div>
        <p class="pr-n">{S["save"][L]} {eur(total - kprice, L)}</p>
        {order_btn(nome + " (" + ", ".join(BY[x][2][L] for x in items) + ")", eur(kprice, L), L, label=S["kit_cta"][L])}</footer>
    </article>''')
    return "".join(out)


def page(L):
    offer_on = PROMO["ON"]
    pct = PROMO["PCT"]
    machines = "".join(machine(i, p, L) for i, p in enumerate(MACHINES))
    stage = "".join(f'<img src="img/cut/{p[7]}.webp" alt="" data-st="{i}"{" class=on" if i == 0 else ""} decoding="async">' for i, p in enumerate(MACHINES))
    stage_names = "".join(f'<span data-sn="{i}"{" class=on" if i == 0 else ""}>{e(p[2][L])}</span>' for i, p in enumerate(MACHINES))
    mats = "".join(
        f'<li><i class="roll" aria-hidden="true"></i><div><h3>{e(p[2][L])}</h3><p>{e(" · ".join(v[L] for _, v in p[8]))}</p></div>'
        f'<strong>{eur(PRICE[p[0]], L)}</strong>{order_btn(p[2][L], eur(PRICE[p[0]], L), L, cls="b b-line")}</li>'
        for p in P if p[1] == "materialy")
    vids = "".join(f'''<a class="v" href="https://www.youtube.com/shorts/{v}" target="_blank" rel="noopener">
      <img src="media/{v}-v.jpg" alt="" loading="lazy"><span class="v-p" aria-hidden="true"></span><b>{e(t[L])}</b></a>''' for v, t in VIDEOS)
    why = "".join(f'<li><b>{i + 1:02d}</b><h3>{e(t)}</h3><p>{e(d)}</p></li>' for i, (t, d) in enumerate(S["why"][L]))
    faq = "".join(f'<details><summary>{e(q)}</summary><p>{e(a.format(pct=pct))}</p></details>' for q, a in S["faq"][L])
    cheapest = eur(min(promo_price(p[0])[1] for p in MACHINES), L)
    facts = "".join(f'<li><b>{e(cheapest if i == 2 else v)}</b><span>{e(t)}</span></li>' for i, (v, t) in enumerate(S["facts"][L]))
    shift = "".join(f'<li data-sh="{i}"><b>{e(v)}</b><span>{e(t)}</span></li>' for i, (v, t) in enumerate(S["shift"][L]))
    nav_ids = ["katalog", "komplekty", "materialy", "kontakt"]
    nav = "".join(f'<a href="#{i}">{e(t)}</a>' for i, t in zip(nav_ids, S["nav"][L]))
    callouts = "".join(f'<li class="co co{i}"><span>{e(t[L])}</span></li>' for i, t in enumerate(S["callouts"]))
    lang = ('<a href="index.html" aria-current="page">UA</a><a href="en.html" hreflang="en">EN</a>' if L == 0 else
            '<a href="index.html" hreflang="uk">UA</a><a href="en.html" aria-current="page">EN</a>')
    offer = ""
    if offer_on:
        offer = (f'<a class="offer" href="#katalog" data-offer><span class="offer-t">{e(S["offer"][L].format(pct=pct))}</span>'
                 f'<span class="offer-t-s">{e(S["offer_s"][L].format(pct=pct))}</span>'
                 f'<span class="offer-c">{S["left"][L]} <b data-cd>—</b></span></a>')
    cfg = {"end": PROMO["END"] if offer_on else None, "u": [S[x][L] for x in ("d", "h", "m", "s")],
           "msg": S["msg"][L], "tel": TEL_INT, "L": L, "copied": S["copied"][L], "rate": 9000}
    end_offer = (f'<div class="clock" data-clock><p>{S["end_offer"][L]}</p><div>'
                 + "".join(f'<span><b data-r="{k}">00</b><i>{S[k][L]}</i></span>' for k in ("d", "h", "m", "s"))
                 + '</div></div>') if offer_on else ""
    rep = {
        "LANGCODE": ("uk", "en")[L], "TITLE": e(S["title"][L]), "META": e(S["meta"][L]), "LANG": lang, "NAV": nav,
        "TEL": TEL, "TEL_HREF": "tel:+" + TEL_INT, "OFFER": offer, "EYEBROW": S["eyebrow"][L], "H1": S["h1"][L],
        "LEAD": e(S["lead"][L]), "SEE": S["see"][L], "ORDER": S["order"][L], "LIVE_K": S["live_k"][L], "LIVE_V": S["live_v"][L],
        "LIVE_U": S["live_u"][L], "CALLOUTS": callouts, "FACTS": facts, "CAT_K": S["cat_k"][L], "CAT_H": S["cat_h"][L],
        "MACHINES": machines, "STAGE": stage, "STAGE_NAMES": stage_names, "SHIFT_K": S["shift_k"][L], "SHIFT": shift,
        "SHIFT_NOTE": S["shift_note"][L], "KITS_K": S["kits_k"][L], "KITS_H": S["kits_h"][L], "KITS": kits_html(L),
        "MAT_K": S["mat_k"][L], "MAT_H": S["mat_h"][L], "MATS": mats, "VID_K": S["vid_k"][L], "VID_H": S["vid_h"][L], "VIDEOS": vids,
        "WHY_K": S["why_k"][L], "WHY": why, "FAQ_K": S["faq_k"][L], "FAQ": faq, "END_K": S["end_k"][L], "END_H": S["end_h"][L],
        "END_OFFER": end_offer, "YT": YOUTUBE, "FOOT": S["foot"][L], "VAT": S["vat"][L], "SKIP": S["skip"][L],
        "SHEET_H": S["sheet_h"][L], "CALL": S["call"][L], "CLOSE": S["close"][L],
        "CFG": json.dumps(cfg, ensure_ascii=False), "PROMO_ON": "1" if offer_on else "0",
    }
    tpl = pathlib.Path(__file__).with_name("template.html").read_text(encoding="utf-8")
    for key, val in rep.items():
        tpl = tpl.replace("{{" + key + "}}", val)
    assert "{{" not in tpl, tpl[tpl.index("{{"):tpl.index("{{") + 40]
    return tpl


here = pathlib.Path(__file__).parent
(here / "index.html").write_text(page(0), encoding="utf-8")
(here / "en.html").write_text(page(1), encoding="utf-8")
print("index.html + en.html ok,", len(P), "товарів")
