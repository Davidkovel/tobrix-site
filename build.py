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
    "title": ("TOBRIX · Машини для набивання і пакування гільз · ціни в €", "TOBRIX · Tube filling & packaging machines · prices in €"),
    "meta": ("Набивні машини до 9 000 шт/год, целофанатори, запайка, плівка. Ціни на сайті, −10% до кінця грудня. Сервіс і ремонт.",
             "Filling machines up to 9,000 pcs/h, overwrappers, sealers, film. Prices on the site, −10% until the end of December. Service and repair."),
    "promo_bar": ("Різдвяний розпродаж: −{pct}% на всі машини + рулон плівки в подарунок", "Christmas sale: −{pct}% on every machine + a free roll of film"),
    "left": ("до кінця", "ends in"),
    "d": ("д", "d"), "h": ("год", "h"), "m": ("хв", "m"), "s": ("с", "s"),
    "h1": ("Машини для <em>гільз</em>. Ціни одразу на сайті", "Machines for <em>cigarette tubes</em>. Prices right on the site"),
    "hero_p": ("Набивання до 9 000 шт/год, целофанатори, запайка, плівка. Продаж, сервіс і ремонт.",
               "Filling up to 9,000 pcs/h, overwrappers, sealers, film. Sales, service and repair."),
    "from": ("від", "from"),
    "see": ("Дивитися ціни", "See prices"),
    "order": ("Замовити", "Order"),
    "order_promo": ("Замовити зі знижкою", "Order with discount"),
    "scroll": ("Гортайте", "Scroll"),
    "chips": (["Ціни відкрито", "Сервіс і ремонт", "Запчастини в наявності", "Відео реальних машин"],
              ["Open prices", "Service & repair", "Spare parts in stock", "Videos of real machines"]),
    "save": ("Економія", "You save"),
    "gift": ("+ рулон BOPP у подарунок", "+ free BOPP roll"),
    "specs": ("Характеристики", "Specs"),
    "swipe": ("Гортайте — машини їдуть убік →", "Keep scrolling — the machines slide sideways →"),
    "videos": ("Машини в роботі", "Machines at work"),
    "shift_k": ("Одна машина. Рахуйте самі", "One machine. Do the maths"),
    "shift_1": ("гільз за годину", "tubes per hour"),
    "shift_2": ("за зміну, 8 годин", "per 8-hour shift"),
    "shift_3": ("за місяць, 22 зміни", "per month, 22 shifts"),
    "shift_note": ("Вакуумна машина, максимальна продуктивність «до 9 000 шт/год».", "Vacuum machine at its rated maximum of “up to 9,000 pcs/h”."),
    "kits_k": ("Комплекти", "Bundles"),
    "kits_h": ("Цех під ключ. Дешевше, ніж окремо", "A whole workshop. Cheaper than buying piece by piece"),
    "kit_sum": ("Окремо", "Separately"),
    "kit_cta": ("Хочу цей комплект", "I want this bundle"),
    "mat_cta": ("Замовити плівку", "Order film"),
    "why_k": ("Чому TOBRIX", "Why TOBRIX"),
    "why": ([("€", "Ціни на сайті", "Не треба дзвонити, щоб дізнатися ціну. Усе видно одразу."),
             ("⚙", "Сервіс і ремонт", "Налаштуємо, відремонтуємо, підкажемо. Не зникаємо після продажу."),
             ("▣", "Запчастини в наявності", "Ножі, вали, деталі — без місяця очікування."),
             ("▶", "Реальні відео", "Кожну машину видно в роботі на нашому YouTube.")],
            [("€", "Prices on the site", "No need to call just to hear a price. It is all right here."),
             ("⚙", "Service & repair", "We set up, repair and advise. We don't vanish after the sale."),
             ("▣", "Spare parts in stock", "Blades, rollers, parts, without a month of waiting."),
             ("▶", "Real videos", "Every machine is filmed at work on our YouTube.")]),
    "faq_k": ("Питання", "Questions"),
    "faq": ([("Ціни остаточні?", "Ціни на сайті в євро. Точну суму з доставкою скажемо в Telegram чи Viber за кілька хвилин."),
             ("Що входить в акцію?", "−{pct}% на будь-яку машину і рулон плівки BOPP у подарунок. До 31 грудня."),
             ("Чи є сервіс?", "Так: обслуговування, ремонт і запчастини."),
             ("Як замовити?", "Натисніть «Замовити», оберіть Telegram, Viber або дзвінок. Текст замовлення вже скопійовано.")],
            [("Are the prices final?", "Prices on the site are in euros. We confirm the exact total with delivery on Telegram or Viber within minutes."),
             ("What is in the sale?", "−{pct}% on any machine plus a free BOPP film roll. Until 31 December."),
             ("Do you offer service?", "Yes: maintenance, repair and spare parts."),
             ("How do I order?", "Press “Order” and choose Telegram, Viber or a call. Your order text is already copied.")]),
    "end_k": ("Ціна · наявність · доставка", "Price · stock · delivery"),
    "end_h": ("Різдвяна ціна діє ще", "The Christmas price ends in"),
    "end_h0": ("Напишіть нам — і все розкажемо", "Message us and we'll tell you everything"),
    "sheet_h": ("Як вам зручніше?", "How would you like to order?"),
    "sheet_copied": ("Текст замовлення скопійовано — просто вставте в чат", "Order text copied — just paste it into the chat"),
    "call": ("Подзвонити", "Call"),
    "close": ("Закрити", "Close"),
    "msg": ("Вітаю! Хочу замовити: {item}. Ціна на сайті: {price}.", "Hello! I'd like to order: {item}. Price on the site: {price}."),
    "foot": ("Продаж, обслуговування та ремонт обладнання для гільз", "Sales, service and repair of tube filling equipment"),
    "vat": ("Ціни в євро. Доставку рахуємо окремо.", "Prices in euros. Delivery is quoted separately."),
    "skip": ("До товарів", "To the products"),
    "nav_kits": ("Комплекти", "Bundles"),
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


def price_html(pid, L, big=False):
    old, new = promo_price(pid)
    cls = "preco grande" if big else "preco"
    s = f'<div class="{cls}">'
    if new < old:
        s += f'<s>{eur(old, L)}</s>'
    s += f'<strong data-conta="{new}" data-eur="{L}">{eur(new, L)}</strong>'
    if new < old:
        s += f'<span class="poup">{S["save"][L]} {eur(old - new + PROMO["GIFT_EUR"], L)}</span>'
    s += "</div>"
    if new < old:
        s += f'<p class="presente">🎁 {S["gift"][L]}</p>'
    return s


def order_btn(pid, L, cls="btn"):
    _, new = promo_price(pid)
    label = S["order_promo"][L] if PROMO["ON"] and BY[pid][1] != "materialy" else S["order"][L]
    return (f'<button class="{cls}" type="button" data-pedido="{e(BY[pid][2][L])}" data-preco="{e(eur(new, L))}">'
            f'{label}<i aria-hidden="true">→</i></button>')


def num_html(n, unit, L):
    if n is None:
        return ""
    casas = 1 if isinstance(n, float) else 0
    return (f'<div class="num"><strong>{fmt(n, L)}</strong><span>{e(unit[L])}</span></div>')


def tag_html(p, L):
    return f'<span class="tag">{e(p[9][L])}</span>' if p[9] else ""


def slide(i, p, L):
    pid, cat, name, kind, n, unit, desc, img, specs, _ = p
    rows = "".join(f"<li><span>{e(k[L])}</span><span>{e(v[L])}</span></li>" for k, v in specs)
    return f'''
  <article class="slide" data-cat="{cat}">
    <div class="info">
      <p class="idx">{i + 1:02d} / {len(MACHINES):02d} {tag_html(p, L)}</p>
      <h3>{e(name[L])}</h3>
      <p class="tipo">{e(kind[L])} · {fmt(n, L)} {e(unit[L])}</p>
      {price_html(pid, L, big=True)}
      <p class="desc">{e(desc[L])}</p>
      {order_btn(pid, L)}
    </div>
    <div class="maq" data-par><img src="img/cut/{img}.webp" alt="{e(name[L])}" loading="lazy" decoding="async"></div>
    <details class="ficha" open>
      <summary class="ficha-t">{S["specs"][L]}</summary>
      <ul>{rows}</ul>
    </details>
  </article>'''


def carta(i, p, L):
    pid, _, name, kind, n, unit, desc, img, specs, _ = p
    mini = "".join(f"<li><span>{e(a[L])}</span><span>{e(b[L])}</span></li>" for a, b in specs[:3])
    return f'''<article class="carta">
      <div class="carta-foto"><img src="img/cut/{img}.webp" alt="{e(name[L])}" loading="lazy" decoding="async">{tag_html(p, L)}</div>
      <p class="idx">{i + 1:02d} / {len(MACHINES):02d} · {e(kind[L])}</p>
      <h3>{e(name[L])}</h3>
      {price_html(pid, L)}
      <ul class="mini">{mini}</ul>
      {order_btn(pid, L, "btn pequeno")}
    </article>'''


def kits_html(L):
    cards = []
    for kid, nu, ne, fu, fe, items, kprice in KITS:
        total = sum(promo_price(x)[0] for x in items)
        lis = "".join(
            (f'<li>' + (f'<img src="img/cut/{BY[x][7]}.webp" alt="" loading="lazy">' if BY[x][7] else '<b class="rolo" aria-hidden="true"></b>')
             + f'<span>{e(BY[x][2][L])}</span><em>{eur(PRICE[x], L)}</em></li>') for x in items)
        nome = (nu, ne)[L]
        cards.append(f'''<article class="kit kit-{kid}">
      <p class="kit-k">{e((fu, fe)[L])}</p>
      <h3>{e(nome)}</h3>
      <ul>{lis}</ul>
      <div class="kit-p"><span>{S["kit_sum"][L]} <s>{eur(total, L)}</s></span>
        <strong data-conta="{kprice}" data-eur="{L}">{eur(kprice, L)}</strong>
        <em class="poup">{S["save"][L]} {eur(total - kprice, L)}</em></div>
      <button class="btn" type="button" data-pedido="{e(nome)} ({', '.join(e(BY[x][2][L]) for x in items)})" data-preco="{eur(kprice, L)}">{S["kit_cta"][L]}<i aria-hidden="true">→</i></button>
    </article>''')
    return "".join(cards)


def page(L):
    kits = f'''<section class="cap kits-sec" id="komplekty">
  <header class="cap-cab"><span>{S["kits_k"][L]}</span><h2>{S["kits_h"][L]}</h2></header>
  <div class="kits">{kits_html(L)}</div>
</section>'''
    body = []
    k = 0
    for cid, no, title, line in CATS:
        cab = f'<header class="cap-cab"><span>{no}</span><h2>{e(title[L])}</h2><p>{e(line[L])}</p></header>'
        if cid == "tselofan":
            cards = []
            for p in P:
                if p[1] == "tselofan":
                    cards.append(carta(k, p, L))
                    k += 1
            body.append(f'''
<section class="cap cap-pista" id="{cid}" data-pista-sec>
  <div class="pista-palco">{cab}
    <div class="pista-janela"><div class="pista" data-pista>{"".join(cards)}</div></div>
    <p class="pista-dica" aria-hidden="true">{S["swipe"][L]}</p>
  </div>
</section>''')
            continue
        if cid == "materialy":
            body.append(kits)
        body.append(f'\n<section class="cap" id="{cid}">\n  {cab}')
        if cid == "materialy":
            cards = []
            for p in P:
                if p[1] == cid:
                    pid, _, name, kind, n, unit, desc, img, specs, _ = p
                    sp = " · ".join(v[L] for _, v in specs)
                    cards.append(f'<article class="mat"><b class="rolo" aria-hidden="true"></b><h3>{e(name[L])}</h3><p>{e(sp)}</p>'
                                 f'{price_html(pid, L)}{order_btn(pid, L, "btn pequeno vazio")}</article>')
            body.append(f'<div class="mats">{"".join(cards)}</div>')
        else:
            for p in P:
                if p[1] == cid:
                    body.append(slide(k, p, L))
                    k += 1
            # після набивання: «рахуйте самі» — число росте зі скролом
            body.append(f'''
<section class="turno" data-turno aria-label="{e(S["shift_k"][L])}">
  <div class="turno-palco">
    <p class="kick">{S["shift_k"][L]}</p>
    <div class="turno-num"><strong data-turno-n>9 000</strong></div>
    <ol class="turno-passos">
      <li data-passo="0" class="on"><b>{fmt(9000, L)}</b>{S["shift_1"][L]}</li>
      <li data-passo="1"><b>{fmt(72000, L)}</b>{S["shift_2"][L]}</li>
      <li data-passo="2"><b>{fmt(1584000, L)}</b>{S["shift_3"][L]}</li>
    </ol>
    <div class="turno-barra"><i data-turno-b></i></div>
    <p class="turno-nota">{S["shift_note"][L]}</p>
  </div>
</section>''')
        body.append("</section>")


    why = "".join(f'<li><i aria-hidden="true">{ic}</i><b>{e(t)}</b><span>{e(d)}</span></li>' for ic, t, d in S["why"][L])
    faq = "".join(f'<details><summary>{e(q)}</summary><p>{e(a.format(pct=PROMO["PCT"]))}</p></details>' for q, a in S["faq"][L])
    chips = "".join(f"<li>{e(c)}</li>" for c in S["chips"][L])
    faixa_items = (["Ціни на сайті", f"−{PROMO['PCT']}% до 31.12", "9 000 шт/год", "Нержавіюча сталь", "Сервіс і ремонт", "Запчастини в наявності", "🎁 Плівка в подарунок"],
                   ["Prices on the site", f"−{PROMO['PCT']}% until 31.12", "9,000 pcs/h", "Stainless steel", "Service & repair", "Spare parts in stock", "🎁 Free film"])[L]
    if not PROMO["ON"]:
        faixa_items = [x for x in faixa_items if "%" not in x and "🎁" not in x]
    faixa = "".join(f"<span>{e(t)}</span><i>✦</i>" for t in faixa_items)
    vids = "".join(f'''<a class="video" href="https://www.youtube.com/shorts/{v}" target="_blank" rel="noopener">
      <img src="media/{v}-v.jpg" alt="" loading="lazy"><i></i><span class="rec">● TOBRIX</span><b>{e(t[L])}</b></a>''' for v, t in VIDEOS)
    pills = [(c, t[L]) for c, _, t, _ in CATS]
    pills.insert(2, ("komplekty", S["nav_kits"][L]))
    pill = "".join(f'<a href="#{c}" data-pill="{c}">{e(t)}</a>' for c, t in pills)
    cheapest = min(promo_price(p[0])[1] for p in MACHINES)
    lang = ('<a href="index.html" aria-current="page">UA</a><a href="en.html" hreflang="en">EN</a>' if L == 0 else
            '<a href="index.html" hreflang="uk">UA</a><a href="en.html" aria-current="page">EN</a>')
    promo_bar = ""
    if PROMO["ON"]:
        promo_bar = (f'<a class="promo" href="#nabyvannia" data-promo><span class="promo-t">🎄 {S["promo_bar"][L].format(pct=PROMO["PCT"])}</span>'
                     f'<span class="promo-c"><em>{S["left"][L]}</em> <b data-cd></b></span></a>')
    end_h = S["end_h"][L] if PROMO["ON"] else S["end_h0"][L]
    cfg = {"end": PROMO["END"] if PROMO["ON"] else None, "u": [S[x][L] for x in ("d", "h", "m", "s")],
           "msg": S["msg"][L], "tel": TEL_INT, "L": L, "pct": PROMO["PCT"]}

    tpl = pathlib.Path(__file__).with_name("template.html").read_text(encoding="utf-8")
    rep = {
        "LANGCODE": ("uk", "en")[L], "TITLE": e(S["title"][L]), "META": e(S["meta"][L]), "LANG": lang,
        "TEL": TEL, "TEL_HREF": "tel:+" + TEL_INT, "PROMO": promo_bar, "H1": S["h1"][L], "HERO_P": e(S["hero_p"][L]),
        "FROM": f'{S["from"][L]} <b>{eur(cheapest, L)}</b>', "SEE": S["see"][L], "ORDER": S["order"][L], "SCROLL": S["scroll"][L],
        "CHIPS": chips, "FAIXA": faixa, "VIDEOS": vids, "VIDEOS_H": S["videos"][L], "SECOES": "".join(body),
        "WHY_K": S["why_k"][L], "WHY": why, "FAQ_K": S["faq_k"][L], "FAQ": faq, "END_K": S["end_k"][L], "END_H": end_h,
        "YT": YOUTUBE, "FOOT": S["foot"][L], "VAT": S["vat"][L], "PILL": pill, "SKIP": S["skip"][L],
        "SHEET_H": S["sheet_h"][L], "COPIED": S["sheet_copied"][L], "CALL": S["call"][L], "CLOSE": S["close"][L],
        "CFG": json.dumps(cfg, ensure_ascii=False), "COPIED_JS": json.dumps(S["sheet_copied"][L], ensure_ascii=False), "HAS_PROMO": "1" if PROMO["ON"] else "0",
    }
    for key, val in rep.items():
        tpl = tpl.replace("{{" + key + "}}", val)
    assert "{{" not in tpl, tpl[tpl.index("{{"):tpl.index("{{") + 40]
    return tpl


here = pathlib.Path(__file__).parent
(here / "index.html").write_text(page(0), encoding="utf-8")
(here / "en.html").write_text(page(1), encoding="utf-8")
print("index.html + en.html ok,", len(P), "товарів")
