import bpy, bmesh, math, random, sys
from mathutils import Vector, noise
R='/home/claude/eclipse/renders/'; FONT='/home/claude/eclipse/scripts/cg600.ttf'
def lin(h): 
    c=[int(h[i:i+2],16)/255 for i in (0,2,4)]
    return tuple((v/12.92 if v<.04045 else ((v+.055)/1.055)**2.4) for v in c)+(1,)
def mat(name,col,metal=0,rough=.3,trans=0,ior=1.45,emit=None,es=0,coat=0):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    def s(k,v):
        if k in b.inputs: b.inputs[k].default_value=v
    s('Base Color',lin(col));s('Metallic',metal);s('Roughness',rough);s('Transmission Weight',trans);s('IOR',ior);s('Coat Weight',coat)
    if emit: s('Emission Color',lin(emit));s('Emission Strength',es)
    return m
def obj(me,m,loc=(0,0,0),rot=(0,0,0),name='o'):
    o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); o.location=loc;o.rotation_euler=rot
    if m: o.data.materials.append(m)
    return o
def box(sx,sy,sz,m,loc=(0,0,0),bev=.04,rot=(0,0,0),seg=3):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1); bmesh.ops.scale(bm,vec=(sx,sy,sz),verts=bm.verts)
    me=bpy.data.meshes.new('b'); bm.to_mesh(me); bm.free()
    o=obj(me,m,loc,rot)
    if bev: md=o.modifiers.new('bv','BEVEL'); md.width=bev; md.segments=seg
    return o
def lathe(profile,m,loc=(0,0,0),n=64,rot=(0,0,0),smooth=True):
    V=[];F=[]
    for r,z in profile:
        for i in range(n):
            a=2*math.pi*i/n; V.append((r*math.cos(a),r*math.sin(a),z))
    for j in range(len(profile)-1):
        for i in range(n):
            a=j*n+i;b=j*n+(i+1)%n;F.append((a,b,b+n,a+n))
    me=bpy.data.meshes.new('l'); me.from_pydata(V,[],F)
    for p in me.polygons: p.use_smooth=smooth
    return obj(me,m,loc,rot)
def tube(pts,r,m):
    c=bpy.data.curves.new('t','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.use_fill_caps=True
    s=c.splines.new('BEZIER');s.bezier_points.add(len(pts)-1)
    for p,v in zip(s.bezier_points,pts): p.co=v;p.handle_left_type=p.handle_right_type='AUTO'
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def text(t,size,m,loc,spacing=1.0):
    c=bpy.data.curves.new('f','FONT');c.body=t;c.font=bpy.data.fonts.load(FONT);c.size=size;c.align_x='CENTER';c.space_character=spacing
    o=bpy.data.objects.new('f',c);bpy.context.collection.objects.link(o);o.location=loc;o.rotation_euler=(math.pi/2,0,0);c.materials.append(m);return o
def scene(w,h,samples=56,transparent=False,world=.0015):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene
    s.render.engine='CYCLES';s.cycles.samples=samples;s.cycles.use_denoising=True
    s.cycles.max_bounces=10;s.cycles.transmission_bounces=10
    s.render.resolution_x=w;s.render.resolution_y=h;s.render.film_transparent=transparent
    wd=bpy.data.worlds.new('w');s.world=wd;wd.use_nodes=True
    bg=wd.node_tree.nodes['Background'];bg.inputs[0].default_value=(1,.75,.45,1);bg.inputs[1].default_value=world
    nt=wd.node_tree; lp=nt.nodes.new('ShaderNodeLightPath'); mx=nt.nodes.new('ShaderNodeMixShader')
    bk=nt.nodes.new('ShaderNodeBackground'); bk.inputs[0].default_value=lin('050505'); bg.inputs[1].default_value=.06
    out=nt.nodes['World Output']
    nt.links.new(lp.outputs['Is Camera Ray'],mx.inputs[0]); nt.links.new(bg.outputs[0],mx.inputs[1]); nt.links.new(bk.outputs[0],mx.inputs[2]); nt.links.new(mx.outputs[0],out.inputs['Surface'])
    s.view_settings.view_transform='AgX';s.view_settings.look='AgX - Medium High Contrast'
def look(o,t): o.rotation_euler=(Vector(t)-o.location).to_track_quat('-Z','Y').to_euler()
def cam(loc,t,lens=70):
    c=bpy.data.cameras.new('c');c.lens=lens;o=bpy.data.objects.new('c',c);bpy.context.collection.objects.link(o);o.location=loc;look(o,t);bpy.context.scene.camera=o
def area(loc,t,power,col='ffffff',sx=1,sy=1):
    l=bpy.data.lights.new('a','AREA');l.shape='RECTANGLE';l.size=sx;l.size_y=sy;l.energy=power;l.color=lin(col)[:3]
    o=bpy.data.objects.new('a',l);bpy.context.collection.objects.link(o);o.location=loc;look(o,t);return o
def studio(t=(0,0,1.2),k=1.0):
    area((-3.2,-1.5,2.6),t,220*k,'ffe2b0',.6,4)
    area((3.2,-.6,2.0),t,170*k,'e8b055',.5,4)
    area((-1.4,-3.6,1.5),t,28*k,'ffe8c0',.18,3.5)
    area((2.3,-3.2,2.5),t,22*k,'ffd590',.1,3)
    area((1.6,2.6,3.2),t,380*k,'ffc870',2,1)
    area((-2,2.4,1.2),t,90*k,'d6a64c',.5,3)
    area((0,-4,4.5),t,110*k,'fff4e0',3,2)
def floor(): box(40,40,.1,mat('f','030303',rough=.14,ior=1.18),(0,0,-.05),0)
def M():
    return dict(gold=mat('gold','d6a64c',1,.22),champ=mat('ch','e8d3a0',.6,.35,emit='e8d3a0',es=.45),
      cap=mat('cap','3a3226',.85,.16,coat=1),glass=mat('gl','ffffff',0,.02,1,1.45),
      liq=mat('lq','d9902f',0,.0,1,1.36,'a65c24',.25),copper=mat('cu','b4643a',1,.28),
      steel=mat('st','9a948a',1,.25),black=mat('bk','090909',0,.35),paper=mat('pp','0b0a09',0,.55))
def bottle(body,name,x=0,y=0,z=0,capped=True,label=True,fill=None):
    m=M(); g=mat('body',body,.35,.07,0,coat=1) if body else m['glass']
    box(1.3,.62,1.6,g,(x,y,z+.8),.09,seg=5)
    if not body and fill is not None and fill>0:
        h=1.36*fill; box(1.14,.48,h,mat('l2',fill_col,0,.02,.85,1.36,fill_col,.35),(x,y,z+.14+h/2),.05)
    lathe([(0,1.6),(.27,1.6),(.27,1.66),(.2,1.68),(.2,1.74),(0,1.74)],m['gold'],(x,y,z))
    for i in range(48):
        a=i/48*2*math.pi; box(.012,.012,.13,m['champ'],(x+.232*math.cos(a),y+.232*math.sin(a),z+1.795),.003,(0,0,a),1)
    lathe([(0,1.72),(.225,1.72),(.225,1.87),(0,1.87)],m['gold'],(x,y,z))
    if capped:
        lathe([(0,1.86),(.2,1.86),(.2,1.97),(0,1.97)],m['gold'],(x,y,z)); box(.73,.47,.022,m['gold'],(x,y,z+1.965),.006)
        box(.72,.46,.34,m['cap'],(x,y,z+2.12),.075,seg=1)
    if label:
        f=y-.315
        for dx,dz,sx,sz in [(0,.33,.86,.008),(0,-.33,.86,.008),(-.43,0,.008,.668),(.43,0,.008,.668)]:
            box(sx,.006,sz,m['gold'],(x+dx,f,z+.87+dz),0)
        text('ÉCLIPSE',.165,m['champ'],(x,f-.004,z+.93),1.15)
        parts=name.split(' '); 
        text(name.upper(),.072,m['champ'],(x,f-.004,z+.76),1.2)
        text('EAU DE PARFUM',.048,m['champ'],(x,f-.004,z+.63),1.3)
        lathe([(0,0),(.055,0),(.055,.004),(0,.004)],m['gold'],(x,f,z+.3),rot=(math.pi/2,0,0))
        lathe([(0,0),(.04,0),(.04,.006),(0,.006)],m['cap'],(x+.02,f-.004,z+.312),rot=(math.pi/2,0,0))
fill_col='d9902f'
def render(n):
    bpy.context.scene.render.filepath=R+n+'.png'; bpy.ops.render.render(write_still=True); print('DONE',n,flush=True)
def dust(n,xr,yr,zr,seed=1,r=.008):
    random.seed(seed); g=mat('du','e8b860',0,.5,emit='e8b860',es=3)
    for i in range(n):
        lathe([(0,-1),(.87,-.5),(.87,.5),(0,1)],g,(random.uniform(*xr),random.uniform(*yr),random.uniform(*zr)),8).scale=[random.uniform(.3,1.3)*r]*3
def flask(x,y,level,col,h=1.3,z=0):
    gl=M()['glass']
    prof=[(0,.02),(.48,.02),(.52,.08),(.14,h*.72),(.13,h),(.17,h+.03)]
    inner=[(r-.025 if r>0 else 0,zz+.02) for r,zz in prof[:-1]]
    lathe(prof+inner[::-1],gl,(x,y,z))
    top=level*h*.7
    rad=lambda zz:.49-(zz-.08)/(h*.72-.08)*.36
    lathe([(0,.06),(.46,.06),(rad(.1),.1),(rad(top),top),(0,top)],mat('fl',col,0,0,.9,1.36,col,.3),(x,y,z),smooth=False)
def petal(loc,col,s,rot):
    bm=bmesh.new(); bmesh.ops.create_grid(bm,x_segments=10,y_segments=10,size=1)
    for v in bm.verts:
        u,w=v.co.x,v.co.y; t=(w+1)/2
        wid=math.sin(math.pi*min(max(t,.02),.98)**.8)**.7
        v.co=(u*wid*.6,w,.35*(u*wid)**2+.25*t*t+.02*noise.noise(Vector((u*3,w*3,0))))
    me=bpy.data.meshes.new('p');bm.to_mesh(me);bm.free()
    for p in me.polygons:p.use_smooth=True
    o=obj(me,mat('pt',col,0,.5,emit=col,es=.04),loc,rot);o.scale=(s,s,s);return o
def scatter(n,col,r0,r1,seed,z=.02):
    random.seed(seed)
    for i in range(n):
        a=random.uniform(0,6.28);d=random.uniform(r0,r1)
        petal((d*math.cos(a),d*math.sin(a)*.5-.3,z),col,random.uniform(.09,.17),(random.uniform(-.2,.4),random.uniform(-.3,.3),random.uniform(0,6.28)))

PRODUCTS=[('noir','Eclipse Noir','0a0908'),('aura','Golden Aura','8a6420'),('rose','Midnight Rose','3a0813'),('oud','Velvet Oud','1f1007'),('amber','Amber Soul','6e3208')]
def products():
    for key,name,col in PRODUCTS:
        scene(720,900); floor(); studio(); bottle(col,name); dust(70,(-2.2,2.2),(.8,3),(0,3),len(name))
        cam((0,-6.6,1.75),(0,0,1.13),80); render('p_'+key)
def final():
    for n,w,h,lens,ty in [('s10_d',1600,900,38,1.3),('s10_m',720,1280,52,1.3)]:
        scene(w,h); floor(); studio(); bottle('0a0908','Eclipse Noir')
        tor=[(2.05+.012*math.cos(a/8*6.283),.012*math.sin(a/8*6.283)) for a in range(9)]
        lathe(tor,mat('co','ffb84d',emit='ffb84d',es=6),(0,2.2,1.5),128,(math.pi/2,0,0))
        dust(220,(-4,4),(.6,4),(0,3.8),7); cam((0,-7,1.9),(0,0,ty),lens); render(n)
def prep():
    for n,w,h,lens in [('s2_d',1600,900,55),('s2_m',720,1280,55)]:
        scene(w,h); floor(); studio((0,0,.8),1.1)
        flask(-.95,.2,.45,'c97a1e',1.5); flask(.25,-.1,.3,'d6a64c',1.15); flask(1.25,.6,.6,'a65c24',1.9)
        m=M(); lathe([(0,.02),(.45,.02),(.62,.3),(.66,.34),(.58,.33),(.42,.1),(0,.09)],m['black'],(-1.9,-.5,0))
        tube([(-1.8,-.55,.15),(-1.55,-.55,.6),(-1.35,-.5,.95)],.07,m['gold'])
        scatter(55,'b8243c',.3,2.6,3); scatter(30,'eee3c8',.8,2.8,5); scatter(14,'b8243c',.0,.4,9,.28)
        dust(60,(-3,3),(0,2),(.3,2.8),2,.007)
        cam((0,-7.4,3.0),(-.15,0,.8),lens if w>h else 48); render(n)
def formulate():
    for n,w,h,lens in [('s3_d',1600,900,55),('s3_m',720,1280,44)]:
        scene(w,h); floor(); studio((0,0,1),1.1); m=M()
        flask(0,0,.62,'b8691f',1.8)
        for i,(x,c) in enumerate([(-1.7,'8c2f45'),(-1.0,'d6a64c'),(1.0,'e8c35a'),(1.7,'6b3b14')]):
            y=.5 if abs(x)>1.4 else .15
            lathe([(0,.02),(.24,.02),(.24,.85),(.22,.9),(.1,.98),(.1,1.14),(.13,1.16)],m['glass'],(x,y,0))
            lathe([(0,.05),(.21,.05),(.21,.35+i*.1),(0,.35+i*.1)],mat('v',c,0,0,.85,1.36,c,.35),(x,y,0),smooth=False)
        tube([(.05,0,2.7),(.02,0,2.1),(0,0,1.8)],.022,mat('dr','e8a83a',emit='d6901f',es=1.2,rough=.05))
        lathe([(0,2.6),(.05,2.65),(.11,3.0),(.11,3.8)],m['glass'],(.05,0,0))
        dust(50,(-3,3),(.4,2),(.2,3),4,.007)
        cam((0,-7.8,2.4),(0,0,1.25),lens); render(n)
def mature():
    for n,w,h,lens in [('s5_d',1600,900,48),('s5_m',720,1280,42)]:
        scene(w,h); floor(); studio((0,0,1.2),1.2); m=M()
        for x,fl in [(-1.55,.75),(0,.55),(1.55,.85)]:
            lathe([(.56,.35),(.6,.4),(.6,2.3),(.5,2.45),(.14,2.55),(.14,2.7)],m['glass'],(x,.3,0))
            top=.45+1.75*fl
            lathe([(0,.42),(.54,.45),(.55,top),(0,top)],mat('am','b86a1c',0,0,.85,1.36,'a65c24',.45),(x,.3,0),smooth=False)
            for z in (.32,2.72): lathe([(0,z-.07),(.66 if z<1 else .22,z-.07),(.66 if z<1 else .22,z+.07),(0,z+.07)],m['gold'],(x,.3,0),smooth=False)
            lathe([(0,0),(.4,0),(.3,.25),(0,.25)],m['black'],(x,.3,0),smooth=False)
        tube([(-1.55,.3,2.75),(-1.2,.3,3.15),(-.35,.3,3.15),(0,.3,2.75)],.045,m['copper'])
        tube([(0,.3,2.75),(.35,.3,3.15),(1.2,.3,3.15),(1.55,.3,2.75)],.045,m['copper'])
        cam((0,-8.6,2.3),(0,0,1.55),lens); render(n)
def filling():
    global fill_col
    for n,w,h,lens in [('s6_d',1600,900,55),('s6_m',720,1280,40)]:
        scene(w,h); floor(); studio((0,0,1),1.0); m=M()
        box(12,1.3,.18,mat('belt','0c0c0c',0,.45),(0,0,.09),.02)
        box(12,.04,.05,m['gold'],(0,-.66,.19),.01)
        for x,f in [(-3.4,.95),(-1.7,.95),(0,.55),(1.7,0),(3.4,0)]: bottle(None,'',x,0,.18,False,False,f)
        lathe([(0,2.15),(.04,2.15),(.09,2.45),(.16,2.5),(.16,3.2),(0,3.2)],m['steel'])
        tube([(0,0,2.18),(0,0,1.6),(0,0,.99)],.028,mat('st','e8a83a',emit='d6901f',es=1.0,rough=.05))
        box(2,.5,.45,m['black'],(0,0,3.35),.08); box(2,.51,.025,m['gold'],(0,0,3.14),0)
        area((0,1.8,1),(0,0,1),60,'ffb040',6,1.4)
        cam((2.0,-8.2,2.6),(0,0,1.45),lens); render(n)
def packaging():
    for n,w,h,lens in [('s9_d',1600,900,52),('s9_m',720,1280,45)]:
        scene(w,h); floor(); studio((0,0,1.1),1.1); m=M()
        def gbox(x,y,sx,sy,sz,rz):
            c,s=math.cos(rz),math.sin(rz)
            box(sx,sy,sz,m['paper'],(x,y,sz/2),.025,(0,0,rz))
            for z in (.1,sz-.1): box(sx+.006,sy+.006,.014,m['gold'],(x,y,z),0,(0,0,rz))
            t=text('ÉCLIPSE',sx*.17,m['champ'],(x+s*(sy/2+.01),y-c*(sy/2+.01),sz*.5),1.2); t.rotation_euler=(math.pi/2,0,rz)
        gbox(-1.55,.3,1.45,.85,2.45,.28)
        bottle('0a0908','Eclipse Noir',.15,-.3)
        gbox(1.95,.5,1.45,.85,2.45,-.35)
        box(1.5,.9,.3,m['paper'],(1.5,-1.1,.15),.025,(0,0,.2)); box(1.51,.91,.014,m['gold'],(1.5,-1.1,.22),0,(0,0,.2))
        tube([(-2.6,-.9,.03),(-1.4,-1.3,.05),(-.5,-.9,.03),(.4,-1.5,.04)],.028,m['gold'])
        dust(60,(-3,3),(.8,2),(.2,3),8,.007)
        cam((0,-8.4,2.8),(.1,0,1.15),lens); render(n)
def petals():
    def blossom(kind):
        scene(400,400,40,True,.25); random.seed(len(kind))
        area((-2,-2,3),(0,0,0),150,'fff0d8',2,2); area((2,1,2),(0,0,0),80,'e8b055',1,1)
        def flower(c,s,col,n,narrow):
            for i in range(n):
                a=i/n*6.283
                o=petal((c[0]+math.cos(a)*s*.9,c[1]+math.sin(a)*s*.9,c[2]),col,s,(.0,0,a-math.pi/2)); o.scale=(s*narrow,s,s)
            lathe([(0,-.05),(.07,0),(0,.09)],mat('y','d6a64c',rough=.5),(c[0],c[1],c[2]+.08),16).scale=(s*2,)*3
        if kind=='jasmine':
            flower((-.35,.2,0),.5,'f4efe0',5,.75); flower((.55,-.3,.1),.38,'f4efe0',5,.75); flower((.35,.65,-.1),.3,'efe6cf',6,.7)
            petal((-.6,-.7,-.2),'3f6b2e',.5,(0,0,2.3))
        elif kind=='lavender':
            for bx,lean in [(-.5,-.25),(0,0),(.5,.3)]:
                tube([(bx*.3,-1.3,0),(bx*.8,0,0),(bx+lean,1.1,0)],.022,mat('gs','4c6b35',rough=.6))
                for i in range(46):
                    t=random.uniform(.42,1.0); x=bx*.3+(bx+lean-bx*.3)*t+random.uniform(-.09,.09); y=-1.3+2.4*t
                    lathe([(0,-.09),(.05,0),(0,.07)],mat('lv',random.choice(['7a5bb5','8f74c8','5f4599']),rough=.6),(x,y,random.uniform(-.1,.1)),8,(random.uniform(-1,1),random.uniform(-.5,.5),0))
        else:
            for i in range(9):
                petal((random.uniform(-.9,.9),random.uniform(-.9,.9),random.uniform(-.3,.3)),'b01e36',random.uniform(.25,.45),(random.uniform(-.8,.8),random.uniform(-.8,.8),random.uniform(0,6.28)))
        cam((0,-1.2,4.4),(0,0,0),62); render('i_'+kind)
    for k in ('jasmine','lavender','petals'): blossom(k)

def rm_all():
    for o in list(bpy.context.scene.collection.objects):
        if o.type in ('MESH','CURVE','FONT'): bpy.data.objects.remove(o)
def fill_layers():
    for n,f in [('f_empty',0),('f_full',.92)]:
        scene(1400,900,48); floor(); studio((0,0,1),.45); m=M()
        box(12,1.3,.18,mat('belt','0c0c0c',0,.45),(0,0,.09),.02); box(12,.04,.05,m['gold'],(0,-.66,.19),.01)
        for x in (-1.9,0,1.9):
            bottle(None,'',x,0,.18,False,False,f)
            lathe([(0,2.5),(.05,2.5),(.1,2.75),(.17,2.8),(.17,3.4),(0,3.4)],m['steel'],(x,0,0))
        box(5.4,.5,.4,m['black'],(0,0,3.55),.08); box(5.4,.51,.025,m['gold'],(0,0,3.36),0)
        cam((0,-9,2.6),(0,0,1.55),62); render(n)
def assembly():
    def setup(tr):
        scene(900,1100,48,tr); studio(); cam((0,-6.4,2.0),(0,0,1.28),80)
    setup(False); floor(); bottle('0a0908','Eclipse Noir',capped=False,label=False); render('a_base')
    setup(True); bottle('0a0908','Eclipse Noir',label=False)
    for o in list(bpy.context.scene.collection.objects):
        if o.type=='MESH' and not (o.location.z>1.95 or (o.data.vertices and max((v.co.z for v in o.data.vertices))>1.95 and min(v.co.z for v in o.data.vertices)>1.8)): bpy.data.objects.remove(o)
    render('a_cap')
    setup(True); bottle('0a0908','Eclipse Noir',capped=False)
    for o in list(bpy.context.scene.collection.objects):
        front=o.type=='FONT' or (o.type=='MESH' and o.location.y<-.3)
        if o.type in ('MESH','FONT') and not front: bpy.data.objects.remove(o)
    render('a_label')
def pack_layers():
    def setup(tr):
        scene(1100,1000,48,tr); studio((0,0,1.1),1.1); cam((0,-8.4,2.6),(0,0,1.15),62)
    def gbox(x,rz):
        m=M(); sx,sy,sz,y=1.45,.85,2.45,.35; c,s=math.cos(rz),math.sin(rz)
        box(sx,sy,sz,m['paper'],(x,y,sz/2),.025,(0,0,rz))
        for z in (.1,sz-.1): box(sx+.006,sy+.006,.014,m['gold'],(x,y,z),0,(0,0,rz))
        t=text('ÉCLIPSE',sx*.17,m['champ'],(x+s*(sy/2+.01),y-c*(sy/2+.01),sz*.5),1.2); t.rotation_euler=(math.pi/2,0,rz)
    setup(False); floor(); bottle('0a0908','Eclipse Noir',0,-.3); render('k_base')
    for n,x,rz in [('k_left',-1.7,.3),('k_right',1.7,-.3)]:
        setup(True); gbox(x,rz); render(n)
def hero_mobile():
    scene(720,900,64,True); studio(); bottle('0a0908','Eclipse Noir'); cam((0,-6.6,1.75),(0,0,1.13),80); render('h_mobile')
for j in sys.argv[1:]: globals()[j]()
