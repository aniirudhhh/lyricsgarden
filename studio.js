(() => {
  'use strict';
  const GardenEngine = window.GardenEngine;

  // =========================================================================
  // Lyric Studio Application
  // =========================================================================
  const SAMPLE_LRC = `[00:01.20] Stems rise from quiet ink
  [00:04.40] Petals open on the beat
  [00:07.80] Words bloom across the frame
  [00:11.40] Space cuts the vine clean
  [00:14.80] Drop an MP3 & fetch lyrics
  [00:18.50] Export your 1:1 or 9:16 Reel`;
  
  class LyricStudio {
    constructor() {
      this.engine = new GardenEngine();
      this.state = {
        palette: 0,
        ratio: '1:1',
        reveal: 'typed',
        fontId: 'playfair',
        wither: true,
        reactive: true,
        caption: true,
        safeGuide: true,
        offsetMs: 0,
        seed: 42,
        clipStart: 0,
        clipEnd: 24,
        audioFadeIn: 0,
        audioFadeOut: 0,
        duration: 24,
        loop: true,
        playing: false,
        tapSync: false,
        tapMode: 'line',
        tapIndex: 0,
        selectedCueIdx: 0,
        trackName: '',
        artistName: '',
        wmEnabled: true,
        wmText: '',
        wmPos: 'bc',
        wmColorMode: 'auto',
        wmCustomColor: '#ffffff',
        wmOpacity: 0.55,
        wmSize: 24,
        flowerStyle: 'rose',
        betaTextAnim: 'snap',
        textGlow: false,
        textGlowAmt: 0.65,
        textGlowMode: 'auto',
        textGlowCustom: '#ffffff',
        betaFlies: false,
        betaIllus: false,
        betaIllusType: 'mixed',
        betaIllusAmt: 0.6,
        betaTheme: null,
        exportFps: 60,
        customPal: { bg: '#0d0a09', flower: '#e6b86a', stem: '#7a5c38', text: '#fff5e4' },
        dirty: false,
        busy: false,
        cancelExport: false
      };
  
      this.cues = [];
      this.gardenCache = new Map();
      this.energyBins = null; // 30 bins/sec normalized 0..1
      this.waveBins = null;   // 240 bins for timeline waveform
      this.audioEl = new Audio();
      this.audioEl.crossOrigin = 'anonymous';
      this.audioLoaded = false;
      this.audioCtx = null;
      this.sourceNode = null;
      this.destNode = null;
      this.synthTimer = null;
      this.playStartPerf = 0;
      this.playAnchorSec = 0;
      this.currentSec = 0;
  
      this.el = {
        preview: document.getElementById('preview-canvas'),
        wave: document.getElementById('wave-canvas'),
        timeline: document.getElementById('timeline'),
        btnClear: document.getElementById('btn-clear'),
        audioFile: document.getElementById('audio-file'),
        audioDrop: document.getElementById('audio-drop'),
        audioName: document.getElementById('audio-name'),
        audioSub: document.getElementById('audio-sub'),
        ytUrl: document.getElementById('yt-url'),
        btnYtLoad: document.getElementById('btn-yt-load'),
        ytStatus: document.getElementById('yt-status'),
        btnDemo: document.getElementById('btn-demo'),
        clipStart: document.getElementById('clip-start'),
        clipEnd: document.getElementById('clip-end'),
        audioFadeIn: document.getElementById('audio-fade-in'),
        audioFadeOut: document.getElementById('audio-fade-out'),
        btnReel30: document.getElementById('btn-reel-30'),
        btnFullClip: document.getElementById('btn-full-clip'),
        searchTrack: document.getElementById('search-track'),
        btnSearch: document.getElementById('btn-search'),
        searchResults: document.getElementById('search-results'),
        lrcStatus: document.getElementById('lrc-status'),
        lrcInput: document.getElementById('lrc-input'),
        cueLabel: document.getElementById('cue-label'),
        cueSelect: document.getElementById('cue-select'),
        cueTime: document.getElementById('cue-time'),
        btnCuePrev: document.getElementById('btn-cue-prev'),
        btnCueNext: document.getElementById('btn-cue-next'),
        btnCueMinus: document.getElementById('btn-cue-minus'),
        btnCuePlus: document.getElementById('btn-cue-plus'),
        btnCueHere: document.getElementById('btn-cue-here'),
        syncOffset: document.getElementById('sync-offset'),
        offsetVal: document.getElementById('offset-val'),
        btnTapSync: document.getElementById('btn-tap-sync'),
        btnTapLine: document.getElementById('btn-tap-line'),
        btnTapWord: document.getElementById('btn-tap-word'),
        tapBanner: document.getElementById('tap-banner'),
        tapNext: document.getElementById('tap-next'),
        btnStamp: document.getElementById('btn-stamp'),
        btnRegrow: document.getElementById('btn-regrow'),
        ratioBtns: document.getElementById('ratio-btns'),
        revealBtns: document.getElementById('reveal-btns'),
        lyricFont: document.getElementById('lyric-font'),
        chkWither: document.getElementById('chk-wither'),
        chkReactive: document.getElementById('chk-reactive'),
        chkCaption: document.getElementById('chk-caption'),
        songTitle: document.getElementById('song-title'),
        songArtist: document.getElementById('song-artist'),
        chkSafe: document.getElementById('chk-safe'),
        safeWrap: document.getElementById('safe-wrap'),
        safeGuide: document.getElementById('safe-guide'),
        palettes: document.getElementById('palettes'),
        chkWm: document.getElementById('chk-wm'),
        wmText: document.getElementById('wm-text'),
        wmPos: document.getElementById('wm-pos'),
        wmColorMode: document.getElementById('wm-color-mode'),
        wmColorPick: document.getElementById('wm-color-pick'),
        wmOpacity: document.getElementById('wm-opacity'),
        wmOpacityVal: document.getElementById('wm-opacity-val'),
        wmSize: document.getElementById('wm-size'),
        wmSizeVal: document.getElementById('wm-size-val'),
        btnBetaReset: document.getElementById('btn-beta-reset'),
        betaFlower: document.getElementById('beta-flower'),
        betaTextAnim: document.getElementById('beta-text-anim'),
        chkTextGlow: document.getElementById('chk-text-glow'),
        textGlowAmt: document.getElementById('text-glow-amt'),
        textGlowVal: document.getElementById('text-glow-val'),
        textGlowMode: document.getElementById('text-glow-mode'),
        textGlowPick: document.getElementById('text-glow-pick'),
        chkBetaFlies: document.getElementById('chk-beta-flies'),
        chkBetaIllus: document.getElementById('chk-beta-illus'),
        betaIllusType: document.getElementById('beta-illus-type'),
        betaIllusAmt: document.getElementById('beta-illus-amt'),
        betaIllusVal: document.getElementById('beta-illus-val'),
        betaPalettes: document.getElementById('beta-palettes'),
        chkCustomTheme: document.getElementById('chk-custom-theme'),
        ctBg: document.getElementById('ct-bg'),
        ctFlower: document.getElementById('ct-flower'),
        ctStem: document.getElementById('ct-stem'),
        ctText: document.getElementById('ct-text'),
        btnPlay: document.getElementById('btn-play'),
        btnToStart: document.getElementById('btn-to-start'),
        jumpTime: document.getElementById('jump-time'),
        chkLoop: document.getElementById('chk-loop'),
        activeBadge: document.getElementById('active-line-badge'),
        timecode: document.getElementById('timecode'),
        exportFps: document.getElementById('export-fps'),
        btnExportVideo: document.getElementById('btn-export-video'),
        btnExportSilent: document.getElementById('btn-export-silent'),
        btnExportFrames: document.getElementById('btn-export-frames'),
        btnCancelExport: document.getElementById('btn-cancel-export'),
        exportStatus: document.getElementById('export-status'),
        encoderBadge: document.getElementById('encoder-badge'),
        secureBanner: document.getElementById('secure-banner')
      };
  
      this.ctx = this.el.preview.getContext('2d');
      this.vmime = typeof MediaRecorder !== 'undefined'
        ? [
            'video/mp4;codecs=avc1,mp4a.40.2',
            'video/mp4;codecs=avc1.42E01E,mp4a.40.2',
            'video/mp4;codecs=avc1',
            'video/mp4',
            'video/webm;codecs=vp9,opus',
            'video/webm;codecs=vp8,opus',
            'video/webm'
          ].find(m => MediaRecorder.isTypeSupported(m))
        : null;
    }
  
    init() {
      this.buildFontOptions();
      this.resetProject(false);
      this.buildPalettes();
      this.bindEvents();
      this.resizePreview();
      this.drawTimeline();
      this.checkEncoderCapability();
  
      if (document.fonts) {
        Promise.all([
          ...this.engine.FONTS.map(f => document.fonts.load(`${f.prefix} 100px ${f.primary}`)),
          document.fonts.load('700 100px "Noto Serif Devanagari"'),
          document.fonts.load('700 100px "Noto Sans Devanagari"')
        ]).then(() => {
          this.engine.cache = {};
          this.gardenCache.clear();
        }).catch(() => {});
      }
  
      const loop = () => {
        this.raf = requestAnimationFrame(loop);
        this.tick();
      };
      loop();
    }
  
    buildFontOptions() {
      if (!this.el.lyricFont) return;
      this.el.lyricFont.innerHTML = '';
      this.engine.FONTS.forEach(f => {
        const opt = document.createElement('option');
        opt.value = f.id;
        opt.textContent = f.label;
        this.el.lyricFont.appendChild(opt);
      });
      this.el.lyricFont.value = this.state.fontId;
    }
  
    applyFont(fontId) {
      this.state.fontId = fontId;
      const f = this.engine.setFont(fontId);
      this.gardenCache.clear();
      if (document.fonts) {
        document.fonts.load(`${f.prefix} 100px ${f.primary}`).then(() => {
          this.engine.cache = {};
          this.gardenCache.clear();
        }).catch(() => {});
      }
    }
  
    resetProject(confirmFirst = false) {
      if (confirmFirst && this.state.dirty) {
        if (!window.confirm('Clear current project? Unsaved edits will be lost.')) return;
      }
      this.pause();
      this.audioLoaded = false;
      this.decodedAudioBuffer = null;
      this.audioEl.removeAttribute('src');
      this.audioEl.load();
      this.energyBins = null;
      this.waveBins = null;
      this.cues = [];
      this.gardenCache.clear();
      this.state.duration = 24;
      this.state.clipStart = 0;
      this.state.clipEnd = 24;
      this.state.audioFadeIn = 0;
      this.state.audioFadeOut = 0;
      this.state.offsetMs = 0;
      this.state.tapSync = false;
      this.state.tapIndex = 0;
      this.state.selectedCueIdx = 0;
      this.state.trackName = '';
      this.state.artistName = '';
      this.state.fontId = 'playfair';
      this.engine.setFont('playfair');
      if (this.el.lyricFont) this.el.lyricFont.value = 'playfair';
      this.state.wmEnabled = true;
      this.state.wmText = '';
      this.state.wmPos = 'bc';
      this.state.wmColorMode = 'auto';
      this.state.wmCustomColor = '#ffffff';
      this.state.wmOpacity = 0.55;
      this.state.wmSize = 24;
      this.state.flowerStyle = 'rose';
      this.state.betaTextAnim = 'snap';
      this.state.textGlow = false;
      this.state.textGlowAmt = 0.65;
      this.state.textGlowMode = 'auto';
      this.state.textGlowCustom = '#ffffff';
      this.state.betaFlies = false;
      this.state.betaIllus = false;
      this.state.betaIllusType = 'mixed';
      this.state.betaIllusAmt = 0.6;
      this.state.betaTheme = null;
      this.state.exportFps = 60;
      if (this.el.exportFps) this.el.exportFps.value = '60';
      this.state.customPal = { bg: '#0d0a09', flower: '#e6b86a', stem: '#7a5c38', text: '#fff5e4' };
      this.state.dirty = false;
      this.currentSec = 0;
  
      this.el.audioFile.value = '';
      this.el.audioName.textContent = 'Drop MP3 / WAV / M4A here';
      this.el.audioSub.textContent = 'or click to browse local audio';
      this.el.ytUrl.value = '';
      this.el.ytStatus.textContent = '';
      this.el.ytStatus.style.display = 'none';
      this.el.ytStatus.style.color = '';
      this.el.clipStart.value = this.fmtTime(0);
      this.el.clipEnd.value = this.fmtTime(24);
      this.el.audioFadeIn.value = '0';
      this.el.audioFadeOut.value = '0';
      this.el.searchTrack.value = '';
      this.el.searchResults.innerHTML = '';
      this.el.lrcStatus.textContent = 'Free · No API key';
      this.el.lrcInput.value = '';
      this.el.syncOffset.value = '0';
      this.el.offsetVal.textContent = '0 ms';
      this.el.songTitle.value = '';
      this.el.songArtist.value = '';
      this.el.chkWm.checked = true;
      this.el.wmText.value = '';
      this.el.wmPos.value = 'bc';
      this.el.wmColorMode.value = 'auto';
      this.el.wmColorPick.value = '#ffffff';
      this.el.wmOpacity.value = '0.55';
      this.el.wmOpacityVal.textContent = '55%';
      this.el.wmSize.value = '24';
      this.el.wmSizeVal.textContent = '24 px';
      this.el.betaFlower.value = 'rose';
      this.el.betaTextAnim.value = 'snap';
      this.el.chkTextGlow.checked = false;
      this.el.textGlowAmt.value = '0.65';
      this.el.textGlowVal.textContent = '65%';
      this.el.textGlowMode.value = 'auto';
      this.el.textGlowPick.value = '#ffffff';
      this.el.chkBetaFlies.checked = false;
      this.el.chkBetaIllus.checked = false;
      this.el.betaIllusType.value = 'mixed';
      this.el.betaIllusAmt.value = '0.6';
      this.el.betaIllusVal.textContent = '60%';
      this.el.chkCustomTheme.checked = false;
      this.el.ctBg.value = '#0d0a09';
      this.el.ctFlower.value = '#e6b86a';
      this.el.ctStem.value = '#7a5c38';
      this.el.ctText.value = '#fff5e4';
      this.el.jumpTime.value = '';
      this.el.exportStatus.textContent = '';
      this.el.btnTapSync.classList.remove('btn-accent');
      this.el.tapBanner.classList.remove('is-on');
      this.buildPalettes();
      this.parseLyrics();
      this.updateCueInspector();
      this.drawTimeline();
    }
  
    buildPalettes() {
      this.el.palettes.innerHTML = '';
      this.engine.PAL.forEach((p, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const active = this.state.betaTheme === null && this.state.palette === idx;
        btn.className = 'pal-card' + (active ? ' is-active' : '');
        btn.innerHTML = `
          <span class="pal-swatch" style="background:${p[1]};border:1px solid #333">
            <i style="background:${p[2]}"></i>
            <i style="background:${p[3]};margin-left:-2px"></i>
          </span>
          <span>${p[0]}</span>
        `;
        btn.addEventListener('click', () => {
          this.state.palette = idx;
          this.state.betaTheme = null;
          this.el.chkCustomTheme.checked = false;
          this.buildPalettes();
        });
        this.el.palettes.appendChild(btn);
      });
  
      if (!this.el.betaPalettes) return;
      this.el.betaPalettes.innerHTML = '';
      this.engine.BETA_PAL.forEach((p, idx) => {
        const btn = document.createElement('button');
        btn.type = 'button';
        const active = this.state.betaTheme === idx;
        btn.className = 'pal-card' + (active ? ' is-active' : '');
        btn.innerHTML = `
          <span class="pal-swatch" style="background:${p[1]};border:1px solid #333">
            <i style="background:${p[2]}"></i>
            <i style="background:${p[3]};margin-left:-2px"></i>
          </span>
          <span>${p[0]}</span>
        `;
        btn.addEventListener('click', () => {
          this.state.betaTheme = idx;
          this.el.chkCustomTheme.checked = false;
          this.buildPalettes();
        });
        this.el.betaPalettes.appendChild(btn);
      });
    }
  
    resolvePalette() {
      if (this.state.betaTheme === 'custom') {
        const cp = this.state.customPal;
        return {
          bg: cp.bg,
          C: { red: cp.flower, blue: cp.stem, line: cp.text, text: cp.text, vein: cp.bg }
        };
      }
      if (typeof this.state.betaTheme === 'number') {
        return this.engine.palFromTuple(this.engine.BETA_PAL[this.state.betaTheme] || this.engine.BETA_PAL[0]);
      }
      return this.engine.pal(this.state.palette);
    }
  
    bindEvents() {
      // Confirm before refreshing/leaving if a project is active
      window.addEventListener('beforeunload', e => {
        if (this.state.dirty) {
          e.preventDefault();
          e.returnValue = '';
        }
      });
      this.el.btnClear.addEventListener('click', () => this.resetProject(true));
  
      // Audio file picker & drag-drop
      this.el.audioFile.addEventListener('change', e => {
        if (e.target.files && e.target.files[0]) this.loadAudioFile(e.target.files[0]);
      });
      this.el.audioDrop.addEventListener('dragover', e => { e.preventDefault(); this.el.audioDrop.classList.add('is-drag'); });
      this.el.audioDrop.addEventListener('dragleave', () => this.el.audioDrop.classList.remove('is-drag'));
      this.el.audioDrop.addEventListener('drop', e => {
        e.preventDefault();
        this.el.audioDrop.classList.remove('is-drag');
        if (e.dataTransfer.files && e.dataTransfer.files[0]) this.loadAudioFile(e.dataTransfer.files[0]);
      });
      this.el.btnDemo.addEventListener('click', () => this.loadDemoAudio());
      this.el.btnYtLoad.addEventListener('click', () => this.loadYouTubeUrl());
      this.el.ytUrl.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); this.loadYouTubeUrl(); }
      });
  
      // Clip bounds (accepts mm:ss.x or seconds)
      const applyClipStart = () => {
        const parsed = this.parseTimeInput(this.el.clipStart.value);
        const v = Number.isNaN(parsed) ? this.state.clipStart : Math.max(0, Math.min(this.state.clipEnd - 0.5, parsed));
        this.state.clipStart = v;
        this.el.clipStart.value = this.fmtTime(v);
        this.state.dirty = true;
        this.seekTo(v);
        this.drawTimeline();
      };
      const applyClipEnd = () => {
        const parsed = this.parseTimeInput(this.el.clipEnd.value);
        const v = Number.isNaN(parsed) ? this.state.clipEnd : Math.min(this.state.duration, Math.max(this.state.clipStart + 0.5, parsed));
        this.state.clipEnd = v;
        this.el.clipEnd.value = this.fmtTime(v);
        this.state.dirty = true;
        this.drawTimeline();
      };
      this.el.clipStart.addEventListener('change', applyClipStart);
      this.el.clipStart.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyClipStart(); } });
      this.el.clipEnd.addEventListener('change', applyClipEnd);
      this.el.clipEnd.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyClipEnd(); } });
  
      this.el.btnReel30.addEventListener('click', () => {
        const start = this.currentSec;
        const end = Math.min(this.state.duration, start + 30);
        this.state.clipStart = start;
        this.state.clipEnd = Math.max(start + 1, end);
        this.el.clipStart.value = this.fmtTime(this.state.clipStart);
        this.el.clipEnd.value = this.fmtTime(this.state.clipEnd);
        this.state.dirty = true;
        this.drawTimeline();
      });
      this.el.btnFullClip.addEventListener('click', () => {
        this.state.clipStart = 0;
        this.state.clipEnd = this.state.duration;
        this.el.clipStart.value = this.fmtTime(0);
        this.el.clipEnd.value = this.fmtTime(this.state.duration);
        this.state.dirty = true;
        this.drawTimeline();
      });
  
      const bindFade = (el, key) => {
        const apply = (clampInput) => {
          let v = parseFloat(el.value);
          if (Number.isNaN(v) || v < 0) v = 0;
          if (v > 30) v = 30;
          this.state[key] = v;
          if (clampInput) el.value = String(v);
          this.state.dirty = true;
          this.applyLiveFadeGain(this.currentSec, true);
          this.drawTimeline();
        };
        el.addEventListener('input', () => apply(false));
        el.addEventListener('change', () => apply(true));
      };
      bindFade(this.el.audioFadeIn, 'audioFadeIn');
      bindFade(this.el.audioFadeOut, 'audioFadeOut');
  
      // LRCLIB search
      this.el.btnSearch.addEventListener('click', () => this.searchLRCLIB());
      this.el.searchTrack.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); this.searchLRCLIB(); }
      });
  
      // Lyrics editing, manual cue timing & offset
      this.el.lrcInput.addEventListener('input', () => {
        this.state.dirty = true;
        this.parseLyrics();
        this.updateCueInspector();
        this.drawTimeline();
      });
      const syncCursorToLine = () => {
        if (this.el.lrcInput.selectionStart !== this.el.lrcInput.selectionEnd) return;
        const pos = this.el.lrcInput.selectionStart || 0;
        const lineIdx = this.el.lrcInput.value.slice(0, pos).split(/\r?\n/).length - 1;
        const cue = this.cues.find(c => c.rawLineIdx === lineIdx);
        if (cue) this.selectCue(cue.index);
      };
      this.el.lrcInput.addEventListener('click', syncCursorToLine);
      this.el.lrcInput.addEventListener('keyup', e => {
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') syncCursorToLine();
      });
      this.el.cueSelect.addEventListener('change', () => {
        const idx = parseInt(this.el.cueSelect.value, 10);
        if (!Number.isNaN(idx)) this.selectCue(idx);
      });
      this.el.btnCuePrev.addEventListener('click', () => this.selectCue(this.state.selectedCueIdx - 1));
      this.el.btnCueNext.addEventListener('click', () => this.selectCue(this.state.selectedCueIdx + 1));
      this.el.btnCueMinus.addEventListener('click', () => this.nudgeSelectedCue(-100));
      this.el.btnCuePlus.addEventListener('click', () => this.nudgeSelectedCue(100));
      this.el.btnCueHere.addEventListener('click', () => this.setSelectedCueToPlayhead());
      const applyCueTime = () => {
        const sec = this.parseTimeInput(this.el.cueTime.value);
        if (!Number.isNaN(sec)) this.setSelectedCueTimeMs(Math.max(0, sec * 1000));
        else this.updateCueInspector();
      };
      this.el.cueTime.addEventListener('change', applyCueTime);
      this.el.cueTime.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); applyCueTime(); } });
  
      this.el.syncOffset.addEventListener('input', () => {
        this.state.dirty = true;
        this.state.offsetMs = Number(this.el.syncOffset.value) || 0;
        this.el.offsetVal.textContent = `${this.state.offsetMs > 0 ? '+' : ''}${this.state.offsetMs} ms`;
        this.drawTimeline();
      });
      this.el.btnRegrow.addEventListener('click', () => {
        this.state.seed = Math.floor(Math.random() * 1e6);
        this.gardenCache.clear();
      });
  
      // Tap-to-Sync
      this.el.btnTapSync.addEventListener('click', () => this.toggleTapSync());
      this.el.btnTapLine.addEventListener('click', () => this.setTapMode('line'));
      this.el.btnTapWord.addEventListener('click', () => this.setTapMode('word'));
      this.el.btnStamp.addEventListener('click', () => this.stampNextLine());
  
      // Framing, song info & motion controls
      this.el.ratioBtns.querySelectorAll('button').forEach(b => {
        b.addEventListener('click', () => {
          this.state.ratio = b.dataset.ratio;
          this.el.ratioBtns.querySelectorAll('button').forEach(x => x.classList.toggle('is-active', x === b));
          this.resizePreview();
        });
      });
      this.el.revealBtns.querySelectorAll('button').forEach(b => {
        b.addEventListener('click', () => {
          this.state.reveal = b.dataset.reveal;
          this.el.revealBtns.querySelectorAll('button').forEach(x => x.classList.toggle('is-active', x === b));
          this.gardenCache.clear();
        });
      });
      this.el.lyricFont.addEventListener('change', () => {
        this.applyFont(this.el.lyricFont.value);
      });
      this.el.chkWither.addEventListener('change', () => {
        this.state.wither = this.el.chkWither.checked;
        this.gardenCache.clear();
      });
      this.el.chkReactive.addEventListener('change', () => { this.state.reactive = this.el.chkReactive.checked; });
      this.el.chkCaption.addEventListener('change', () => { this.state.caption = this.el.chkCaption.checked; });
      this.el.songTitle.addEventListener('input', () => {
        this.state.trackName = this.el.songTitle.value;
        this.state.dirty = true;
      });
      this.el.songArtist.addEventListener('input', () => {
        this.state.artistName = this.el.songArtist.value;
        this.state.dirty = true;
      });
      this.el.chkSafe.addEventListener('change', () => {
        this.state.safeGuide = this.el.chkSafe.checked;
        this.el.safeGuide.classList.toggle('is-visible', this.state.ratio === '9:16' && this.state.safeGuide);
      });
  
      // Watermark controls
      this.el.chkWm.addEventListener('change', () => { this.state.wmEnabled = this.el.chkWm.checked; });
      this.el.wmText.addEventListener('input', () => {
        this.state.wmText = this.el.wmText.value;
        this.state.dirty = true;
      });
      this.el.wmPos.addEventListener('change', () => {
        this.state.wmPos = this.el.wmPos.value;
        this.state.dirty = true;
      });
      this.el.wmColorMode.addEventListener('change', () => {
        this.state.wmColorMode = this.el.wmColorMode.value;
        this.state.dirty = true;
      });
      this.el.wmColorPick.addEventListener('input', () => {
        this.state.wmCustomColor = this.el.wmColorPick.value;
        this.state.wmColorMode = 'custom';
        this.el.wmColorMode.value = 'custom';
        this.state.dirty = true;
      });
      this.el.wmOpacity.addEventListener('input', () => {
        this.state.wmOpacity = parseFloat(this.el.wmOpacity.value) || 0.55;
        this.el.wmOpacityVal.textContent = `${Math.round(this.state.wmOpacity * 100)}%`;
      });
      this.el.wmSize.addEventListener('input', () => {
        this.state.wmSize = parseInt(this.el.wmSize.value, 10) || 24;
        this.el.wmSizeVal.textContent = `${this.state.wmSize} px`;
      });
  
      // 5. Beta Lab controls
      this.el.betaFlower.addEventListener('change', () => {
        this.state.flowerStyle = this.el.betaFlower.value;
      });
      this.el.betaTextAnim.addEventListener('change', () => {
        this.state.betaTextAnim = this.el.betaTextAnim.value;
      });
      this.el.chkTextGlow.addEventListener('change', () => {
        this.state.textGlow = this.el.chkTextGlow.checked;
      });
      this.el.textGlowAmt.addEventListener('input', () => {
        this.state.textGlowAmt = parseFloat(this.el.textGlowAmt.value) || 0.65;
        this.el.textGlowVal.textContent = `${Math.round(this.state.textGlowAmt * 100)}%`;
        if (!this.state.textGlow) {
          this.state.textGlow = true;
          this.el.chkTextGlow.checked = true;
        }
      });
      this.el.textGlowMode.addEventListener('change', () => {
        this.state.textGlowMode = this.el.textGlowMode.value;
        if (!this.state.textGlow) {
          this.state.textGlow = true;
          this.el.chkTextGlow.checked = true;
        }
      });
      this.el.textGlowPick.addEventListener('input', () => {
        this.state.textGlowCustom = this.el.textGlowPick.value;
        this.state.textGlowMode = 'custom';
        this.el.textGlowMode.value = 'custom';
        if (!this.state.textGlow) {
          this.state.textGlow = true;
          this.el.chkTextGlow.checked = true;
        }
      });
      this.el.chkBetaFlies.addEventListener('change', () => {
        this.state.betaFlies = this.el.chkBetaFlies.checked;
      });
      this.el.chkBetaIllus.addEventListener('change', () => {
        this.state.betaIllus = this.el.chkBetaIllus.checked;
      });
      this.el.betaIllusType.addEventListener('change', () => {
        this.state.betaIllusType = this.el.betaIllusType.value;
        if (!this.state.betaIllus) {
          this.state.betaIllus = true;
          this.el.chkBetaIllus.checked = true;
        }
      });
      this.el.betaIllusAmt.addEventListener('input', () => {
        this.state.betaIllusAmt = parseFloat(this.el.betaIllusAmt.value) || 0.6;
        this.el.betaIllusVal.textContent = `${Math.round(this.state.betaIllusAmt * 100)}%`;
        if (!this.state.betaIllus) {
          this.state.betaIllus = true;
          this.el.chkBetaIllus.checked = true;
        }
      });
      this.el.chkCustomTheme.addEventListener('change', () => {
        this.state.betaTheme = this.el.chkCustomTheme.checked ? 'custom' : null;
        this.buildPalettes();
      });
      const bindCustomCol = (el, key) => {
        el.addEventListener('input', () => {
          this.state.customPal[key] = el.value;
          this.state.betaTheme = 'custom';
          this.el.chkCustomTheme.checked = true;
          this.buildPalettes();
        });
      };
      bindCustomCol(this.el.ctBg, 'bg');
      bindCustomCol(this.el.ctFlower, 'flower');
      bindCustomCol(this.el.ctStem, 'stem');
      bindCustomCol(this.el.ctText, 'text');
      this.el.btnBetaReset.addEventListener('click', () => {
        this.state.flowerStyle = 'rose';
        this.state.betaTextAnim = 'snap';
        this.state.textGlow = false;
        this.state.textGlowAmt = 0.65;
        this.state.textGlowMode = 'auto';
        this.state.textGlowCustom = '#ffffff';
        this.state.betaFlies = false;
        this.state.betaIllus = false;
        this.state.betaIllusType = 'mixed';
        this.state.betaIllusAmt = 0.6;
        this.state.betaTheme = null;
        this.el.betaFlower.value = 'rose';
        this.el.betaTextAnim.value = 'snap';
        this.el.chkTextGlow.checked = false;
        this.el.textGlowAmt.value = '0.65';
        this.el.textGlowVal.textContent = '65%';
        this.el.textGlowMode.value = 'auto';
        this.el.textGlowPick.value = '#ffffff';
        this.el.chkBetaFlies.checked = false;
        this.el.chkBetaIllus.checked = false;
        this.el.betaIllusType.value = 'mixed';
        this.el.betaIllusAmt.value = '0.6';
        this.el.betaIllusVal.textContent = '60%';
        this.el.chkCustomTheme.checked = false;
        this.buildPalettes();
      });
  
      // Transport & manual jump
      this.el.btnPlay.addEventListener('click', () => this.togglePlay());
      this.el.btnToStart.addEventListener('click', () => this.seekTo(this.state.clipStart));
      const jumpToInput = () => {
        const sec = this.parseTimeInput(this.el.jumpTime.value);
        if (!Number.isNaN(sec)) {
          this.seekTo(sec);
          this.el.jumpTime.value = this.fmtTime(this.currentSec);
          this.drawTimeline();
        }
      };
      this.el.jumpTime.addEventListener('change', jumpToInput);
      this.el.jumpTime.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); jumpToInput(); } });
      this.el.chkLoop.addEventListener('change', () => { this.state.loop = this.el.chkLoop.checked; });
  
      // Interactive Timeline: drag start/end handles OR scrub playhead
      let dragMode = null; // 'start' | 'end' | 'scrub'
      const hitTest = ev => {
        const rect = this.el.timeline.getBoundingClientRect();
        const px = ev.clientX - rect.left;
        const dur = Math.max(1, this.state.duration);
        const xStart = (this.state.clipStart / dur) * rect.width;
        const xEnd = (this.state.clipEnd / dur) * rect.width;
        if (Math.abs(px - xStart) <= 10) return 'start';
        if (Math.abs(px - xEnd) <= 10) return 'end';
        return 'scrub';
      };
      const applyDrag = ev => {
        const rect = this.el.timeline.getBoundingClientRect();
        const u = Math.max(0, Math.min(1, (ev.clientX - rect.left) / rect.width));
        const sec = u * this.state.duration;
        if (dragMode === 'start') {
          this.state.clipStart = Math.max(0, Math.min(this.state.clipEnd - 0.5, sec));
          this.el.clipStart.value = this.fmtTime(this.state.clipStart);
          this.state.dirty = true;
          this.seekTo(this.state.clipStart);
        } else if (dragMode === 'end') {
          this.state.clipEnd = Math.min(this.state.duration, Math.max(this.state.clipStart + 0.5, sec));
          this.el.clipEnd.value = this.fmtTime(this.state.clipEnd);
          this.state.dirty = true;
        } else {
          this.seekTo(sec);
        }
        this.drawTimeline();
      };
      this.el.timeline.addEventListener('pointerdown', ev => {
        ev.preventDefault();
        dragMode = hitTest(ev);
        try { this.el.timeline.setPointerCapture(ev.pointerId); } catch (e) {}
        applyDrag(ev);
      });
      this.el.timeline.addEventListener('pointermove', ev => {
        if (dragMode) {
          applyDrag(ev);
        } else {
          const mode = hitTest(ev);
          this.el.timeline.style.cursor = (mode === 'start' || mode === 'end') ? 'ew-resize' : 'pointer';
        }
      });
      window.addEventListener('pointerup', () => { dragMode = null; });
  
      // Keyboard shortcuts
      window.addEventListener('keydown', e => {
        const tag = e.target && e.target.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA') return;
        if (e.code === 'Space') {
          e.preventDefault();
          if (this.state.tapSync && this.state.playing) this.stampNextLine();
          else this.togglePlay();
        } else if (e.code === 'ArrowLeft') {
          e.preventDefault();
          this.seekTo(Math.max(0, this.currentSec - 2));
        } else if (e.code === 'ArrowRight') {
          e.preventDefault();
          this.seekTo(Math.min(this.state.duration, this.currentSec + 2));
        }
      });
  
      // Exports
      this.el.exportFps.addEventListener('change', () => {
        this.state.exportFps = parseInt(this.el.exportFps.value, 10) || 60;
        this.checkEncoderCapability();
      });
      this.el.btnExportVideo.addEventListener('click', () => this.exportVideo(true));
      this.el.btnExportSilent.addEventListener('click', () => this.exportVideo(false));
      this.el.btnExportFrames.addEventListener('click', () => this.exportFrames());
      this.el.btnCancelExport.addEventListener('click', () => { this.state.cancelExport = true; });
      window.addEventListener('resize', () => this.drawTimeline());
    }
  
    resizePreview() {
      const isVertical = this.state.ratio === '9:16';
      this.el.preview.width = 1080;
      this.el.preview.height = isVertical ? 1920 : 1080;
      this.el.safeWrap.style.display = isVertical ? 'flex' : 'none';
      this.el.safeGuide.classList.toggle('is-visible', isVertical && this.state.safeGuide);
    }
  
    // =====================================================================
    // Audio Loading, Demo Synth & Waveform Energy Analysis
    // =====================================================================
    ensureAudioGraph() {
      if (!this.audioCtx) {
        const AC = window.AudioContext || window.webkitAudioContext;
        this.audioCtx = new AC();
        this.destNode = this.audioCtx.createMediaStreamDestination();
        this.gainNode = this.audioCtx.createGain();
        this.gainNode.connect(this.audioCtx.destination);
        this.gainNode.connect(this.destNode);
      }
      if (this.audioCtx.state === 'suspended') this.audioCtx.resume();
      if (this.audioLoaded && !this.sourceNode) {
        this.sourceNode = this.audioCtx.createMediaElementSource(this.audioEl);
        this.sourceNode.connect(this.gainNode);
      }
    }
  
    getAudioFadeGain(sec) {
      const start = this.state.clipStart;
      const end = this.state.clipEnd;
      const dur = Math.max(0.1, end - start);
      let fadeIn = Math.max(0, Math.min(dur, this.state.audioFadeIn || 0));
      let fadeOut = Math.max(0, Math.min(dur, this.state.audioFadeOut || 0));
      if (fadeIn + fadeOut > dur && fadeIn + fadeOut > 0) {
        const k = dur / (fadeIn + fadeOut);
        fadeIn *= k;
        fadeOut *= k;
      }
      let g = 1;
      const rel = sec - start;
      const rem = end - sec;
      if (fadeIn > 0.005 && rel < fadeIn) {
        const u = Math.max(0, Math.min(1, rel / fadeIn));
        g *= Math.sin(u * Math.PI * 0.5);
      }
      if (fadeOut > 0.005 && rem < fadeOut) {
        const u = Math.max(0, Math.min(1, rem / fadeOut));
        g *= Math.sin(u * Math.PI * 0.5);
      }
      return g;
    }
  
    applyLiveFadeGain(sec, immediate = false) {
      if (!this.gainNode || !this.audioCtx) return;
      const g = this.getAudioFadeGain(sec);
      const now = this.audioCtx.currentTime;
      try {
        if (immediate) {
          this.gainNode.gain.cancelScheduledValues(now);
          this.gainNode.gain.setValueAtTime(g, now);
        } else {
          this.gainNode.gain.setTargetAtTime(g, now, 0.015);
        }
      } catch {}
    }
  
    cleanTrackTitle(raw) {
      return (raw || '')
        .replace(/\.[^.]+$/, '')
        .replace(/[_|•]+/g, ' ')
        .replace(/\(.*?\)|\[.*?\]|【.*?】/g, ' ')
        .replace(/\b(320|256|192|128)\s*kbps\b|\b(official|music\s*video|video|audio|lyrical|lyrics|full\s*song|hd|4k|8k|mp3|m4a|t-series|zee\s*music|sony\s*music|tips|yrf)\b/gi, ' ')
        .replace(/\s+/g, ' ')
        .trim();
    }
  
    async loadYouTubeUrl() {
      const rawUrl = (this.el.ytUrl.value || '').trim();
      const st = this.el.ytStatus;
      if (!rawUrl) {
        st.style.display = 'block';
        st.style.color = '#ff8a00';
        st.textContent = 'Paste a YouTube or YouTube Music link first.';
        return;
      }
  
      this.el.btnYtLoad.disabled = true;
      this.el.btnYtLoad.textContent = 'Loading…';
      st.style.display = 'block';
      st.style.color = '#ffd23f';
      st.textContent = 'Downloading audio via local yt-dlp…';
  
      try {
        const bases = window.location.protocol.startsWith('http')
          ? ['', 'http://127.0.0.1:8080', 'http://localhost:8080']
          : ['http://127.0.0.1:8080', 'http://localhost:8080'];
        let activeBase = '';
        let res = null;
        let data = null;
        let lastNetErr = null;
  
        for (const base of bases) {
          try {
            const r = await fetch(`${base}/api/yt-audio`, {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ url: rawUrl })
            });
            const d = await r.json().catch(() => null);
            if (r.status === 404 && !d) {
              lastNetErr = new Error(`404 on ${base || window.location.origin}`);
              continue;
            }
            activeBase = base;
            res = r;
            data = d;
            lastNetErr = null;
            break;
          } catch (e) {
            lastNetErr = e;
          }
        }
  
        if (lastNetErr && !res) {
          throw new Error('NO_LOCAL_SERVER:' + (lastNetErr.message || 'unreachable'));
        }
        if (!res || !res.ok || !data || !data.ok) {
          throw new Error((data && data.error) || `Server error (${res ? res.status : 'unknown'})`);
        }
  
        st.textContent = 'Loading waveform & decoding…';
        const audioRes = await fetch(`${activeBase}${data.fileUrl}`);
        if (!audioRes.ok) throw new Error(`Failed to fetch cached audio (${audioRes.status})`);
        const blob = await audioRes.blob();
  
        const rawTitle = (data.track && data.artist)
          ? `${data.artist} - ${data.track}`
          : (data.title || data.id || 'youtube-track');
        const clean = this.cleanTrackTitle(rawTitle) || data.title || 'youtube-track';
        const ext = data.ext || 'm4a';
        const file = new File([blob], `${clean}.${ext}`, { type: blob.type || 'audio/mp4' });
  
        // Allow new track metadata to populate fresh
        this.el.songTitle.value = '';
        this.el.songArtist.value = '';
        await this.loadAudioFile(file);
  
        if (data.track) {
          this.state.trackName = data.track.trim();
          this.el.songTitle.value = this.state.trackName;
        }
        if (data.artist) {
          this.state.artistName = data.artist.trim();
          this.el.songArtist.value = this.state.artistName;
        }
        const query = (data.track && data.artist)
          ? `${data.track} ${data.artist}`
          : this.cleanTrackTitle(data.title || clean);
        if (query) this.el.searchTrack.value = query;
        if (data.title) this.el.audioName.textContent = data.title;
  
        st.textContent = 'Loaded · Searching synced lyrics…';
        if (this.el.searchTrack.value.trim()) {
          await this.searchLRCLIB();
        }
        st.style.color = '#7fd18b';
        st.textContent = 'Audio ready · Pick synced lyrics below (or paste LRC).';
      } catch (err) {
        st.style.color = '#ff6b6b';
        const msg = (err && err.message) ? err.message : 'Failed to load YouTube audio.';
        st.textContent = msg.startsWith('NO_LOCAL_SERVER:')
          ? `Local yt-dlp server unavailable (${msg.slice(16)}). Run start-studio.bat (node D:\\lyric-garden\\server.js).`
          : msg;
      } finally {
        this.el.btnYtLoad.disabled = false;
        this.el.btnYtLoad.textContent = 'Load YT';
      }
    }
  
    async loadAudioFile(file) {
      this.pause();
      const url = URL.createObjectURL(file);
      this.audioEl.src = url;
      this.audioLoaded = true;
      this.el.audioName.textContent = file.name;
      this.el.audioSub.textContent = 'Decoding waveform…';
  
      // Pre-fill LRCLIB search from clean filename ("Artist - Song.mp3")
      const cleanName = this.cleanTrackTitle(file.name);
      this.el.searchTrack.value = cleanName;
      const parts = cleanName.split(/\s*-\s*/);
      if (parts.length >= 2) {
        this.state.artistName = parts[0].trim();
        this.state.trackName = parts.slice(1).join(' - ').trim();
      } else {
        this.state.trackName = cleanName;
        this.state.artistName = '';
      }
      if (!this.el.songTitle.value.trim()) this.el.songTitle.value = this.state.trackName;
      else this.state.trackName = this.el.songTitle.value;
      if (!this.el.songArtist.value.trim()) this.el.songArtist.value = this.state.artistName;
      else this.state.artistName = this.el.songArtist.value;
      this.state.dirty = true;
  
      await new Promise(resolve => {
        if (this.audioEl.readyState >= 1) return resolve();
        this.audioEl.addEventListener('loadedmetadata', resolve, { once: true });
        this.audioEl.addEventListener('error', resolve, { once: true });
      });
  
      const dur = Math.max(2, this.audioEl.duration || 22);
      this.state.duration = dur;
      this.state.clipStart = 0;
      this.state.clipEnd = Math.min(dur, 30);
      this.el.clipStart.value = this.fmtTime(0);
      this.el.clipEnd.value = this.fmtTime(this.state.clipEnd);
      this.seekTo(0);
  
      try {
        const AC = window.AudioContext || window.webkitAudioContext;
        const tmpCtx = this.audioCtx || new AC();
        const buf = await file.arrayBuffer();
        const decoded = await tmpCtx.decodeAudioData(buf);
        this.decodedAudioBuffer = decoded;
        this.extractEnergy(decoded);
        this.el.audioSub.textContent = `${this.fmtTime(dur)} · Waveform ready`;
      } catch (e) {
        this.decodedAudioBuffer = null;
        this.energyBins = null;
        this.waveBins = null;
        this.el.audioSub.textContent = `${this.fmtTime(dur)} · Ready`;
      }
      this.drawTimeline();
    }
  
    async loadDemoAudio() {
      this.pause();
      // Synthesize a gentle 22s ambient chord + beat WAV in memory at 44.1kHz so AAC/MP4 export works immediately
      const sr = 44100, dur = 22, len = sr * dur;
      const samples = new Float32Array(len);
      const chords = [[220, 277.18, 329.63], [196, 246.94, 293.66], [174.61, 220, 261.63], [164.81, 207.65, 246.94]];
      for (let i = 0; i < len; i++) {
        const t = i / sr;
        const bar = Math.floor(t / 4) % chords.length;
        const beatPos = (t * 2) % 1;
        const kick = Math.exp(-beatPos * 14) * Math.sin(2 * Math.PI * (55 + 90 * Math.exp(-beatPos * 22)) * beatPos) * 0.48;
        let pad = 0;
        for (const f of chords[bar]) pad += Math.sin(2 * Math.PI * f * t) * 0.08;
        const env = Math.min(1, t * 2) * Math.min(1, (dur - t) * 1.5);
        samples[i] = Math.max(-0.95, Math.min(0.95, (kick + pad) * env));
      }
      const wav = this.encodeWav(samples, sr);
      const file = new File([wav], 'Type Garden - Demo Beat.wav', { type: 'audio/wav' });
      this.el.lrcInput.value = SAMPLE_LRC;
      this.parseLyrics();
      await this.loadAudioFile(file);
      this.state.trackName = 'Demo Sequence';
      this.state.artistName = 'Type Garden';
      this.el.songTitle.value = this.state.trackName;
      this.el.songArtist.value = this.state.artistName;
      this.state.dirty = true;
      this.updateCueInspector();
    }
  
    encodeWav(samples, sr) {
      const buf = new ArrayBuffer(44 + samples.length * 2);
      const v = new DataView(buf);
      const str = (o, s) => { for (let i = 0; i < s.length; i++) v.setUint8(o + i, s.charCodeAt(i)); };
      str(0, 'RIFF'); v.setUint32(4, 36 + samples.length * 2, true); str(8, 'WAVE');
      str(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true);
      v.setUint32(24, sr, true); v.setUint32(28, sr * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true);
      str(36, 'data'); v.setUint32(40, samples.length * 2, true);
      for (let i = 0; i < samples.length; i++) v.setInt16(44 + i * 2, Math.max(-1, Math.min(1, samples[i])) * 32767, true);
      return new Blob([buf], { type: 'audio/wav' });
    }
  
    extractEnergy(audioBuffer) {
      const ch = audioBuffer.getChannelData(0);
      const sr = audioBuffer.sampleRate;
      const dur = audioBuffer.duration;
      const fps = 30;
      const totalBins = Math.max(1, Math.ceil(dur * fps));
      const step = Math.max(1, Math.floor(ch.length / totalBins));
      const raw = new Float32Array(totalBins);
      let maxRms = 0.001;
      for (let b = 0; b < totalBins; b++) {
        const start = b * step, end = Math.min(ch.length, start + step);
        let sum = 0;
        for (let i = start; i < end; i++) sum += ch[i] * ch[i];
        const rms = Math.sqrt(sum / Math.max(1, end - start));
        raw[b] = rms;
        if (rms > maxRms) maxRms = rms;
      }
      // Smooth slightly for pleasant botanical sway
      this.energyBins = new Float32Array(totalBins);
      let prev = 0;
      for (let b = 0; b < totalBins; b++) {
        const norm = Math.min(1, raw[b] / maxRms);
        prev = prev * 0.65 + norm * 0.35;
        this.energyBins[b] = prev;
      }
      // Waveform peaks for timeline
      const wb = 220, wStep = Math.max(1, Math.floor(ch.length / wb));
      this.waveBins = new Float32Array(wb);
      for (let b = 0; b < wb; b++) {
        let pk = 0;
        const s = b * wStep, e = Math.min(ch.length, s + wStep);
        for (let i = s; i < e; i += 4) { const a = Math.abs(ch[i]); if (a > pk) pk = a; }
        this.waveBins[b] = Math.min(1, pk / Math.max(0.05, maxRms * 1.4));
      }
    }
  
    getEnergyAt(sec) {
      if (!this.state.reactive) return 0;
      if (this.energyBins) {
        const idx = Math.max(0, Math.min(this.energyBins.length - 1, Math.floor(sec * 30)));
        return this.energyBins[idx];
      }
      return 0.12 + 0.1 * Math.sin(sec * 4.2);
    }
  
    // =====================================================================
    // LRCLIB API Integration & LRC Parser
    // =====================================================================
    async searchLRCLIB() {
      const q = this.el.searchTrack.value.trim();
      if (!q) return;
      this.el.lrcStatus.textContent = 'Searching LRCLIB…';
      this.el.btnSearch.disabled = true;
      this.el.searchResults.innerHTML = '';
  
      try {
        const queryLRCLIB = async term => {
          const res = await fetch(`https://lrclib.net/api/search?q=${encodeURIComponent(term)}`);
          if (!res.ok) throw new Error(`HTTP ${res.status}`);
          return res.json();
        };
  
        let list = await queryLRCLIB(q);
        const words = q.split(/\s+/).filter(Boolean);
        if ((!Array.isArray(list) || !list.length) && words.length > 2) {
          list = await queryLRCLIB(words.slice(0, 3).join(' '));
        }
        if ((!Array.isArray(list) || !list.length) && words.length > 2) {
          list = await queryLRCLIB(words.slice(0, 2).join(' '));
        }
        if (!Array.isArray(list) || !list.length) {
          this.el.lrcStatus.textContent = 'No matches — try just song title';
          return;
        }
        const sorted = [...list].sort((a, b) => (b.syncedLyrics ? 1 : 0) - (a.syncedLyrics ? 1 : 0));
        this.el.lrcStatus.textContent = `Found ${sorted.length} results (click any to switch)`;
  
        const hideBtn = document.createElement('button');
        hideBtn.type = 'button';
        hideBtn.className = 'btn btn-sm';
        hideBtn.style.alignSelf = 'flex-end';
        hideBtn.textContent = 'Hide list';
        hideBtn.addEventListener('click', () => { this.el.searchResults.innerHTML = ''; });
        this.el.searchResults.appendChild(hideBtn);
  
        sorted.slice(0, 10).forEach(item => {
          const btn = document.createElement('button');
          btn.type = 'button';
          btn.className = 'res-item';
          const hasSync = !!item.syncedLyrics;
          const previewRaw = (item.syncedLyrics || item.plainLyrics || '')
            .split(/\r?\n/)
            .map(l => l.replace(/\[\d{1,3}:\d{1,2}(?:\.\d{1,3})?\]/g, '').replace(/<\d{1,3}:\d{1,2}(?:\.\d{1,3})?>/g, '').replace(/\{[^}]+\}/g, '').trim())
            .find(Boolean) || '';
          btn.innerHTML = `
            <div style="min-width:0">
              <div class="res-title">${this.esc(item.trackName || 'Untitled')}</div>
              <div class="res-sub">${this.esc(item.artistName || '')} · ${this.fmtTime(item.duration || 0)}${previewRaw ? ' · ' + this.esc(previewRaw.slice(0, 32)) : ''}</div>
            </div>
            <span class="pill ${hasSync ? 'is-synced' : ''}">${hasSync ? 'Synced' : 'Plain'}</span>
          `;
          btn.addEventListener('click', () => {
            if (!item.syncedLyrics && !item.plainLyrics) {
              this.el.lrcStatus.textContent = 'Empty entry — try another result';
              return;
            }
            this.el.searchResults.querySelectorAll('.res-item').forEach(el => el.classList.remove('is-active'));
            btn.classList.add('is-active');
  
            this.state.tapSync = false;
            this.state.tapIndex = 0;
            this.el.btnTapSync.classList.remove('btn-accent');
            this.el.tapBanner.classList.remove('is-on');
            this.state.selectedCueIdx = 0;
  
            if (!this.el.songTitle.value.trim() || this.state.trackName === this.el.songTitle.value) {
              this.state.trackName = item.trackName || '';
              this.el.songTitle.value = this.state.trackName;
            }
            if (!this.el.songArtist.value.trim() || this.state.artistName === this.el.songArtist.value) {
              this.state.artistName = item.artistName || '';
              this.el.songArtist.value = this.state.artistName;
            }
            this.state.dirty = true;
  
            if (item.syncedLyrics) {
              this.el.lrcInput.value = item.syncedLyrics;
              this.el.lrcStatus.textContent = `Loaded synced: ${item.trackName}`;
            } else {
              this.el.lrcInput.value = item.plainLyrics;
              this.el.lrcStatus.textContent = 'Plain lyrics loaded — use Tap-to-Sync';
            }
            this.parseLyrics(true);
            this.updateCueInspector();
            this.drawTimeline();
          });
          this.el.searchResults.appendChild(btn);
        });
      } catch (err) {
        this.el.lrcStatus.textContent = `LRCLIB error: ${err && err.message ? err.message : 'blocked'}`;
      } finally {
        this.el.btnSearch.disabled = false;
      }
    }
  
    esc(s) {
      return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    }
  
    parseTimeInput(val) {
      const s = String(val || '').trim();
      if (!s) return NaN;
      if (s.includes(':')) {
        const parts = s.split(':').map(Number);
        if (parts.some(Number.isNaN)) return NaN;
        if (parts.length === 2) return parts[0] * 60 + parts[1];
        if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
        return NaN;
      }
      const n = Number(s);
      return Number.isNaN(n) ? NaN : n;
    }
  
    parseLyrics(snapToFirst = false) {
      const raw = this.el.lrcInput.value.split(/\r?\n/);
      const parsed = [];
      const timeRe = /\[(\d{1,3}):(\d{1,2}(?:\.\d{1,3})?)\]/g;
      const wordTagRe = /<(\d{1,3}):(\d{1,2}(?:\.\d{1,3})?)>\s*([^<\s]+)/g;
  
      raw.forEach((line, rawLineIdx) => {
        const times = [];
        let m;
        timeRe.lastIndex = 0;
        while ((m = timeRe.exec(line)) !== null) {
          times.push((parseInt(m[1], 10) * 60 + parseFloat(m[2])) * 1000);
        }
        const body = line
          .replace(timeRe, '')
          .replace(/\{[^}]+\}/g, '')
          .replace(/\[[a-z]+:[^\]]*\]/gi, '')
          .trim();
  
        const words = [];
        let wm;
        wordTagRe.lastIndex = 0;
        while ((wm = wordTagRe.exec(body)) !== null) {
          words.push({
            timeMs: (parseInt(wm[1], 10) * 60 + parseFloat(wm[2])) * 1000,
            text: wm[3]
          });
        }
  
        const text = body.replace(/<\d{1,3}:\d{1,2}(?:\.\d{1,3})?>/g, '').replace(/\s+/g, ' ').trim();
        if (times.length) {
          if (text) times.forEach(t => parsed.push({ startMs: t, text, rawLineIdx, words: words.length ? words : null }));
        } else if (text) {
          parsed.push({ startMs: null, text, rawLineIdx, words: null });
        }
      });
  
      // If plain text without timestamps, evenly space across current clip
      const hasAnyTimed = parsed.some(p => p.startMs !== null);
      let cues;
      if (hasAnyTimed) {
        cues = parsed.filter(p => p.startMs !== null).sort((a, b) => a.startMs - b.startMs);
      } else {
        const startMs = this.state.clipStart * 1000;
        const spanMs = Math.max(3000, (this.state.clipEnd - this.state.clipStart) * 1000);
        const step = spanMs / Math.max(1, parsed.length);
        cues = parsed.map((p, i) => ({ startMs: startMs + i * step, text: p.text, rawLineIdx: p.rawLineIdx, words: null }));
      }
  
      for (let i = 0; i < cues.length; i++) {
        const next = cues[i + 1];
        cues[i].endMs = next ? Math.min(next.startMs, cues[i].startMs + 8000) : cues[i].startMs + 4200;
        cues[i].durMs = Math.max(500, cues[i].endMs - cues[i].startMs);
        cues[i].index = i;
      }
  
      this.cues = cues;
      this.gardenCache.clear();
      if (this.state.selectedCueIdx >= cues.length) {
        this.state.selectedCueIdx = Math.max(0, cues.length - 1);
      }
  
      if (this.el.cueSelect) {
        this.el.cueSelect.innerHTML = '';
        if (!cues.length) {
          const opt = document.createElement('option');
          opt.value = '';
          opt.textContent = 'No lyric cues yet';
          this.el.cueSelect.appendChild(opt);
        } else {
          cues.forEach((c, idx) => {
            const opt = document.createElement('option');
            opt.value = String(idx);
            opt.textContent = `${this.fmtLrcTag(c.startMs, false).slice(1, -1)} · ${c.text.slice(0, 34)}`;
            this.el.cueSelect.appendChild(opt);
          });
        }
      }
  
      if (snapToFirst && cues.length) {
        const firstSec = cues[0].startMs / 1000;
        const lastSec = cues[cues.length - 1].endMs / 1000;
        if (!this.audioLoaded) {
          this.state.duration = Math.max(this.state.duration, Math.ceil(lastSec) + 1);
        }
        const hasInWindow = cues.some(c => {
          const s = (c.startMs + this.state.offsetMs) / 1000;
          return s >= this.state.clipStart && s < this.state.clipEnd;
        });
        if (!hasInWindow) {
          const newStart = Math.max(0, Math.floor(firstSec - 0.5));
          const newEnd = Math.min(this.state.duration, Math.max(newStart + 25, Math.ceil(firstSec + 25)));
          this.state.clipStart = newStart;
          this.state.clipEnd = newEnd;
          this.el.clipStart.value = this.fmtTime(newStart);
          this.el.clipEnd.value = this.fmtTime(newEnd);
          this.seekTo(Math.min(this.state.duration, firstSec + 0.025));
        } else if (!this.state.playing) {
          const firstInWin = cues.find(c => (c.startMs + this.state.offsetMs) / 1000 >= this.state.clipStart);
          if (firstInWin) {
            const tMs = this.currentSec * 1000 - this.state.offsetMs;
            const activeNow = cues.find(c => tMs >= c.startMs && tMs < c.endMs);
            if (!activeNow) {
              this.seekTo(Math.min(this.state.duration, (firstInWin.startMs + this.state.offsetMs) / 1000 + 0.025));
            }
          }
        }
      }
      this.updateCueInspector();
    }
  
    selectCue(idx) {
      if (!this.cues.length) return;
      this.state.selectedCueIdx = Math.max(0, Math.min(this.cues.length - 1, idx));
      const cue = this.cues[this.state.selectedCueIdx];
      if (cue) {
        const cueStartSec = Math.max(0, (cue.startMs + this.state.offsetMs) / 1000);
        const clipLen = Math.max(2, this.state.clipEnd - this.state.clipStart);
        if (!this.audioLoaded && cueStartSec + 1 >= this.state.duration) {
          this.state.duration = Math.max(this.state.duration, Math.ceil(cue.endMs / 1000) + clipLen);
        }
        const maxStart = Math.max(0, this.state.duration - 0.5);
        const newStart = Math.min(cueStartSec, maxStart);
        const newEnd = Math.min(this.state.duration, Math.max(newStart + 0.5, newStart + clipLen));
        this.state.clipStart = newStart;
        this.state.clipEnd = newEnd;
        this.el.clipStart.value = this.fmtTime(newStart);
        this.el.clipEnd.value = this.fmtTime(newEnd);
        this.state.dirty = true;
  
        // Add +25ms so media-element float quantization never lands in the previous cue
        const targetSec = Math.min(this.state.duration, newStart + 0.025);
        this.seekTo(targetSec);
      }
      this.updateCueInspector();
      this.drawTimeline();
    }
  
    updateCueInspector() {
      if (!this.el.cueLabel || !this.el.cueTime) return;
      const cue = this.cues[this.state.selectedCueIdx];
      if (!cue) {
        this.el.cueLabel.textContent = 'Cue Timing (none)';
        if (document.activeElement !== this.el.cueTime) this.el.cueTime.value = '';
        return;
      }
      this.el.cueLabel.textContent = `Cue ${cue.index + 1}/${this.cues.length}`;
      if (this.el.cueSelect && document.activeElement !== this.el.cueSelect) {
        this.el.cueSelect.value = String(this.state.selectedCueIdx);
      }
      if (document.activeElement !== this.el.cueTime) {
        this.el.cueTime.value = this.fmtLrcTag(cue.startMs, false).slice(1, -1);
      }
    }
  
    nudgeSelectedCue(deltaMs) {
      const cue = this.cues[this.state.selectedCueIdx];
      if (!cue) return;
      this.setSelectedCueTimeMs(Math.max(0, cue.startMs + deltaMs), true);
    }
  
    setSelectedCueToPlayhead() {
      const cue = this.cues[this.state.selectedCueIdx];
      if (!cue) return;
      const newMs = Math.max(0, this.currentSec * 1000 - this.state.offsetMs);
      this.setSelectedCueTimeMs(newMs, false);
    }
  
    setSelectedCueTimeMs(newMs, jumpToCue = true) {
      const cue = this.cues[this.state.selectedCueIdx];
      if (!cue) return;
      const lines = this.el.lrcInput.value.split(/\r?\n/);
      const rawLine = lines[cue.rawLineIdx];
      if (rawLine == null) return;
  
      const deltaMs = newMs - cue.startMs;
      const newTag = this.fmtLrcTag(newMs, false);
      const timeRe = /\[(\d{1,3}):(\d{1,2}(?:\.\d{1,3})?)\]/;
      let updated = timeRe.test(rawLine)
        ? rawLine.replace(timeRe, newTag)
        : `${newTag} ${rawLine.trim()}`;
  
      // Shift inline <mm:ss.xx> word timestamps by same delta if present
      updated = updated.replace(/<(\d{1,3}):(\d{1,2}(?:\.\d{1,3})?)>/g, (_, m, s) => {
        const oldW = (parseInt(m, 10) * 60 + parseFloat(s)) * 1000;
        return this.fmtLrcTag(Math.max(0, oldW + deltaMs), true);
      });
  
      lines[cue.rawLineIdx] = updated;
      this.el.lrcInput.value = lines.join('\n');
      this.state.dirty = true;
      this.parseLyrics();
      const movedIdx = this.cues.findIndex(c => c.rawLineIdx === cue.rawLineIdx);
      if (movedIdx >= 0) this.state.selectedCueIdx = movedIdx;
      if (jumpToCue) {
        this.selectCue(this.state.selectedCueIdx);
      } else {
        this.updateCueInspector();
        this.drawTimeline();
      }
    }
  
    fmtLrcTag(ms, angled = false) {
      const tMs = Math.max(0, ms);
      const mins = Math.floor(tMs / 60000);
      const secs = ((tMs % 60000) / 1000).toFixed(2).padStart(5, '0');
      const core = `${String(mins).padStart(2, '0')}:${secs}`;
      return angled ? `<${core}>` : `[${core}]`;
    }
  
    setTapMode(mode) {
      this.state.tapMode = mode;
      this.state.tapIndex = 0;
      this.el.btnTapLine.classList.toggle('is-active', mode === 'line');
      this.el.btnTapWord.classList.toggle('is-active', mode === 'word');
      if (mode === 'word' && this.state.reveal !== 'word') {
        this.state.reveal = 'word';
        this.el.revealBtns.querySelectorAll('button').forEach(x => x.classList.toggle('is-active', x.dataset.reveal === 'word'));
        this.gardenCache.clear();
      }
      if (this.state.tapSync) this.prepareTapQueue();
    }
  
    prepareTapQueue() {
      const cleanLines = this.el.lrcInput.value
        .split(/\r?\n/)
        .map(l => l
          .replace(/\[\d{1,3}:\d{1,2}(?:\.\d{1,3})?\]/g, '')
          .replace(/<\d{1,3}:\d{1,2}(?:\.\d{1,3})?>/g, '')
          .replace(/\{[^}]+\}/g, '')
          .trim())
        .filter(Boolean);
  
      this.rawTapLines = cleanLines;
      this.tapStamped = [];
      this.tapWordQueue = [];
      this.tapWordStamped = cleanLines.map(line => line.split(/\s+/).filter(Boolean).map(w => ({ text: w, timeMs: null })));
      this.tapWordStamped.forEach((ws, li) => {
        ws.forEach((w, wi) => this.tapWordQueue.push({ li, wi, text: w.text }));
      });
      this.state.tapIndex = 0;
      this.updateTapPrompt();
    }
  
    toggleTapSync() {
      this.state.tapSync = !this.state.tapSync;
      this.el.btnTapSync.classList.toggle('btn-accent', this.state.tapSync);
      this.el.tapBanner.classList.toggle('is-on', this.state.tapSync);
      if (this.state.tapSync) this.prepareTapQueue();
    }
  
    updateTapPrompt() {
      if (this.state.tapMode === 'word') {
        const item = (this.tapWordQueue || [])[this.state.tapIndex];
        this.el.tapNext.textContent = item
          ? `Tap on word (${this.state.tapIndex + 1}/${this.tapWordQueue.length}): "${item.text}"`
          : 'All words synced! Toggle Tap-to-Sync off.';
      } else {
        const line = (this.rawTapLines || [])[this.state.tapIndex];
        this.el.tapNext.textContent = line
          ? `Next line (${this.state.tapIndex + 1}/${this.rawTapLines.length}): "${line.slice(0, 24)}"`
          : 'All lines stamped! Toggle off when done.';
      }
    }
  
    stampNextLine() {
      if (!this.state.tapSync) return;
      this.state.dirty = true;
      const tMs = Math.max(0, this.currentSec * 1000 - this.state.offsetMs);
  
      if (this.state.tapMode === 'word') {
        if (!this.tapWordQueue || this.state.tapIndex >= this.tapWordQueue.length) return;
        const cur = this.tapWordQueue[this.state.tapIndex];
        this.tapWordStamped[cur.li][cur.wi].timeMs = tMs;
        this.state.tapIndex++;
  
        this.el.lrcInput.value = this.tapWordStamped.map(ws => {
          const firstTimed = ws.find(w => w.timeMs !== null);
          const lineTag = firstTimed ? this.fmtLrcTag(firstTimed.timeMs, false) + ' ' : '';
          return lineTag + ws.map(w => (w.timeMs !== null ? `${this.fmtLrcTag(w.timeMs, true)} ${w.text}` : w.text)).join(' ');
        }).join('\n');
        this.parseLyrics();
        this.drawTimeline();
        this.updateTapPrompt();
        return;
      }
  
      if (!this.rawTapLines || this.state.tapIndex >= this.rawTapLines.length) return;
      const tag = this.fmtLrcTag(tMs, false);
      const text = this.rawTapLines[this.state.tapIndex];
      this.tapStamped.push(`${tag} ${text}`);
      this.state.tapIndex++;
  
      const rest = this.rawTapLines.slice(this.state.tapIndex);
      this.el.lrcInput.value = [...this.tapStamped, ...rest].join('\n');
      this.parseLyrics();
      this.drawTimeline();
      this.updateTapPrompt();
    }
  
    // =====================================================================
    // Transport & Rendering
    // =====================================================================
    togglePlay() {
      if (this.state.playing) this.pause();
      else this.play();
    }
  
    play() {
      if (this.currentSec >= this.state.clipEnd - 0.05) {
        this.seekTo(this.state.clipStart);
      }
      this.state.playing = true;
      this.el.btnPlay.textContent = 'Pause';
      if (this.audioLoaded) {
        this.ensureAudioGraph();
        this.audioEl.currentTime = this.currentSec;
        this.applyLiveFadeGain(this.currentSec, true);
        this.audioEl.play().catch(() => {});
      } else {
        this.playStartPerf = performance.now();
        this.playAnchorSec = this.currentSec;
      }
    }
  
    pause() {
      this.state.playing = false;
      this.el.btnPlay.textContent = 'Play';
      if (this.audioLoaded) this.audioEl.pause();
    }
  
    seekTo(sec) {
      this.currentSec = Math.max(0, Math.min(this.state.duration, sec));
      if (this.audioLoaded) this.audioEl.currentTime = this.currentSec;
      this.applyLiveFadeGain(this.currentSec, true);
      this.playStartPerf = performance.now();
      this.playAnchorSec = this.currentSec;
    }
  
    tick() {
      if (this.state.busy) return;
      if (this.state.playing) {
        if (this.audioLoaded && !this.audioEl.paused) {
          this.currentSec = this.audioEl.currentTime;
          this.applyLiveFadeGain(this.currentSec, false);
        } else if (!this.audioLoaded) {
          this.currentSec = this.playAnchorSec + (performance.now() - this.playStartPerf) / 1000;
        }
        if (this.currentSec >= this.state.clipEnd) {
          if (this.state.loop) this.seekTo(this.state.clipStart);
          else { this.seekTo(this.state.clipEnd); this.pause(); }
        }
      }
  
      this.drawFrameAt(this.ctx, this.el.preview.width, this.el.preview.height, this.currentSec);
      this.drawTimeline();
      this.el.timecode.textContent = `${this.fmtTime(this.currentSec)} / ${this.fmtTime(this.state.clipEnd)}`;
    }
  
    getGardenForCue(cue) {
      const wSig = cue.words ? cue.words.map(w => Math.round(w.timeMs)).join(',') : '';
      const key = `${cue.index}|${cue.text}|${cue.durMs}|${wSig}|${this.state.seed}|${this.state.reveal}|${this.state.wither}|${this.state.fontId}`;
      if (this.gardenCache.has(key)) return this.gardenCache.get(key);
      const built = this.engine.buildCueGarden(
        cue.text,
        cue.durMs,
        this.state.seed + cue.index * 97,
        this.state.reveal,
        this.state.wither,
        cue.words || null,
        cue.startMs
      );
      this.gardenCache.set(key, built);
      return built;
    }
  
    drawFrameAt(g, W, H, sec) {
      const pc = this.resolvePalette();
      g.setTransform(1, 0, 0, 1, 0, 0);
      g.fillStyle = pc.bg;
      g.fillRect(0, 0, W, H);
  
      const tMs = sec * 1000 - this.state.offsetMs;
      const cue = this.cues.find(c => tMs >= c.startMs && tMs < c.endMs);
      const energy = this.getEnergyAt(sec);
  
      if (this.el.activeBadge && g === this.ctx) {
        this.el.activeBadge.textContent = cue ? cue.text : '';
        if (cue && cue.index !== this.state.selectedCueIdx && document.activeElement !== this.el.cueTime) {
          this.state.selectedCueIdx = cue.index;
          this.updateCueInspector();
        }
      }
  
      const offsetY = H > W ? (H - W) / 2 : 0;
  
      // Optional floating illustrated background shapes (Stars, Hearts, Mini Roses, Raindrops)
      if (this.state.betaIllus) {
        this.engine.drawBetaIllustrations(
          g, W, H, sec * 1000, pc, energy, this.state.seed,
          this.state.betaIllusType, this.state.betaIllusAmt
        );
      }
  
      if (cue) {
        const garden = this.getGardenForCue(cue);
        const localMs = tMs - cue.startMs;
        const glowMap = {
          auto: pc.C.text,
          line: pc.C.line,
          accent: pc.C.red,
          stem: pc.C.blue,
          white: '#ffffff',
          custom: this.state.textGlowCustom
        };
        const glowColor = glowMap[this.state.textGlowMode] || pc.C.text;
        this.engine.renderCue(
          g, garden, localMs, sec * 1000, pc, energy, this.state.reveal, this.state.wither, offsetY,
          this.state.flowerStyle, this.state.betaFlies, W, H, this.state.betaTextAnim,
          this.state.textGlow ? this.state.textGlowAmt : 0, glowColor
        );
      } else if (!this.cues.length && g === this.ctx) {
        g.save();
        g.fillStyle = pc.C.text;
        g.globalAlpha = 0.42;
        g.font = '500 22px "DM Mono", monospace';
        g.textAlign = 'center';
        g.fillText('Drop audio or fetch lyrics to begin', W / 2, H / 2 - 14);
        g.globalAlpha = 0.28;
        g.font = '400 18px "DM Mono", monospace';
        g.fillText('or click Load Demo Beat', W / 2, H / 2 + 20);
        g.restore();
      }
  
      // Optional song info caption at bottom (supported in both 1:1 and 9:16)
      const songTitle = [this.state.trackName, this.state.artistName].map(s => (s || '').trim()).filter(Boolean).join(' — ');
      if (this.state.caption && songTitle) {
        g.save();
        g.fillStyle = pc.C.text;
        g.globalAlpha = 0.56;
        g.font = '500 22px "DM Mono", monospace';
        g.textAlign = 'center';
        const capY = H > W ? H - 250 : H - 46;
        g.fillText(songTitle.slice(0, 52), W / 2, capY);
        g.restore();
      }
  
      // Optional account watermark (supports opacity, 6 safe-zone positions, and theme/custom colors)
      const wmText = (this.state.wmText || '').trim();
      if (this.state.wmEnabled && wmText) {
        let wmCol = pc.C.text;
        if (this.state.wmColorMode === 'white') wmCol = '#FFFFFF';
        else if (this.state.wmColorMode === 'black') wmCol = '#000000';
        else if (this.state.wmColorMode === 'accent') wmCol = pc.C.red;
        else if (this.state.wmColorMode === 'custom') wmCol = this.state.wmCustomColor || '#FFFFFF';
  
        const isVert = H > W;
        const leftX = isVert ? 78 : 48;
        const rightX = isVert ? W - 185 : W - 48;
        const topY = isVert ? 265 : 58;
        const hasCap = this.state.caption && Boolean(songTitle);
        const botY = isVert ? (hasCap ? H - 305 : H - 250) : (hasCap ? H - 86 : H - 46);
  
        let wx = W / 2, wy = botY, align = 'center';
        const pos = this.state.wmPos;
        if (pos.startsWith('t')) wy = topY;
        else wy = botY;
        if (pos.endsWith('l')) { wx = leftX; align = 'left'; }
        else if (pos.endsWith('r')) { wx = rightX; align = 'right'; }
  
        g.save();
        g.fillStyle = wmCol;
        g.globalAlpha = Math.max(0.05, Math.min(1, this.state.wmOpacity));
        g.font = `500 ${this.state.wmSize}px "DM Mono", monospace`;
        g.textAlign = align;
        g.fillText(wmText.slice(0, 42), wx, wy);
        g.restore();
      }
    }
  
    drawTimeline() {
      const c = this.el.wave, r = c.getBoundingClientRect();
      if (!r.width) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
      if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
      const g = c.getContext('2d');
      g.setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = r.width, H = r.height;
      g.clearRect(0, 0, W, H);
  
      const dur = Math.max(1, this.state.duration);
      const xStart = (this.state.clipStart / dur) * W;
      const xEnd = (this.state.clipEnd / dur) * W;
  
      // Clip highlight
      g.fillStyle = 'rgba(255, 255, 255, 0.08)';
      g.fillRect(xStart, 0, Math.max(2, xEnd - xStart), H);
  
      // Dim outside selected clip
      g.fillStyle = 'rgba(0, 0, 0, 0.45)';
      if (xStart > 0) g.fillRect(0, 0, xStart, H);
      if (xEnd < W) g.fillRect(xEnd, 0, W - xEnd, H);
  
      // Visual Fade In / Fade Out envelopes inside clip
      const clipSpan = Math.max(0.1, this.state.clipEnd - this.state.clipStart);
      let fIn = Math.max(0, Math.min(clipSpan, this.state.audioFadeIn || 0));
      let fOut = Math.max(0, Math.min(clipSpan, this.state.audioFadeOut || 0));
      if (fIn + fOut > clipSpan && fIn + fOut > 0) {
        const k = clipSpan / (fIn + fOut);
        fIn *= k; fOut *= k;
      }
      if (fIn > 0.01) {
        const wIn = (fIn / dur) * W;
        g.fillStyle = 'rgba(255, 138, 0, 0.18)';
        g.beginPath();
        g.moveTo(xStart, H);
        g.lineTo(xStart, 0);
        g.lineTo(Math.min(xEnd, xStart + wIn), H);
        g.closePath();
        g.fill();
      }
      if (fOut > 0.01) {
        const wOut = (fOut / dur) * W;
        g.fillStyle = 'rgba(255, 138, 0, 0.18)';
        g.beginPath();
        g.moveTo(xEnd, H);
        g.lineTo(xEnd, 0);
        g.lineTo(Math.max(xStart, xEnd - wOut), H);
        g.closePath();
        g.fill();
      }
  
      // Waveform bars
      if (this.waveBins) {
        const n = this.waveBins.length, bw = W / n;
        g.fillStyle = 'rgba(255, 255, 255, 0.32)';
        for (let i = 0; i < n; i++) {
          const bh = Math.max(2, this.waveBins[i] * (H * 0.72));
          g.fillRect(i * bw, (H - bh) / 2, Math.max(1, bw - 1), bh);
        }
      }
  
      // Lyric cue tick marks
      for (const cue of this.cues) {
        const tSec = (cue.startMs + this.state.offsetMs) / 1000;
        if (tSec < 0 || tSec > dur) continue;
        const x = (tSec / dur) * W;
        const isSel = cue.index === this.state.selectedCueIdx;
        g.fillStyle = isSel ? '#FFFFFF' : '#FF1400';
        g.fillRect(x, 0, isSel ? 2.5 : 1.5, isSel ? 14 : 9);
      }
  
      // Draggable clip Start / End handles
      g.fillStyle = '#FF1400';
      g.fillRect(xStart, 0, 3, H);
      g.fillRect(xStart, 0, 9, 6);
      g.fillRect(xStart, H - 6, 9, 6);
  
      g.fillRect(xEnd - 3, 0, 3, H);
      g.fillRect(xEnd - 9, 0, 9, 6);
      g.fillRect(xEnd - 9, H - 6, 9, 6);
  
      // Playhead
      const px = (this.currentSec / dur) * W;
      g.fillStyle = '#FFFFFF';
      g.fillRect(px - 1, 0, 2, H);
    }
  
    fmtTime(sec) {
      const s = Math.max(0, sec || 0);
      const m = Math.floor(s / 60);
      const rem = (s % 60).toFixed(1).padStart(4, '0');
      return `${String(m).padStart(2, '0')}:${rem}`;
    }
  
    // =====================================================================
    // Video (Canvas + Audio) & PNG Sequence Export
    // =====================================================================
    setExportBusy(busy, status = '') {
      this.state.busy = busy;
      this.el.btnExportVideo.disabled = busy;
      this.el.btnExportSilent.disabled = busy;
      this.el.btnExportFrames.disabled = busy;
      this.el.btnCancelExport.style.display = busy ? 'block' : 'none';
      this.el.exportStatus.textContent = status;
    }
  
    dl(blob, name) {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = name;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 4000);
    }
  
    async checkEncoderCapability() {
      if (!this.el.encoderBadge) return;
      if (!window.isSecureContext || typeof VideoEncoder === 'undefined') {
        if (this.el.secureBanner) this.el.secureBanner.style.display = 'block';
        this.el.encoderBadge.textContent = 'WebM only on file://';
        this.el.encoderBadge.style.color = '#ff8a00';
        if (!this.el.exportStatus.textContent) {
          this.el.exportStatus.textContent = 'Open via http://localhost (not file://) to enable MP4 export.';
        }
        return;
      }
      if (this.el.secureBanner) this.el.secureBanner.style.display = 'none';
      if (!window.Mp4Muxer) {
        this.el.encoderBadge.textContent = 'Muxer offline';
        return;
      }
      const targetFps = this.state.exportFps || 60;
      const v = await this.findH264Config(1080, 1080, targetFps);
      const a = await this.findAACConfig();
      if (v && a) {
        this.el.encoderBadge.textContent = `MP4 H.264 + AAC · ${v.framerate}fps`;
        this.el.encoderBadge.style.color = '#7fd18b';
      } else if (v) {
        this.el.encoderBadge.textContent = `Silent MP4 ready (${v.framerate}fps, no AAC)`;
        this.el.encoderBadge.style.color = '#ffd23f';
      } else {
        this.el.encoderBadge.textContent = 'Fallback WebM';
      }
    }
  
    async findH264Config(W, H, fps = 60) {
      if (typeof VideoEncoder === 'undefined') return null;
      const codecs = [
        'avc1.640032', 'avc1.4d0032', 'avc1.420032',
        'avc1.64002a', 'avc1.4d002a', 'avc1.42002a',
        'avc1.640028', 'avc1.4d4028', 'avc1.420028', 'avc1.42E01E'
      ];
      const bitrate = fps >= 60 ? 16_000_000 : 10_000_000;
      for (const codec of codecs) {
        try {
          const cfg = { codec, width: W, height: H, bitrate, framerate: fps };
          const res = await VideoEncoder.isConfigSupported(cfg);
          if (res && res.supported) return cfg;
        } catch (e) {}
      }
      if (fps > 30) return this.findH264Config(W, H, 30);
      return null;
    }
  
    async findAACConfig() {
      if (typeof AudioEncoder === 'undefined') return null;
      for (const sampleRate of [48000, 44100]) {
        for (const bitrate of [128_000, 192_000]) {
          try {
            const cfg = { codec: 'mp4a.40.2', sampleRate, numberOfChannels: 2, bitrate };
            const res = await AudioEncoder.isConfigSupported(cfg);
            if (res && res.supported) return cfg;
          } catch (e) {}
        }
      }
      return null;
    }
  
    async exportVideo(withAudio) {
      if (this.state.busy) return;
      if (withAudio && !this.audioLoaded) {
        this.el.exportStatus.textContent = 'Load an audio track (or Demo Beat) first, or use Silent MP4.';
        return;
      }
  
      this.pause();
      this.state.cancelExport = false;
      const W = 1080, H = this.state.ratio === '9:16' ? 1920 : 1080;
      const start = this.state.clipStart, end = this.state.clipEnd, dur = Math.max(1, end - start);
  
      // Prefer fast, universal H.264 + AAC MP4 export via WebCodecs + mp4-muxer
      const reqFps = this.state.exportFps || 60;
      if (window.Mp4Muxer && typeof VideoEncoder !== 'undefined' && typeof VideoFrame !== 'undefined') {
        const vCfg = await this.findH264Config(W, H, reqFps);
        const aCfg = withAudio ? await this.findAACConfig() : null;
        if (vCfg && (!withAudio || (aCfg && this.decodedAudioBuffer))) {
          return this.exportMP4(W, H, start, dur, vCfg, aCfg);
        }
        const reason = !vCfg ? 'H.264 encoder unavailable' : (!aCfg ? 'AAC audio encoder unavailable' : 'Audio buffer not decoded');
        this.el.exportStatus.textContent = `${reason} — falling back to MediaRecorder…`;
      } else if (!window.isSecureContext || typeof VideoEncoder === 'undefined') {
        this.el.exportStatus.textContent = 'Opened via file:// (WebCodecs MP4 disabled by browser) — falling back to MediaRecorder…';
      }
  
      return this.exportMediaRecorder(withAudio, W, H, start, end, dur);
    }
  
    async exportMP4(W, H, start, dur, vCfg, aCfg) {
      const fps = vCfg.framerate || this.state.exportFps || 60;
      this.setExportBusy(true, `Encoding MP4 @ ${fps}fps (H.264` + (aCfg ? ' + AAC' : '') + ')…');
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      const totalFrames = Math.max(1, Math.round(dur * fps));
  
      let videoEncoder = null;
      let audioEncoder = null;
      try {
        const muxer = new Mp4Muxer.Muxer({
          target: new Mp4Muxer.ArrayBufferTarget(),
          video: { codec: 'avc', width: W, height: H },
          audio: aCfg ? { codec: 'aac', numberOfChannels: 2, sampleRate: aCfg.sampleRate } : undefined,
          fastStart: 'in-memory',
          firstTimestampBehavior: 'offset'
        });
  
        let encoderErr = null;
        videoEncoder = new VideoEncoder({
          output: (chunk, meta) => muxer.addVideoChunk(chunk, meta),
          error: e => { encoderErr = e; }
        });
        videoEncoder.configure(vCfg);
  
        if (aCfg && this.decodedAudioBuffer) {
          audioEncoder = new AudioEncoder({
            output: (chunk, meta) => muxer.addAudioChunk(chunk, meta),
            error: e => { encoderErr = e; }
          });
          audioEncoder.configure(aCfg);
  
          this.el.exportStatus.textContent = 'Preparing AAC audio track…';
          const sr = aCfg.sampleRate;
          const off = new OfflineAudioContext(2, Math.max(1, Math.ceil(dur * sr)), sr);
          const src = off.createBufferSource();
          src.buffer = this.decodedAudioBuffer;
          src.connect(off.destination);
          src.start(0, start, dur);
          const stereoBuf = await off.startRendering();
  
          const ch0 = stereoBuf.getChannelData(0);
          const ch1 = stereoBuf.getChannelData(1);
          const totalSamples = ch0.length;
  
          if ((this.state.audioFadeIn || 0) > 0 || (this.state.audioFadeOut || 0) > 0) {
            for (let s = 0; s < totalSamples; s++) {
              const fg = this.getAudioFadeGain(start + s / sr);
              if (fg < 1) {
                ch0[s] *= fg;
                ch1[s] *= fg;
              }
            }
          }
  
          const chunkSize = 1024;
          for (let pos = 0; pos < totalSamples; pos += chunkSize) {
            if (this.state.cancelExport || encoderErr) break;
            const count = Math.min(chunkSize, totalSamples - pos);
            const planar = new Float32Array(count * 2);
            planar.set(ch0.subarray(pos, pos + count), 0);
            planar.set(ch1.subarray(pos, pos + count), count);
            const ad = new AudioData({
              format: 'f32-planar',
              sampleRate: sr,
              numberOfFrames: count,
              numberOfChannels: 2,
              timestamp: Math.round((pos / sr) * 1_000_000),
              data: planar
            });
            audioEncoder.encode(ad);
            ad.close();
            if (audioEncoder.encodeQueueSize > 16) {
              await new Promise(r => setTimeout(r, 2));
            }
          }
        }
  
        const frameDurUs = Math.round(1_000_000 / fps);
        const previewEvery = Math.max(3, Math.round(fps / 10));
        for (let i = 0; i < totalFrames; i++) {
          if (this.state.cancelExport || encoderErr) break;
          const sec = start + i / fps;
          this.drawFrameAt(g, W, H, sec);
          if (i % previewEvery === 0) {
            this.drawFrameAt(this.ctx, W, H, sec);
          }
          const vf = new VideoFrame(c, {
            timestamp: Math.round((i / fps) * 1_000_000),
            duration: frameDurUs
          });
          videoEncoder.encode(vf, { keyFrame: i % fps === 0 });
          vf.close();
  
          while (videoEncoder.encodeQueueSize > 6 && !this.state.cancelExport && !encoderErr) {
            await new Promise(r => setTimeout(r, 4));
          }
          if (i % 10 === 0) {
            const pct = Math.round((i / totalFrames) * 100);
            this.el.exportStatus.textContent = `Encoding MP4 @ ${fps}fps · ${pct}% (${i}/${totalFrames})`;
            await new Promise(r => setTimeout(r, 0));
          }
        }
  
        if (encoderErr) throw encoderErr;
  
        if (!this.state.cancelExport) {
          this.el.exportStatus.textContent = 'Finalizing MP4…';
          await videoEncoder.flush();
          if (audioEncoder) await audioEncoder.flush();
          muxer.finalize();
  
          const slug = (this.state.trackName || 'lyric-garden').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28);
          this.dl(new Blob([muxer.target.buffer], { type: 'video/mp4' }), `${slug}-${this.state.ratio.replace(':', 'x')}.mp4`);
          this.setExportBusy(false, `Saved MP4 · ${W}×${H} · ${fps} fps · ${totalFrames} frames`);
        } else {
          this.setExportBusy(false, 'MP4 export cancelled');
        }
      } catch (err) {
        this.setExportBusy(false, `MP4 export failed: ${err && err.message ? err.message : 'error'} — try PNG Frames`);
      } finally {
        try { if (videoEncoder && videoEncoder.state !== 'closed') videoEncoder.close(); } catch (e) {}
        try { if (audioEncoder && audioEncoder.state !== 'closed') audioEncoder.close(); } catch (e) {}
      }
    }
  
    async exportMediaRecorder(withAudio, W, H, start, end, dur) {
      if (!this.vmime) {
        this.el.exportStatus.textContent = 'Video export unsupported in this browser — use PNG Frames.';
        return;
      }
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
  
      const fps = this.state.exportFps || 60;
      let stream = c.captureStream(fps);
      if (withAudio) {
        this.ensureAudioGraph();
        const tracks = [...stream.getVideoTracks(), ...this.destNode.stream.getAudioTracks()];
        stream = new MediaStream(tracks);
      }
  
      const rec = new MediaRecorder(stream, { mimeType: this.vmime, videoBitsPerSecond: 14e6 });
      const chunks = [];
      rec.ondataavailable = e => e.data && e.data.size && chunks.push(e.data);
      const stopped = new Promise(r => { rec.onstop = r; });
  
      this.setExportBusy(true, withAudio ? 'Fallback recording (MediaRecorder)…' : 'Fallback silent recording…');
      this.drawFrameAt(g, W, H, start);
      rec.start(250);
  
      if (withAudio) {
        this.audioEl.currentTime = start;
        this.applyLiveFadeGain(start, true);
        await this.audioEl.play();
        await new Promise(resolve => {
          const step = () => {
            if (this.state.cancelExport) return resolve();
            const cur = this.audioEl.currentTime;
            this.applyLiveFadeGain(cur, false);
            this.drawFrameAt(g, W, H, cur);
            this.drawFrameAt(this.ctx, W, H, cur);
            const pct = Math.min(100, Math.round(((cur - start) / dur) * 100));
            this.el.exportStatus.textContent = `Recording ${this.fmtTime(cur - start)} / ${this.fmtTime(dur)} (${pct}%)`;
            if (cur >= end || this.audioEl.ended) return resolve();
            requestAnimationFrame(step);
          };
          requestAnimationFrame(step);
        });
        this.audioEl.pause();
      } else {
        const N = Math.round(dur * fps), t0 = performance.now();
        for (let i = 0; i < N; i++) {
          if (this.state.cancelExport) break;
          const sec = start + i / fps;
          this.drawFrameAt(g, W, H, sec);
          if (i % 10 === 0) {
            this.el.exportStatus.textContent = `Recording ${Math.round((i / N) * 100)}%`;
          }
          const target = t0 + ((i + 1) * 1000) / fps;
          await new Promise(r => setTimeout(r, Math.max(0, target - performance.now())));
        }
      }
  
      rec.stop();
      await stopped;
      if (!this.state.cancelExport) {
        const ext = this.vmime.includes('mp4') ? 'mp4' : 'webm';
        const slug = (this.state.trackName || 'lyric-garden').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28);
        this.dl(new Blob(chunks, { type: this.vmime.split(';')[0] }), `${slug}-${this.state.ratio.replace(':', 'x')}.${ext}`);
        this.setExportBusy(false, `Saved ${ext.toUpperCase()} (${W}×${H})`);
      } else {
        this.setExportBusy(false, 'Recording cancelled');
      }
    }
  
    async exportFrames() {
      if (this.state.busy) return;
      this.pause();
      this.state.cancelExport = false;
      const W = 1080, H = this.state.ratio === '9:16' ? 1920 : 1080;
      const c = document.createElement('canvas'); c.width = W; c.height = H;
      const g = c.getContext('2d');
      const start = this.state.clipStart, dur = Math.max(1, this.state.clipEnd - start);
      const fps = this.state.exportFps || 60, N = Math.round(dur * fps), files = [];
  
      this.setExportBusy(true, `Rendering ${N} frames…`);
      for (let i = 0; i < N; i++) {
        if (this.state.cancelExport) break;
        this.drawFrameAt(g, W, H, start + i / fps);
        const blob = await new Promise(r => c.toBlob(r, 'image/png'));
        files.push({ name: `frame_${String(i + 1).padStart(4, '0')}.png`, data: new Uint8Array(await blob.arrayBuffer()) });
        if (i % 10 === 0) this.el.exportStatus.textContent = `Rendering ${Math.round((i / N) * 100)}% (${i}/${N})`;
      }
  
      if (!this.state.cancelExport) {
        const slug = (this.state.trackName || 'lyric-garden').toLowerCase().replace(/[^a-z0-9]+/g, '-').slice(0, 28);
        this.dl(this.zip(files), `${slug}-frames.zip`);
        this.setExportBusy(false, `Saved ${N} PNG frames · ${fps} fps`);
      } else {
        this.setExportBusy(false, 'Render cancelled');
      }
    }
  
    zip(files) {
      const crcT = this._crcT || (this._crcT = (() => {
        const t = new Uint32Array(256);
        for (let n = 0; n < 256; n++) { let c = n; for (let k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
        return t;
      })());
      const crc = d => { let c = 0xFFFFFFFF; for (let i = 0; i < d.length; i++) c = crcT[(c ^ d[i]) & 255] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; };
      const enc = new TextEncoder(), parts = [], cen = []; let off = 0;
      for (const f of files) {
        const nm = enc.encode(f.name), cr = crc(f.data), sz = f.data.length;
        const h = new DataView(new ArrayBuffer(30));
        h.setUint32(0, 0x04034b50, true); h.setUint16(4, 20, true); h.setUint16(8, 0, true); h.setUint16(12, 33, true);
        h.setUint32(14, cr, true); h.setUint32(18, sz, true); h.setUint32(22, sz, true); h.setUint16(26, nm.length, true);
        parts.push(h.buffer, nm, f.data);
        const c = new DataView(new ArrayBuffer(46));
        c.setUint32(0, 0x02014b50, true); c.setUint16(4, 20, true); c.setUint16(6, 20, true); c.setUint16(14, 33, true);
        c.setUint32(16, cr, true); c.setUint32(20, sz, true); c.setUint32(24, sz, true); c.setUint16(28, nm.length, true); c.setUint32(42, off, true);
        cen.push(c.buffer, nm);
        off += 30 + nm.length + sz;
      }
      const cs = cen.reduce((s, b) => s + (b.byteLength || b.length), 0);
      const e = new DataView(new ArrayBuffer(22));
      e.setUint32(0, 0x06054b50, true); e.setUint16(8, files.length, true); e.setUint16(10, files.length, true); e.setUint32(12, cs, true); e.setUint32(16, off, true);
      return new Blob([...parts, ...cen, e.buffer], { type: 'application/zip' });
    }
  }
  
  const studio = new LyricStudio();
  studio.init();
})();
