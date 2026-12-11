import sim, sim2, json, math
G=1.30
sim.MUSEUM_MULT=[1,4,16,64,256]
sim.UPG={'speed':(40,G,50),'strength':(50,G,50),'balance':(60,G,50),'hands':(45,G,50),
 'stamina':(35,G+0.08,25),'nightowl':(80,G+0.35,12),'sneak':(70,G+0.08,25),'van':(100,G,50)}
sim.QF[10]=1.05
base=sim2.run(pr=False)
def r2(x):
    if x<1000: return int(round(x/10.0)*10)
    d=10**(int(math.log10(x))-1)
    return int(round(x/d)*d)
qs=[]; prev=0
for o in base:
    q=o['q'] if not (o['m']==1 and o['n']==1) else 100
    q=max(q, prev*1.05) if o['n']>1 else q
    q=r2(q); qs.append(q); prev=q
# mô phỏng lại với quota cố định
L={u:0 for u in sim.UPG}; cash=0; tot=0; rows=[]; i=0
for m in range(5):
    sim2.cur['m']=m
    for n in range(1,11):
        q=qs[i]; att=0
        while True:
            att+=1; st=sim.stats(L); h=sim.night_haul(st,m,n); cash+=h; tot+=st['T']+18; cash=sim2.spend(L,cash)
            if h>=q or att>8: break
        rows.append(dict(m=m+1,n=n,quota=q,att=att,haul=round(h),T=st['T'],tot_min=round(tot/60,1),L=dict(L),ratio=round(h/q,2)))
        i+=1
json.dump(rows,open('nights.json','w'),ensure_ascii=False)
for r in rows: print(r['m'],r['n'],r['quota'],r['att'],r['haul'],r['ratio'],r['T'],r['tot_min'],sum(r['L'].values()))
