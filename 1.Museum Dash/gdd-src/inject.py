"""Ghi giá trị đã tính vào <v> của các ô công thức để trình xem không tự tính vẫn thấy số."""
import sys, json, re, zipfile, shutil, os
from xml.sax.saxutils import escape
src=sys.argv[1]; vals=json.load(open(src+'.vals.json'))
if len(sys.argv)>2:
    order=json.loads(sys.argv[2])
else:
    wbx=zipfile.ZipFile(src).read('xl/workbook.xml').decode('utf-8')
    order=[__import__('html').unescape(n) for n in re.findall(r'<sheet [^>]*name="([^"]+)"',wbx)]
tmp=src+'.tmp'
zin=zipfile.ZipFile(src); zout=zipfile.ZipFile(tmp,'w',zipfile.ZIP_DEFLATED)
cnt=0
for item in zin.infolist():
    data=zin.read(item.filename)
    m=re.match(r'xl/worksheets/sheet(\d+)\.xml$',item.filename)
    if m:
        name=order[int(m.group(1))-1]
        s=data.decode('utf-8')
        def rep(mm):
            global cnt
            ref,attrs,f=mm.group(1),mm.group(2),mm.group(3)
            v=vals.get(f'{name}!{ref}')
            if v is None or v=='': return mm.group(0)
            cnt+=1
            if isinstance(v,bool): return f'<c r="{ref}"{attrs} t="b"><f>{f}</f><v>{int(v)}</v></c>'
            if isinstance(v,(int,float)):
                vv=repr(float(v)) if isinstance(v,float) else str(v)
                if vv.endswith('.0'): vv=vv[:-2]
                return f'<c r="{ref}"{attrs}><f>{f}</f><v>{vv}</v></c>'
            return f'<c r="{ref}"{attrs} t="str"><f>{f}</f><v>{escape(str(v))}</v></c>'
        s=re.sub(r'<c r="([A-Z]+\d+)"((?: s="\d+")?)><f>(.*?)</f><v ?/?>(?:</v>)?</c>',rep,s)
        data=s.encode('utf-8')
    zout.writestr(item,data)
zout.close(); zin.close(); shutil.move(tmp,src)
print('cached values written:',cnt)
