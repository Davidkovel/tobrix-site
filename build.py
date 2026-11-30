# Збирає index.html з даних нижче. Запуск: python build.py
import html, pathlib

TEL = "093 265 17 14"
TEL_HREF = "tel:+380932651714"

CATS = [
    ("nabyvannia", "01", "Набивання", "Машини, що набивають гільзи тютюном"),
    ("tselofan", "02", "Целофанатори", "Пакування пачок і коробок у плівку"),
    ("zapaika", "03", "Запайка", "Апарати для запайки плівки"),
    ("materialy", "04", "Матеріали", "Плівка й відривна стрічка"),
]

# (категорія, назва, тип, число, одиниця, опис, фото або None, [(характеристика, значення)])
P = [
    ("nabyvannia", "Вакуумна набивна машина", "Електрична · для великого обсягу", 9000, "шт/год",
     "Найшвидша в лінійці. Працює від мережі стабільно й без перерв, для виробництва великими партіями.",
     "vacuum-filling-machine-electricity",
     [("Продуктивність", "до 9 000 шт/год"), ("Гільза", "king size, 8,0 мм"), ("Привід", "електричний"),
      ("Система різу", "алмазна"), ("Ножі", "термооброблена сталь"), ("Основа", "алюміній")]),
    ("nabyvannia", "Набивна машина Nirvana", "Механічна · гільзи king size", 5600, "шт/год",
     "Набиває гільзи з фільтром 8,0 мм. Сталеві ножі, алмазна система різу, легка алюмінієва основа.",
     "filling-machine-nirvana",
     [("Продуктивність", "до 5 600 шт/год"), ("Гільза", "king size, фільтр 8,0 мм"), ("Система різу", "алмазна"),
      ("Ножі", "термооброблена сталь"), ("Основа", "алюміній")]),
    ("tselofan", "Целофанатор напівавтоматичний", "Інтегрована модель · загортання країв", 900, "пачок/год",
     "Сам загортає краї плівки на пачці. Повністю нержавіючий корпус, працює від звичайної розетки.",
     "cellophane-semi-automatic-integrated-model",
     [("Продуктивність", "900 пачок/год"), ("Тип", "напівавтомат"), ("Живлення", "220 В"),
      ("Корпус", "нержавіюча сталь"), ("Вага", "20 кг")]),
    ("tselofan", "Целофанатор Premium", "Конвертного типу · ручне пакування", 19, "кг",
     "Пакує вручну пачки сигарет, а також парфуми, косметику й мило. Мало споживає, стоїть на столі.",
     "packaging-machine-cellophane-premium-model",
     [("Тип", "конвертний, ручний"), ("Вали", "алюміній"), ("Корпус", "нержавіюча сталь"),
      ("Живлення", "220 В"), ("Вага", "19 кг")]),
    ("tselofan", "Пакувальна машина напівавтомат", "Для пачок і коробок", 45, "кг",
     "Пакує коробки автоматично. Тиха, підходить навіть для роботи вдома. Плівку можна взяти у нас.",
     "semi-automatic-packaging-machine",
     [("Тип", "напівавтомат"), ("Живлення", "220 В"), ("Шум", "тиха"), ("Вага", "45 кг"), ("Плівка", "є в наявності")]),
    ("tselofan", "Пакувальна машина Dekor", "Пакування в плівку", None, "",
     "Компактна пакувальна машина. Точні розміри та продуктивність скажемо телефоном.",
     "dekor-packing-machine",
     [("Тип", "пакувальна машина"), ("Характеристики", "за запитом")]),
    ("zapaika", "Апарат для запайки Classic", "Настільний", 35, "см робоча зона",
     "Простий настільний апарат. Температуру видно на дисплеї, лампа показує, коли гріє елемент.",
     "gelatin-machine-classic-model",
     [("Робоча ширина", "до 35 см"), ("Температура", "регулюється, дисплей"), ("Індикатор нагріву", "є"),
      ("Корпус", "нержавіюча сталь"), ("Формат", "настільний")]),
    ("zapaika", "Конвертний апарат для запайки", "Парфуми · мило · косметика", 2, "робочі місця",
     "Двоє людей працюють одночасно. Точкова запайка, робоча зона до 30 см.",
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
      <p class="idx">{i + 1:02d} / {len(P):02d}</p>
      <h3>{e(name)}</h3>
      <p class="tipo">{e(kind)}</p>
      {num_html(n, unit)}
      <p class="desc">{e(desc)}</p>
      <a class="btn" href="{TEL_HREF}">Дізнатися ціну</a>
    </div>
    <div class="maq" data-par>{vis}</div>
    <div class="ficha">
      <p class="ficha-t">Характеристики</p>
      <ul>{rows}</ul>
    </div>
  </article>'''


body = []
k = 0
for cid, no, title, line in CATS:
    body.append(f'''
<section class="cap" id="{cid}">
  <header class="cap-cab"><span>{no}</span><h2>{e(title)}</h2><p>{e(line)}</p></header>''')
    for p in P:
        if p[0] == cid:
            body.append(slide(k, p))
            k += 1
    body.append("</section>")

faixa_items = ["9 000 шт/год", "5 600 шт/год", "900 пачок/год", "Нержавіюча сталь", "220 В",
               "Обслуговування і ремонт", "6 000 м стрічки", "Запчастини в наявності"]
faixa = "".join(f"<span>{e(t)}</span><i>✦</i>" for t in faixa_items)
vids = "".join(f'''<a class="video" href="https://www.youtube.com/shorts/{v}" target="_blank" rel="noopener">
      <img src="media/{v}-v.jpg" alt="" loading="lazy"><i></i><b>{e(t)}</b></a>''' for v, t in VIDEOS)
pill = "".join(f'<a href="#{c}" data-pill="{c}">{e(t)}</a>' for c, _, t, _ in CATS)

tpl = pathlib.Path(__file__).with_name("template.html").read_text(encoding="utf-8")
out = (tpl.replace("{{SECOES}}", "".join(body)).replace("{{FAIXA}}", faixa).replace("{{VIDEOS}}", vids)
       .replace("{{PILL}}", pill).replace("{{TEL}}", TEL).replace("{{TEL_HREF}}", TEL_HREF))
pathlib.Path(__file__).with_name("index.html").write_text(out, encoding="utf-8")
print("index.html ok,", len(P), "товарів")
