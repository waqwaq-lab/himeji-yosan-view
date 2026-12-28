"""姫路市の予算書(歳出)から 款・項・目・事業を読む。使い方: yosan.py PDF 出力.json"""
import sys,re,json; sys.stdout.reconfigure(encoding='utf-8'); sys.path.insert(0,__file__.rsplit('/',1)[0].rsplit('\\',1)[0])
import pymupdf
from lines import lines
Z=str.maketrans('０１２３４５６７８９','0123456789')
num=lambda t:(lambda m:None if not m else int(m[2].replace(',',''))*(-1 if m[1] else 1))(re.fullmatch(r'(△?)([\d,]+)',t.replace(' ','')))
def run(pdf):
    d=pymupdf.open(pdf); kan=kou=None; moku=[]; jig=[]; kans=[]; kous=[]; warn=[]; head=None; pend=''
    side=None; acct=''; py=pp=0
    for i in range(len(d)):
        L=lines(d[i]); txt=[''.join(s[2] for s in r[1]) for r in L]; full=' '.join(txt)
        has=lambda *k:all(x in full.replace(' ','') for x in k)
        if has('節','説明','区分','金額') and has('千円') and not has('本年度'):
            right=True
        elif has('本年度予算額','前年度予算額') and re.search('[０-９]款',full): right=False
        else: continue
        foot=[t for t in txt[-4:]]
        # 歳入か歳出かは、左のページに「財源内訳」があるかで決める
        if not right:
            exp='財源内訳' in full.replace(' ','') or '特定財源' in full.replace(' ','')
            side='exp' if exp else 'rev'
        if side!='exp': continue
        if not right:
            last=None
            for y,s in L:
                t=''.join(x[2] for x in s)
                m=re.fullmatch(r'([０-９]+)款(.+?)([\d,]+)千円',t)
                if m: kan=[int(m[1].translate(Z)),m[2]]; (kans.append([i+1,*kan,num(m[3])]) if not kans or kans[-1][1:3]!=kan else None); last=None; continue
                m=re.fullmatch(r'([０-９]+)項(.+?)([\d,]+)千円',t)
                if m: kou=[int(m[1].translate(Z)),m[2]]; (kous.append([i+1,*kan,*kou,num(m[3])]) if not kous or kous[-1][1:5]!=kan+kou else None); last=None; continue
                if y<130 or not s: continue
                a=s[0]; mm=re.fullmatch(r'(\d+)([^\d,△].*)',a[2])
                if mm and a[0]<69: s=[[a[0],a[0]+9,mm[1]],[a[0]+15,a[1],mm[2]]]+s[1:]; a=s[0]
                if a[0]<69 and re.fullmatch(r'\d+',a[2]) and len(s)>=3:
                    name=''.join(x[2] for x in s[1:] if x[0]<115 and num(x[2]) is None)
                    am=[num(x[2]) for x in s if num(x[2]) is not None and 150<x[1]<200]
                    moku.append(dict(p=i+1,kan=kan[:],kou=kou[:],no=int(a[2]),name=name,amount=am[0] if am else 0)); last=moku[-1]
                    if not am: warn.append(f'p{i+1} 目に額なし {t}')
                elif last and 66<a[0]<76 and num(a[2]) is None and '計' not in a[2] and a[1]<135: last['name']+=a[2]
                elif re.sub(r'\s','',t).startswith('計'): last=None
        else:
            base=min([x[0] for y,s in L if 140<y<742 for x in s if x[0]>=193.5 and num(x[2]) is None] or [200])
            for y,s in L:
                if y<140 or y>750: continue
                e=[x for x in s if x[0]>=193.5 and not (num(x[2]) is not None and x[1]<196)]
                if not e: continue
                if pend and pp==i and y-py>14: head=pend; pend=''
                py,pp=y,i
                amt=[x for x in e if num(x[2]) is not None and x[1]>532]
                name=''.join(x[2] for x in e if x not in amt)
                if amt:
                    if not name and not pend: warn.append(f'p{i+1} 名前なし {amt}')
                    jig.append(dict(p=i+1,head=head,name=pend+name,amount=num(amt[-1][2]))); pend=''
                elif name=='（廃目）': pass
                elif e[0][0]<base+4:
                    if name.endswith(('経費','費用','もの')) or 'に要する' in name: head=(pend+name); pend=''
                    else: pend+=name; warn.append(f'p{i+1} 額なし {name}')
                elif jig: jig[-1].setdefault('sub',[]).append(name)
    return dict(kans=kans,kous=kous,moku=moku,jigyo=jig,warn=warn)
def match(r):
    """目の順に、事業の額を前から足して、ぴったり合う所で区切る"""
    j=0; bad=[]
    for k,m in enumerate(r['moku']):
        s=0; st=j
        while s<m['amount'] and j<len(r['jigyo']): s+=r['jigyo'][j]['amount']; r['jigyo'][j]['moku']=k; j+=1
        if s!=m['amount']: bad.append((k,m['p'],m['name'],m['amount'],s,[(x['name'],x['amount']) for x in r['jigyo'][st:j]][-6:])); break
    return bad,j
if __name__=='__main__':
    r=run(sys.argv[1]); bad,j=match(r)
    print(sys.argv[1],'款',len(r['kans']),sum(k[3] for k in r['kans']),'項',len(r['kous']),sum(k[5] for k in r['kous']),'目',len(r['moku']),sum(m['amount'] for m in r['moku']),'事業',len(r['jigyo']),sum(x['amount'] for x in r['jigyo']),'使った',j)
    print('不一致',bad); print('\n'.join(r['warn'][:25]),len(r['warn']))
    json.dump(r,open(sys.argv[2],'w',encoding='utf-8'),ensure_ascii=False,indent=0)
