import sys, json, warnings, re
warnings.filterwarnings('ignore')
import formulas
from openpyxl import load_workbook
path=sys.argv[1]
xl=formulas.ExcelModel().loads(path).finish()
sol=xl.calculate()
fname=path.split('/')[-1].upper()
wb=load_workbook(path)
vals={}; errs=[]; missing=[]; n=0
idx={}
for k,v in sol.items():
    m=re.match(r"'\[(.+)\](.+)'!([A-Z]+\d+)(?::([A-Z]+\d+))?$",k)
    if m and not m.group(4):
        idx[(m.group(2),m.group(3))]=v
for ws in wb.worksheets:
    for row in ws.iter_rows():
        for c in row:
            if isinstance(c.value,str) and c.value.startswith('='):
                n+=1
                key=(ws.title.upper(),c.coordinate)
                if key not in idx: missing.append(key); continue
                v=idx[key].value[0,0] if hasattr(idx[key],'value') else idx[key]
                if hasattr(v,'item'):
                    try: v=v.item()
                    except Exception: pass
                sv=str(v)
                if sv.startswith('#') or 'XlError' in type(v).__name__ or sv in ('#VALUE!','#REF!','#NAME?','#DIV/0!','#N/A','#NUM!'):
                    errs.append((ws.title,c.coordinate,c.value,sv))
                vals[f'{ws.title}!{c.coordinate}']=v if isinstance(v,(int,float,str,bool)) else sv
print('formulas',n,'evaluated',len(vals),'missing',len(missing),'errors',len(errs))
for e in errs[:15]: print(e)
for m in missing[:5]: print('missing',m)
json.dump(vals,open(path+'.vals.json','w'),ensure_ascii=False,default=str)
