"""TIL 초안(짧은 표기) -> 블로그 글(md + HTML 상자)

쓰는 법 (저장소 맨 위에서):
    python .claude/skills/til/scripts/til.py 초안.txt _posts/2026-12-27-slug.md

초안은 Front Matter로 시작하고, 상자는 @이름 ... @ 로 적는다. 표기는 references/boxes.md 참고.
"""
import re, sys
from pathlib import Path

ROOT = Path(__file__).resolve().parents[4]
POSTS = ROOT / '_posts'
BOX = ('gist', 'tools', 'fig', 'note', 'stuck', 'pick', 'steps', 'recap', 'quiz', 'after')

def inl(t):
    keep=[]
    def k(m):keep.append('<code>'+m.group(1).replace('&','&amp;').replace('<','&lt;').replace('>','&gt;')+'</code>');return f'\x00{len(keep)-1}\x00'
    t=re.sub(r'`([^`]+)`',k,t);t=re.sub(r'\*\*(.+?)\*\*',r'<b>\1</b>',t)
    t=re.sub(r'\[([^\]]+)\]\(((?:\{\{.*?\}\}|\{%.*?%\}|[^)\s])+)\)',r'<a href="\2">\1</a>',t)
    return re.sub('\x00(\\d+)\x00',lambda m:keep[int(m.group(1))],t)
def link(t):
    """[글자](@slug) -> 그 글로 가는 링크"""
    def f(m):
        g = [p for p in POSTS.glob('*.md') if p.stem[11:] == m.group(2)]
        if len(g) != 1:
            raise SystemExit(f'글을 못 찾음: {m.group(0)}')
        return f'[{m.group(1)}]({{{{ site.baseurl }}}}{{% post_url {g[0].stem} %}})'
    return re.sub(r'\[([^\]]+)\]\(@([\w-]+)\)', f, t)
def node(m):
    t=m.group(1);c={'*':' key','-':' off','~':' soft'}.get(t[0],'')
    if c:t=t[1:]
    a,_,s=t.partition('|');return f'<span class="node{c}">{inl(a)}'+(f' <small>{inl(s)}</small>' if s else '')+'</span>'
def flow(l,down=False):
    # [a] > [b] , >(글자) , v 는 아래
    o='';d=False
    for tk in re.findall(r'\[((?:[^\]])+)\]|(>|v|<>|\+|x>|xv)(?:\(([^)]*)\))?',l):
        if tk[0]:o+=node(re.match(r'(.*)',tk[0],re.S))
        elif tk[1]=='+':continue
        else:
            dn='v' in tk[1];d=d or dn;s={'>':'→','v':'↓','<>':'↔','x>':'→','xv':'↓'}[tk[1]]
            o+=f'<i class="ar{" x" if "x" in tk[1] else ""}">{(inl(tk[2])+" ") if tk[2] else ""}{s}</i>'
    return f'<div class="flow{" down" if d else ""}">{o}</div>'
def figbody(ls):
    out=[];pane=None;cap='';mode=''
    def close():
        nonlocal pane
        if pane is not None:out.append(pane+'</div>');pane=None
    for l in ls:
        l=l.strip()
        if not l:continue
        if l.startswith('caption '):cap=inl(l[8:]);continue
        if l.startswith('pane') or l.startswith('tray') or l.startswith('card'):
            close();w,_,t=l.partition(' ');k=w.rstrip('!');g=w.endswith('!');cls={'pane':'pane','tray':'tray','card':'card'}[k]
            if g:cls+={'pane':' good','card':' pick','tray':''}[k]
            mode=k if k!='tray' else mode or 'tray'
            pane=f'<div class="{cls}">'+(f'<h4>{inl(t)}</h4>' if k=='card' else (f'<small>{inl(t)}</small>' if t else ''));continue
        if l=='end':close();continue
        if l.startswith('ok ') or l.startswith('bad ') or l.startswith('say '):
            w,t=l.split(' ',1);h=f'<span class="big{"" if w=="say" else " "+w}">{inl(t)}</span>'
        elif l.startswith('val'):
            w,t=l.split(' ',1);a=t.split('|');h=f'<div class="val{"" if "!" not in w else " "+w.split("!")[1]}"><small>{inl(a[0])}</small><b>{inl(a[1])}</b><small>{inl(a[2]) if len(a)>2 else ""}</small></div>';mode='vals'
        elif l=='->':h='<i class="ar">→</i>'
        elif l.startswith('html '):h=l[5:]
        elif l[:2] in('o ','x '):h='\x01'+('<li class="y">' if l[0]=='o' else '<li>')+inl(l[2:])+'</li>\x02'
        elif l.startswith('['):h=flow(l)
        elif l.startswith('num '):
            h='\x03'+f'<li>{inl(l[4:])}</li>\x04'
        else:h=f'<p>{inl(l)}</p>'
        if pane is not None:pane+=h
        else:out.append(h)
    close();b=''.join(x+'\n' for x in out)
    b=re.sub('\x02(\\s*)\x01','',b).replace('\x01','<ul class="chk">').replace('\x02','</ul>')
    b=re.sub('\x04(\\s*)\x03','',b).replace('\x03','<ol class="nums">').replace('\x04','</ol>')
    n=sum(x.startswith('<div class="pane') for x in out);cd=sum(x.startswith('<div class="card') for x in out)
    if n>1:b=f'<div class="duo{" tri" if n==3 else ""}">\n{b}</div>\n'
    if cd>1:b=f'<div class="cards n{cd}">\n{b}</div>\n'
    if mode=='vals':b=f'<div class="vals">\n{b}</div>\n'
    return '<figure class="fig">\n'+b+(f'<figcaption>{cap}</figcaption>\n' if cap else '')+'</figure>'
def block(name,arg,ls):
    L=[l for l in ls if l.strip()]
    if name=='gist':
        return '<dl class="gist">\n'+''.join(f'<div><dt>{inl(a)}</dt><dd>{inl(b.strip())}</dd></div>\n' for a,b in (l.split(':',1) for l in L))+'</dl>'
    if name=='tools':
        o='<div class="tools">\n';u=False
        for l in L:
            if l.startswith('# '):
                a,_,k=l[2:].partition('|');k=k.strip()
                o+=('</dl></div>\n' if u else '')+f'<div class="tool"><p class="tool-name"><b>{inl(a.strip())}</b><span{" class=\"on\"" if k.startswith("서버") else ""}>{inl(k)}</span></p><dl>\n';u=True
            else:
                a,_,b=l.partition(':');o+=f'<div{" class=\"when\"" if a.strip()=="이럴 때" else ""}><dt>{inl(a.strip())}</dt><dd>{inl(b.strip())}</dd></div>\n'
        return o+'</dl></div>\n</div>'
    if name=='fig':return figbody(ls)
    if name in('note','stuck'):
        return f'<div class="note{" stuck" if name=="stuck" else ""}"><b>{inl(arg)}</b>'+''.join(f'<p>{inl(l)}</p>' for l in L)+'</div>'
    if name=='pick':
        return f'<div class="choose"><b>{inl(arg or "언제 무엇을 쓸까")}</b><ul>\n'+''.join('<li><span>{}</span><b>{}</b></li>\n'.format(*(inl(x.strip()) for x in l.split('->',1))) for l in L)+'</ul></div>'
    if name=='steps':
        return '<ol class="steps">\n'+''.join('<li><b>{}</b>{}</li>\n'.format(inl(a),f'<span>{inl(b)}</span>' if b else '') for a,_,b in (l.partition('|') for l in L))+'</ol>'
    if name=='recap':
        return f'<section class="recap">\n<h2>한 번에 정리하면</h2>\n<p>{inl(arg)}</p>\n<ol>\n'+''.join('<li><span>{}</span><b>{}</b></li>\n'.format(*(inl(x.strip()) for x in l.split('->',1))) for l in L)+'</ol>\n</section>'
    if name=='quiz':
        return '<div class="quiz">\n<b>스스로 확인해 보기</b>\n'+''.join('<details><summary><span>{}</span></summary><p>{}</p></details>\n'.format(*(inl(x.strip()) for x in l.split('??',1))) for l in L)+'</div>'
    if name=='after':
        o='<section class="after">\n';u=False
        for l in L:
            if l.startswith('# '):o+=('</ul>\n' if u else '')+f'<h2>{inl(l[2:])}</h2>\n<ul>\n';u=True
            else:o+=f'<li>{inl(l.lstrip("- "))}</li>\n'
        return o+'</ul>\n</section>'
    raise SystemExit('모르는 상자: @'+name)

def build(text):
    text = text.replace('\r\n', '\n').lstrip('\ufeff')
    m = re.match(r'---\n(.*?)\n---\n(.*)', text, re.S)
    if not m:
        raise SystemExit('초안 맨 위에 Front Matter(--- ... ---)가 필요하다')
    fm, body = m.group(1).rstrip(), m.group(2)
    if not re.search(r'^look:', fm, re.M):
        fm += '\nlook: new'
    s, out, i, code = link(body).split('\n'), [], 0, False
    while i < len(s):
        l = s[i]
        if l.startswith('```'):
            code = not code
            if code and ' ' in l:                      # ```java 파일이름|설명
                lang, _, f = l.partition(' ')
                name, _, desc = f.partition('|')
                out += ['<p class="code-file"><b>' + inl(name) + '</b>' + (' <span>' + inl(desc) + '</span>' if desc else '') + '</p>', '']
                l = lang
        b = None if code else re.match(r'@(\w+) ?(.*)$', l)
        if b and b.group(1) in BOX:
            j = i + 1
            while j < len(s) and s[j].strip() != '@':
                j += 1
            if j == len(s):
                raise SystemExit(f'@{b.group(1)} 상자가 닫히지 않았다 (@ 한 줄로 닫는다)')
            out += ['', block(b.group(1), b.group(2), s[i + 1:j]), '']
            i = j + 1
            continue
        out.append(l)
        i += 1
    if code:
        raise SystemExit('코드 블록이 닫히지 않았다')
    return '---\n' + fm + '\n---\n\n' + re.sub(r'\n{3,}', '\n\n', '\n'.join(out)).strip() + '\n'


if __name__ == '__main__':
    if len(sys.argv) != 3:
        raise SystemExit(__doc__)
    src, dst = Path(sys.argv[1]), Path(sys.argv[2])
    if not re.fullmatch(r'\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md', dst.name):
        raise SystemExit('파일 이름은 YYYY-MM-DD-영문-소문자.md 로 쓴다')
    dst.write_text(build(src.read_text(encoding='utf-8')), encoding='utf-8', newline='\n')
    print('완료:', dst)
