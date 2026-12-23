import http.server,os,re,sys
class H(http.server.SimpleHTTPRequestHandler):
    def send_head(self):
        r=self.headers.get('Range');p=self.translate_path(self.path)
        if not r or not os.path.isfile(p): return super().send_head()
        m=re.match(r'bytes=(\d*)-(\d*)',r);sz=os.path.getsize(p)
        a=int(m.group(1) or 0);b=int(m.group(2)) if m.group(2) else sz-1;b=min(b,sz-1)
        f=open(p,'rb');f.seek(a);self.send_response(206)
        self.send_header('Content-Type',self.guess_type(p));self.send_header('Content-Range',f'bytes {a}-{b}/{sz}');self.send_header('Content-Length',str(b-a+1));self.send_header('Accept-Ranges','bytes');self.end_headers()
        self._len=b-a+1;return f
    def copyfile(self,src,dst):
        n=getattr(self,'_len',None)
        if n is None: return super().copyfile(src,dst)
        while n>0:
            d=src.read(min(65536,n))
            if not d:break
            try: dst.write(d)
            except Exception: break
            n-=len(d)
        self._len=None
http.server.ThreadingHTTPServer(('127.0.0.1',8078),H).serve_forever()
