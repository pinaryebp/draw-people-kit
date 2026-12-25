#!/usr/bin/env python3
# Turns a Blender character into src/skeleton/rig-data.js, without Blender. The file is only read as data: scripts inside it never run.
#
#   zstd -d -c Character.blend > character.raw        (a packed .blend starts with 28 B5 2F FD; an unpacked one needs no zstd)
#   python3 -I tools/import-blend.py character.raw first.js
#   python3 -I tools/import-blend.py other.raw second.js --only 'Sweater \| Raglan|Ribbed cuff'   only the parts with such a name, no actions
#   node tools/tailor.js first.js second.js src/skeleton/rig-data.js                             sews them together: joints for turning, clothes
#
# Made for files like Rowan.blend (Blender 4.3): bones, parts that hang on a bone or follow bones by weights, face shapes,
# plain colours and ready-made actions. No pictures as skin, no modifiers except the bones. Another character needs the same
# names for bones and materials, or change the lists HIDE, paint and mid in src/skeleton/rig.js.
import sys, json, zlib, base64, struct, math, re
class Blend:
    def __init__(s, path):
        d=s.d=open(path,'rb').read(); assert d[:7]==b'BLENDER'
        if d[7:8].isdigit():
            hs=int(d[7:9]); s.version=d[13:17].decode(); new=True
        else: hs=12; s.version=d[9:12].decode(); new=False
        s.blocks=[]; s.by={}; p=hs
        while p<len(d):
            code=d[p:p+4].rstrip(b'\0').decode('latin1')
            if new: sdna,old,ln,nr=struct.unpack_from('<iQqq',d,p+4); q=p+32
            else: ln,old,sdna,nr=struct.unpack_from('<iQii',d,p+4); q=p+24
            b=dict(code=code,sdna=sdna,old=old,len=ln,nr=nr,at=q); s.blocks.append(b)
            if old: s.by[old]=b
            if code=='ENDB': break
            p=q+ln
        b=[x for x in s.blocks if x['code']=='DNA1'][0]; q=b['at']; assert d[q:q+8]==b'SDNANAME'
        def strs(q):
            n=struct.unpack_from('<i',d,q)[0]; q+=4; o=[]
            for _ in range(n):
                e=d.index(b'\0',q); o.append(d[q:e].decode()); q=e+1
            return o,(q-b['at']+3)//4*4+b['at']
        s.names,q=strs(q+8); q+=4; s.types,q=strs(q); q+=4
        n=len(s.types); s.tlen=struct.unpack_from('<%dh'%n,d,q); q+=(n*2+3)//4*4; q+=4
        ns=struct.unpack_from('<i',d,q)[0]; q+=4; s.structs=[]
        for _ in range(ns):
            t,c=struct.unpack_from('<hh',d,q); q+=4; f=struct.unpack_from('<%dh'%(2*c),d,q); q+=4*c
            fs={}; off=0
            for i in range(c):
                ty,nm=s.types[f[2*i]],s.names[f[2*i+1]]; arr=1
                for a in re.findall(r'\[(\d+)\]',nm): arr*=int(a)
                ptr=nm.startswith('*') or nm.startswith('(*'); size=8 if ptr else s.tlen[f[2*i]]
                fs[re.sub(r'[\*\(\)]|\[\d+\]','',nm)]=(ty,ptr,arr,off,size); off+=size*arr
            s.structs.append((s.types[t],fs,s.tlen[t]))
        s.si={t[0]:i for i,t in enumerate(s.structs)}
    F={'float':'f','int':'i','short':'h','char':'b','uchar':'B','ushort':'H','int64_t':'q','uint64_t':'Q','double':'d','int8_t':'b','uint8_t':'B','uint32_t':'I','int16_t':'h','int32_t':'i'}
    def st(s,name,at): return Struct(s,name,at)
    def deref(s,ptr,name=None,all=False):
        b=s.by.get(ptr)
        if not b: return [] if all else None
        nm=name or s.structs[b['sdna']][0]; L=s.structs[s.si[nm]][2] if nm in s.si else 0
        if all: return [Struct(s,nm,b['at']+i*L) for i in range(b['nr'] if not name else b['len']//L)]
        return Struct(s,nm,b['at'])
    def ids(s,code): return [Struct(s,s.structs[b['sdna']][0],b['at'],b) for b in s.blocks if b['code']==code]
class Struct:
    def __init__(s,b,name,at,blk=None): s.b,s.t,s.at,s.blk=b,name,at,blk; s.f=b.structs[b.si[name]][1]
    def __getitem__(s,k):
        ty,ptr,arr,off,size=s.f[k]; d=s.b.d; p=s.at+off
        if ptr: v=struct.unpack_from('<%dQ'%arr,d,p); return v if arr>1 else v[0]
        if ty=='char' and arr>1: return d[p:p+arr].split(b'\0')[0].decode('utf8','replace')
        if ty in s.b.F: v=struct.unpack_from('<%d%s'%(arr,s.b.F[ty]),d,p); return v if arr>1 else v[0]
        return Struct(s.b,ty,p) if arr==1 else [Struct(s.b,ty,p+i*size) for i in range(arr)]
    def has(s,k): return k in s.f
    def list(s,k):
        p=s[k]['first']; o=[]
        while p:
            x=s.b.deref(p)
            if not x: break
            o.append(x); p=x['next'] if 'next' in x.f else x['id']['next'] if 'id' in x.f else x['modifier']['next']
        return o
    @property
    def name(s): return s['id']['name'][2:]
B=Blend(sys.argv[1])
def cstr(p):
    b=B.by.get(p); return B.d[b['at']:b['at']+b['len']].split(b'\0')[0].decode() if b else ''
def mul(a,b): return [sum(a[k*4+r]*b[c*4+k] for k in range(4)) for c in range(4) for r in range(4)]   # column by column, as stored
def raw(ptr,fmt,n): return struct.unpack_from('<%d%s'%(n,fmt),B.d,B.by[ptr]['at'])
def rot(e):
    m=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]
    for ax in (0,1,2):
        c,s=math.cos(e[ax]),math.sin(e[ax]); r=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1]; i,j=[(1,2),(2,0),(0,1)][ax]
        r[i*4+i]=c; r[i*4+j]=s; r[j*4+i]=-s; r[j*4+j]=c; m=mul(r,m)
    return m
bones=[]; bi={}
def walk(l,p):
    for q in l:
        h,t=q['arm_head'],q['arm_tail']; L=math.dist(h,t); m=list(q['arm_mat']); bi[q['name']]=len(bones)
        bones.append(dict(n=q['name'],p=p,m=[round(v,6) for v in m],l=round(L,6))); 
        if q.has('inherit_scale_mode') and q['inherit_scale_mode'] or q['flag']&(1<<9 if False else 0): print('scale mode',q['name'],q['inherit_scale_mode'])
        walk(q.list('childbase'),bi[q['name']])
walk(B.ids('AR')[0].list('bonebase'),-1)
mats=[];mi={}
def mat(p):
    m=B.deref(p); n=m.name
    if n not in mi:
        c=[m['r'],m['g'],m['b']]; ro=.5; vc=0
        for nd in B.deref(m['nodetree']).list('nodes'):
            if nd['idname']=='ShaderNodeVertexColor': vc=1
            if nd['idname']=='ShaderNodeBsdfPrincipled':
                for k in nd.list('inputs'):
                    v=B.deref(k['default_value']) if k['default_value'] else None
                    if k['name']=='Base Color' and v and not k['link']: c=list(v['value'])[:3]
                    if k['name']=='Roughness': ro=v['value']
        mi[n]=len(mats); mats.append(dict(n=n,c=[round(x,4) for x in c],r=round(ro,2),**({'v':1} if vc else {})))
    return mi[n]
blob=bytearray(); parts=[]; Q=1/32000
def put(fmt,vals): 
    global blob
    while len(blob)%4: blob+=b'\0'
    o=len(blob); blob+=struct.pack('<%d%s'%(len(vals),fmt),*vals); return o
def delta(v,k):  # differences pack smaller
    o=[]; last=[0]*k
    for i,x in enumerate(v): d=x-last[i%k]; last[i%k]=x; o.append((d+32768)%65536-32768)
    return o
total=0; notes=set(); only=sys.argv[4] if len(sys.argv)>4 and sys.argv[3]=='--only' else None
for o in B.ids('OB'):
    if o['type']!=1 or o.name=='Cyclorama' or (only and not re.search(only,o.name)): continue
    me=B.deref(o['data']); n=me['totvert']; 
    basis=mul([1,0,0,0,0,1,0,0,0,0,1,0,*o['loc'],1],rot(o['rot'])); sz=o['size']; basis=[basis[c*4+r]*(sz[c] if c<3 else 1) for c in range(4) for r in range(4)]
    W=mul(list(o['parentinv']),basis); bone=None
    if o['parsubstr'] and o['partype']==7:
        bone=bi[o['parsubstr']]; b=bones[bone]; T=mul(list(b['m']),[1,0,0,0,0,1,0,0,0,0,1,0,0,b['l'],0,1]); W=mul(T,W)
    ident=all(abs(W[i]-(1 if i%5==0 else 0))<1e-4 for i in range(16))
    ls={}
    for dn in ('vdata','ldata','pdata'):
        c=me[dn]; ls[dn]=[(l['type'],l['name'],l['data']) for l in B.deref(c['layers'],all=True)[:c['totlayer']]] if c['layers'] else []
    pos=[l for l in ls['vdata'] if l[1]=='position'][0]; P=raw(pos[2],'f',3*n)
    def tr(p,d=False): return [W[r]*p[0]+W[4+r]*p[1]+W[8+r]*p[2]+(0 if d else W[12+r]) for r in range(3)]
    wp=[x for i in range(n) for x in tr(P[3*i:3*i+3])]
    cv=raw([l for l in ls['ldata'] if l[1]=='.corner_vert'][0][2],'i',me['totloop']); off=raw(me['poly_offset_indices'],'i',me['totpoly']+1)
    tri=[]
    for a,b in zip(off,off[1:]):
        for k in range(a+1,b-1): tri+=[cv[a],cv[k],cv[k+1]]
    mp=raw(o['mat'],'Q',o['totcol']) if o['totcol'] and o['mat'] else (); mm=raw(me['mat'],'Q',me['totcol']) if me['totcol'] else ()
    ms=[a or b for a,b in zip(list(mp)+[0]*9,mm)] or mp
    if len(ms)>1: 
        mx=[l for l in ls['pdata'] if l[1]=='material_index']; notes.add('multi material %s %d %s'%(o.name,len(ms),bool(mx)))
    p=dict(n=o.name,v=n,t=len(tri)//3,m=mat(ms[0]),p=put('h',delta([round(x/Q/2) for x in wp],3)),i=put('h',delta(tri,1)))
    if not ident: p['w']=[round(x,6) for x in W]
    if bone is not None: p['b']=bone
    else:
        dv=[l for l in ls['vdata'] if l[0]==2]; groups=[g['name'] for g in me.list('vertex_group_names')]; J=[];Wt=[]
        dvb=B.deref(dv[0][2],all=True)
        for d in dvb:
            w=sorted(((x['weight'],bi[groups[x['def_nr']]]) for x in B.deref(d['dw'],all=True)[:d['totweight']] if not only or groups[x['def_nr']] in bi and x['weight']>1e-4),reverse=True)[:4] if d['totweight'] else []
            s=sum(x[0] for x in w) or 1; notes.add('most bones on a point %d'%d['totweight']) if d['totweight']>4 else 0
            w+= [(0,0)]*(4-len(w)); J+=[x[1] for x in w]; q=[round(x[0]/s*255) for x in w]; q[0]+=255-sum(q); Wt+=q
        p['j']=put('B',J); p['g']=put('B',Wt)
        for x in o.list('modifiers'):
            if x.has('deformflag'): notes.add('deformflag %d'%x['deformflag'])
    pig=[l for l in ls['vdata'] if l[1]=='Pigment']
    if pig and mats[p['m']].get('v'):
        c=raw(pig[0][2],'f',4*n); p['c']=put('B',[max(0,min(255,round((c[4*i+k])**(1/2.2)*255))) for i in range(n) for k in range(3)])
    if me['key']:
        K=B.deref(me['key']).list('block'); base=raw(K[0]['data'],'f',3*n); p['k']={}
        for kb in K[1:]:
            q=raw(kb['data'],'f',3*n); ix=[];dd=[]
            for i in range(n):
                d=[q[3*i+a]-base[3*i+a] for a in range(3)]
                if max(map(abs,d))>1e-6: ix.append(i); dd+=tr(d,True)
            s=max(map(abs,dd),default=1)/32000; p['k'][kb['name']]=[len(ix),put('H',ix),put('h',[round(x/s) for x in dd]),s]
    total+=n; parts.append(p)
clips={}
for a in [] if only else B.ids('AC'):
    c={}
    for f in a.list('curves'):
        b=raw(f['bezt'],'f',0) if False else None; bz=B.deref(f['bezt'],all=True); v=[z['vec'][4] for z in bz]
        path=cstr(f['rna_path']).replace('pose.bones["','').replace('"]["','.').replace('"].','.').replace('"]',''); 
        if max(v)-min(v)>1e-5 or abs(v[0]-(1 if 'scale' in path else 0))>1e-5: c[path+(':%d'%f['array_index'] if '.' in path and ('rot' in path or 'sca' in path or 'loc' in path) else '')]=put('f',v)
    clips[a.name.split('| ')[1]]=dict(frames=211,tracks=c)
z=zlib.compress(bytes(blob),9)
js='const RIG_DATA='+json.dumps(dict(bones=bones,mats=mats,parts=parts,clips=clips,bin=base64.b64encode(z).decode()),separators=(',',':'))+';\n'
open(sys.argv[2],'w').write(js); print('points',total,'triangles',sum(p['t'] for p in parts),'parts',len(parts),'raw',len(blob),'packed',len(z),'js',len(js)); print(notes); print([ (p['n'],p.get('w')) for p in parts if 'w' in p][:3], sum('w' in p for p in parts))
xs=[max(abs(v) for v in struct.unpack_from('<3h',blob,p['p'])) for p in parts]; print({k:list(v['tracks'])[:50] for k,v in clips.items()})
