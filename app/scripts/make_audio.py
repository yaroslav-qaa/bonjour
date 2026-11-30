"""Records French audio for every preset word into public/audio/<key>.mp3.

Voice: Kokoro-82M (Apache 2.0) with the ff_siwis voice (SIWIS corpus, CC BY 4.0), run locally.
Usage:
  pip install kokoro-onnx            # plus ffmpeg on PATH
  # model files: github.com/thewh1teagle/kokoro-onnx/releases (kokoro-v1.0.int8.onnx, voices-v1.0.bin)
  node scripts/audio-list.ts > /tmp/audio-list.json
  python scripts/make_audio.py /tmp/audio-list.json path/to/kokoro-v1.0.int8.onnx path/to/voices-v1.0.bin
Existing files are kept, so only new words are recorded. Then src/data/audio.json lists what exists.
"""
import json, os, subprocess, sys, wave
import numpy as np
from kokoro_onnx import Kokoro

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, '..', 'public', 'audio')
INDEX = os.path.join(HERE, '..', 'src', 'data', 'audio.json')
SPEED = 0.9


def main(list_path, model, voices):
    items = json.load(open(list_path, encoding='utf-8'))
    os.makedirs(OUT, exist_ok=True)
    k = Kokoro(model, voices)
    made = 0
    for i, it in enumerate(items):
        mp3 = os.path.join(OUT, it['key'] + '.mp3')
        if os.path.exists(mp3):
            continue
        samples, rate = k.create(it['text'], voice='ff_siwis', speed=SPEED, lang='fr-fr')
        pcm = (np.clip(samples, -1, 1) * 32767).astype(np.int16)
        tmp = mp3 + '.wav'
        with wave.open(tmp, 'wb') as w:
            w.setnchannels(1); w.setsampwidth(2); w.setframerate(rate); w.writeframes(pcm.tobytes())
        # Trim silence at both ends, normalise loudness, small mono MP3.
        subprocess.run(['ffmpeg', '-loglevel', 'error', '-y', '-i', tmp, '-af',
                        'silenceremove=start_periods=1:start_threshold=-50dB,areverse,silenceremove=start_periods=1:start_threshold=-50dB,areverse,'
                        'adelay=60,apad=pad_dur=0.1,loudnorm=I=-16:TP=-1.5',
                        '-ar', '24000', '-ac', '1', '-b:a', '48k', mp3], check=True)
        os.remove(tmp)
        made += 1
        if made % 25 == 0:
            print(f'{i + 1}/{len(items)}', flush=True)
    keys = sorted(f[:-4] for f in os.listdir(OUT) if f.endswith('.mp3'))
    with open(INDEX, 'w', encoding='utf-8') as f:
        json.dump(keys, f, separators=(',', ':'))
        f.write('\n')
    print(f'recorded {made}, total {len(keys)}')


if __name__ == '__main__':
    main(*sys.argv[1:4])
