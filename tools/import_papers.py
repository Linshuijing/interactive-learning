"""Personal local cache only. Run with requests and beautifulsoup4. Never publish the cache."""
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
import html, json, re, tempfile, base64
from urllib.parse import urlsplit
from bs4 import BeautifulSoup, NavigableString, Comment
import requests

ROOT = Path(__file__).resolve().parents[1]
CACHE = Path(tempfile.gettempdir()) / "sd-review-work"
CACHE.mkdir(exist_ok=True)
DEST = ROOT / ".local-papers"
DEST.mkdir(exist_ok=True)
INDEX = json.loads((ROOT / "docs/shandong-index.json").read_text(encoding="utf8"))
# deekur/gaokaophysics, 普通高考. 2020 Q11 checked from individual option reasoning.
KEYS = [
"D B A D A C B C AC BD ACD BC",
"A B B D B C D A BD AC BC ABD",
"B A C D C C A B AC ACD BD BC",
"D B C B A C C A AD BC ACD BD",
"D B A C D C B C BC AD ABD BD",
"B C A C A C D B BD BC BD AD",
"C B D A C A D B BD BCD AD AC"]
TAGS = set("p div strong b em i sup sub table tbody thead tr td th ul ol li math mrow mi mn mo mtext msub msup msubsup mfrac msqrt mroot mspace mover munder munderover mtable mtr mtd mstyle menclose mpadded mphantom".split())

def fetch(url):
    for i in range(3):
        try:
            r = requests.get(url,timeout=20)
            r.raise_for_status()
            return r.content
        except requests.RequestException:
            if i==2: raise

def image(url):
    path=urlsplit(url)
    if path.netloc!='assets.kuaiyizhi.cn' or path.scheme!='https' or not re.fullmatch(r'/files/kuaiyizhi/exams/[\w./-]+',path.path):
        raise ValueError(url)
    file=CACHE/(path.path.split('/')[-2]+'-'+path.path.split('/')[-1])
    if not file.exists(): file.write_bytes(fetch(url))
    data=file.read_bytes()
    mime=next((t for b,t in [(b'\x89PNG','png'),(b'\xff\xd8','jpeg'),(b'RIFF','webp')] if data.startswith(b)),None)
    if not mime: raise ValueError(url)
    return 'data:image/'+mime+';base64,'+base64.b64encode(data).decode()

def render(node,images):
    if isinstance(node,Comment): return ''
    if isinstance(node,NavigableString): return html.escape(str(node))
    if node.name in ('annotation','script','style','svg'):return ''
    if node.name=='img':return '<img alt="题图或解析图" src="'+images[node['src']]+'">'
    if node.name=='br':return '<br>'
    if 'katex' in node.get('class',[]):
        math=node.find('math')
        if not math:raise ValueError("missing math")
        return render(math,images)
    if 'gk-opt-key' in node.get('class',[]):return ''
    body=''.join(render(c,images) for c in node.children)
    if node.name not in TAGS:return body
    attrs=''.join(' '+k+'="'+html.escape(str(node[k]),quote=True)+'"' for k in ('rowspan','colspan','mathvariant','width','linethickness','stretchy','display','columnalign','rowspacing','columnspacing') if k in node.attrs and re.fullmatch(r'[\w .%-]+',str(node[k])))
    return f'<{node.name}{attrs}>{body}</{node.name}>'

def build(y):
    inputs=[r for r in INDEX if r['year']==y]
    file=CACHE/f'{y}.html'
    if not file.exists():file.write_bytes(fetch(inputs[0]['source'].split('#')[0]))
    soup=BeautifulSoup(file.read_text(encoding='utf8'),'html.parser')
    articles=soup.select('article.gk-q')
    assert len(articles)==len(inputs)==18
    urls=sorted({img['src'] for a in articles for img in a.find_all('img')})
    with ThreadPoolExecutor(5) as pool: images=dict(zip(urls,pool.map(image,urls)))
    result={}
    for n,(q,item) in enumerate(zip(articles,inputs),1):
        assert item['source'].endswith('#'+q['id']) and int(item['number'])==n
        opts=q.select('.gk-option')
        key=''
        if n<=12:
            assert [o.select_one('.gk-opt-key').text.strip() for o in opts]==list("ABCD")
            key=KEYS[y-2020].split()[n-1]
            assert q.select_one('.gk-answer').get_text(strip=True).endswith('最终答案：'+key),(y,n)
        body=render(q.select_one('.gk-q-body'),images)
        solution=render(q.select_one('.gk-answer-body'),images)
        assert body and solution
        result[item['id']]=dict(body=body,options=[render(o,images) for o in opts],key=key,solution=solution)
    target=DEST/f'{y}.json'
    tmp=target.with_suffix('.tmp')
    tmp.write_text(json.dumps(result,ensure_ascii=False),encoding='utf8')
    tmp.replace(target)
    print(y,len(result),len(images),flush=True)

if __name__=='__main__':
    with ThreadPoolExecutor(2) as pool:list(pool.map(build,range(2020,2027)))
