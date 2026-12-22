import soundfile as sf
from faster_whisper import WhisperModel
m=WhisperModel('base.en',device='cpu',compute_type='int8',cpu_threads=2)
for f in('n16','m16'):
    print(f)
    for s in m.transcribe(sf.read(f'work/{f}.wav',dtype='float32')[0],word_timestamps=True,condition_on_previous_text=False)[0]:print(' %.2f-%.2f'%(s.start,s.end),s.text)
