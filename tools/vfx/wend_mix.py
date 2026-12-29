"""ワールドエンドの音：ユーザーが選んだ爆発の録音3つ（大爆発2・爆発3・爆発4）を、ピッチを変えて重ねる。合成音は使わない。
使い方: python3 tools/vfx/wend_mix.py 録音フォルダ A|B|C|D|E [出力先]（録音は d2.wav b3.wav b4.wav、44.1kHzステレオ）→ se_wrum.js・se_wbom.js"""
import sys, base64, subprocess, tempfile
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, resample_poly
from fractions import Fraction
src, kind = sys.argv[1], sys.argv[2]; out = sys.argv[3] if len(sys.argv) > 3 else 'audio'; SR = 44100
S = {}
for k in ('d2', 'b3', 'b4'):
    x = wavfile.read(f'{src}/{k}.wav')[1].astype(float).T / 32768
    i = np.argmax(np.abs(x).max(0) > .1 * np.abs(x).max()); x = x[:, max(0, i - 60):]; S[k] = x / np.abs(x).max()
def pitch(x, r):  # レコードの回転を変えるのと同じ。r<1 で低く長く
    f = Fraction(r).limit_denominator(60); return resample_poly(x, f.denominator, f.numerator, axis=1)
def eq(x, lo=None, hi=None, o=2):
    if lo: x = sosfilt(butter(o, lo, 'high', fs=SR, output='sos'), x, axis=1)
    if hi: x = sosfilt(butter(o, hi, 'low', fs=SR, output='sos'), x, axis=1)
    return x
def mix(sec, parts):
    y = np.zeros((2, int(sec * SR)))
    for x, t, g in parts:
        i = int(t * SR); n = min(x.shape[1], y.shape[1] - i); y[:, i:i+n] += x[:, :n] * g
    return y
def pres(x, g): return x + g * eq(x, 250, 4000)  # スマホの小さなスピーカーでも聞こえる帯を足す
def dull(x, c):  # 始めは c[0]Hz、0.8秒かけて c[1]Hz までこもらせる
    k = np.clip(np.arange(x.shape[1]) / SR / .8, 0, 1); return eq(x, hi=c[0], o=3) * (1 - k) + eq(x, hi=c[1], o=3) * k
def glue(y, d): y = np.tanh(y / np.abs(y).max() * d); return y / np.abs(y).max()
P = {'A': dict(b3=1.0, b4=.72, d2=.86, sub=.5, gs=.75, pr=1.6, dr=2.4, sec=6.2),   # 重さと迫力のバランス
     'B': dict(b3=.8, b4=.56, d2=.68, sub=.4, gs=1.15, pr=1.2, dr=2.8, sec=7.2),   # とにかく重く長い
     'D': dict(b3=.6, b4=.5, d2=.55, sub=.36, gs=1.2, pr=1.0, dr=2.4, sec=7.4, cut=(1500, 420)),   # 鈍い：高い音を削って、こもらせる
     'E': dict(b3=.46, b4=.42, d2=.44, sub=.3, gs=1.3, pr=1.0, dr=2.2, sec=8.0, cut=(800, 260)),   # もっと鈍い
     'C': dict(b3=1.18, b4=.85, d2=1.0, sub=.62, gs=.45, pr=2.6, dr=2.6, sec=5.2)}[kind]  # 鋭く、割れる音が強い
fl = lambda x: x[::-1]  # 左右を入れ替えて広がりを出す
boom = mix(P['sec'], [(pitch(S['b3'], P['b3']), 0, 1.15), (pitch(S['b4'], P['b4']), 0, 1.0), (eq(pitch(S['b3'], P['sub']), hi=260), .01, P['gs']),
                      (pitch(S['d2'], P['d2']), .07, .85), (fl(pitch(S['b3'], P['b3'] * .84)), .21, .6), (fl(pitch(S['d2'], P['d2'] * .8)), .55, .5)])
boom = eq(boom, 32); boom = boom + P['pr'] * 1.6 * eq(boom, 120 if 'cut' in P else 250, 600 if 'cut' in P else 4000)
boom = glue(boom, P['dr'])
if 'cut' in P: boom = dull(boom, P['cut'])
n = boom.shape[1]; t = np.arange(n) / SR
boom *= (.5 + .5 * np.exp(-np.maximum(t - .22, 0) / .3)) * np.minimum(1, (P['sec'] - t) / (P['sec'] * .6)) ** 1.4  # 頭の一撃を立てて、余韻は下げていく
boom = boom / np.abs(boom).max() * .97
# 地鳴り：録音の「鳴り続けている所」を低くして重ね、3.6秒かけて大きく・明るくする
def bed(k, a, b, r, sec):
    x = pitch(S[k][:, int(a*SR):int(b*SR)], r); e = np.sqrt(np.convolve((x**2).mean(0), np.ones(8820)/8820, 'same')) + .03; x = x / e
    f = int(.5 * SR); w = np.sin(np.linspace(0, np.pi/2, f)); y = np.zeros((2, int(sec*SR) + x.shape[1])); i = 0
    while i < int(sec*SR):
        z = x.copy(); z[:, :f] *= w if i else 1; z[:, -f:] *= w[::-1]; y[:, i:i+z.shape[1]] += z; i += z.shape[1] - f
    return y[:, :int(sec*SR)]
R = 5.5; t = np.arange(int(R*SR)) / SR; g = np.clip(t / 3.6, 0, 1); lo = {'A': .5, 'B': .42, 'C': .58, 'D': .4, 'E': .34}[kind]
low = bed('b4', .1, 2.0, lo, R); mid = bed('d2', .3, 2.6, lo * 1.35, R); hi = eq(bed('d2', .1, 2.4, .9, R), 500)
go = np.zeros(len(t)); T = 0; rg = np.random.default_rng(7)  # ゴ・ゴ・ゴの波
while T < R:
    q = t - T; go += np.where(q > 0, np.minimum(1, q / .02) * np.exp(-np.maximum(q, 0) / .1), 0) * rg.uniform(.75, 1.1); T += (.17 - .055 * min(1, T/3.6)) * rg.uniform(.9, 1.1)
go = .35 + .75 * go / go.max()
rum = (pres(eq(low, 38), 3) * .7 + pres(eq(mid, 60), 4) * .8 * (.5 + .5 * g) + hi * 2.2 * g ** 2.5) * go
hits = mix(R, [(pitch(S['b3'], .62), T0, G0) for T0, G0 in ((1.15, .35), (2.05, .5), (2.75, .7), (3.2, .85))])  # 途中で岩盤が割れる
rum = rum / np.sqrt((rum**2).mean()) * .2 * (.3 + .7 * g ** 1.5) + pres(hits, 1) * .22
if 'cut' in P: rum = eq(rum, hi=P['cut'][1] * 1.3, o=2)
rum = glue(rum, 1.7) * np.minimum(1, t / .1) * np.minimum(1, (R - t) / .3) * .9 * {'D': .75, 'E': .55}.get(kind, 1)
for k, y in (('wrum', rum), ('wbom', boom)):
    with tempfile.TemporaryDirectory() as d:
        p = d + '/a.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '192k', '-map_metadata', '-1', p], input=y.T.astype('<f4').tobytes(), check=True)
        open(f'{out}/se_{k}.js', 'w').write(f'window.AUD_{k}="' + base64.b64encode(open(p, 'rb').read()).decode() + '";')
    db = lambda z: round(20 * np.log10(np.sqrt((z**2).mean()) + 1e-9), 1); s = int(SR * .5)
    print(kind, k, '0.5秒ごと', [db(y[:, i:i+s]) for i in range(0, y.shape[1] - s + 1, s)], '200Hz以上', db(eq(y, 200)[:, :3*SR]))
