"""「歳入歳出決算附属書類」(PDF)から、歳入の款ごとの収入済額と、事業ごとの支出済額を読む(2026-12-28 追加、2026-12-29 に3年度と歳入へ広げた)。

  python scripts/himeji/read_kessan.py 年度 資料.pdf data/himeji/kessan_年度.json     (pymupdf と fonttools が要る。Windows の書体で文字に戻す)

歳入・歳出とも見開き2ページで1組。左に款・項・目、右に額と備考欄がある。歳出の備考欄の1段目が事業、右へ寄った2段目はその内訳(読むが使わない)。
会計の名前は、2023・2024年度は明細の見出しから読めないため、同じ資料の「実質収支に関する調書」の会計の並びで決める。
事業の合計 = 目の支出済額、目の合計 = 項、項の合計 = 款、款の合計 = 会計の合計を1円単位で確かめ(歳入も目から上は同じ)、
調書の歳入総額・歳出総額(千円)とも比べ、1つでも違えば書き出さない。
"""
import json, re, sys, unicodedata
import pymupdf
from lines import words

def fail(m): raise SystemExit('照合NG: ' + m)
def num(s): return int(s.replace(',', '').replace('△', '-').replace('▲', '-'))
def rows(chars, gap=5, tol=3):
    out = []
    for c in sorted(chars, key=lambda c: ((c[1] + c[3]) / 2, c[0])):
        m = (c[1] + c[3]) / 2
        if out and abs(out[-1][0] - m) < tol: out[-1][1].append(c)
        else: out.append([m, [c]])
    res = []
    for m, cs in out:
        cs.sort(); segs = []
        for c in cs:
            if segs and c[0] - segs[-1][1] < gap: segs[-1][1] = c[2]; segs[-1][2] += c[4]
            else: segs.append([c[0], c[2], c[4]])
        res.append((m, segs))
    return res

AMOUNT = re.compile(r'^[-△▲]?[\d,]+$')
# 備考欄の注記。予算のやりくりの記録で、使った額ではない
NOTE = re.compile(r'(から充用|へ充用|から流用|へ流用|(繰越明許費|事故繰越し?|継続費.*)不用額)$')
PILLAR = re.compile(r'^[０-９]+款|会計|勘定')
CODE = re.compile(r'^(\d{1,2})(.+)$')

def top(chars, word, below):
    """表の見出しの行(word を含む行)の下から始める"""
    return next(y for y, ss in rows(chars) if word in ''.join(t for *_, t in ss)) + below

notes_out = []
SOURCES = {
    2023: '0000020/20175/R6-3_R5sainyusaishutsukessanhuzokushorui.pdf',
    2024: '0000030/30105/R7-3_R6sainyusaishutsukessanhuzokushorui.pdf',
    2025: '0000032/32787/R8-3_R7sainyusaishutsukessanhuzokushorui.pdf',
}
def heads_of(chars, no, total, right=228):
    """左のページの款・項・目(字下げで分かれる)。[y, 段, 名前, 最後の行の y, 番号]"""
    heads, y0 = [], top(chars, '当初予算額', 15)
    for y, segs in rows([c for c in chars if c[0] < right and c[1] > y0], 6):
        if ''.join(t for *_, t in segs).startswith(total): heads.append([y, 3, total, y, '']); continue
        # 欄外の「歳入」「歳出」の柱は読まない
        if y > 740 and re.fullmatch('[歳入出]+', ''.join(t for *_, t in segs)): continue
        for x0, x1, t in segs:
            level = 0 if x0 < 85 else 1 if x0 < 150 else 2
            m = CODE.match(t)
            if m and (not heads or not (heads[-1][1] == level and y - heads[-1][3] < 8)): heads.append([y, level, m.group(2), y, m.group(1)])
            elif heads: heads[-1][2] += t; heads[-1][3] = y
            else: fail(f'{no - 1}ページ 見出しが読めない {t}')
    return heads

def official(doc):
    """実質収支に関する調書の [(会計, 歳入総額, 歳出総額)](千円)。明細の会計もこの順に並ぶ"""
    out = []
    for page in doc:
        ts = [''.join(t for *_, t in ss) for _, ss in rows(words(page))]
        if '実質収支に関する調書' not in ts: continue
        got = [next(m.group(1) for t in ts if (m := re.search(p, t))) for p in (r'^会計[\d０-９]+(.+)$', r'^１歳入総額([\d，０-９]+)', r'^２歳出総額([\d，０-９]+)')]
        out.append((got[0], *(int(unicodedata.normalize('NFKC', g).replace(',', '')) for g in got[1:])))
    return out

def read_revenue(doc, accounts):
    out, left, n = [], None, 0
    for no, page in enumerate(doc, 1):
        chars = [c for c in words(page) if c[1] < 762]
        text = ''.join(t for _, ss in rows(chars) for *_, t in ss)
        if '実質収支に関する調書' in text: break
        if '款' in text[:120] and '当初予算額' in text: left = (no, chars); continue
        if '収入済額' not in text or not left or left[0] != no - 1: left = None; continue
        y0 = top(chars, '収入済額', 26)
        got = {y: segs for y, segs in rows([c for c in chars if c[1] > y0 and 234 < c[0] and c[2] < 303])}
        for h in heads_of(left[1], no, '歳入合計', 276):
            near = [s for yy, s in got.items() if abs(yy - h[0]) < 3]
            if len(near) != 1 or not AMOUNT.match(near[0][-1][2]): fail(f'{no}ページ {h[2]} の収入済額 {near}')
            out.append({'account': accounts[n], 'level': h[1], 'name': h[2], 'spent': num(near[0][-1][2]), 'page': no, 'items': []})
            if h[1] == 3: n += 1
    if n != len(accounts): fail(f'歳入の会計の数 {n}')
    return out

def read(doc, accounts):
    n, out, current = 0, [], None
    left = None
    for no, page in enumerate(doc, 1):
        chars = [c for c in words(page) if c[1] < 762]
        text = ''.join(t for _, ss in rows(chars) for *_, t in ss)
        if '実質収支に関する調書' in text: break
        if '款' in text[:120] and '項' in text[:120] and '目' in text[:120] and '当初予算額' in text:
            left = (no, chars, text); continue
        if '支出済額' not in text or not left or left[0] != no - 1: left = None; continue
        # ── 左のページ: 款・項・目(字下げで分かれる) ──
        heads = heads_of(left[1], no, '歳出合計')
        # ── 右のページ ──
        y0 = top(chars, '支出済額', 26)
        right = [c for c in chars if c[1] > y0]
        spent = {}
        for y, segs in rows([c for c in right if 178 < c[0] and c[2] < 246]):
            spent[y] = segs
        notes = []
        for y, segs in rows([c for c in right if c[0] > 384]):
            # 欄外の「１５款 総務費」「卸売市場事業特別会計」は柱なので読まない
            if not (y > 735 and PILLAR.search(''.join(t for *_, t in segs))): notes.append((y, segs))
        events = [(h[0] - 1, 0, h) for h in heads] + [(y, 1, segs) for y, segs in notes]
        for y, kind, v in sorted(events, key=lambda e: (e[0], e[1])):
            if kind == 0:
                near = [s for yy, s in spent.items() if abs(yy - v[0]) < 3]
                if len(near) != 1 or not AMOUNT.match(near[0][-1][2]): fail(f'{no}ページ {v[2]} の支出済額 {near}')
                current = {'account': accounts[n], 'level': v[1], 'name': v[2], 'spent': num(near[0][-1][2]), 'page': no, 'items': [], 'open': None}
                out.append(current)
                if v[1] == 3: n += 1
                continue
            name = ''; amount = None; x = v[0][0]
            for x0, x1, t in v:
                if AMOUNT.match(t) and x1 > 540 and (abs(x1 - 559) < 2.5 or abs(x1 - 543) < 2.5): amount = (num(t), 0 if x1 > 552 else 1)
                else: name += t
            if current is None: fail(f'{no}ページ 見出しの前に事業')
            if name:
                sub = 0 if x < 392 else 1
                if current['open'] and current['open']['sub'] == sub: current['open']['name'] += name
                elif current['open']: fail(f"{no}ページ {current['open']['name']} の額がない → {name}")
                else: current['open'] = {'name': name, 'sub': sub, 'page': no}
            if amount:
                o = current['open']
                if not o or o['sub'] != amount[1]: fail(f'{no}ページ 額の段が合わない {o} {amount}')
                if o['sub'] == 0 and NOTE.search(o['name']): notes_out.append(o['name'])
                elif o['sub'] == 0: current['items'].append([o['name'], amount[0], o['page']])
                current['open'] = None
    if n != len(accounts): fail(f'歳出の会計の数 {n}')
    return out

def verify(out, totals, detail):
    for i, r in enumerate(out):
        if r['level'] == 2: total = sum(x[1] for x in r['items']) if detail else r['spent']
        elif r['items']: fail(f"{r['page']}ページ 目でない所に事業 {r['name']}")
        elif r['level'] == 3: total = sum(s['spent'] for s in out if s['account'] == r['account'] and s['level'] == 0)
        else:
            total = 0
            for s in out[i + 1:]:
                if s['level'] <= r['level'] or s['level'] == 3 or s['account'] != r['account']: break
                if s['level'] == r['level'] + 1: total += s['spent']
        if total != r['spent']: fail(f"{r['page']}ページ {r['account']} {r['name']}: {r['spent']} と内訳の計 {total}")
    sums = {r['account']: r['spent'] for r in out if r['level'] == 3}
    if set(sums) != set(totals): fail(f'会計の顔ぶれ {set(sums) ^ set(totals)}')
    # 調書は千円未満の丸め方が会計によって違うため、1千円未満の差まで認める
    for a, t in totals.items():
        if abs(sums[a] - t * 1000) >= 1000: fail(f'{a} {sums[a]} と調書 {t}千円')
    return sums

if __name__ == '__main__':
    sys.stdout.reconfigure(encoding='utf-8')
    year, doc = int(sys.argv[1]), pymupdf.open(sys.argv[2])
    book = official(doc)
    # 予算書のデータと同じ会計の呼び方にそろえる
    accounts = [re.sub(r'^国民健康保険事業特別会計（(.+)）$', r'国民健康保険事業（\1）特別会計', a) for a, *_ in book]
    out, revenue = read(doc, accounts), read_revenue(doc, accounts)
    sums = verify(out, {a: b[2] for a, b in zip(accounts, book)}, True)
    income = verify(revenue, {a: b[1] for a, b in zip(accounts, book)}, False)
    rows_out, kan, kou = [], '', ''
    for r in out:
        if r['level'] == 0: kan = r['name']
        elif r['level'] == 1: kou = r['name']
        elif r['level'] == 2: rows_out += [[r['account'], kan, kou, r['name'], *item] for item in r['items']]
    rows = rows_out
    # 奨学・学術振興の事業名に入った個人名を、予算書のデータと同じ形に伏せる
    who = {}
    for r in rows:
        if re.fullmatch('..奨学金', r[4]) and r[4] != '一般奨学金': r[4] = '（個人名）奨学金'
        elif re.fullmatch('..学術振興助成事業費', r[4]) and not r[4].startswith('一般'): r[4] = f'（個人名{who.setdefault(r[4], len(who) + 1)}）学術振興助成事業費'
    data = {
        'year': year, 'title': f'令和{year - 2018}年度 歳入歳出決算附属書類（事項別明細書）',
        'url': 'https://www.city.himeji.lg.jp/shisei/cmsfiles/contents/' + SOURCES[year],
        'columns': ['会計', '款', '項', '目', '事業', '決算額(円)', 'PDFのページ'], 'totals': sums,
        'revenueColumns': ['会計', '款', '収入済額(円)', 'PDFのページ'], 'revenueTotals': income,
        'revenue': [[r['account'], r['name'], r['spent'], r['page']] for r in revenue if r['level'] == 0],
    }
    with open(sys.argv[3], 'w', encoding='utf-8', newline='\n') as f:
        f.write(json.dumps(data, ensure_ascii=False)[:-1] + ', "rows": [\n' + ',\n'.join(json.dumps(r, ensure_ascii=False) for r in rows) + '\n]}\n')
    print(f'{year}年度 照合OK 歳入{sum(income.values()):,}円 事業{len(rows)}件 合計{sum(r[5] for r in rows):,}円 除いた注記{len(notes_out)}件')
