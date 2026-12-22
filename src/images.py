# 使い方: python3 src/images.py → src/photos/*.jpg から img/*.webp を作る（写真を差し替えたら実行）
from PIL import Image
import glob,os,json,base64
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'));I={}
for f in sorted(glob.glob('src/photos/*.jpg')):
    k=os.path.basename(f)[:-4];m=Image.open(f).convert('RGB');W,H=m.size;ws=[]
    for w in (480,900,1500):
        w=min(w,W);n=m.resize((w,round(H*w/W)),Image.LANCZOS);n.save(f'img/{k}-{w}.webp',quality=68 if w<1000 else 64,method=6);ws.append(w)
    I[k]=dict(w=W,h=H,ws=sorted(set(ws)),c='#%02x%02x%02x'%m.resize((1,1),Image.BOX).getpixel((0,0)))
json.dump(I,open('src/images.json','w'),indent=1)
b=open('img/hero-1500.webp','rb').read()
open('js/hero-texture.js','w').write('/* 水面の演出用。images.py が作る */\nself.HERO_TEXTURE="data:image/webp;base64,'+base64.b64encode(b).decode()+'";self.startWater&&startWater();')
