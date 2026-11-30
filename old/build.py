# Збирає index.html з даних нижче. Запуск: python build.py
import html, pathlib

TEL = "093 265 17 14"
TEL_HREF = "tel:+380932651714"

CATS = [
    ("nabyvannia", "01", "Набивання", "Машини, що набивають гільзи тютюном"),
    ("tselofan", "02", "Пакування", "Целофанатори та запайка плівки"),
    ("materialy", "03", "Матеріали", "Плівка й відривна стрічка"),
]

# (категорія, назва, тип, число, одиниця, опис, фото або None, [(характеристика, значення)])
P = [
    ("nabyvannia", "Вакуумна набивна машина", "Електрична · для великого обсягу", 9000, "шт/год",
     "Найшвидша в лінійці. Для великих партій.",
     "vacuum-filling-machine-electricity",
     [("Продуктивність", "до 9 000 шт/год"), ("Гільза", "king size, 8,0 мм"), ("Привід", "електричний"),
      ("Система різу", "алмазна"), ("Ножі", "термооброблена сталь"), ("Основа", "алюміній")]),
    ("nabyvannia", "Набивна машина Nirvana", "Механічна · гільзи king size", 5600, "шт/год",
     "Механіка без компресора. Алмазний різ.",
     "filling-machine-nirvana",
     [("Продуктивність", "до 5 600 шт/год"), ("Гільза", "king size, фільтр 8,0 мм"), ("Система різу", "алмазна"),
      ("Ножі", "термооброблена сталь"), ("Основа", "алюміній")]),
    ("tselofan", "Целофанатор напівавтоматичний", "Інтегрована модель · загортання країв", 900, "пачок/год",
     "Сам загортає краї плівки. Від розетки 220 В.",
     "cellophane-semi-automatic-integrated-model",
     [("Продуктивність", "900 пачок/год"), ("Тип", "напівавтомат"), ("Живлення", "220 В"),
      ("Корпус", "нержавіюча сталь"), ("Вага", "20 кг")]),
    ("tselofan", "Целофанатор Premium", "Конвертного типу · ручне пакування", 19, "кг",
     "Пачки, парфуми, косметика. Стоїть на столі.",
     "packaging-machine-cellophane-premium-model",
     [("Тип", "конвертний, ручний"), ("Вали", "алюміній"), ("Корпус", "нержавіюча сталь"),
      ("Живлення", "220 В"), ("Вага", "19 кг")]),
    ("tselofan", "Пакувальна машина напівавтомат", "Для пачок і коробок", 45, "кг",
     "Пакує коробки сама. Тиха, можна вдома.",
     "semi-automatic-packaging-machine",
     [("Тип", "напівавтомат"), ("Живлення", "220 В"), ("Шум", "тиха"), ("Вага", "45 кг"), ("Плівка", "є в наявності")]),
    ("tselofan", "Пакувальна машина Dekor", "Пакування в плівку", None, "",
     "Компактна. Характеристики скажемо телефоном.",
     "dekor-packing-machine",
     [("Тип", "пакувальна машина"), ("Характеристики", "за запитом")]),
    ("zapaika", "Апарат для запайки Classic", "Настільний", 35, "см робоча зона",
     "Настільний, з дисплеєм температури.",
     "gelatin-machine-classic-model",
     [("Робоча ширина", "до 35 см"), ("Температура", "регулюється, дисплей"), ("Індикатор нагріву", "є"),
      ("Корпус", "нержавіюча сталь"), ("Формат", "настільний")]),
    ("zapaika", "Конвертний апарат для запайки", "Парфуми · мило · косметика", 2, "робочі місця",
     "Двоє працюють одночасно.",
     "envelope-type-gelatin-machine-perfume-packaging",
     [("Робоча зона", "до 30 см"), ("Запайка", "точкова"), ("Температура", "регулюється, дисплей"),
      ("Корпус", "нержавіюча сталь"), ("Вага", "16 кг")]),
    ("materialy", "Плівка BOPP", "Для однієї пачки", 12.5, "см ширина",
     "Прозора плівка для поштучного пакування пачок. Продається рулонами.", None,
     [("Призначення", "одна пачка"), ("Ширина", "12,5 см"), ("Продаж", "рулон")]),
    ("materialy", "Плівка BOPP, великий рулон", "Для блоків", 10, "пачок у блоці",
     "Широкий рулон, щоб загортати блок із десяти пачок.", None,
     [("Призначення", "блок 10 пачок"), ("Продаж", "рулон")]),
    ("materialy", "Відривна стрічка", "Нитка для легкого відкривання", 6000, "м у рулоні",
     "Другий рулон на целофанаторі: смужка, за яку покупець відкриває пачку.", None,
     [("Довжина", "6 000 м"), ("Ширина", "2 мм"), ("Продаж", "рулон")]),
]

VIDEOS = [("8m4XbjEc7zs", "Набивання до 8000 шт/год"), ("W5ccOzmd4oE", "Целофанатор у роботі"),
          ("ajmGqmzQUH0", "Пакування гільз у пакети"), ("lWKtS33xzOQ", "Набивання 1800 шт/год")]

e = html.escape


def fmt(n):
    if n is None:
        return ""
    if isinstance(n, float):
        return str(n).replace(".", ",")
    return f"{n:,}".replace(",", " ")


def num_html(n, unit):
    if n is None:
        return '<div class="num"><strong>Dekor</strong></div>'
    casas = 1 if isinstance(n, float) else 0
    return (f'<div class="num"><strong data-conta="{n}" data-casas="{casas}">{fmt(n)}</strong>'
            f'<span>{e(unit)}</span></div>')


def slide(i, p):
    cat, name, kind, n, unit, desc, img, specs = p
    if img:
        vis = (f'<img src="img/cut/{img}.webp" alt="{e(name)}" loading="{"eager" if i == 0 else "lazy"}" '
               f'decoding="async">')
    else:
        vis = f'<b class="vazio" aria-hidden="true">{fmt(n)}</b>'
    rows = "".join(f"<li><span>{e(k)}</span><span>{e(v)}</span></li>" for k, v in specs)
    return f'''
  <article class="slide" data-cat="{cat}">
    <div class="info">
      <p class="idx">{i + 1:02d} / 08</p>
      <h3>{e(name)}</h3>
      <p class="tipo">{e(kind)}</p>
      {num_html(n, unit)}
      <p class="desc">{e(desc)}</p>
      <a class="btn" href="{TEL_HREF}">Дізнатися ціну</a>
    </div>
    <div class="maq" data-par>{vis}</div>
    <details class="ficha" open>
      <summary class="ficha-t">Характеристики</summary>
      <ul>{rows}</ul>
    </details>
  </article>'''


body = []
k = 0
HORA = {"nabyvannia": "09:00", "tselofan": "11:00", "materialy": "14:00"}


def carta(i, p):
    _, name, kind, n, unit, desc, img, specs = p
    mini = "".join(f"<li><span>{e(a)}</span><span>{e(b)}</span></li>" for a, b in specs[:4])
    return f'''<article class="carta">
      <div class="carta-foto"><img src="img/cut/{img}.webp" alt="{e(name)}" loading="lazy" decoding="async"></div>
      <p class="idx">{i + 1:02d} / 08 · {e(kind)}</p>
      <h3>{e(name)}</h3>
      {num_html(n, unit)}
      <ul class="mini">{mini}</ul>
    </article>'''


for cid, no, title, line in CATS:
    cab = f'<header class="cap-cab"><span>{no}</span><h2>{e(title)}</h2><p>{e(line)}</p></header>'
    if cid == "tselofan":
        cards = []
        for p in P:
            if p[0] in ("tselofan", "zapaika"):
                cards.append(carta(k, p))
                k += 1
        body.append(f'''
<section class="cap cap-pista" id="{cid}" data-hora="{HORA[cid]}" data-pista-sec>
  <div class="pista-palco">{cab}
    <div class="pista-janela"><div class="pista" data-pista>{"".join(cards)}</div></div>
    <p class="pista-dica" aria-hidden="true">Гортайте — машини їдуть убік →</p>
  </div>
</section>''')
        continue
    body.append(f'''
<section class="cap" id="{cid}" data-hora="{HORA[cid]}">
  {cab}''')
    if cid == "materialy":
        cards = []
        for p in P:
            if p[0] == cid:
                _, name, kind, n, unit, desc, img, specs = p
                sp = " · ".join(v for _, v in specs)
                cards.append(f'<article class="mat"><b data-conta="{n}" data-casas="{1 if isinstance(n, float) else 0}">{fmt(n)}</b>'
                             f'<span class="mat-u">{e(unit)}</span><h3>{e(name)}</h3><p>{e(sp)}</p></article>')
                k += 1
        body.append(f'<div class="mats">{"".join(cards)}</div><p class="mats-cta"><a class="btn" href="{TEL_HREF}">Дізнатися ціну плівки</a></p>')
    else:
        for p in P:
            if p[0] == cid:
                body.append(slide(k, p))
                k += 1
    body.append("</section>")

faixa_items = ["9 000 шт/год", "5 600 шт/год", "900 пачок/год", "Нержавіюча сталь", "220 В",
               "Обслуговування і ремонт", "6 000 м стрічки", "Запчастини в наявності"]
faixa = "".join(f"<span>{e(t)}</span><i>✦</i>" for t in faixa_items)
vids = "".join(f'''<a class="video" href="https://www.youtube.com/shorts/{v}" target="_blank" rel="noopener">
      <img src="media/{v}-v.jpg" alt="" loading="lazy"><i></i><span class="rec">● TOBRIX</span><b>{e(t)}</b></a>''' for v, t in VIDEOS)
pill = "".join(f'<a href="#{c}" data-pill="{c}">{e(t)}</a>' for c, _, t, _ in CATS)

tpl = pathlib.Path(__file__).with_name("template.html").read_text(encoding="utf-8")
out = (tpl.replace("{{SECOES}}", "".join(body)).replace("{{FAIXA}}", faixa).replace("{{VIDEOS}}", vids)
       .replace("{{PILL}}", pill).replace("{{TEL}}", TEL).replace("{{TEL_HREF}}", TEL_HREF))
import re
from en import EN
here = pathlib.Path(__file__).parent
ua = out.replace("{{LANG}}", '<a href="index.html" aria-current="page">UA</a><a href="en.html" hreflang="en">EN</a>')
(here / "index.html").write_text(ua, encoding="utf-8")
en = out.replace("{{LANG}}", '<a href="index.html" hreflang="uk">UA</a><a href="en.html" aria-current="page">EN</a>')
for k in sorted(EN, key=len, reverse=True):
    en = en.replace(k, EN[k])
en = en.replace('<html lang="uk">', '<html lang="en">')
(here / "en.html").write_text(en, encoding="utf-8")
corpo = re.sub(r"<style>.*?</style>|<script>.*?</script>", "", en, flags=re.S)
falta = sorted(set(m.strip() for m in re.findall(r">([^<]*[А-Яа-яІіЇїЄєҐґ][^<]*)<", corpo)))
falta += sorted(set(re.findall(r'(?:alt|content|aria-label)="([^"]*[А-Яа-яІіЇїЄєҐґ][^"]*)"', corpo)))
print("EN: не перекладено:", falta or "нічого")
print("index.html ok,", len(P), "товарів")
