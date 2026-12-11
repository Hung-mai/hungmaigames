import math
RAR = ['C','U','R','E','L','M']
# avg per rarity: value (museum 1), weight kg, size units, grab s
RV = {'C':10,'U':25,'R':60,'E':150,'L':400,'M':1200}
RW = {'C':1.5,'U':3,'R':4,'E':6,'L':5,'M':16}
RS = {'C':1,'U':1.2,'R':1.4,'E':2,'L':1.8,'M':3}
RG = {'C':0.3,'U':0.5,'R':0.8,'E':1.2,'L':1.8,'M':3.0}
ZONES = {  # one-way distance m, rarity mix, base catch risk per trip
 'front':(12,{'C':.70,'U':.25,'R':.05},0.02),
 'mid':  (24,{'C':.30,'U':.40,'R':.22,'E':.08},0.06),
 'vault':(38,{'R':.40,'E':.38,'L':.22},0.11),
}
MUSEUM_MULT=[1,4,15,50,160]
MUSEUM_SCALE=[1.0,1.1,1.2,1.3,1.4]
UPG = { # base cost, growth, max level
 'speed':(40,1.38,25),'strength':(50,1.38,25),'balance':(60,1.38,25),'hands':(45,1.40,15),
 'stamina':(35,1.40,15),'nightowl':(80,1.45,12),'sneak':(70,1.40,15),'van':(100,1.35,30)}
def stats(L):
    return dict(v=5+0.2*L['speed'], cap=10+3*L['strength'], bal=4+0.5*L['balance'],
                g=max(0.4,1-0.04*L['hands']), T=60+5*L['nightowl'], sneak=1-0.04*L['sneak'],
                van=1+0.08*L['van'], sprint=2+0.3*L['stamina'])
def zone_open(n):
    return ['front'] if n<=2 else (['front','mid'] if n<=5 else ['front','mid','vault'])
def trip(zone, st, m, n):
    d,mix,risk=ZONES[zone]; d*=MUSEUM_SCALE[m]
    w=sum(mix[r]*RW[r] for r in mix); s=sum(mix[r]*RS[r] for r in mix); g=sum(mix[r]*RG[r] for r in mix)
    val=sum(mix[r]*RV[r] for r in mix)*MUSEUM_MULT[m]
    k=max(1,min(int(st['cap']//w), int(st['bal']//s)))
    vs=st['v']*(1+0.6*min(1,st['sprint']/8))   # sprint helps a bit
    lf=min(1,k*w/st['cap'])
    t=d/vs + k*(g*st['g']+1.5/vs) + d/(vs*(1-0.4*lf)) + 0.5
    p=min(0.6,risk*(1+0.10*(n-1))*(1+0.15*m)*st['sneak'])
    return k*val*1.1*st['van'], t, p
def night_haul(st,m,n):
    best=0
    for z in zone_open(n):
        v,t,p=trip(z,st,m,n)
        N=st['T']/t
        full=int(N)
        e=sum(v*(1-p)**k for k in range(1,full+1)) + (N-full)*0.3*v*(1-p)**(full+1)
        best=max(best,e)
    return best
def cost(u,l):
    b,g,mx=UPG[u]; return b*g**l
def spend(L,cash):
    while True:
        opts=[(cost(u,L[u]),u) for u in UPG if L[u]<UPG[u][2]]
        if not opts: return cash
        c,u=min(opts)
        if c>cash: return cash
        cash-=c; L[u]+=1
QF={1:0.55,2:0.7,3:0.75,4:0.75,5:0.9,6:0.75,7:0.8,8:0.8,9:0.85,10:1.15}
def run(verbose=True):
    L={u:0 for u in UPG}; cash=0; rows=[]; tot_time=0
    for m in range(5):
        for n in range(1,11):
            st=stats(L); H=night_haul(st,m,n)
            q=QF[n]*H
            if m==0 and n==1: q=100
            att=0
            while True:
                att+=1; st=stats(L); h=night_haul(st,m,n)
                cash+=h; tot_time+=st['T']+18
                cash=spend(L,cash)
                if h>=q or att>8: break
            rows.append((m+1,n,round(q),att,round(h),dict(L),round(cash),round(tot_time/60,1)))
    if verbose:
        for r in rows: print(r[0],r[1],'quota',r[2],'att',r[3],'haul',r[4],'t',r[7],'min', {k:v for k,v in r[5].items()})
    return rows
if __name__=='__main__': run()
