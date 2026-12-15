import re,qrcode,qrcode.image.svg,io
r=lambda f:open(f,encoding='utf-8').read()
head='''<!DOCTYPE html>
<html lang="zh-Hant">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>天冷不想動？善用智慧手錶監測、規劃冬季運動</title>
<meta name="claude:search" content="鍾孟修職能治療師 九八新聞台〈名醫時間〉網頁型簡報：天冷不想動？善用智慧手錶監測、規劃冬季運動。給中老年人：冬天血壓、口渴、肌肉變化，中央氣象署低溫特報黃橙紅燈號怎麼運動，看懂手錶五個數字（靜止心跳、運動心跳計算器、步數 6000–8000、睡眠與 HRV、血氧與血壓），手錶保命功能，出門前自我檢查紅綠燈，洋蔥式穿衣與暖身，下雨天在家四招，一週 150 分鐘冬季運動菜單，運動警訊與聽友常見問題。">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=LXGW+WenKai+TC:wght@400;700&family=Noto+Sans+TC:wght@400;500;700;900&family=Barlow+Condensed:wght@600;700;800&family=Fraunces:ital,opsz,wght@1,9..144,600;1,9..144,800&display=swap" rel="stylesheet">
<style>
/*
VOICE: 像廣播裡的健康老師，口語、具體、一頁一件事；聽眾是中老年人
IDEA: 冬天窗邊看手錶：先看數字，再決定出門、在家、休息
PICTURE: 水彩插畫固定角色＋手錶面板、燈號、心跳計算器、紅綠燈檢查
COLOUR/TYPE: 名醫時間節目風：白底淡灰格線＋天藍漸層 #6ad8f3→#2f9be8＋粗黑思源黑體 900＋Barlow Condensed 數字＋時鐘
LAYOUT: 1600×900 舞台等比縮放；字卡自動放大，點卡片放大；N 講稿、G 總覽、F 全螢幕
*/
'''
s=head+r('base.css')+r('extra.css')+r('theme.css')+'</style>\n</head>\n<body>\n<div id="vp"><div id="stage">\n'+r('slides.html')+'''
<div id="zoom" role="dialog" aria-modal="true" aria-label="放大字卡"><button id="zx">關閉 ESC</button><div id="zin"></div></div>
<div id="ov" aria-label="全部頁面"></div>
<div id="notes" aria-live="polite"></div>
<div id="bar"></div>
<div id="foot"><span id="ttl"></span><span class="nav"><button id="nb" aria-label="講稿" style="width:auto;padding:0 16px">講稿</button><button id="prev" aria-label="上一頁">◀</button><span id="pg"></span><button id="next" aria-label="下一頁">▶</button><button id="ovb" aria-label="全部頁面">☰</button></span></div>
</div></div>
<div id="rot"><b>手機橫放，看得更清楚</b>左右滑動換頁，點卡片可放大</div>
<script>
'''+r('app.js')+'</script>\n</body>\n</html>\n'
def qr(m):
    img=qrcode.make(m.group(1),image_factory=qrcode.image.svg.SvgPathImage,border=1)
    b=io.BytesIO();img.save(b);x=b.getvalue().decode()
    x=re.sub(r'<\?xml[^>]*>\s*','',x)
    x=re.sub(r'width="[^"]*"\s*height="[^"]*"','',x,count=1)
    return x
s=re.sub(r'\{\{QR:([^}]+)\}\}',qr,s)
open('index.html','w',encoding='utf-8').write(s)
print('ok',len(s))
