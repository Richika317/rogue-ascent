"""Local static media server supporting byte ranges, like the production host."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import os, re
class MediaHandler(SimpleHTTPRequestHandler):
    def send_head(self):
        self.range = None
        p = self.translate_path(self.path)
        h = self.headers.get('Range','')
        if h and os.path.isfile(p) and p.endswith('.mp4'):
            m = re.fullmatch(r'bytes=(\d+)-(\d*)', h)
            if m:
                f = open(p,'rb')
                size = os.fstat(f.fileno()).st_size
                start = int(m[1]); end = min(int(m[2]) if m[2] else size-1,size-1)
                if start > end:
                    f.close(); self.send_error(416); return None
                self.range = (start,end)
                self.send_response(206)
                self.send_header('Content-Type','video/mp4')
                self.send_header('Accept-Ranges','bytes')
                self.send_header('Content-Range',f'bytes {start}-{end}/{size}')
                self.send_header('Content-Length',str(end-start+1))
                self.end_headers()
                f.seek(start)
                return f
        return super().send_head()
    def copyfile(self, source, output):
        if self.range is None:
            return super().copyfile(source, output)
        remaining=self.range[1]-self.range[0]+1
        try:
            while remaining:
                chunk=source.read(min(remaining,65536))
                if not chunk: break
                output.write(chunk); remaining-=len(chunk)
        except (BrokenPipeError,ConnectionResetError):
            pass
ThreadingHTTPServer(('127.0.0.1',8077), MediaHandler).serve_forever()
