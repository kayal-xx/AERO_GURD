AEROGUARD — CINEMATIC PRESENTATION (offline)
=============================================

HOW TO START
1. Unzip the whole folder (keep the "assets" folder next to index.html).
2. Open index.html in Google Chrome or Microsoft Edge (double-click, or drag it into the browser).
3. Press F for full screen. Click the AG logo to start the intro video.
   No internet connection is needed. Fonts, images and videos are all inside "assets".

CONTROLS
  → / Space / Enter / PageDown   next (inside Hardware and Future Scope it first moves to the next step)
  ← / PageUp / Backspace         previous
  Space (on the video slide)     pause / resume video
  F                              full screen on / off
  L                              Lite mode on / off (turns decorative animation off for slow PCs)
  R (on the AI slide)            replay the detection animation
  Esc (on Hardware)              close the component details and zoom out
  Right-side dots                jump to any slide

VIDEO
  assets/video/final_ft.mp4            the original intro video (HEVC/H.265, unchanged)
  assets/video/intro_h264_compat.mp4   a compatible H.264 copy, used automatically only if the
                                       browser cannot play HEVC (many PCs cannot without hardware support)
  assets/video/future_scope.mp4        the original future scope video (HEVC/H.265, unchanged)
  assets/video/future_scope_h264_compat.mp4  its compatible H.264 copy (same automatic fallback)
  assets/video/build_journey.mp4       the original build-journey video (HEVC/H.265, 1936x1080, unchanged; not played)
  assets/video/build_journey_1080p_h264.mp4   what the presentation plays: the same video as standard
                                       1920x1080 H.264 (8 px trimmed from each side). The original's
                                       non-standard 1936 px width made many PCs decode it in software and lag.
  assets/video/build_journey_h264_compat.mp4  1280x720 copy, used only if the file above is missing
  Future Scope slide flow:
    click the centre AG logo (or →)  → future scope video
    video ends (or Skip / →)         → "Our Build Journey" screen
    click its AG logo (or →)         → build journey video
    video ends (or Skip / →)         → Thank You
  Space pauses either video. ← steps back (journey video → journey screen → cards).

LIVE SOFTWARE
  "Open live system" opens http://localhost:4430 in a new tab. Start the AeroGuard app first.
  The presentation stays on the same slide; switch back to its tab to continue.

FILES
  index.html                    slide markup
  assets/css/cinematic.css      animation system and styles
  assets/js/cinematic.js        slide controller, timelines, video, hardware, AI sequence
  assets/img/                   images (hw-base.jpg, hw-lines.png and hw-labels/* are layers cut
                                from the original hardware image so each component box can animate)
  assets/fonts/                 Montserrat and Inter (SIL Open Font License, see fonts/licenses)
