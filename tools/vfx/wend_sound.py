"""ワールドエンドの音を作る：地鳴り（ゴゴゴゴ）と、星が砕ける爆発（ドカアアアン）。
使い方: python3 tools/vfx/wend_sound.py [出力先]  → audio/se_wrum.js・audio/se_wbom.js（素材は使わず全部計算で作る）"""
import sys, base64, subprocess, tempfile, os
import numpy as np
from scipy.signal import butter, sosfilt, fftconvolve
SR = 44100; rg = np.random.default_rng(1047); out = sys.argv[1] if len(sys.argv) > 1 else 'audio'
def filt(x, lo=None, hi=None, o=2):
    if lo and hi: s = butter(o, [lo, hi], 'band', fs=SR, output='sos')
    elif lo: s = butter(o, lo, 'high', fs=SR, output='sos')
    else: s = butter(o, hi, 'low', fs=SR, output='sos')
    return sosfilt(s, x)
def nz(n): return rg.standard_normal(n)
def norm(x): return x / (np.abs(x).max() + 1e-9)
def add(d, x, t, g=1.0):
    i = int(t * SR); n = min(len(x), len(d) - i)
    if n > 0: d[i:i+n] += x[:n] * g
def rock(size, dur=.35):
    """岩がぶつかる・割れる音。size 0小〜1大"""
    n = int(dur * SR); t = np.arange(n) / SR; f = 1500 * (1 - size) ** 2 + 130
    tau = .025 + .085 * size
    x = filt(nz(n), f * .55, min(f * 2.2, 9000)) * np.exp(-t / tau)
    x = norm(x) + .5 * norm(filt(nz(n), 1800, 8000)) * np.exp(-t / .008)
    return norm(x)
def verb(x, sec, hi, wet):
    n = int(sec * SR); t = np.arange(n) / SR
    ir = filt(nz(n), 60, hi) * np.exp(-t * 6.9 / sec) * np.minimum(1, t / .012)
    y = fftconvolve(x, ir); y *= np.sqrt((x**2).mean()) / (np.sqrt((y[:len(x)]**2).mean()) + 1e-9)
    r = np.zeros(len(y)); r[:len(x)] = x
    return r + wet * y
def rumble(sec=5.5, peak=3.6):
    ch = []
    N = int(sec * SR); t = np.arange(N) / SR; g = np.clip(t / peak, 0, 1)
    env = .16 + .84 * g ** 1.7
    # ゴ・ゴ・ゴの連なり（左右で共通）。だんだん速く、強く
    pulse = np.zeros(N); go = np.zeros(N); T = .02
    while T < sec - .3:
        k = min(1, T / peak); n = int(.3 * SR); q = np.arange(n) / SR
        f = 74 + rg.uniform(-9, 9); th = 2 * np.pi * (f * q + 5 * np.exp(-q / .02) * .06)
        b = np.sin(th) * np.exp(-q / .085) + 1.35 * norm(filt(nz(n), 130, 780)) * np.exp(-q / .06)
        add(go, b * np.minimum(1, q / .006), T, rg.uniform(.7, 1.05)); T += (.15 - .05 * k) * rg.uniform(.86, 1.14)
    for c in range(2):
        br = norm(filt(np.cumsum(nz(N)), 28, 160)); mid = norm(filt(nz(N), 140, 700)); hi = norm(filt(nz(N), 700, 3600))
        wob = .6 + .4 * norm(filt(np.abs(nz(N)), None, 7))
        x = norm(go) * 1.0 + br * .5 * wob + mid * .7 * wob + hi * .22 * g ** 2.2
        T = .7
        while T < sec - .4:
            k = min(1, T / peak); add(x, rock(rg.uniform(.25, .9)), T, rg.uniform(.15, .5) * (.25 + .75 * k)); T += rg.exponential(.32 - .24 * k)
        ch.append(np.tanh(x * env * 1.9))
    y = np.array([verb(x, 1.1, 1800, .35)[:N] for x in ch]); y *= np.minimum(1, t / .08) * np.minimum(1, (sec - t) / .3)
    return y / np.abs(y).max() * .92
def boom(sec=6.0):
    N = int(sec * SR); t = np.arange(N) / SR; ch = []
    # ド：腹に来る一撃（音程が落ちる）
    f = 34 + 150 * np.exp(-t / .07) + 26 * np.exp(-t / .6); sub = np.tanh(2.6 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * np.exp(-t / .85)
    for c in range(2):
        x = sub * 1.0
        # カ：割れる一瞬と、続けて起きる爆発
        for T, g in ((0, 1), (.055, .7), (.13, .85), (.24, .55), (.42, .6), (.7, .35)):
            n = int(1.4 * SR); q = np.arange(n) / SR
            b = norm(filt(nz(n), 90, 1500)) * np.exp(-q / .22) + .75 * norm(filt(nz(n), 1200, 9500)) * np.exp(-q / .045)
            add(x, b, T + (0 if T == 0 else rg.uniform(0, .02)), g * 1.25)
        # アアアン：明るい音から暗い轟きへ沈んでいく
        for lo, hi, tau, g in ((2200, 8500, .28, .5), (700, 2600, .62, 1.0), (220, 900, 1.25, 1.35), (45, 260, 1.7, .85)):
            x += norm(filt(nz(N), lo, hi)) * np.exp(-t / tau) * g * (1 + .35 * norm(filt(nz(N), None, 9)))
        # 飛び散って落ちる破片
        T = .35
        while T < 3.6: add(x, rock(rg.uniform(.05, .85), .4), T, rg.uniform(.2, .7) * np.exp(-T / 1.7)); T += rg.exponential(.05 + .05 * T)
        ch.append(np.tanh(x * 1.5))
    y = np.array([verb(x, 3.2, 2600, .42)[:N] for x in ch]); y *= np.minimum(1, (sec - t) / 1.2)
    y = np.tanh(y / np.abs(y).max() * 1.7); return y / np.abs(y).max() * .96
os.makedirs(out, exist_ok=True)
for k, y in (('wrum', rumble()), ('wbom', boom())):
    with tempfile.TemporaryDirectory() as d:
        p = d + '/a.mp3'
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '2', '-i', '-', '-b:a', '160k', '-map_metadata', '-1', p], input=y.T.astype('<f4').tobytes(), check=True)
        open(f'{out}/se_{k}.js', 'w').write(f'window.AUD_{k}="' + base64.b64encode(open(p, 'rb').read()).decode() + '";')
    b = lambda lo, hi: 20 * np.log10(np.sqrt((filt(y[0], lo, hi) ** 2).mean()) + 1e-9)
    print(k, y.shape[1] / SR, '秒 低音 %.0f 中音 %.0f 高音 %.0f dB' % (b(30, 200), b(200, 1200), b(1200, 9000)))
