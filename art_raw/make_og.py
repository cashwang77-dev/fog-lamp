from PIL import Image,ImageDraw,ImageFont,ImageFilter,ImageEnhance
W,H=1200,630
bg=Image.open('img/living.webp').convert('RGB')
r=max(W/bg.width,H/bg.height);bg=bg.resize((int(bg.width*r),int(bg.height*r)),Image.LANCZOS)
bg=bg.crop(((bg.width-W)//2,(bg.height-H)//2,(bg.width-W)//2+W,(bg.height-H)//2+H))
fog=bg.filter(ImageFilter.GaussianBlur(3));bg=Image.blend(bg,fog,.35)
bg=ImageEnhance.Brightness(bg).enhance(.8).convert('RGBA')
def put(n,x,h):
    s=Image.open(f'img/{n}.webp').convert('RGBA');s=s.resize((int(s.width*h/s.height),h),Image.LANCZOS)
    bg.alpha_composite(s,(x-s.width//2,H-30-h))
put('gma_st',850,400);put('dau_st',1010,440)
ov=Image.new('RGBA',(W,H));d=ImageDraw.Draw(ov)
for x in range(W):
    a=int(max(0,1-x/760)*215);d.line([(x,0),(x,H)],fill=(10,11,20,a))
# lamp glow
gl=Image.new('RGBA',(W,H));gd=ImageDraw.Draw(gl);gd.ellipse((40,90,340,390),fill=(255,190,100,70));gl=gl.filter(ImageFilter.GaussianBlur(70))
bg=Image.alpha_composite(bg,ov);bg=Image.alpha_composite(bg,gl)
d=ImageDraw.Draw(bg)
f=lambda sz,w=400:(lambda F:(F.set_variation_by_axes([w]),F)[1])(ImageFont.truetype('C:/Windows/Fonts/NotoSerifTC-VF.ttf',sz))
d.text((70,150),'霧裡的燈',font=f(118,700),fill=(255,226,170),stroke_width=2,stroke_fill=(40,30,20))
d.text((76,318),'記憶起霧的人，和陪著他的人',font=f(38,500),fill=(240,232,218))
d.text((76,378),'五年，同一個家，兩邊各自盡力',font=f(30),fill=(210,204,192))
d.rounded_rectangle((76,470,436,530),30,fill=(240,170,80))
d.text((256,500),'免費線上遊戲・手機可玩',font=f(26,600),fill=(43,26,5),anchor='mm')
bg.convert('RGB').save('og.jpg',quality=88)
