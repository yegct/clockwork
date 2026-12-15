# t008 attempt 2: check failed

```
Check of t008
  GPU: ANGLE (AMD, AMD Radeon 890M Graphics (radeonsi gfx1150 LLVM 20.1.2), OpenGL ES 3.2)
  Startup (page load to ready): 0.2 s; limit 15 s
  Frame time, default view at 1920x1200: median 0.67 ms of [0.67, 0.67, 0.67]; limit 16.7 ms
  View "beat-lock": scratch/checks/t008/verify-2/shots/beat-lock.png  mean rgb(22,18,10), std. dev. 29.6
  View "escape-close": scratch/checks/t008/verify-2/shots/escape-close.png  mean rgb(48,37,18), std. dev. 39.9
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/escape-close-annotated.png
  View "t001-default" (regression): scratch/checks/t008/verify-2/shots/t001-default.png  mean rgb(24,19,11), std. dev. 30.9
      frame time at 1920x1200: median 0.67 ms of [0.67, 0.67, 0.67]
  View "t002-default" (regression): scratch/checks/t008/verify-2/shots/t002-default.png  mean rgb(22,18,10), std. dev. 29.6
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/t002-default-annotated.png
  View "t002-time-1010" (regression): scratch/checks/t008/verify-2/shots/t002-time-1010.png  mean rgb(22,17,10), std. dev. 29.5
  View "t003-orbit-drag" (regression): scratch/checks/t008/verify-2/shots/t003-orbit-drag.png  mean rgb(22,18,11), std. dev. 29.8
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/t003-orbit-drag-annotated.png
  View "t003-cam-free" (regression): scratch/checks/t008/verify-2/shots/t003-cam-free.png  mean rgb(34,27,14), std. dev. 36.4
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/t003-cam-free-annotated.png
  View "t004-default" (regression): scratch/checks/t008/verify-2/shots/t004-default.png  mean rgb(22,18,10), std. dev. 29.6
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/t004-default-annotated.png
  View "t004-weight-still" (regression): scratch/checks/t008/verify-2/shots/t004-weight-still.png  mean rgb(22,18,10), std. dev. 29.6
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/t004-weight-still-annotated.png
  View "t005-gearmesh" (regression): scratch/checks/t008/verify-2/shots/t005-gearmesh.png  mean rgb(79,60,26), std. dev. 37.7
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/t005-gearmesh-annotated.png
  View "t005-gearmesh-turned" (regression): scratch/checks/t008/verify-2/shots/t005-gearmesh-turned.png  mean rgb(73,56,26), std. dev. 37.8
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/t005-gearmesh-turned-annotated.png
  View "t006-train-ratios" (regression): scratch/checks/t008/verify-2/shots/t006-train-ratios.png  mean rgb(48,37,18), std. dev. 40.1
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/t006-train-ratios-annotated.png
  View "t006-train-close" (regression): scratch/checks/t008/verify-2/shots/t006-train-close.png  mean rgb(77,59,26), std. dev. 38.6
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/t006-train-close-annotated.png
  View "t007-pendulum-beat" (regression): scratch/checks/t008/verify-2/shots/t007-pendulum-beat.png  mean rgb(22,18,10), std. dev. 29.6
  View "t007-pendulum-low" (regression): scratch/checks/t008/verify-2/shots/t007-pendulum-low.png  mean rgb(33,26,14), std. dev. 39.4
    with the checks drawn on it: scratch/checks/t008/verify-2/shots/t007-pendulum-low-annotated.png
      frame time at 1920x1200: median 0.6 ms of [0.6, 0.6, 0.6]
  Retired regression measure (not run): t001-default "placeholder stands out from the background", retired by t002
  Retired regression view (not run): t001-step-turntable, retired by t002
  FAIL: [t007-pendulum-low] region "the polished bob hangs below the movement against the black ground" (0.3, 0.5)-(0.7, 0.95): brightness 15.7 is 30.4 below the comparison area's 46.1; must be at least 2 above (brighterThan)
  Details: scratch/checks/t008/verify-2/result.json
RESULT: FAIL
```
