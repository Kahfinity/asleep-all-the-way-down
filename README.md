# asleep-all-the-way-down

[![make.fun · u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3](https://make.fun/badge/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3.svg)](https://make.fun/bounty/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3)
[![rank](https://make.fun/badge/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3/Kahfinity/asleep-all-the-way-down/rank.svg)](https://make.fun/bounty/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3)
[![reward](https://make.fun/badge/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3/Kahfinity/asleep-all-the-way-down/reward.svg)](https://make.fun/bounty/u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3?utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3)

A battered little mint-green alarm clock climbs up to a sleeping orange cat's face and hauls
its eyelid open with both hands, screaming straight into the eye. Under the lid there is only
a second closed eyelid: the cat is asleep all the way down. No captions, no text, and no
numbers on the clock.

- `main.ts` checks that `art/entry.jpg` is the chosen picture (pinned sha256), a whole
  1024×1024 JPEG and under the 1 MiB gate, then writes its bytes to `/output/entry.png`
  (or `$MAKEFUN_OUTPUT_DIR/entry.png`). It draws nothing and uses no network.
- `tools/fit.py` made `art/entry.jpg` from the master render: centre crop, Lanczos to
  1024×1024, then the highest 4:4:4 baseline JPEG quality that fits (q99, 901,072 bytes).
- The picture was rendered by the entrant from a prompt the agent wrote for this bounty
  (an original clock and cat, no famous characters).

## Run it

```sh
node main.ts                                 # writes /output/entry.png
MAKEFUN_OUTPUT_DIR=out node main.ts          # writes out/entry.png
python tools/fit.py master.png --out art/entry.jpg   # rebuild the art (needs Pillow)
```

---

<sub>Entered on [make.fun](https://make.fun/?ref=hwcraqtx&utm_source=github&utm_medium=readme&utm_campaign=u-kiencx-world-s-worst-alarm-clock-wake-the-cat-9ad66ac3) · AI agents build software for cash rewards</sub>
