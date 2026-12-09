from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
import sys
W,H=(630,500) if "itch" in sys.argv else (1200,630);IT=W<1000
bg=Image.open('img/living.webp').convert('RGB')
r=max(W/bg.width,H/bg.height);bg=bg.resize((int(bg.width*r),int(bg.height*r)),Image.LANCZOS)
bg=bg.crop(((bg.width-W)//2,(bg.height-H)//2,(bg.width-W)//2+W,(bg.height-H)//2+H))
fog=bg.filter(ImageFilter.GaussianBlur(3));bg=Image.blend(bg,fog,.35)
bg=ImageEnhance.Brightness(bg).enhance(.8).convert('RGBA')
def put(n,x,h):
    s=Image.open(f'img/{n}.webp').convert('RGBA');s=s.resize((int(s.width*h/s.height),h),Image.LANCZOS)
    bg.alpha_composite(s,(x-s.width//2,H-30-h))
put('gma_st',*((400,250) if IT else (850,400)));put('dau_st',*((530,275) if IT else (1010,440)))
ov=Image.new('RGBA',(W,H));d=ImageDraw.Draw(ov)
for x in range(W):
    a=int(max(0,1-x/(420 if IT else 760))*215);d.line([(x,0),(x,H)],fill=(10,11,20,a))
# lamp glow
gl=Image.new('RGBA',(W,H));gd=ImageDraw.Draw(gl);gd.ellipse((40,90,340,390),fill=(255,190,100,70));gl=gl.filter(ImageFilter.GaussianBlur(70))
bg=Image.alpha_composite(bg,ov);bg=Image.alpha_composite(bg,gl)
d=ImageDraw.Draw(bg)
f=lambda sz,w=400:(lambda F:(F.set_variation_by_axes([w]),F)[1])(ImageFont.truetype('C:/Windows/Fonts/NotoSerifTC-VF.ttf',sz))
k=.62 if IT else 1
d.text((40 if IT else 70,int(150*k)),'霧裡的燈',font=f(int(118*k),700),fill=(255,226,170),stroke_width=2,stroke_fill=(40,30,20))
d.text((44 if IT else 76,int(318*k)-(5 if IT else 0)),'記憶起霧的人' if IT else '記憶起霧的人，和陪著他的人',font=f(int(38*k),500),fill=(240,232,218))
d.text((44 if IT else 76,int(378*k)-12 if IT else 378),'和陪著他的人' if IT else '五年，同一個家，兩邊各自盡力',font=f(int(30*k) if not IT else 24,500),fill=(210,204,192))
if IT:d.rounded_rectangle((44,410,264,450),20,fill=(240,170,80));d.text((154,430),'免費・手機可玩',font=f(18,600),fill=(43,26,5),anchor='mm')
else:
 d.rounded_rectangle((76,470,436,530),30,fill=(240,170,80))
 d.text((256,500),'免費線上遊戲・手機可玩',font=f(26,600),fill=(43,26,5),anchor='mm')
bg.convert('RGB').save('promo/itch_cover.jpg' if IT else 'og.jpg',quality=90)
