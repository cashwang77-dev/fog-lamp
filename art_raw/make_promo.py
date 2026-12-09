# 推廣素材：itch 封面/截圖 + YouTube Short（1080x1920）
import os,sys,subprocess,shutil
from PIL import Image,ImageFilter,ImageDraw,ImageFont,ImageEnhance
D=os.path.dirname(os.path.dirname(os.path.abspath(__file__)));P=os.path.join(D,'promo');S=os.path.join(P,'shots')
def F(sz,w=400):
    f=ImageFont.truetype('C:/Windows/Fonts/NotoSerifTC-VF.ttf',sz);f.set_variation_by_axes([w]);return f
shots=sorted(os.listdir(S),key=lambda n:int(n.split('-')[-1].split('.')[0]))
def sh(i):return Image.open(os.path.join(S,shots[i])).convert('RGB').crop((16,48,864,600))
# itch 封面 630x500
og=Image.open(os.path.join(D,'og.jpg')).convert('RGB');W,H=og.size
c=og.crop(((W-H*630//500)//2+120,0,(W-H*630//500)//2+120+H*630//500,H)).resize((630,500),Image.LANCZOS)
c=og.resize((int(W*500/H),500),Image.LANCZOS);c=c.crop((0,0,630,500));c.save(os.path.join(P,'itch_cover.jpg'),quality=92)
for k,i in enumerate([4,7,5,3,9,10]):sh(i).save(os.path.join(P,f'itch_shot{k+1}.jpg'),quality=92)
# Short
seq=[(4,'媽媽記得，女兒今天要回家吃飯。'),(7,'可是家裡，開始起霧了。'),(5,'換成你：每天晚上，只夠做一件事。'),
     (8,'媽跌倒、主管要你加班……'),(3,'每一章前，回到她年輕的那一年。'),(9,'第四年，你要做決定。'),(10,'五年，同一個家。'),(None,'')]
FPS=30;DUR=3.6;FADE=.5;OUT=os.path.join(P,'short_frames');shutil.rmtree(OUT,ignore_errors=True);os.makedirs(OUT)
tf,cf,sf=F(92,700),F(56,500),F(40,400)
def base(img,cap):
    bg=img.resize((int(1920*img.width/img.height),1920)).filter(ImageFilter.GaussianBlur(40));bg=ImageEnhance.Brightness(bg).enhance(.35)
    x=(bg.width-1080)//2;bg=bg.crop((x,0,x+1080,1920));d=ImageDraw.Draw(bg)
    d.text((540,300),'霧裡的燈',font=tf,fill='#f1e6d2',anchor='mm');d.text((540,410),'記憶起霧的人，和陪著他的人',font=sf,fill='#c9bfae',anchor='mm')
    if cap:d.text((540,1400),cap,font=cf,fill='#ffffff',anchor='mm')
    d.text((540,1700),'免費網頁遊戲・手機可玩',font=sf,fill='#f0a04b',anchor='mm')
    return bg
scenes=[]
for i,cap in seq:
    if i is None:
        img=og;b=ImageEnhance.Brightness(og.resize((int(1920*og.width/og.height),1920)).filter(ImageFilter.GaussianBlur(40))).enhance(.35)
        x=(b.width-1080)//2;b=b.crop((x,0,x+1080,1920));b.paste(og.resize((1080,567),Image.LANCZOS),(0,620));d=ImageDraw.Draw(b)
        d.text((540,1380),'Cash城 部落格｜搜尋「霧裡的燈」',font=cf,fill='#ffffff',anchor='mm');d.text((540,1480),'cashkingw.blogspot.com',font=sf,fill='#c9bfae',anchor='mm')
        d.text((540,1700),'一個晚上可以玩完',font=sf,fill='#f0a04b',anchor='mm');scenes.append((b,None));continue
    img=sh(i);scenes.append((base(img,cap),img))
n=int(DUR*FPS);fr=0;prev=None
def render(b,img,t):
    o=b.copy()
    if img is not None:
        z=1+.06*t;w,h=int(1080*z),int(703*z);r=img.resize((w,h),Image.LANCZOS);r=r.crop(((w-1080)//2,(h-703)//2,(w-1080)//2+1080,(h-703)//2+703));o.paste(r,(0,600))
    return o
for si,(b,img) in enumerate(scenes):
    for k in range(n):
        f=render(b,img,k/n)
        if si>0 and k<FADE*FPS:f=Image.blend(render(*scenes[si-1],1),f,k/(FADE*FPS))
        if si==0 and k<12:f=Image.blend(Image.new('RGB',f.size),f,k/12)
        f.save(os.path.join(OUT,f'{fr:04d}.jpg'),quality=90);fr+=1
dur=fr/FPS
subprocess.run(['ffmpeg','-y','-v','error','-framerate',str(FPS),'-i',os.path.join(OUT,'%04d.jpg'),'-ss','4','-i',os.path.join(D,'bgm.mp3'),
 '-filter_complex',f'[1:a]afade=t=in:d=1,afade=t=out:st={dur-2}:d=2[a]','-map','0:v','-map','[a]','-t',str(dur),'-c:v','libx264','-crf','24','-pix_fmt','yuv420p','-c:a','aac','-b:a','128k',os.path.join(P,'fog_short.mp4')],check=True)
print('ok',dur,os.path.getsize(os.path.join(P,'fog_short.mp4')))
