import sim, math
sim.MUSEUM_MULT=[1,4,16,60,220]
sim.UPG={'speed':(40,1.17,50),'strength':(50,1.17,50),'balance':(60,1.17,50),'hands':(45,1.18,50),
 'stamina':(35,1.25,25),'nightowl':(80,1.6,12),'sneak':(70,1.28,25),'van':(100,1.16,50)}
def stats(L):
    return dict(v=5+0.1*L['speed'], cap=10+1.6*L['strength'], bal=4+0.24*L['balance'],
                g=max(0.4,1-0.012*L['hands']), T=60+5*L['nightowl'], sneak=1-0.024*L['sneak'],
                van=1+0.06*L['van'], sprint=2+0.24*L['stamina'])
sim.stats=stats
cur={'m':0}
def cap(u): return math.ceil(sim.UPG[u][2]*(cur['m']+1)/5)
def spend(L,cash):
    while True:
        opts=[(sim.cost(u,L[u]),u) for u in sim.UPG if L[u]<cap(u)]
        if not opts: return cash
        c,u=min(opts)
        if c>cash: return cash
        cash-=c; L[u]+=1
def run(pr=True):
    L={u:0 for u in sim.UPG}; cash=0; tot=0; out=[]
    for m in range(5):
        cur['m']=m; mt=tot
        for n in range(1,11):
            st=sim.stats(L); H=sim.night_haul(st,m,n); q=100 if (m,n)==(0,1) else sim.QF[n]*H
            Lc={u:cap(u) for u in sim.UPG}; Hc=sim.night_haul(sim.stats(Lc),m,n)
            q=min(q,0.92*Hc)
            att=0
            while True:
                att+=1; st=sim.stats(L); h=sim.night_haul(st,m,n); cash+=h; tot+=st['T']+18; cash=spend(L,cash)
                if h>=q or att>8: break
            out.append(dict(m=m+1,n=n,q=q,att=att,h=h,L=dict(L),T=st['T'],tot=tot))
            if pr and n in (1,5,10): print(m+1,n,'q',round(q),'att',att,'haul',round(h),'T',st['T'],'tot',round(tot/60,1),L)
        if pr: print('  museum',m+1,'minutes',round((tot-mt)/60,1))
    return out
if __name__=='__main__': run()
