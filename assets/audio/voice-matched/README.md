# Voice-matched Act 7/8 recordings

These WAVs are processed playback copies. The uploaded source recordings under `Music/` are left unchanged.

## Reference and processing

- Reference: `Music/male1.mp4` (the “你还好吗？” line), measured at **−30.33 LUFS**.
- All processed copies are mono, 48 kHz PCM and normalized to the reference loudness.
- Applied a gentle 75 Hz high-pass to remove low-frequency handling/room rumble and mild adaptive noise reduction to the prayer recordings. The prayer Girl clips use lighter noise reduction to avoid artifacts. The replacement Act 7 pastor introduction was high-pass cleaned and loudness-matched without additional denoising.
- No speed or pitch changes were made. Peak levels remained safely below clipping after matching.
- The different rooms and microphones still have distinct natural tone/reverb; processing reduces the mismatch, but cannot make the recordings identical without damaging the voices.

## Output-to-source map

| Processed copy | Original source | Approx. gain after cleanup |
| --- | --- | ---: |
| `act7-bmbcc-pastor-intro.wav` | `Music/我是BMBCC牧师.mp3` | −10.32 dB |
| `act8-invitation.wav` | `Music/我相信耶稣可以帮助你.mp3` | −0.54 dB |
| `act8-prayer-01-pastor.wav` | `Music/亲爱的天父 - 牧师.mp3` | −2.77 dB |
| `act8-prayer-01-girl.wav` | `Music/亲爱的天父 - 女孩.mp4` | +12.37 dB |
| `act8-prayer-02-pastor.wav` | `Music/感谢你在这个圣诞节 - 牧师.mp3` | −2.30 dB |
| `act8-prayer-02-girl.wav` | `Music/感谢你在这个圣诞节 - 女孩.mp4` | +7.17 dB |
| `act8-prayer-03-pastor.wav` | `Music/让我认识你的爱 - 牧师.mp3` | −5.03 dB |
| `act8-prayer-03-girl.wav` | `Music/让我认识你的爱 - 女孩.mp4` | +9.12 dB |
| `act8-prayer-04-pastor.wav` | `Music/我承认软弱和过犯 - 牧师.mp3` | −1.56 dB |
| `act8-prayer-04-girl.wav` | `Music/我承认软弱和过犯 - 女孩.mp4` | +10.19 dB |
| `act8-prayer-05-pastor.wav` | `Music/接受耶稣 - 牧师.mp3` | −3.66 dB |
| `act8-prayer-05-girl.wav` | `Music/接受耶稣 - 女孩.mp4` | +9.46 dB |
| `act8-prayer-06-pastor.wav` | `Music/求你赦免我 - 牧师.mp3` | −3.71 dB |
| `act8-prayer-06-girl.wav` | `Music/求你赦免我 - 女孩.mp4` | +8.75 dB |
| `act8-prayer-07-pastor.wav` | `Music/带领我走未来的路 - 牧师.mp3` | −3.73 dB |
| `act8-prayer-07-girl.wav` | `Music/带领我走未来的路 - 女孩.mp4` | +7.71 dB |
| `act8-prayer-08-pastor.wav` | `Music/阿们 - 牧师.mp3` | −3.08 dB |
| `act8-prayer-08-girl.wav` | `Music/阿们 - 女孩.mp4` | +9.35 dB |
