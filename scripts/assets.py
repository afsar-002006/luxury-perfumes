from PIL import Image
import numpy as np, cv2
U='/mnt/user-data/uploads/'; R='renders/'; O='src/assets/'
def crush(im,lo=14):
    a=np.array(im.convert('RGB')).astype(float)
    y=a.mean(2,keepdims=True); w=np.clip(1-(y-20)/60,0,1)
    a=np.clip(a-lo*w,0,255); return Image.fromarray(a.astype(np.uint8))
def save(im,n,w=None,q=80):
    if w and im.width>w: im=im.resize((w,round(im.height*w/im.width)),Image.LANCZOS)
    im.save(O+n+'.webp',quality=q,method=6)
for k in ['noir','aura','rose','oud','amber']: save(crush(Image.open(R+f'p_{k}.png')),'p_'+k)
for n in ['s2_d','s2_m','s3_d','s3_m','s5_d','s5_m','s10_d','s10_m']: save(crush(Image.open(R+n+'.png')),n,1600)
for n in ['f_empty','f_full']:
    im=crush(Image.open(R+n+'.png'),10); save(im,n+'_d'); save(im.crop((400,0,1000,900)),n+'_m')
for n in ['a_base','k_base']: save(crush(Image.open(R+n+'.png')),n)
for n in ['a_cap','a_label','k_left','k_right']: save(Image.open(R+n+'.png'),n,q=88)
p=lambda f:Image.open(U+f).convert('RGB')
ing=p('f7bfbe0c-image.png'); save(ing,'s1_d'); save(ing.crop((440,0,1010,768)),'s1_m')
still=p('8b50f572-image.png'); save(still.crop((0,0,1024,800)),'s4_d'); save(still.crop((180,0,940,1024)),'s4_m')
qc=p('d4232f2f-image.png'); save(qc,'s8_d',1600); w,h=qc.size; save(qc.crop((int(w*.12),0,int(w*.82),h)),'s8_m',800)
line=p('076a2e5c-image.png'); save(line,'line',1100)
# botanical cutouts
src=cv2.cvtColor(np.array(ing),cv2.COLOR_RGB2BGR)
boxes=dict(rose=(565,70,108,105),rose2=(208,392,122,110),vanilla=(196,185,285,425),cinnamon=(335,195,158,255),orange=(928,268,178,196),
  cardamom=(1066,410,155,265),leaves=(955,452,180,245),anise=(694,462,88,90),sandal=(505,505,255,235),resin=(742,552,250,195))
for n,(x,y,w,h) in boxes.items():
    pad=14; X,Y=max(x-pad,0),max(y-pad,0); c=src[Y:y+h+pad,X:x+w+pad]
    mask=np.zeros(c.shape[:2],np.uint8); b,f=np.zeros((1,65)),np.zeros((1,65))
    cv2.grabCut(c,mask,(x-X,y-Y,min(w,c.shape[1]-(x-X)-1),min(h,c.shape[0]-(y-Y)-1)),b,f,6,cv2.GC_INIT_WITH_RECT)
    a=np.where((mask==1)|(mask==3),255,0).astype(np.uint8)
    a=cv2.morphologyEx(a,cv2.MORPH_OPEN,np.ones((3,3),np.uint8)); a=cv2.GaussianBlur(a,(3,3),0)
    Image.fromarray(np.dstack([cv2.cvtColor(c,cv2.COLOR_BGR2RGB),a])).save(O+f'c_{n}.webp',quality=90)
save(Image.open(R+'h_mobile.png'),'h_mobile',q=90)
