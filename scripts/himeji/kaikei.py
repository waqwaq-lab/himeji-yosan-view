"""特別会計・企業会計と歳入を読み、年度ごとに1つの JSON にまとめる。使い方: kaikei.py R8"""
import sys,re,json,os; sys.stdout.reconfigure(encoding='utf-8'); H=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,H)
import pymupdf; from lines import lines
import yosan
num=yosan.num; Y=sys.argv[1]; P=os.path.join(H,'..','pdf','')
SP=['卸売市場事業','母子父子寡婦福祉資金貸付事業','国民健康保険事業','介護保険事業','後期高齢者医療事業','奨学学術振興事業','財政健全化調整']
def rev(pdf,rng=None):
    """総括(歳入)の表。ページ番号ごとの一覧を返す"""
    d=pymupdf.open(pdf); out=[]; cur=None
    for i in range(len(d)):
        L=lines(d[i]); full=''.join(s[2] for y,r in L for s in r).replace(' ','')
        if '（歳入）' in full and '本年度予算額' in full:
            if cur is None or '事項別明細書' in full: cur=dict(p=i+1,rows=[],total=None); out.append(cur)
        elif '（歳出）' in full or cur is None or '本年度予算額' not in full or '財源内訳' in full or cur['total'] is not None: 
            continue
        for y,s in L:
            t=''.join(x[2] for x in s if x[0]<300).replace(' ','')
            am=[num(x[2]) for x in s if x[0]>=300 and num(x[2]) is not None]
            if not am: continue
            if '合計' in t and t.startswith('歳入'): cur['total']=am[0]
            else:
                n=re.sub(r'^\d+','',t)
                if n: cur['rows'].append([n,am[0],i+1])
    return out
def kigyo(pdf):
    d=pymupdf.open(pdf); rows=[]; acc=None; side=None; kan=kou=None
    for i in range(len(d)):
        L=lines(d[i]); full=''.join(s[2] for y,r in L for s in r).replace(' ','')
        m=re.search(r'(水道事業|下水道事業|都市開発整備事業)会計',full)
        if not ('款項目予定額' in full): continue
        a='下水道事業会計' if '下水道事業会計' in full[:40] or full.endswith('下水道事業会計') else '都市開発整備事業会計' if '都市開発整備事業会計' in full else '水道事業会計'
        if a!=acc: acc=a
        head=[(y,s) for y,s in L if ''.join(x[2] for x in s).replace(' ','').startswith('款項目予定額')][0]
        side='in' if '収入款項目' in full else 'out'
        xs=[x[0] for x in head[1]]; last=None; hold=None
        c1,c2,c3,c4=xs[0],xs[1],xs[2],xs[3]
        bik=min(x[0] for x in head[1] if x[2].startswith('備'))-50
        # 目の番号の位置から列の境目を決める
        for y,s in L:
            if y<=head[0]+4 or y>775: continue
            nm=[x for x in s if x[0]<c4-5 and num(x[2]) is None and not (x[0]>300)]
            am=[x for x in s if x[0]>c4-20 and num(x[2]) is not None and x[1]<bik+25]
            bk=''.join(x[2] for x in s if x[0]>=bik and x not in am)
            t=''.join(x[2] for x in nm).replace(' ','')
            if t.startswith(('合計','歳')) : last=None; continue
            m=re.match(r'^(\d+)(.*)$',t)
            if am and not t: hold=am; continue
            if m and not am and hold: am=hold
            hold=None
            if m and am:
                x0=nm[0][0]; lv=0 if x0<c1+0 and x0<c2-60 else 1 if x0<c2 else 2
                if x0<c2-45 and x0<c1: lv=0
                last=dict(acc=acc,side=side,lv=lv,name=m[2],amount=num(am[0][2]),p=i+1,note=bk); rows.append(last)
            elif last:
                if t: last['name']+=t
                if bk: last['note']+=bk
    return rows
if __name__=='__main__':
    ok=True
    def chk(l,a,b):
        global ok
        if a!=b: ok=False; print('×',Y,l,a,b)
    g=json.load(open(P+f'../out/{Y}.json',encoding='utf-8'))
    res=dict(year=2018+int(Y[1:]),acc=[],rev=[],moku=[],jigyo=[])
    def addexp(name,r,off=0):
        ai=len(res['acc']); res['acc'].append(name); base=len(res['moku'])
        bad,j=yosan.match(r); 
        if [b for b in bad if b[2]!='予備費'] : ok_=False; print('×',Y,name,bad)
        for m in r['moku']: res['moku'].append([ai,m['kan'][1],m['kou'][1],m['name'],m['amount'],m['p']])
        for x in r['jigyo']:
            res['jigyo'].append([base+x['moku'],x['head'],x['name'],x['amount'],x.get('sub',[]),x['p']])
        for k,m in enumerate(r['moku']):
            s=sum(x['amount'] for x in r['jigyo'] if x.get('moku')==k)
            if s!=m['amount']:
                if s==0: res['jigyo'].append([base+k,None,m['name'],m['amount'],[],m['p']])
                else: chk(name+m['name'],s,m['amount'])
        return ai
    a=addexp('一般会計',g); rv=rev(P+Y+'ippankaikeiyosan.pdf'); 
    for n,v,p in rv[0]['rows']: res['rev'].append([a,n,v,p])
    chk('一般歳入',sum(x[1] for x in rv[0]['rows']),rv[0]['total']); chk('一般歳出',sum(m['amount'] for m in g['moku']),rv[0]['total'])
    f=P+Y+'tokubetukaikeiyosan.pdf'; r=yosan.run(f); rv=rev(f); print(Y,'特別会計の歳入の表',[(x['p'],x['total']) for x in rv],r['warn'][:8])
    # 会計ごとに、歳入の表の始まりのページで区切る。国保は事業勘定と直営診療施設勘定の2つ
    names=[]; 
    for k,x in enumerate(rv): names.append(x)
    labels=['卸売市場事業','母子父子寡婦福祉資金貸付事業','国民健康保険事業（事業勘定）','国民健康保険事業（直営診療施設勘定）','介護保険事業','後期高齢者医療事業','奨学学術振興事業','財政健全化調整']
    assert len(rv)==8,len(rv)
    for k,x in enumerate(rv):
        lo=x['p']; hi=rv[k+1]['p'] if k<7 else 10**6
        sub=dict(moku=[m for m in r['moku'] if lo<=m['p']<hi],jigyo=[j for j in r['jigyo'] if lo<=j['p']<hi])
        a=addexp(labels[k]+'特別会計',sub)
        for n,v,p in x['rows']: res['rev'].append([a,n,v,p])
        chk(labels[k]+'歳入',sum(q[1] for q in x['rows']),x['total']); chk(labels[k]+'歳出',sum(m['amount'] for m in sub['moku']),x['total'])
    rows=kigyo(P+Y+'koueikigyoukaikeiyosan.pdf')
    for name in dict.fromkeys(q['acc'] for q in rows):
        a=len(res['acc']); res['acc'].append(name)
        for side in ('in','out'):
            R=[q for q in rows if q['acc']==name and q['side']==side]; kan=kou=None; kids={}
            for q in R:
                if q['lv']==0: kan=q; kan['s']=0
                elif q['lv']==1: kou=q; kou['s']=0; kan['s']+=q['amount']
                else:
                    kou['s']+=q['amount']
                    if side=='out':
                        res['moku'].append([a,kan['name'],kou['name'],q['name'],q['amount'],q['p']]); res['jigyo'].append([len(res['moku'])-1,None,q['name'],q['amount'],[q['note']] if q['note'] else [],q['p']])
            for q in R:
                if q['lv']<2: chk(f"{name} {q['name']} p{q['p']}",q['s'],q['amount'])
                if side=='in' and q['lv']==1: pass
            if side=='in':
                kan=None
                for q in R:
                    if q['lv']==0: kan=q
                    elif q['lv']==1: res['rev'].append([a,kan['name']+'・'+q['name'],q['amount'],q['p']])
            print(Y,name,side,sum(q['amount'] for q in R if q['lv']==0))
    tot=[sum(m[4] for m in res['moku'] if m[0]==i) for i in range(len(res['acc']))]
    print(Y,'全会計',sum(tot),list(zip(res['acc'],tot)),'事業',len(res['jigyo']),'OK' if ok else 'NG')
    json.dump(res,open(P+f'../out/{Y}_all.json','w',encoding='utf-8'),ensure_ascii=False)
