# v4: як detalhesdosal.com/visita — оливковий фон, серіф-заголовки, кожен товар окремим «поверхом»:
# назва + головне число праворуч, опис, велике фото ліворуч, характеристики праворуч.
# Дані (P, PRICE, VIDEOS, CATS) беруться з build.py. Запуск: python build_v4.py
import json, pathlib, html, runpy

D = runpy.run_path(str(pathlib.Path(__file__).with_name("build.py")), run_name="dados")
P, PRICE, VIDEOS, CATS, BY = D["P"], D["PRICE"], D["VIDEOS"], D["CATS"], D["BY"]
TEL, TEL_INT, YOUTUBE = D["TEL"], D["TEL_INT"], D["YOUTUBE"]
e = html.escape

IMG = {"bopp": "bopp-film", "bopp-big": "bopp-film-big-roll", "tape": "easy-release-tape"}

# довші описи: що це і кому
DESC = {
    "vacuum": ("Електрична машина, яка сама набиває гільзи king size тютюном. Вакуум рівно затягує тютюн, алмазний різ і загартовані ножі тримають точність. Для цеху, де потрібні великі партії щодня.",
               "An electric machine that fills king size tubes with tobacco by itself. Vacuum draws the tobacco in evenly, the diamond cut and hardened blades keep it precise. For a workshop making big batches every day."),
    "nirvana": ("Механічна набивна машина без компресора: менше деталей, менше поломок. Алюмінієва основа, алмазний різ. Добрий старт для малого виробництва.",
                "A mechanical filling machine with no compressor: fewer parts, fewer breakdowns. Aluminium base, diamond cut. A good start for a small workshop."),
    "integrated": ("Загортає пачку в целофан і сам підгинає краї плівки. Працює від звичайної розетки 220 В, корпус з нержавіючої сталі.",
                   "Wraps a pack in cellophane and folds the film edges by itself. Runs from a normal 220 V socket, stainless steel body."),
    "premium": ("Ручний целофанатор конвертного типу. Стоїть на столі, пакує пачки, парфуми й косметику. Вали алюмінієві, корпус нержавіючий.",
                "A manual envelope-type overwrapper. Sits on a table and wraps packs, perfume and cosmetics. Aluminium rollers, stainless body."),
    "semiauto": ("Напівавтомат для пачок і коробок. Працює тихо, тож підходить навіть для невеликого приміщення. Плівка до нього є в наявності.",
                 "A semi-automatic machine for packs and boxes. It runs quietly, so it suits even a small room. Film for it is in stock."),
    "dekor": ("Компактна машина для пакування в плівку. Точні характеристики і комплектацію скажемо телефоном.",
              "A compact film wrapping machine. We give the exact specs and set by phone."),
    "classic": ("Настільний апарат для запайки плівки з дисплеєм температури і індикатором нагріву. Робоча ширина до 35 см.",
                "A tabletop film sealer with a temperature display and a heating light. Working width up to 35 cm."),
    "envelope": ("Апарат для запайки конвертом: парфуми, мило, косметика. Два робочі місця — двоє людей працюють одночасно.",
                 "An envelope sealer for perfume, soap and cosmetics. Two work stations, so two people work at once."),
    "bopp": ("Прозора плівка BOPP для поштучного пакування пачок.", "Clear BOPP film for wrapping packs one by one."),
    "bopp-big": ("Широкий рулон BOPP, щоб загортати блок з десяти пачок.", "A wide BOPP roll for wrapping a carton of ten packs."),
    "tape": ("Відривна стрічка: смужка, за яку покупець відкриває пачку.", "Tear tape: the strip your customer pulls to open the pack."),
}

T = {
    "title": ("TOBRIX — машини для набивання і пакування гільз", "TOBRIX — tube filling and packing machines"),
    "meta": ("Набивні машини до 9 000 шт/год, целофанатори, апарати для запайки, плівка BOPP. Опис, характеристики і ціни. Продаж, сервіс і ремонт.",
             "Filling machines up to 9,000 pcs/h, overwrappers, sealers, BOPP film. Descriptions, specs and prices. Sales, service and repair."),
    "nav": (["Машини", "Матеріали", "Відео", "Контакт"], ["Machines", "Materials", "Videos", "Contact"]),
    "watch": ("Відео", "Video"),
    "k": ("Обладнання для виробництва гільз", "Cigarette tube production equipment"),
    "h1": ("Від порожньої гільзи<br>до запакованого блоку", "From an empty tube<br>to a sealed carton"),
    "lead": ("TOBRIX продає машини, що набивають гільзи тютюном, целофанатори, апарати для запайки і плівку. Налаштовуємо, ремонтуємо, тримаємо запчастини.",
             "TOBRIX sells machines that fill tubes with tobacco, overwrappers, film sealers and film. We set them up, repair them and keep spare parts."),
    "total": ("машин у каталозі", "machines in the catalogue"),
    "see": ("Дивитися машини", "See the machines"),
    "order": ("Замовити", "Order"),
    "specs": ("Характеристики", "Specifications"),
    "price": ("Ціна", "Price"),
    "ask": ("ціна за запитом", "price on request"),
    "mat_h": ("Матеріали", "Materials"), "mat_l": ("Плівка й відривна стрічка — в наявності.", "Film and tear tape, in stock."),
    "vid_h": ("Машини в роботі", "Machines at work"), "vid_l": ("Короткі відео з нашого YouTube.", "Short videos from our YouTube."),
    "srv_h": ("Сервіс", "Service"),
    "srv": ([("Налаштування", "при покупці"), ("Ремонт", "усіх машин з каталогу"), ("Запчастини", "ножі, вали, деталі в наявності"), ("Доставка", "по Україні")],
            [("Set-up", "with every purchase"), ("Repair", "for every machine here"), ("Spare parts", "blades, rollers, parts in stock"), ("Delivery", "across Ukraine")]),
    "end_h": ("Контакт", "Contact"), "end_l": ("Ціна, наявність і доставка — одним дзвінком або повідомленням.", "Price, stock and delivery in one call or message."),
    "call": ("Подзвонити", "Call"), "close": ("Закрити", "Close"), "sheet_h": ("Як вам зручніше?", "How would you like to order?"),
    "copied": ("Текст замовлення скопійовано. Вставте його в чат.", "Order text copied. Paste it into the chat."),
    "msg": ("Вітаю! Хочу замовити: {item}. Ціна на сайті: {price}.", "Hello! I'd like to order: {item}. Price on the site: {price}."),
    "foot": ("Продаж, обслуговування та ремонт обладнання для гільз", "Sales, service and repair of tube equipment"),
    "vat": ("Ціни в євро, доставка окремо.", "Prices in euros, delivery extra."),
}


def fmt(n, L):
    if isinstance(n, float):
        return str(n).replace(".", "," if L == 0 else ".")
    return f"{n:,}".replace(",", " " if L == 0 else ",")


def eur(n, L):
    return "€" + fmt(int(n), L) if L == 1 else fmt(int(n), L) + " €"


def btn(item, price, L, cls="b"):
    return (f'<button class="{cls}" type="button" data-pedido="{e(item)}" data-preco="{e(price)}">'
            f'{T["order"][L]}<i aria-hidden="true">→</i></button>')


def item(no, p, L):
    pid, cat, name, kind, n, unit, desc, img, specs, tag = p
    price = eur(PRICE[pid], L)
    big = f'{fmt(n, L)} {unit[L]}' if n is not None and pid != "dekor" else kind[L]
    rows = "".join(f'<li data-r><span>{e(k[L])}</span><span>{e(v[L])}</span></li>' for k, v in specs)
    t = f'<em class="tag">{e(tag[L])}</em>' if tag else ""
    return f'''
<section class="it" id="m-{pid}">
  <header class="it-h" data-r>
    <div><p class="it-k">{no:02d} · {e(kind[L])}</p><h3>{e(name[L])}</h3></div>
    <p class="it-n">{e(big)}</p>
  </header>
  <p class="it-d" data-r>{e(DESC[pid][L])}</p>
  <div class="it-g">
    <figure class="it-f" data-r>
      <div class="foto">{t}<img src="img/cut/{img}.webp" alt="{e(name[L])}" loading="lazy" decoding="async"></div>
      <figcaption><span>{e(name[L])}</span><span>{price}</span></figcaption>
    </figure>
    <div class="it-s">
      <p class="it-sk">{T["specs"][L]}</p>
      <ul>{rows}<li data-r class="pr"><span>{T["price"][L]}</span><span>{price}</span></li></ul>
      {btn(name[L], price, L)}
    </div>
  </div>
</section>'''


def page(L):
    body, no = [], 0
    for cid, num, title, line in CATS:
        if cid == "materialy":
            continue
        body.append(f'<div class="grp" data-r><span>{num}</span><h2>{e(title[L])}</h2><p>{e(line[L])}</p></div>')
        for p in P:
            if p[1] == cid:
                no += 1
                body.append(item(no, p, L))
    mats = "".join(f'''<article class="mat" data-r>
      <div class="foto foto-s"><img src="img/cut/{IMG[p[0]]}.webp" alt="{e(p[2][L])}" loading="lazy"></div>
      <h3>{e(p[2][L])}</h3><p>{e(DESC[p[0]][L])}</p>
      <ul>{"".join(f"<li><span>{e(k[L])}</span><span>{e(v[L])}</span></li>" for k, v in p[8])}</ul>
      <div class="mat-f"><strong>{eur(PRICE[p[0]], L)}</strong>{btn(p[2][L], eur(PRICE[p[0]], L), L, "b b-s")}</div>
    </article>''' for p in P if p[1] == "materialy")
    vids = "".join(f'''<a class="v" data-r href="https://www.youtube.com/shorts/{v}" target="_blank" rel="noopener">
      <img src="media/{v}-v.jpg" alt="" loading="lazy"><span class="play" aria-hidden="true">▶</span><b>{e(t[L])}</b></a>''' for v, t in VIDEOS)
    srv = "".join(f'<li data-r><span>{e(a)}</span><span>{e(b)}</span></li>' for a, b in T["srv"][L])
    nav = "".join(f'<a href="#{i}">{e(t)}</a>' for i, t in zip(["katalog", "materialy", "video", "kontakt"], T["nav"][L]))
    lang = ('<a href="index.html" aria-current="page">UA</a><a href="en.html" hreflang="en">EN</a>' if L == 0 else
            '<a href="index.html" hreflang="uk">UA</a><a href="en.html" aria-current="page">EN</a>')
    cfg = {"msg": T["msg"][L], "tel": TEL_INT, "copied": T["copied"][L]}
    rep = {"LANGCODE": ("uk", "en")[L], "TITLE": e(T["title"][L]), "META": e(T["meta"][L]), "NAV": nav, "LANG": lang,
           "TEL": TEL, "TEL_HREF": "tel:+" + TEL_INT, "WATCH": T["watch"][L], "K": T["k"][L], "H1": T["h1"][L],
           "LEAD": e(T["lead"][L]), "N": str(no), "TOTAL": T["total"][L], "SEE": T["see"][L], "ORDER": T["order"][L],
           "ITEMS": "".join(body), "MAT_H": T["mat_h"][L], "MAT_L": T["mat_l"][L], "MATS": mats,
           "VID_H": T["vid_h"][L], "VID_L": T["vid_l"][L], "VIDEOS": vids, "SRV_H": T["srv_h"][L], "SRV": srv,
           "END_H": T["end_h"][L], "END_L": T["end_l"][L], "YT": YOUTUBE, "FOOT": T["foot"][L], "VAT": T["vat"][L],
           "SHEET_H": T["sheet_h"][L], "CALL": T["call"][L], "CLOSE": T["close"][L], "CFG": json.dumps(cfg, ensure_ascii=False)}
    tpl = pathlib.Path(__file__).with_name("template_v4.html").read_text(encoding="utf-8")
    for k, v in rep.items():
        tpl = tpl.replace("{{" + k + "}}", v)
    assert "{{" not in tpl, tpl[tpl.index("{{"):tpl.index("{{") + 30]
    return tpl


here = pathlib.Path(__file__).parent
(here / "index.html").write_text(page(0), encoding="utf-8")
(here / "en.html").write_text(page(1), encoding="utf-8")
print("v4 ok")
