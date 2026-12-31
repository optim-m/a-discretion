"""python tests/browser.py [public URL] with Playwright, Chromium and a local server."""
from playwright.sync_api import sync_playwright
import sys
public=len(sys.argv)>1
url=sys.argv[1] if public else 'http://localhost:8080/docs/'
w=sync_playwright().start()
b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
ctx=b.new_context(viewport={'width':1366,'height':768},has_touch=True,reduced_motion="reduce")
p=ctx.new_page()
errors=[]
p.on('pageerror',lambda m:errors.append(str(m)))
p.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
p.on('response',lambda r:errors.append(str(r.status)+r.url) if r.status>=400 else None)
p.goto(url,wait_until='networkidle')
p.set_default_timeout(5000)
def num():return p.locator('#number').inner_text().replace('\u202f','')
assert num()=='0'
p.locator('.dish').nth(3).press('Enter')
p.wait_for_function("document.querySelector('#number').textContent!=='0'")
gain=num()
p.reload(wait_until='networkidle')
assert num()==gain and int(gain)>0
print('persist',gain,p.url,errors)
p.evaluate('navigator.serviceWorker.ready')
ctx.set_offline(True)
q=ctx.new_page()
q.goto(url)
assert q.locator('#number').inner_text()==gain
ctx.set_offline(False)
q.close()
p.set_viewport_size(dict(width=320,height=568))
for i in range(4):p.locator('.dish').nth(i).tap()
p.locator('[data-k=rare]').last.tap()
p.locator('[data-k=dir]').tap()
p.locator('[data-k=plate]').nth(2).tap()
p.locator('[data-k=auto]').tap()
p.wait_for_timeout(1200)
assert int(num())>int(gain)
print('touch and offline ok',num())
if not public:
 p.evaluate("""async()=>{const {key,pack,unpack}=await import('./save.js');let {date,s}=unpack(localStorage[key+'main']);localStorage[key+'main']=pack(s,date-260000)}""")
 p.reload()
 p.locator('[data-k=buy]').first.tap()
 p.wait_for_function("document.querySelector('[data-k=buy]').innerText.includes('niv. 1')")
 p.locator('#options').click()
 p.locator('#file').set_input_files(dict(name='bad.json',mimeType='application/json',buffer=b'{}'))
 p.wait_for_selector('#info:not(:empty)')
 p.on('dialog',lambda d:d.accept())
 with p.expect_download() as e:
  p.locator('#export').click()
 saved=e.value.path().read_bytes()
 p.locator('#file').set_input_files(dict(name='valid.json',mimeType='application/json',buffer=saved))
 p.wait_for_selector('dialog',state='hidden')
 assert int(num())>100
 p.locator('#options').click()
 p.locator('#restore').click()
 p.wait_for_selector('dialog',state='hidden')
 assert int(num())>100
 # Same-origin tabs use the same local game under Web Locks.
 q=ctx.new_page()
 q.goto(url)
 q.wait_for_selector('#number')
 p.wait_for_timeout(1500)
 assert abs(int(num())-int(q.locator('#number').inner_text().replace('\u202f','')))<100
 q.close()
 for phase in range(5):
  p.evaluate("""async a=>{
  const {key,pack}=await import('./save.js'),{fresh}=await import('./progress.js'),{target}=await import('./rules.js')
  let s={...fresh(),p:a,zone:5,manual:5,age:456,stock:5000}
  s.work=target(s)
  localStorage[key+'main']=pack(s,Date.now())
  }""",phase)
  p.reload()
  p.locator('[data-k=smart]').tap()
  p.locator('[data-k=boost]').last.tap()
  p.locator('[data-k=buy]').last.tap()
  p.locator('[data-k=mode]').nth(1).tap()
  p.locator('[data-k=next]').tap()
  p.wait_for_selector('[data-k=next]',state='detached')
  assert p.url==url
 p.locator('.dish').first.tap()
 p.wait_for_selector('.end')
 # Isolate test layouts from the live clock with a static document.
 p.evaluate("""async()=>{window.view=await import('./view.js');window.rules=await import('./rules.js');window.progress=await import('./progress.js');localStorage.clear()}""")

 for width,height in [(1366,768),(1440,900),(390,844),(320,568)]:
  p.set_viewport_size(dict(width=width,height=height))
  result=p.evaluate("""([w,h])=>{
 let max=0,problems=[]
 for(let a=0;a<5;a++)for(let z of [0,1,2,3,4,5])for(let gate of [false,true]){
 let s={...progress.fresh(),manual:5,p:a,zone:z,age:1032,pin:2,rare:true,stock:5762,total:10n**42n-1n,work:12345,secret:true,other:true,reg:a===1,bins:[32,30,31,34],pop:[98,100,100,100]}
 if(gate&&z===5)s.work=rules.target(s)
 document.querySelector('#notice').textContent='Retour · '+'999 '.repeat(14)+' bouchées · La république du ventre · décision en attente'
 view.render(s)
 let doc=document.documentElement
 doc.style.setProperty('--offset',(document.querySelector('#totals').offsetHeight+10)+'px')
 max=Math.max(max,doc.scrollHeight)
 let fail=m=>problems.push([a,z,gate,m])
 if(doc.scrollWidth>w||w>1000&&doc.scrollHeight>h)fail([doc.scrollWidth,doc.scrollHeight])
 if(document.querySelectorAll('.dish').length!==4||document.querySelectorAll('[data-k=mode]').length<3)fail('missing')
 let rects=[]
 for(let el of document.querySelectorAll('main button,#number,.pace,.unit,.desk p,aside p,h3,.hint,.top,.quote,.under span')){
 let r=el.getBoundingClientRect()
 if(r.width<1||r.left<0||r.right>w+.1||el.scrollWidth>el.clientWidth+1&&el.tagName!=='BUTTON'||getComputedStyle(el).visibility!=='visible')fail('bounds '+el.className+' '+el.innerText.slice(0,20))
 if(el.matches('button')){
 if(w<500&&r.height<43)fail('size')
 for(let o of rects)if(r.top<o.bottom-.1&&r.bottom>o.top+.1&&r.left<o.right-.1&&r.right>o.left+.1)fail('overlap')
 rects.push(r)
 }
 }
 for(let el of document.querySelectorAll('main button:not(:disabled),.desk p,.unit,aside p')){
 if(w<500)el.scrollIntoView({block:'start'})
 let r=el.getBoundingClientRect()
 if(w<500&&el.id!=='options'&&r.top<document.querySelector('#totals').getBoundingClientRect().bottom-.1||!el.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)))fail('blocked '+el.innerText.slice(0,12))
 }
 window.scrollTo(0,0)
 }
 return [max,problems.length,problems.slice(0,8)]}""",[width,height])
  print(width,result)
  p.screenshot(path='/tmp/end'+str(width)+'.png',full_page=True)
  if result[1]:errors.append(str(result[2]))
print('browser',errors)
b.close()
assert not errors
