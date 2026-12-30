import bpy,math,json,sys,os,time,numpy as np
from mathutils import Vector
from svgelements import Path,Matrix
from shapely.geometry import Polygon,MultiPolygon,LineString,Point,box,shape
from shapely.ops import unary_union
from shapely import affinity as A
sys.path.insert(0,'/home/claude/medals')
FONT='/usr/share/fonts/truetype/google-fonts/Poppins-Bold.ttf'
def lin(h): 
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)+(1,)
METAL={'gold':('#f2b84b',.2),'silver':('#d9dde3',.2),'bronze':('#c9824e',.26),'rose':('#eba592',.2)}
# ---------- 2D
def P(d,n=24):
    polys=[]
    for sp in Path(d).as_subpaths():
        sp=Path(sp); pts=[]
        for seg in sp:
            t=type(seg).__name__
            if t=='Move': continue
            k=1 if t in('Line','Close') else n
            for i in range(k): 
                p=seg.point(i/k); pts.append((p.x,p.y))
        if len(pts)>2: polys.append(Polygon(pts).buffer(0))
    r=polys[0]
    for p in polys[1:]: r=r.symmetric_difference(p)
    return r
def S(d,w,n=24):
    out=[]
    for sp in Path(d).as_subpaths():
        pts=[]
        for seg in Path(sp):
            t=type(seg).__name__
            if t=='Move': continue
            k=1 if t in('Line','Close') else n
            for i in range(k+1): p=seg.point(i/k); pts.append((p.x,p.y))
        out.append(LineString(pts).buffer(w/2,quad_segs=8))
    return unary_union(out)
C=lambda x,y,r: Point(x,y).buffer(r,quad_segs=24)
def star(cx,cy,R,r,n=5): return Polygon([(cx+(R if i%2==0 else r)*math.sin(i*math.pi/n),cy-(R if i%2==0 else r)*math.cos(i*math.pi/n)) for i in range(2*n)])
HEART="M12 20.5C5 15.5 3 12 3 8.8 3 6 5.1 4 7.7 4c1.8 0 3.3 1 4.3 2.6C13 5 14.5 4 16.3 4 18.9 4 21 6 21 8.8c0 3.2-2 6.7-9 11.7z"
def heart(cx,cy,w): h=P(HEART); return A.translate(A.scale(h,w/18,w/18,origin=(12,12)),cx-12,cy-12)
def sm(g,r=.25): return g.buffer(-r).buffer(2*r).buffer(-r)
def thailand():
    fc=json.load(open('/home/claude/newpersonal/eats/geo/th.json')); u=unary_union([shape(f['geometry']).buffer(.012) for f in fc['features']]).buffer(-.012)
    if u.geom_type=='MultiPolygon': u=MultiPolygon([p for p in u.geoms if p.area>.02])
    u=A.scale(u.simplify(.015),.97,-1,origin=(0,0)); x0,y0,x1,y1=u.bounds; k=21/(y1-y0)
    u=A.scale(u,k,k,origin=(0,0)); x0,y0,x1,y1=u.bounds; u=A.translate(u,12-(x0+x1)/2,12-(y0+y1)/2).buffer(.3).buffer(-.18); ps=list(u.geoms) if hasattr(u,'geoms') else [u]; return unary_union([Polygon(p.exterior).simplify(.05) for p in ps if p.area>.15])
def prang(cx,base,h,w):
    t=[(0,1),(.05,.86),(.13,.8),(.16,.62),(.24,.5),(.27,.36),(.36,.34),(.36,.24),(.46,.22),(.46,.1),(.5,.1),(.5,0)]
    pts=[(cx+x*w,base-y*h) for x,y in t]+[(cx-x*w,base-y*h) for x,y in reversed(t[1:])]
    return Polygon(pts).buffer(.12)
def icons():
    I={}
    pin="M12 23s-8-7.3-8-13.4a8 8 0 0 1 16 0C20 15.700 12 23 12 23z"
    I['b1']=[(P(pin),.09),(heart(12,9.7,9.2),.15)]
    sky=unary_union([box(2.5,11,6.5,20),box(7,6.5,11,20),Polygon([(7,6.5),(9,3.2),(11,6.5)]),box(11.5,9,15.5,20),box(16,13,21.5,20),box(1.5,20,22.5,21.6)])
    win=unary_union([box(x,y,x+1,y+1.2) for x,ys in((3.3,(13,16)),(4.9,(13,16)),(7.7,(8.5,11.5,14.5)),(9.4,(8.5,11.5,14.5)),(12.2,(11,14)),(13.9,(11,14)),(17,(15,)),(19.3,(15,))) for y in ys])
    I['d5']=[(sky.difference(win),.12)]
    I['d15']=[(unary_union([prang(12,20.3,18.8,8),prang(5.2,20.3,9.5,4),prang(18.8,20.3,9.5,4),box(1.8,20,22.2,21.8)]),.12)]
    I['d50']=[(unary_union([A.translate(I['d15'][0][0],0,0)]),.12),(unary_union([star(12,-.6,2.2,.95),star(4.6,5.4,1.7,.75),star(19.4,5.4,1.7,.75)]),.14)]
    I['p2']=[(unary_union([box(11.1,2,12.9,22),Polygon([(4,4),(17,4),(20.5,6.9),(17,9.8),(4,9.8)]).buffer(.3),Polygon([(20,11.2),(7,11.2),(3.5,14.1),(7,17),(20,17)]).buffer(.3),box(8,21,16,22.6)]),.1),(unary_union([box(6.5,6.2,15.5,7.6),box(8.5,13.4,17.5,14.8)]),.14)]
    comp=C(12,12,10.4).difference(C(12,12,8.9)); I['p10']=[(unary_union([comp]+[A.rotate(box(11.5,1.7,12.5,4.6),a,origin=(12,12)) for a in range(0,360,45)]),.1),(A.rotate(Polygon([(12,3.6),(14.6,12),(12,20.4),(9.4,12)]),35,origin=(12,12)).difference(C(12,12,1.1)),.16)]
    I['p77']=[(thailand(),.13)]
    I['go1']=[(unary_union([box(4.6,7.5,19.4,20.6).buffer(.9),S("M8.500 7V3.6h7V7",1.5)]),.09),(unary_union([box(7.6,8.4,8.9,19.8),box(15.1,8.4,16.4,19.8)]),.13),(heart(12,14.3,4.6),.14)]
    plane=P("M21.500 15.800v-2.100l-8-5V3.400a1.500 1.500 0 0 0-3 0v5.300l-8 5v2.100l8-2.500v5.200l-2.300 1.700v1.700l3.800-1.100 3.800 1.100v-1.700l-2.300-1.700v-5.200z")
    I['go10']=[(A.scale(A.rotate(plane,40,origin=(12,12)),1.12,1.12,origin=(12,12)).buffer(.18),.13)]
    a,b=heart(8.6,10.3,13),heart(15.8,13.8,13); I['m3']=[(a,.09),(b.difference(P(HEART).intersection(box(0,0,0.01,.01))),.14)]
    I['f3']=[(Polygon([(13.8,1.5),(4,13.8),(11,13.8),(9.6,22.5),(20,9.6),(12.900,9.600)]).buffer(.35),.14)]
    eye=P("M1.500 12s4-7.500 10.500-7.500S22.500 12 22.500 12s-4 7.500-10.500 7.500S1.500 12 1.500 12z")
    I['g3']=[(eye.difference(eye.buffer(-1.5)),.11),(C(12,12,4.1).difference(C(13.3,10.700,1.2)),.15),(unary_union([S("M12 .2V2.200M5 2l1.200 1.900M19 2l-1.200 1.900M12 23.800V21.800M5 22l1.200-1.900M19 22l-1.200-1.900",1)]),.09)]
    I['ph30']=[(unary_union([box(2.6,8,21.4,19.4).buffer(1),Polygon([(7,7.5),(9,4),(15,4),(17,7.5)]).buffer(.4)]),.08),(C(12,13.4,5).difference(C(12,13.4,3.7)),.15),(unary_union([C(12,13.4,2.3),C(19.2,9.7,.9)]),.13)]
    I['lux']=[(Polygon([(6,3.5),(18,3.5),(23,10),(12,22.500),(1,10)]).buffer(.2).difference(unary_union([S("M1.500 10h21M6 3.500l2.500 6.500L12 22M18 3.500L15.500 10 12 22M8.500 10L12 3.500 15.500 10",.55)])),.13)]
    for n in ('10','25','50','100'): I['b'+n]=[('T',n)]
    return I
# ---------- 3D
def mat(name,col,metal,rough,coat=0,tex=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=lin(col); b.inputs['Metallic'].default_value=metal; b.inputs['Roughness'].default_value=rough; b.inputs['Coat Weight'].default_value=coat; b.inputs['Coat Roughness'].default_value=.04
    if tex:
        t=m.node_tree.nodes.new('ShaderNodeTexImage'); t.image=bpy.data.images.load(tex); m.node_tree.links.new(t.outputs['Color'],b.inputs['Base Color'])
    return m
def add(name,verts,faces,mats,fm=None,ang=35):
    me=bpy.data.meshes.new(name); me.from_pydata(verts,[],faces); 
    for m in mats: me.materials.append(m)
    if fm is not None: me.polygons.foreach_set('material_index',fm)
    me.validate(); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(ang)); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o
def rad(shape,t):
    if shape=='scallop': return 1-.045*(1-abs(math.cos(8*t)))**1.2*1.3
    if shape=='hex':
        a=(t+math.pi/6)%(math.pi/3)-math.pi/6; p=7.; return .93/((abs(math.cos(a))**p+abs(math.cos(a-math.pi/3))**p+abs(math.cos(a+math.pi/3))**p)**(1/p))*1.06
    if shape=='sun': return 1-.13*(1-abs(math.cos(4*t)))**1.6
    return 1
def body(shape,M,E,rays):
    N=360; prof=[]   # (ระยะจากขอบนอก 0..1 ,z, ชนิด)
    F=[(0.0,.052,'e')]+[(r,.052,'e') for r in (.2,.4,.6,.7,.785)]+[(.79,.052,'m'),(.80,.115,'m'),(.815,.128,'m'),(.83,.115,'m'),(.838,.098,'m'),(.875,.098,'m'),(.885,.125,'m'),(.905,.15,'m'),(.935,.158,'m'),(.965,.145,'m'),(.985,.118,'m'),(.992,.09,'m')]
    B=[(r,-z,'m') for r,z,_ in reversed(F)]
    rows=F[1:]+B[:-1]; V=[(0,0,.052)]; fm=[]; faces=[]
    for ri,(r,z,k) in enumerate(rows):
        for i in range(N):
            t=2*math.pi*i/N; R=rad(shape,t); w=max(0,min(1,(r-.79)/.1)); rr=r*(1+(R-1)*w) if shape!='hex' else r*(1+(R-1)*max(.0,min(1,(r-.6)/.25)))
            if abs(z)<=.0901 and r>.99: rr+=.006*(1 if i%4<2 else -1)
            zz=z
            if k=='e' and rays and .1<r<.78: zz+=.007*(1 if (i//5)%2 else -1)*min(1,r*1.6)
            V.append((rr*math.sin(t),rr*math.cos(t),zz))
    V.append((0,0,-.052)); L=len(V)-1
    for i in range(N): faces.append((0,1+(i+1)%N,1+i)); fm.append(1)
    for q in range(len(rows)-1):
        for i in range(N):
            a=1+q*N+i; b=1+q*N+(i+1)%N; faces.append((a,b,b+N,a+N)); fm.append(1 if q<4+1-1+0 and rows[q+1][2]=='e' else 0)
    q=len(rows)-1
    for i in range(N): faces.append((1+q*N+i,1+q*N+(i+1)%N,L)); fm.append(0)
    return add('body',V,faces,[M,E],fm,28)
def relief(name,g,z0,h,M,bev=.012,flip=False,scale=1/16.5,cx=12,cy=12):
    polys=list(g.geoms) if hasattr(g,'geoms') else [g]
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='2D'; cu.fill_mode='BOTH'; cu.extrude=h/2-bev; cu.bevel_depth=bev; cu.bevel_resolution=2; cu.offset=-bev*.8
    for p in polys:
        if p.is_empty or p.area<.02: continue
        for ring in [p.exterior,*p.interiors]:
            r=np.array(ring.simplify(.02).coords)[:-1]; s=cu.splines.new('POLY'); s.points.add(len(r)-1); s.use_cyclic_u=True
            for i,(x,y) in enumerate(r): s.points[i].co=((x-cx)*scale*(-1 if flip else 1),-(y-cy)*scale,0,1)
    o=bpy.data.objects.new(name,cu); o.location.z=(z0+h/2)*(-1 if flip else 1); bpy.context.collection.objects.link(o); cu.materials.append(M); return tomesh(o)
def text(s,size,x,y,z0,h,M,bev=.014):
    cu=bpy.data.curves.new('t','FONT'); cu.body=s; cu.font=bpy.data.fonts.load(FONT,check_existing=True); cu.size=size; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.extrude=h/2-bev; cu.bevel_depth=bev; cu.bevel_resolution=2; cu.space_character=.94; cu.offset=-.004
    o=bpy.data.objects.new('t',cu); bpy.context.collection.objects.link(o); cu.materials.append(M); bpy.context.view_layer.update()
    bb=[Vector(c) for c in o.bound_box]; mx=(bb[0].x+bb[6].x)/2; my=(bb[0].y+bb[6].y)/2; o.location=(x-mx,y-my,z0+h/2); return tomesh(o)
def tomesh(o):
    bpy.context.view_layer.update(); dg=bpy.context.evaluated_depsgraph_get(); me=bpy.data.meshes.new_from_object(o.evaluated_get(dg)); n=bpy.data.objects.new(o.name,me); n.matrix_world=o.matrix_world.copy(); bpy.context.collection.objects.link(n); bpy.data.objects.remove(o); me.shade_smooth(); me.set_sharp_from_angle(angle=math.radians(32)); return n
def beads(n,r,z,s,M):
    bm=[];F=[]
    for i in range(n):
        a=2*math.pi*(i+.5)/n; c=(r*math.sin(a),r*math.cos(a)); b=len(bm); K=8
        for q,(rr,zz) in enumerate(((1,0),(.8,.6),(.42,.9))):
            for k in range(K): bm.append((c[0]+s*rr*math.cos(k*2*math.pi/K),c[1]+s*rr*math.sin(k*2*math.pi/K),z+s*zz))
        bm.append((c[0],c[1],z+s)); 
        for q in range(2):
            for k in range(K): F.append((b+q*K+k,b+q*K+(k+1)%K,b+(q+1)*K+(k+1)%K,b+(q+1)*K+k))
        for k in range(K): F.append((b+2*K+k,b+2*K+(k+1)%K,b+3*K))
    return add('beads',bm,F,[M],None,80)
def laurel(M,z):
    leaf=P("M0 0C1.300-1.200 1.300-3.200 0-5-1.300-3.200-1.300-1.200 0 0z"); g=[]
    for sd in (1,-1):
        for i in range(7):
            a=math.radians(172-i*18) ; R=10.4
            for off in (32,-32):
                l=A.scale(leaf,.62,.6,origin=(0,0)); l=A.rotate(l,math.degrees(a)-90+off,origin=(0,0)); x=R*math.sin(a); y=-R*math.cos(a); g.append(A.translate(l if True else l,x,y))
    g=unary_union(g); g=unary_union([g,A.scale(g,-1,1,origin=(0,0))]); return relief('laurel',A.translate(g,12,12),z,.07,M,.012)
def food(key,M):
    import cv2
    im=cv2.imread(f'tex/{key}.png',cv2.IMREAD_UNCHANGED); H,W=im.shape[:2]; al=im[...,3]; k=20.5/max(H,W)
    cs,_=cv2.findContours((al>110).astype('uint8'),cv2.RETR_EXTERNAL,cv2.CHAIN_APPROX_NONE); g=unary_union([Polygon(c[:,0,:]).buffer(0) for c in cs if len(c)>8 and cv2.contourArea(c)>40]).buffer(1.5).buffer(-1.5).simplify(.35)
    g=A.scale(g,k,k,origin=(0,0)); x0,y0,x1,y1=g.bounds; dx,dy=12-(x0+x1)/2,12-(y0+y1)/2; g=A.translate(g,dx,dy)
    relief('cloi',g.buffer(.62),.045,.1,M,.016)
    top=relief('pic',g.buffer(-.02),.13,.03,mat('pic','#ffffff',0,.3,.7,None),.006)
    # พื้นหลังโปร่งใส -> เติมสีขอบ
    a=(al/255.)[...,None]; bg=cv2.inpaint(im[...,:3],(al<200).astype('uint8'),5,cv2.INPAINT_TELEA); p=os.path.abspath(f'tex/_{key}.jpg'); cv2.imwrite(p,bg,[1,90])
    me=top.data; me.materials.clear(); me.materials.append(mat('pic','#ffffff',0,.32,.7,p)); [me.uv_layers.remove(l) for l in list(me.uv_layers)]; uv=me.uv_layers.new(name='UVMap').data; top['keep']=1
    for lp in me.loops:
        v=me.vertices[lp.vertex_index].co; X=v.x*16.5+12; Y=12-v.y*16.5; uv[lp.index].uv=((X-dx)/k/W,1-(Y-dy)/k/H)
def back(M):
    a=C(8.2,12,6.6); b=C(15.800,12,6.6); relief('r1',a.difference(C(8.2,12,5.2)),.045,.06,M,.012,True); relief('r2',b.difference(C(15.800,12,5.2)),.045,.075,M,.012,True)
    relief('h',heart(12,12.2,6),.045,.09,M,.016,True)
    relief('dots',unary_union([star(12+10.9*math.sin(t),12-10.9*math.cos(t),.9 if i%3==0 else .45,.4 if i%3==0 else .44) for i in range(24) for t in [2*math.pi*i/24]]),.045,.04,M,.008,True)
SPEC={ # โลหะ, สีลงยา, รูปทรง, ลายขอบใน
 'b1':('rose','#e5457a','round','beads'),'b10':('bronze','#e5457a','round','laurel'),'b25':('silver','#e5457a','round','laurel'),'b50':('gold','#d92f68','scallop','laurel'),'b100':('gold','#a3164a','sun','laurel'),
 'd5':('bronze','#3f8fd2','hex','beads'),'d15':('silver','#2b74bd','hex','beads'),'d50':('gold','#174f94','scallop','beads'),
 'p2':('bronze','#e88a2a','round','beads'),'p10':('silver','#d8632a','scallop','beads'),'p77':('gold','#c23030','sun','beads'),
 'go1':('silver','#1f9d8b','round','beads'),'go10':('gold','#0f7466','scallop','beads'),
 'm3':('rose','#ffd9e4','round','beads'),'f3':('gold','#2a1720','hex','beads'),'g3':('gold','#1c3f86','round','beads'),'ph30':('silver','#33272d','round','beads'),'lux':('gold','#0d8f9e','sun','beads')}
FCOL={"bakery":"#f6d9a8","bar":"#9adbd3","bubbletea":"#f3d7c0","burger":"#ffd36b","cafe":"#ead2bd","cake":"#ffd3df","chicken":"#ffe0a0","chinese":"#d8473f","curry":"#ffe3b0","dish":"#ffc2d4","hotpot":"#ffb59a","icecream":"#cfeaf7","jp":"#cfe9e2","korea":"#ffd9c9","noodle":"#ffcf9e","pizza":"#bfe3b4","salad":"#e6f3c4","steak":"#f4c9c2","thai":"#c8e6c9","beer":"#ffe6a6","bento":"#ffd9c9"}
IC=None
def make(id):
    global IC
    bpy.ops.wm.read_factory_settings(use_empty=True)
    IC=IC or icons()
    if id.startswith('f_'): metal,en,sh,inn='gold' if True else '',FCOL[id[2:]],'round','beads'
    else: metal,en,sh,inn=SPEC[id]
    c,r=METAL[metal]; M=mat('metal',c,1,r); E=mat('enamel',en,.0,.28,1)
    body(sh,M,E,inn!='x')
    if inn=='beads': beads(56,.745,.05,.0145,M)
    if id.startswith('f_'): food(id[2:],M)
    else:
        for lay in IC[id]:
            if lay[0]=='T':
                laurel(M,.045); text(lay[1],.86 if len(lay[1])<3 else .64,0,-.03,.045,.13,M); relief('st',star(12,3.300,2.2,.95),.045,.09,M,.012)
            else: relief('i',lay[0],.045,lay[1],M,.024 if id not in('p77','d5','lux','d15','d50') else .014,False,1/(19. if id!='p77' else 17.5))
    back(M)
    obs=[o for o in bpy.context.scene.objects if o.type=='MESH']; bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    for o in obs:
        if 'keep' not in o: [o.data.uv_layers.remove(l) for l in list(o.data.uv_layers)]
    bpy.context.view_layer.objects.active=next((o for o in obs if 'keep' in o),obs[0]); bpy.ops.object.join(); o=bpy.context.object; o.name='medal'; bpy.ops.object.transform_apply(); return o
def world():
    sc=bpy.context.scene; w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.62,.6,.62,1); w.node_tree.nodes['Background'].inputs[1].default_value=.55
    def L(loc,size,e,col=(1,1,1),sy=None):
        d=bpy.data.lights.new('a','AREA'); d.energy=e; d.size=size; d.color=col
        if sy: d.shape='RECTANGLE'; d.size_y=sy
        o=bpy.data.objects.new('a',d); o.location=loc; o.rotation_euler=(-Vector(loc)).to_track_quat('-Z','Y').to_euler(); bpy.context.collection.objects.link(o)
    L((-2.6,3,3.6),2.2,105); L((3.6,1.2,2.4),1,80,(1,.93,.88),3.4); L((-3.4,-2.2,2),.8,55,(1,.86,.9),3); L((0,-3.5,3),3,35)
def render(o,path,rot=(-14,-20,0),px=420,spp=48):
    sc=bpy.context.scene; world(); o.rotation_euler=[math.radians(a) for a in rot]
    cam=bpy.data.cameras.new('c'); cam.lens=85; co=bpy.data.objects.new('c',cam); co.location=(0,0,5.6); bpy.context.collection.objects.link(co); sc.camera=co
    sc.render.engine='CYCLES'; sc.cycles.samples=spp; sc.cycles.use_denoising=True; sc.cycles.max_bounces=6; sc.render.film_transparent=True; sc.render.resolution_x=sc.render.resolution_y=px; sc.view_settings.view_transform='Standard'; sc.view_settings.look='None'
    sc.render.image_settings.file_format='PNG'; sc.render.image_settings.color_mode='RGBA'; sc.render.filepath=os.path.abspath(path); bpy.ops.render.render(write_still=True); o.rotation_euler=(0,0,0)
def glb(o,path):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.export_scene.gltf(filepath=os.path.abspath(path),use_selection=True,export_yup=False,export_apply=True,export_image_format='AUTO')
# ================= ชุด 4 ขั้น: ประกอบจากตัวเหรียญ + ลายกลาง + ตัวเลข
TIER=[('#c47a45',.27,'round'),('#c9ced4',.2,'round'),('#f2b84b',.19,'scallop'),('#e4eef6',.1,'sun')]
FAM={'b':'#e5457a','d':'#2b74bd','p':'#c23030','go':'#0f7466','m':'#ff9fbd','f':'#2a1720','g':'#1c3f86','ph':'#4a3a42','lux':'#0d8f9e'}
CEN={'d':('d15',.74,.15),'p':('p77',.76,.13),'go':('go10',.8,.13),'m':('m3',.8,.13),'f':('f3',.76,.14),'g':('g3',.8,.13),'ph':('ph30',.8,.13),'lux':('lux',.76,.14)}
NEED={'b':(10,25,50,100),'d':(5,15,30,50),'p':(5,15,40,77),'go':(5,20,50,100),'m':(3,10,30,60),'f':(3,10,20,40),'g':(3,10,25,50),'ph':(30,100,300,1000),'lux':(1,5,15,30)}
FNEED=(5,20,50,100)
def reset(): bpy.ops.wm.read_factory_settings(use_empty=True)
def join(name):
    obs=[o for o in bpy.context.scene.objects if o.type=='MESH' and not o.get('done')]; bpy.ops.object.select_all(action='DESELECT')
    for o in obs:
        o.select_set(True)
        if 'keep' not in o: [o.data.uv_layers.remove(l) for l in list(o.data.uv_layers)]
    bpy.context.view_layer.objects.active=next((o for o in obs if 'keep' in o),obs[0])
    if len(obs)>1: bpy.ops.object.join()
    o=bpy.context.object; o.name=name; bpy.ops.object.transform_apply(); o['done']=1; return o
def gems(G,M):
    V=[];F=[];K=8
    for i in range(8):
        a=2*math.pi*(i+0)/8; cx,cy=.9*math.sin(a),.9*math.cos(a); b=len(V)
        for r,z in ((.068,.150),(.068,.168),(.04,.202)):
            for k in range(K): V.append((cx+r*math.cos((k+.5)*2*math.pi/K),cy+r*math.sin((k+.5)*2*math.pi/K),z))
        for q in range(2):
            for k in range(K): F.append((b+q*K+k,b+q*K+(k+1)%K,b+(q+1)*K+(k+1)%K,b+(q+1)*K+k))
        F.append(tuple(b+2*K+k for k in range(K)))
        relief('set',C(12,12,1.5).difference(C(12,12,1.08)),.12,.06,M,.01,False,1/16.5,12-cx*16.5,12+cy*16.5)
    add('gem',V,F,[G],None,5)
def tbody(l,en):
    c,r,sh=TIER[l]; M=mat('metal',c,1,r); E=mat('enamel',en,0,.28,1); body(sh,M,E,True); beads(56,.745,.05,.0145,M); back(M)
    if l==3: gems(mat('gem','#6fd6ee',.15,.03,1),M)
    return M,join('body')
def center(f,M):
    global IC
    IC=IC or icons()
    if f=='b': laurel(M,.045); relief('st',star(12,3.3,2.2,.95),.045,.09,M,.012); return join('center')
    if f.startswith('f_'): food(f[2:],M); k,dy=.76,.16
    else:
        i,k,dy=CEN[f]
        for lay in IC[i]: relief('i',lay[0],.045,lay[1],M,.024 if i not in('p77','lux','d15') else .014,False,1/(19. if i!='p77' else 17.5))
    o=join('center')
    for v in o.data.vertices: v.co.x*=k; v.co.y=v.co.y*k+dy
    return o
def number(n,big,M):
    t=str(n)
    if big: text(t,.86 if len(t)<3 else .64,0,-.03,.045,.13,M)
    else:
        w=(3.6,4.6,5.9,7.3)[len(t)-1]; y=12+.73*16.5; pl=box(12-w+1.6,y-1.1,12+w-1.6,y+1.1).buffer(1.7)
        relief('pl',pl,.05,.135,M,.022,False,1/16.5); relief('ins',pl.buffer(-.62),.17,.022,mat('plate','#33202a',0,.3,1),.006,False,1/16.5)
        text(t,.31,0,-.73,.185,.05,M,.009)
    return join('num')
def needs(f): return FNEED if f.startswith('f_') else NEED[f]
def main2(mode,fs):
    if mode=='parts':
        for l in range(4): reset(); M,o=tbody(l,'#ffffff'); glb(o,f'parts/body{l}.glb')
        for f in fs: reset(); glb(center(f,mat('metal','#ffffff',1,.2)),f'parts/c_{f}.glb')
        for n in sorted({x for f in fs if f!='b' for x in needs(f)}): reset(); glb(number(n,False,mat('metal','#ffffff',1,.2)),f'parts/n{n}.glb')
        for n in NEED['b']: reset(); glb(number(n,True,mat('metal','#ffffff',1,.2)),f'parts/N{n}.glb')
        return
    for f in fs:
        for l in ([int(x) for x in mode[1:]] or range(4)):
            t=time.time(); reset(); M,_=tbody(l,FCOL[f[2:]] if f.startswith('f_') else FAM[f]); center(f,M); number(needs(f)[l],f=='b',M)
            for o in bpy.context.scene.objects: o['done']=0
            for o in bpy.context.scene.objects:
                if o.name.startswith('center') and f.startswith('f_'): o['keep']=1
            o=join('medal'); render(o,f'out4/{f}_{l}.png',px=400,spp=32); print('##',f,l,round(time.time()-t,1),flush=True)
if __name__=='__main__':
    os.makedirs('parts',exist_ok=True); os.makedirs('out4',exist_ok=True); main2(sys.argv[1],sys.argv[2:])
