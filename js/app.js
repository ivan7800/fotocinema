(() => {
  'use strict';

  const DB_NAME = 'fotocinema404-db';
  const DB_VERSION = 2;
  const PROJECT_STORE = 'projects';
  const ASSET_STORE = 'assets';
  const ACTIVE_PROJECT_KEY = 'fotocinema404-active-project';
  const GUIDE_DISMISSED_KEY = 'fotocinema404-guide-dismissed';
  const DEFAULT_SKIN = 'nocturne';
  const SKIN_LABELS = {
    nocturne: 'Nocturne 404',
    vhs: 'VHS 1987',
    gold: 'Cinema Gold',
    ocean: 'Atlántico',
    forest: 'Bosque analógico',
    lavender: 'Lavanda nocturna',
    ember: 'Brasa 404',
    minimal: 'Minimal Dark',
    cyber: 'Cyber Neon',
    arctic: 'Arctic Noir',
    rose: 'Rose Noir',
    sepia: 'Sepia Classic',
  };


  const SKIN_MOODS = {
    nocturne: 'Cine oscuro, elegante y universal.',
    vhs: 'Ruido analógico, CRT, rosa y cian de videoclub.',
    gold: 'Negro y dorado, sensación de estudio cinematográfico premium.',
    ocean: 'Azules profundos, aire limpio y recuerdos de viaje.',
    forest: 'Verde cálido, película orgánica y atmósfera natural.',
    lavender: 'Púrpura suave, nocturno, íntimo y emocional.',
    ember: 'Brasa, contraste cálido y energía de tráiler.',
    minimal: 'Oscuro limpio, serio y centrado en productividad.',
    cyber: 'Neón futurista, rejilla digital y personalidad 404.',
    arctic: 'Noir frío, hielo, azul pálido y elegancia técnica.',
    rose: 'Editorial oscuro, rosa elegante y tono fotográfico.',
    sepia: 'Archivo clásico, memoria familiar y calidez vintage.',
  };

  const $ = (selector) => document.querySelector(selector);
  const $$ = (selector) => Array.from(document.querySelectorAll(selector));

  const dom = {
    projectName: $('#projectName'),
    projectStatus: $('#projectStatus'),
    sceneCount: $('#sceneCount'),
    totalDuration: $('#totalDuration'),
    storageStatus: $('#storageStatus'),
    compatStatus: $('#compatStatus'),
    currentSceneLabel: $('#currentSceneLabel'),
    transitionLabel: $('#transitionLabel'),
    dropZone: $('#dropZone'),
    dragOverlay: $('#dragOverlay'),
    dragOverlayTitle: $('#dragOverlayTitle'),
    dragOverlayText: $('#dragOverlayText'),
    mediaInput: $('#mediaInput'),
    optimizeImages: $('#optimizeImages'),
    cleanupAssetsBtn: $('#cleanupAssetsBtn'),
    musicInput: $('#musicInput'),
    projectImportInput: $('#projectImportInput'),
    addMediaBtn: $('#addMediaBtn'),
    addMusicBtn: $('#addMusicBtn'),
    clearMusicBtn: $('#clearMusicBtn'),
    newProjectBtn: $('#newProjectBtn'),
    saveProjectBtn: $('#saveProjectBtn'),
    exportProjectBtn: $('#exportProjectBtn'),
    quickGuide: $('#quickGuide'),
    dismissGuideBtn: $('#dismissGuideBtn'),
    dropCoach: $('#dropCoach'),
    dropCoachBtn: $('#dropCoachBtn'),
    importProjectBtn: $('#importProjectBtn'),
    presentBtn: $('#presentBtn'),
    prevBtn: $('#prevBtn'),
    playBtn: $('#playBtn'),
    nextBtn: $('#nextBtn'),
    fullscreenBtn: $('#fullscreenBtn'),
    shuffleBtn: $('#shuffleBtn'),
    clearTimelineBtn: $('#clearTimelineBtn'),
    cinemaStage: $('#cinemaStage'),
    emptyState: $('#emptyState'),
    timeline: $('#timeline'),
    template: $('#timelineItemTemplate'),
    musicPlayer: $('#musicPlayer'),
    musicName: $('#musicName'),
    musicVolume: $('#musicVolume'),
    volumeReadout: $('#volumeReadout'),
    skinSelect: $('#skinSelect'),
    skinStatus: $('#skinStatus'),
    skinGrid: $('#skinGrid'),
    skinMood: $('#skinMood'),
    inspectorEmpty: $('#inspectorEmpty'),
    inspectorForm: $('#inspectorForm'),
    selectedSceneId: $('#selectedSceneId'),
    sceneTitle: $('#sceneTitle'),
    sceneSubtitle: $('#sceneSubtitle'),
    sceneDuration: $('#sceneDuration'),
    durationReadout: $('#durationReadout'),
    sceneTransition: $('#sceneTransition'),
    sceneFit: $('#sceneFit'),
    sceneKenburns: $('#sceneKenburns'),
    moveSceneUpBtn: $('#moveSceneUpBtn'),
    moveSceneDownBtn: $('#moveSceneDownBtn'),
    duplicateSceneBtn: $('#duplicateSceneBtn'),
    deleteSceneBtn: $('#deleteSceneBtn'),
    exportModal: $('#exportModal'),
    closeExportModalBtn: $('#closeExportModalBtn'),
    exportFullJsonBtn: $('#exportFullJsonBtn'),
    exportLiteJsonBtn: $('#exportLiteJsonBtn'),
    exportZipBtn: $('#exportZipBtn'),
    exportHtmlBtn: $('#exportHtmlBtn'),
    exportCsvBtn: $('#exportCsvBtn'),
    exportTxtBtn: $('#exportTxtBtn'),
    exportMarkdownBtn: $('#exportMarkdownBtn'),
    exportSrtBtn: $('#exportSrtBtn'),
    exportVttBtn: $('#exportVttBtn'),
    exportPngBtn: $('#exportPngBtn'),
    exportJpgBtn: $('#exportJpgBtn'),
    exportWebpBtn: $('#exportWebpBtn'),
    exportSvgBtn: $('#exportSvgBtn'),
    exportWebmBtn: $('#exportWebmBtn'),
    exportAutoVideoBtn: $('#exportAutoVideoBtn'),
    exportMp4Btn: $('#exportMp4Btn'),
    toast: $('#toast'),
  };

  const state = {
    db: null,
    project: createEmptyProject(),
    selectedId: null,
    currentIndex: 0,
    isPlaying: false,
    timer: null,
    saveTimer: null,
    urls: new Map(),
    dragId: null,
    dragDepth: 0,
    renderingStageToken: 0,
    lastImportWarnings: [],
  };

  function uid() {
    if (window.crypto?.randomUUID) return window.crypto.randomUUID();
    return `id-${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  }

  function createEmptyProject() {
    const now = new Date().toISOString();
    return {
      id: uid(),
      app: 'FotoCinema 404',
      version: '1.9.1-premium-ii',
      name: 'Mi pase de recuerdos',
      createdAt: now,
      updatedAt: now,
      musicAssetId: null,
      musicName: '',
      musicSize: 0,
      musicVolume: 0.35,
      skin: DEFAULT_SKIN,
      scenes: [],
    };
  }

  function normalizeProject(project) {
    const base = createEmptyProject();
    const merged = { ...base, ...project };
    merged.version = '1.9.1-premium-ii';
    merged.scenes = Array.isArray(merged.scenes) ? merged.scenes.map((scene) => ({
      id: scene.id || uid(),
      assetId: scene.assetId || '',
      type: scene.type === 'video' ? 'video' : 'image',
      name: scene.name || 'Escena',
      mime: scene.mime || '',
      size: Number(scene.size || 0),
      title: looksLikeFilename(scene.title) ? '' : (scene.title || ''),
      subtitle: scene.subtitle || '',
      duration: clamp(Number(scene.duration || (scene.type === 'video' ? 8 : 6)), 2, 18),
      transition: ['fade', 'zoom', 'slide', 'film', 'none'].includes(scene.transition) ? scene.transition : 'fade',
      fit: scene.fit === 'contain' ? 'contain' : 'cover',
      kenburns: scene.kenburns !== false,
      compatWarning: scene.compatWarning || '',
      createdAt: scene.createdAt || new Date().toISOString(),
    })) : [];
    if (!SKIN_LABELS[merged.skin]) merged.skin = DEFAULT_SKIN;
    merged.musicVolume = clamp(Number(merged.musicVolume ?? 0.35), 0, 1);
    merged.musicSize = Number(merged.musicSize || 0);
    return merged;
  }

  function createScene(file, assetId) {
    const name = (file.name || '').toLowerCase();
    const type = file.type.startsWith('video/') || /\.(mp4|webm|mov|m4v)$/i.test(name) ? 'video' : 'image';
    return {
      id: uid(),
      assetId,
      type,
      name: file.name,
      mime: file.type,
      size: file.size,
      title: '',
      subtitle: '',
      duration: type === 'video' ? 8 : 6,
      transition: 'fade',
      fit: 'cover',
      kenburns: true,
      createdAt: new Date().toISOString(),
    };
  }

  function openDb() {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open(DB_NAME, DB_VERSION);
      request.onupgradeneeded = () => {
        const db = request.result;
        if (!db.objectStoreNames.contains(PROJECT_STORE)) db.createObjectStore(PROJECT_STORE, { keyPath: 'id' });
        if (!db.objectStoreNames.contains(ASSET_STORE)) db.createObjectStore(ASSET_STORE, { keyPath: 'id' });
      };
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  }

  function tx(store, mode = 'readonly') {
    return state.db.transaction(store, mode).objectStore(store);
  }

  function idbPut(store, value) {
    return new Promise((resolve, reject) => {
      const req = tx(store, 'readwrite').put(value);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  function idbGet(store, key) {
    return new Promise((resolve, reject) => {
      const req = tx(store).get(key);
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }



  function idbGetAll(store) {
    return new Promise((resolve, reject) => {
      const req = tx(store).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    });
  }

  function idbDelete(store, key) {
    return new Promise((resolve, reject) => {
      const req = tx(store, 'readwrite').delete(key);
      req.onsuccess = () => resolve();
      req.onerror = () => reject(req.error);
    });
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  async function saveProject(silent = true) {
    state.project.name = dom.projectName.value.trim() || 'Mi pase de recuerdos';
    state.project.musicVolume = Number(dom.musicVolume.value);
    state.project.skin = dom.skinSelect?.value || state.project.skin || DEFAULT_SKIN;
    state.project.updatedAt = new Date().toISOString();
    await idbPut(PROJECT_STORE, state.project);
    localStorage.setItem(ACTIVE_PROJECT_KEY, state.project.id);
    dom.projectStatus.textContent = 'Guardado local';
    if (!silent) toast('Proyecto guardado en este navegador.');
  }

  function scheduleSave() {
    dom.projectStatus.textContent = 'Guardando…';
    clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(() => saveProject(true).catch(showError), 280);
  }

  async function loadInitialProject() {
    const activeId = localStorage.getItem(ACTIVE_PROJECT_KEY);
    if (activeId) {
      const saved = await idbGet(PROJECT_STORE, activeId);
      if (saved) state.project = normalizeProject(saved);
    } else {
      state.project = normalizeProject(state.project);
    }
    dom.projectName.value = state.project.name;
    dom.musicVolume.value = state.project.musicVolume ?? 0.35;
    dom.musicPlayer.volume = Number(dom.musicVolume.value);
    dom.volumeReadout.textContent = `${Math.round(dom.musicPlayer.volume * 100)}%`;
    applySkin(state.project.skin || DEFAULT_SKIN, false);
    if (state.project.scenes[0]) state.selectedId = state.project.scenes[0].id;
    await loadMusicUrl();
    renderAll();
  }

  async function storeAsset(file) {
    const id = uid();
    await idbPut(ASSET_STORE, {
      id,
      name: file.name,
      type: file.type,
      size: file.size,
      blob: file,
      createdAt: new Date().toISOString(),
    });
    return id;
  }



  async function prepareFileForStorage(file) {
    if (!file?.type?.startsWith('image/') || !dom.optimizeImages?.checked) return file;
    if (file.type === 'image/gif' || file.type === 'image/svg+xml') return file;
    if (file.size < 950 * 1024) return file;
    try {
      const tempUrl = URL.createObjectURL(file);
      const image = await loadImage(tempUrl);
      URL.revokeObjectURL(tempUrl);
      const maxSide = 2560;
      const largest = Math.max(image.naturalWidth || image.width, image.naturalHeight || image.height);
      if (!largest || largest <= maxSide) return file;
      const ratio = maxSide / largest;
      const canvas = document.createElement('canvas');
      canvas.width = Math.round((image.naturalWidth || image.width) * ratio);
      canvas.height = Math.round((image.naturalHeight || image.height) * ratio);
      const ctx = canvas.getContext('2d', { alpha: false });
      ctx.fillStyle = '#050509';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
      const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.86));
      if (!blob || blob.size >= file.size) return file;
      const name = file.name.replace(/\.[^/.]+$/, '') + '-optimizada.jpg';
      return new File([blob], name, { type: 'image/jpeg', lastModified: Date.now() });
    } catch {
      return file;
    }
  }

  function isImportableMedia(file) {
    const name = (file?.name || '').toLowerCase();
    return file?.type?.startsWith('image/') || file?.type?.startsWith('video/') || /\.(jpg|jpeg|png|gif|webp|avif|mp4|webm|mov|m4v)$/i.test(name);
  }

  function mediaCompatibility(file) {
    if (!file) return { ok: false, warning: 'Archivo no válido' };
    if (file.type.startsWith('image/')) return { ok: true, warning: '' };
    if (file.type.startsWith('video/')) {
      const probe = document.createElement('video');
      const playable = probe.canPlayType(file.type);
      if (playable) return { ok: true, warning: '' };
      return { ok: true, warning: `${file.name}: el navegador puede no reproducir ${file.type || 'este formato'}.` };
    }
    const name = file.name.toLowerCase();
    if (/\.(mp4|webm|mov|m4v)$/i.test(name)) {
      return { ok: true, warning: `${file.name}: formato añadido por extensión, pero puede no reproducirse si el navegador no lo soporta.` };
    }
    return { ok: false, warning: `${file.name}: formato no importado.` };
  }

  async function getAsset(assetId) {
    if (!assetId) return null;
    return idbGet(ASSET_STORE, assetId);
  }

  async function getAssetUrl(assetId) {
    if (!assetId) return '';
    if (state.urls.has(assetId)) return state.urls.get(assetId);
    const asset = await getAsset(assetId);
    if (!asset?.blob) return '';
    const url = URL.createObjectURL(asset.blob);
    state.urls.set(assetId, url);
    return url;
  }

  function revokeAllUrls() {
    for (const url of state.urls.values()) URL.revokeObjectURL(url);
    state.urls.clear();
  }

  function assetStillUsed(assetId) {
    if (!assetId) return false;
    if (state.project.musicAssetId === assetId) return true;
    return state.project.scenes.some((scene) => scene.assetId === assetId);
  }

  async function deleteAssetIfUnused(assetId) {
    if (!assetId || assetStillUsed(assetId)) return;
    await idbDelete(ASSET_STORE, assetId).catch(() => {});
    const url = state.urls.get(assetId);
    if (url) URL.revokeObjectURL(url);
    state.urls.delete(assetId);
  }



  async function cleanupUnusedAssets() {
    const assets = await idbGetAll(ASSET_STORE);
    const used = new Set(state.project.scenes.map((scene) => scene.assetId).filter(Boolean));
    if (state.project.musicAssetId) used.add(state.project.musicAssetId);
    let removed = 0;
    for (const asset of assets) {
      if (!used.has(asset.id)) {
        await idbDelete(ASSET_STORE, asset.id);
        const url = state.urls.get(asset.id);
        if (url) URL.revokeObjectURL(url);
        state.urls.delete(asset.id);
        removed += 1;
      }
    }
    renderMeta();
    toast(removed ? `${removed} archivo${removed === 1 ? '' : 's'} no usado${removed === 1 ? '' : 's'} eliminado${removed === 1 ? '' : 's'}.` : 'No había archivos no usados que limpiar.');
  }

  async function importMedia(files) {
    const inputFiles = Array.from(files || []);
    const validFiles = inputFiles.filter(isImportableMedia);
    state.lastImportWarnings = inputFiles
      .map(mediaCompatibility)
      .filter((item) => item.warning)
      .map((item) => item.warning);

    if (!validFiles.length) {
      renderMeta();
      toast('No he encontrado fotos ni vídeos compatibles.');
      return;
    }

    let optimizedCount = 0;
    for (const originalFile of validFiles) {
      const file = await prepareFileForStorage(originalFile);
      if (file !== originalFile) optimizedCount += 1;
      const assetId = await storeAsset(file);
      const scene = createScene(file, assetId);
      if (mediaCompatibility(originalFile).warning) scene.compatWarning = mediaCompatibility(originalFile).warning;
      state.project.scenes.push(scene);
    }

    if (!state.selectedId && state.project.scenes[0]) state.selectedId = state.project.scenes[0].id;
    state.currentIndex = Math.max(0, state.project.scenes.findIndex((scene) => scene.id === state.selectedId));
    renderAll();
    scheduleSave();
    const extra = optimizedCount ? ` ${optimizedCount} foto${optimizedCount === 1 ? '' : 's'} optimizada${optimizedCount === 1 ? '' : 's'}.` : '';
    const warnings = state.lastImportWarnings.length ? ' Revisa compatibilidad.' : '';
    toast(`${validFiles.length} archivo${validFiles.length === 1 ? '' : 's'} añadido${validFiles.length === 1 ? '' : 's'}.${extra}${warnings}`);
  }

  async function importMusic(file) {
    const audioByExtension = /\.(mp3|m4a|aac|ogg|wav)$/i.test(file?.name || '');
    if (!file || (!file.type.startsWith('audio/') && !audioByExtension)) {
      toast('Elige un archivo de música compatible.');
      return;
    }
    const previousMusicId = state.project.musicAssetId;
    state.project.musicAssetId = await storeAsset(file);
    state.project.musicName = file.name;
    state.project.musicSize = file.size;
    if (previousMusicId) await deleteAssetIfUnused(previousMusicId);
    await loadMusicUrl();
    renderMeta();
    scheduleSave();
    toast('Música añadida al proyecto.');
  }

  async function loadMusicUrl() {
    dom.musicPlayer.pause();
    dom.musicPlayer.removeAttribute('src');
    if (!state.project.musicAssetId) {
      dom.musicName.textContent = 'Sin música seleccionada';
      return;
    }
    const url = await getAssetUrl(state.project.musicAssetId);
    dom.musicPlayer.src = url;
    dom.musicName.textContent = state.project.musicName || 'Música del proyecto';
  }

  function applySkin(skin, save = true) {
    const nextSkin = SKIN_LABELS[skin] ? skin : DEFAULT_SKIN;
    state.project.skin = nextSkin;
    document.body.dataset.skin = nextSkin;
    dom.skinSelect.value = nextSkin;
    dom.skinStatus.textContent = SKIN_LABELS[nextSkin];
    if (dom.skinMood) dom.skinMood.textContent = SKIN_MOODS[nextSkin] || SKIN_MOODS[DEFAULT_SKIN];
    $('#themeColorMeta')?.setAttribute('content', skinThemeColor(nextSkin));
    $$('.skin-chip').forEach((button) => {
      const isActive = button.dataset.skin === nextSkin;
      button.classList.toggle('active', isActive);
      button.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
    if (save) scheduleSave();
  }

  function skinThemeColor(skin) {
    return ({
      nocturne: '#08070c', vhs: '#16071d', gold: '#171006', ocean: '#031622',
      forest: '#07150d', lavender: '#120d24', ember: '#1b0804', minimal: '#050506',
      cyber: '#020b16', arctic: '#06101c', rose: '#190814', sepia: '#171007',
    })[skin] || '#08070c';
  }

  function currentScene() {
    return state.project.scenes[state.currentIndex] || null;
  }

  function selectedScene() {
    return state.project.scenes.find((scene) => scene.id === state.selectedId) || null;
  }

  function selectScene(sceneId) {
    const index = state.project.scenes.findIndex((scene) => scene.id === sceneId);
    if (index === -1) return;
    state.selectedId = sceneId;
    state.currentIndex = index;
    state.isPlaying = false;
    clearTimeout(state.timer);
    renderAll();
  }

  function formatDuration(seconds) {
    const total = Math.round(seconds);
    if (total < 60) return `${total}s`;
    const min = Math.floor(total / 60);
    const sec = total % 60;
    return `${min}m ${String(sec).padStart(2, '0')}s`;
  }



  function formatBytes(bytes) {
    const value = Number(bytes || 0);
    if (value < 1024 * 1024) return `${Math.round(value / 1024)} KB`;
    return `${(value / (1024 * 1024)).toFixed(value > 50 * 1024 * 1024 ? 0 : 1)} MB`;
  }

  function estimateProjectSize() {
    const seen = new Set();
    let total = 0;
    for (const scene of state.project.scenes) {
      if (scene.assetId && !seen.has(scene.assetId)) {
        seen.add(scene.assetId);
        total += Number(scene.size || 0);
      }
    }
    if (state.project.musicAssetId && !seen.has(state.project.musicAssetId)) {
      const musicSize = Number(state.project.musicSize || 0);
      total += musicSize;
    }
    return total;
  }

  function compatibilityText() {
    if (!state.project.scenes.length) return 'Sin medios';
    const warnings = state.project.scenes.filter((scene) => scene.compatWarning).length;
    if (warnings) return `${warnings} aviso${warnings === 1 ? '' : 's'}`;
    return 'OK navegador';
  }

  function renderMeta() {
    const scenes = state.project.scenes;
    const duration = scenes.reduce((sum, scene) => sum + Number(scene.duration || 0), 0);
    dom.sceneCount.textContent = String(scenes.length);
    dom.totalDuration.textContent = formatDuration(duration);
    dom.currentSceneLabel.textContent = scenes.length ? `Escena ${state.currentIndex + 1}/${scenes.length}` : 'Escena 0/0';
    const scene = currentScene();
    dom.transitionLabel.textContent = scene ? labelForTransition(scene.transition) : 'Sin transición';
    dom.projectName.value = state.project.name;
    dom.musicName.textContent = state.project.musicName || 'Sin música seleccionada';
    dom.skinStatus.textContent = SKIN_LABELS[state.project.skin] || SKIN_LABELS[DEFAULT_SKIN];
    if (dom.storageStatus) dom.storageStatus.textContent = formatBytes(estimateProjectSize());
    if (dom.compatStatus) dom.compatStatus.textContent = compatibilityText();
    const hasScenes = scenes.length > 0;
    [dom.prevBtn, dom.playBtn, dom.nextBtn, dom.presentBtn, dom.fullscreenBtn, dom.clearTimelineBtn, dom.shuffleBtn, dom.exportPngBtn, dom.exportJpgBtn, dom.exportWebpBtn, dom.exportSvgBtn, dom.exportWebmBtn, dom.exportAutoVideoBtn, dom.exportMp4Btn, dom.exportSrtBtn, dom.exportVttBtn].filter(Boolean).forEach((btn) => {
      btn.disabled = !hasScenes;
    });
    dom.playBtn.textContent = state.isPlaying ? 'Pausar' : 'Reproducir';
  }

  function labelForTransition(value) {
    return ({ fade: 'Fundido', zoom: 'Zoom lento', slide: 'Barrido', film: 'Película antigua', none: 'Directa' })[value] || 'Fundido';
  }

  async function renderStage() {
    const token = ++state.renderingStageToken;
    const scene = currentScene();
    dom.emptyState.hidden = Boolean(scene);
    $$('.scene-layer').forEach((node) => {
      node.querySelectorAll('video, audio').forEach((media) => {
        try { media.pause(); } catch {}
        media.removeAttribute('src');
        try { media.load(); } catch {}
      });
      node.remove();
    });
    if (!scene) return;

    const url = await getAssetUrl(scene.assetId);
    if (token !== state.renderingStageToken) return;
    const layer = document.createElement('div');
    layer.className = `scene-layer t-${scene.transition || 'fade'} ${scene.fit === 'contain' ? 'fit-contain' : ''} ${scene.kenburns ? 'kenburns' : ''}`;

    let media;
    if (scene.type === 'video') {
      media = document.createElement('video');
      media.src = url;
      media.playsInline = true;
      media.muted = false;
      media.controls = !state.isPlaying;
      media.preload = 'metadata';
      if (state.isPlaying) {
        media.autoplay = true;
        media.onended = () => {
          if (state.isPlaying) nextScene(true);
        };
      }
    } else {
      media = document.createElement('img');
      media.src = url;
      media.alt = scene.title || 'Escena';
      media.loading = 'eager';
      media.decoding = 'async';
    }

    layer.append(media, createCaption(scene));
    dom.cinemaStage.appendChild(layer);

    if (scene.type === 'video' && state.isPlaying) {
      media.play().catch(() => toast('El navegador ha bloqueado la reproducción automática del vídeo. Pulsa Reproducir otra vez.'));
    }
  }

  function looksLikeFilename(value) {
    const v = String(value || '').trim();
    if (!v) return false;
    if (/\.(jpe?g|png|gif|webp|avif|mp4|webm|mov|m4v)$/i.test(v)) return true;
    if (/^[0-9a-f]{8}[-_\s][0-9a-f]{4}[-_\s][0-9a-f]{4}[-_\s][0-9a-f]{4}[-_\s][0-9a-f]{12}$/i.test(v)) return true;
    if (/^(img|dsc|pxl|screenshot|photo|image|vid|video)[-_\s]?\d{2,}/i.test(v)) return true;
    return false;
  }

  function createCaption(scene) {
    const caption = document.createElement('div');
    caption.className = 'scene-caption';
    const safeTitle = scene.title?.trim();
    const safeSubtitle = scene.subtitle?.trim();
    if (safeTitle) {
      const title = document.createElement('h2');
      title.textContent = safeTitle;
      caption.appendChild(title);
    }
    if (safeSubtitle) {
      const subtitle = document.createElement('p');
      subtitle.textContent = safeSubtitle;
      caption.appendChild(subtitle);
    }
    return caption;
  }

  async function renderTimeline() {
    dom.timeline.textContent = '';
    const fragment = document.createDocumentFragment();

    for (const [index, scene] of state.project.scenes.entries()) {
      const node = dom.template.content.firstElementChild.cloneNode(true);
      node.dataset.id = scene.id;
      node.classList.toggle('active', scene.id === state.selectedId);
      const thumb = node.querySelector('.thumb');
      const title = node.querySelector('strong');
      const meta = node.querySelector('span');
      const deleteBtn = node.querySelector('.delete-timeline');
      const moveLeftBtn = node.querySelector('.move-left');
      const moveRightBtn = node.querySelector('.move-right');

      title.textContent = scene.title || scene.name || `Escena ${index + 1}`;
      meta.textContent = `${index + 1} · ${scene.type === 'video' ? 'Vídeo' : 'Foto'} · ${scene.duration}s · ${labelForTransition(scene.transition)}`;

      const url = await getAssetUrl(scene.assetId);
      if (scene.type === 'video') {
        const video = document.createElement('video');
        video.src = url;
        video.muted = true;
        video.playsInline = true;
        video.preload = 'metadata';
        thumb.appendChild(video);
      } else {
        const img = document.createElement('img');
        img.src = url;
        img.alt = '';
        thumb.appendChild(img);
      }

      node.addEventListener('click', () => selectScene(scene.id));
      node.addEventListener('dragstart', (event) => {
        state.dragId = scene.id;
        node.classList.add('dragging');
        event.dataTransfer.effectAllowed = 'move';
        event.dataTransfer.setData('text/plain', scene.id);
      });
      node.addEventListener('dragend', () => node.classList.remove('dragging'));
      node.addEventListener('dragover', (event) => {
        event.preventDefault();
        event.dataTransfer.dropEffect = 'move';
      });
      node.addEventListener('drop', (event) => {
        event.preventDefault();
        event.stopPropagation();
        reorderScenes(event.dataTransfer.getData('text/plain') || state.dragId, scene.id);
      });
      deleteBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        deleteScene(scene.id).catch(showError);
      });
      moveLeftBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        moveScene(scene.id, -1);
      });
      moveRightBtn.addEventListener('click', (event) => {
        event.stopPropagation();
        moveScene(scene.id, 1);
      });
      moveLeftBtn.disabled = index === 0;
      moveRightBtn.disabled = index === state.project.scenes.length - 1;

      fragment.appendChild(node);
    }

    dom.timeline.appendChild(fragment);
  }

  function renderInspector() {
    const scene = selectedScene();
    dom.inspectorForm.hidden = !scene;
    dom.inspectorEmpty.hidden = Boolean(scene);
    const index = scene ? state.project.scenes.findIndex((item) => item.id === scene.id) : -1;
    dom.selectedSceneId.textContent = scene ? `#${index + 1}` : 'Sin escena';
    if (!scene) return;

    dom.sceneTitle.value = scene.title || '';
    dom.sceneSubtitle.value = scene.subtitle || '';
    dom.sceneDuration.value = String(scene.duration || 6);
    dom.durationReadout.textContent = `${scene.duration || 6}s`;
    dom.sceneTransition.value = scene.transition || 'fade';
    dom.sceneFit.value = scene.fit || 'cover';
    dom.sceneKenburns.checked = scene.kenburns !== false;
    dom.moveSceneUpBtn.disabled = index <= 0;
    dom.moveSceneDownBtn.disabled = index === -1 || index >= state.project.scenes.length - 1;
  }

  function renderAll() {
    renderMeta();
    renderStage().catch(showError);
    renderTimeline().catch(showError);
    renderInspector();
  }

  function updateSelectedScene(patch) {
    const scene = selectedScene();
    if (!scene) return;
    Object.assign(scene, patch);
    const index = state.project.scenes.findIndex((item) => item.id === scene.id);
    state.currentIndex = index;
    renderAll();
    scheduleSave();
  }

  function goTo(index, keepPlaying = false) {
    const scenes = state.project.scenes;
    if (!scenes.length) return;
    state.currentIndex = (index + scenes.length) % scenes.length;
    state.selectedId = scenes[state.currentIndex].id;
    clearTimeout(state.timer);
    renderAll();
    if (keepPlaying) scheduleNextScene();
  }

  function nextScene(keepPlaying = state.isPlaying) {
    goTo(state.currentIndex + 1, keepPlaying);
  }

  function prevScene() {
    goTo(state.currentIndex - 1, state.isPlaying);
  }

  async function play() {
    if (!state.project.scenes.length) return;
    state.isPlaying = !state.isPlaying;
    if (state.isPlaying) {
      if (state.project.musicAssetId) {
        dom.musicPlayer.volume = Number(dom.musicVolume.value);
        dom.musicPlayer.play().catch(() => toast('Pulsa de nuevo si el navegador bloquea la música.'));
      }
      scheduleNextScene();
    } else {
      clearTimeout(state.timer);
      dom.musicPlayer.pause();
    }
    renderAll();
  }

  function scheduleNextScene() {
    clearTimeout(state.timer);
    const scene = currentScene();
    if (!scene) return;
    state.timer = setTimeout(() => {
      if (state.isPlaying) nextScene(true);
    }, Math.max(2, Number(scene.duration || (scene.type === 'video' ? 8 : 6))) * 1000);
  }

  async function present() {
    if (!state.project.scenes.length) return;
    document.body.classList.add('presentation-mode');
    if (!document.fullscreenElement) {
      await document.documentElement.requestFullscreen().catch(() => {});
    }
    if (!state.isPlaying) await play();
  }

  function exitPresentationIfNeeded() {
    if (!document.fullscreenElement) document.body.classList.remove('presentation-mode');
  }

  async function deleteScene(sceneId) {
    const index = state.project.scenes.findIndex((scene) => scene.id === sceneId);
    if (index === -1) return;
    const [scene] = state.project.scenes.splice(index, 1);
    await deleteAssetIfUnused(scene.assetId);
    if (!state.project.scenes.length) {
      state.selectedId = null;
      state.currentIndex = 0;
      state.isPlaying = false;
      clearTimeout(state.timer);
      dom.musicPlayer.pause();
    } else {
      state.currentIndex = Math.min(index, state.project.scenes.length - 1);
      state.selectedId = state.project.scenes[state.currentIndex].id;
    }
    renderAll();
    scheduleSave();
    toast('Escena eliminada.');
  }

  async function duplicateScene() {
    const scene = selectedScene();
    if (!scene) return;
    const clone = { ...scene, id: uid(), title: scene.title ? `${scene.title} copia` : '', createdAt: new Date().toISOString() };
    const index = state.project.scenes.findIndex((item) => item.id === scene.id);
    state.project.scenes.splice(index + 1, 0, clone);
    state.selectedId = clone.id;
    state.currentIndex = index + 1;
    renderAll();
    scheduleSave();
    toast('Escena duplicada sin duplicar el archivo pesado.');
  }

  function reorderScenes(sourceId, targetId) {
    if (!sourceId || sourceId === targetId) return;
    const from = state.project.scenes.findIndex((scene) => scene.id === sourceId);
    const to = state.project.scenes.findIndex((scene) => scene.id === targetId);
    if (from === -1 || to === -1) return;
    const [item] = state.project.scenes.splice(from, 1);
    state.project.scenes.splice(to, 0, item);
    state.currentIndex = state.project.scenes.findIndex((scene) => scene.id === state.selectedId);
    renderAll();
    scheduleSave();
  }

  function moveScene(sceneId, direction) {
    const index = state.project.scenes.findIndex((scene) => scene.id === sceneId);
    const next = index + direction;
    if (index < 0 || next < 0 || next >= state.project.scenes.length) return;
    [state.project.scenes[index], state.project.scenes[next]] = [state.project.scenes[next], state.project.scenes[index]];
    state.currentIndex = state.project.scenes.findIndex((scene) => scene.id === state.selectedId);
    renderAll();
    scheduleSave();
    toast('Escena movida.');
  }

  function shuffleScenes() {
    for (let i = state.project.scenes.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1));
      [state.project.scenes[i], state.project.scenes[j]] = [state.project.scenes[j], state.project.scenes[i]];
    }
    state.currentIndex = state.project.scenes.findIndex((scene) => scene.id === state.selectedId);
    if (state.currentIndex < 0) state.currentIndex = 0;
    renderAll();
    scheduleSave();
    toast('Línea de tiempo mezclada.');
  }

  async function clearTimeline() {
    if (!state.project.scenes.length) return;
    const ok = confirm('¿Vaciar todas las escenas del proyecto? La música y el nombre se conservan.');
    if (!ok) return;
    const assetIds = [...new Set(state.project.scenes.map((scene) => scene.assetId))];
    state.project.scenes = [];
    state.selectedId = null;
    state.currentIndex = 0;
    state.isPlaying = false;
    clearTimeout(state.timer);
    dom.musicPlayer.pause();
    for (const assetId of assetIds) await deleteAssetIfUnused(assetId);
    renderAll();
    scheduleSave();
    toast('Línea de tiempo vaciada.');
  }

  async function clearMusic() {
    const previousMusicId = state.project.musicAssetId;
    state.project.musicAssetId = null;
    state.project.musicName = '';
    state.project.musicSize = 0;
    dom.musicPlayer.pause();
    dom.musicPlayer.removeAttribute('src');
    if (previousMusicId) await deleteAssetIfUnused(previousMusicId);
    renderMeta();
    scheduleSave();
    toast('Música eliminada.');
  }

  async function newProject() {
    const hasContent = state.project.scenes.length || state.project.musicAssetId;
    if (hasContent && !confirm('¿Crear un proyecto nuevo? El proyecto actual seguirá guardado en este navegador, pero dejará de estar activo.')) return;
    state.isPlaying = false;
    clearTimeout(state.timer);
    dom.musicPlayer.pause();
    revokeAllUrls();
    state.project = createEmptyProject();
    state.selectedId = null;
    state.currentIndex = 0;
    dom.projectName.value = state.project.name;
    dom.musicVolume.value = state.project.musicVolume;
    dom.musicPlayer.volume = state.project.musicVolume;
    dom.volumeReadout.textContent = `${Math.round(state.project.musicVolume * 100)}%`;
    applySkin(state.project.skin, false);
    await saveProject(true);
    renderAll();
    toast('Proyecto nuevo creado.');
  }

  function blobToDataUrl(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result);
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(blob);
    });
  }

  function dataUrlToBlob(dataUrl) {
    const [header, data] = String(dataUrl || '').split(',');
    if (!header || !data) throw new Error('Data URL inválida');
    const mime = /data:(.*?);base64/.exec(header)?.[1] || 'application/octet-stream';
    const binary = atob(data);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return new Blob([bytes], { type: mime });
  }

  async function buildBackup(includeAssets = true) {
    await saveProject(true);
    const backupProject = JSON.parse(JSON.stringify(state.project));
    const backup = {
      exportedBy: 'FotoCinema 404',
      appVersion: '1.9.1-premium-ii',
      exportedAt: new Date().toISOString(),
      includesAssets: includeAssets,
      project: backupProject,
      assets: [],
    };
    if (!includeAssets) return backup;
    const assetIds = new Set(backupProject.scenes.map((scene) => scene.assetId));
    if (backupProject.musicAssetId) assetIds.add(backupProject.musicAssetId);
    for (const id of assetIds) {
      const asset = await getAsset(id);
      if (!asset?.blob) continue;
      backup.assets.push({
        id: asset.id,
        name: asset.name,
        type: asset.type,
        size: asset.size,
        dataUrl: await blobToDataUrl(asset.blob),
      });
    }
    return backup;
  }

  function downloadBlob(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 600);
  }

  async function exportFullJson() {
    const backup = await buildBackup(true);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `${slugify(state.project.name)}.f404.json`);
    toast('Proyecto completo exportado en .f404.json con medios incluidos.');
  }

  async function exportLiteJson() {
    const backup = await buildBackup(false);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    downloadBlob(blob, `${slugify(state.project.name)}-ligero.json`);
    toast('Proyecto ligero exportado en JSON sin archivos pesados.');
  }

  async function exportCsv() {
    await saveProject(true);
    downloadBlob(new Blob([buildCsvText()], { type: 'text/csv;charset=utf-8' }), `${slugify(state.project.name)}-storyboard.csv`);
    toast('Storyboard exportado en CSV.');
  }

  function csvEscape(value) {
    let text = String(value ?? '');
    if (/^[=+\-@]/.test(text)) text = `'${text}`;
    return /[",\n;]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
  }

  async function exportTxt() {
    await saveProject(true);
    const duration = state.project.scenes.reduce((sum, scene) => sum + Number(scene.duration || 0), 0);
    const lines = [
      'FotoCinema 404 · Informe de proyecto',
      '=====================================',
      `Proyecto: ${state.project.name}`,
      `Skin: ${SKIN_LABELS[state.project.skin] || state.project.skin}`,
      `Escenas: ${state.project.scenes.length}`,
      `Duración aproximada: ${formatDuration(duration)}`,
      `Música: ${state.project.musicName || 'Sin música'}`,
      '',
      'Escenas',
      '-------',
      ...state.project.scenes.map((scene, index) => `${index + 1}. [${scene.type}] ${scene.title || scene.name} · ${scene.duration}s · ${labelForTransition(scene.transition)}\n   Archivo: ${scene.name}\n   Subtítulo: ${scene.subtitle || '-'}`),
    ];
    downloadBlob(new Blob([lines.join('\n')], { type: 'text/plain;charset=utf-8' }), `${slugify(state.project.name)}-informe.txt`);
    toast('Informe exportado en TXT.');
  }

  async function exportMarkdown() {
    await saveProject(true);
    const duration = state.project.scenes.reduce((sum, scene) => sum + Number(scene.duration || 0), 0);
    const lines = [
      `# ${state.project.name || 'FotoCinema 404'}`,
      '',
      `- App: FotoCinema 404`,
      `- Skin: ${SKIN_LABELS[state.project.skin] || state.project.skin}`,
      `- Escenas: ${state.project.scenes.length}`,
      `- Duración aproximada: ${formatDuration(duration)}`,
      `- Música: ${state.project.musicName || 'Sin música'}`,
      '',
      '## Storyboard',
      '',
      '| # | Tipo | Archivo | Título | Subtítulo | Duración | Transición |',
      '|---:|---|---|---|---|---:|---|',
      ...state.project.scenes.map((scene, index) => `| ${index + 1} | ${mdCell(scene.type)} | ${mdCell(scene.name)} | ${mdCell(scene.title || '')} | ${mdCell(scene.subtitle || '')} | ${scene.duration}s | ${mdCell(labelForTransition(scene.transition))} |`),
      '',
      '> Exportado desde FotoCinema 404 · Memories Studio Web.',
    ];
    downloadBlob(new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' }), `${slugify(state.project.name)}-storyboard.md`);
    toast('Storyboard exportado en Markdown para GitHub.');
  }

  function mdCell(value) {
    return String(value ?? '').replace(/\|/g, '\\|').replace(/\n/g, '<br>');
  }

  async function exportSrt() {
    await exportSubtitleFile('srt');
  }

  async function exportVtt() {
    await exportSubtitleFile('vtt');
  }

  async function exportSubtitleFile(format = 'srt') {
    await saveProject(true);
    if (!state.project.scenes.length) return;
    let cursor = 0;
    const blocks = [];
    state.project.scenes.forEach((scene, index) => {
      const start = cursor;
      const end = cursor + clamp(Number(scene.duration || 6), 2, 18);
      cursor = end;
      const text = [scene.title || `Escena ${index + 1}`, scene.subtitle || ''].filter(Boolean).join('\n');
      if (format === 'vtt') {
        blocks.push(`${formatTimestamp(start, true)} --> ${formatTimestamp(end, true)}\n${text}`);
      } else {
        blocks.push(`${index + 1}\n${formatTimestamp(start, false)} --> ${formatTimestamp(end, false)}\n${text}`);
      }
    });
    const prefix = format === 'vtt' ? 'WEBVTT\n\n' : '';
    const mime = format === 'vtt' ? 'text/vtt;charset=utf-8' : 'application/x-subrip;charset=utf-8';
    downloadBlob(new Blob([prefix + blocks.join('\n\n') + '\n'], { type: mime }), `${slugify(state.project.name)}-subtitulos.${format}`);
    toast(`Subtítulos exportados en ${format.toUpperCase()}.`);
  }

  function formatTimestamp(seconds, webvtt = false) {
    const totalMs = Math.max(0, Math.round(seconds * 1000));
    const hours = Math.floor(totalMs / 3600000);
    const minutes = Math.floor((totalMs % 3600000) / 60000);
    const secs = Math.floor((totalMs % 60000) / 1000);
    const ms = totalMs % 1000;
    const sep = webvtt ? '.' : ',';
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}${sep}${String(ms).padStart(3, '0')}`;
  }

  async function exportZipPackage() {
    const backup = await buildBackup(true);
    const safeName = slugify(state.project.name);
    const files = [
      { name: 'README.txt', data: new TextEncoder().encode(zipReadme(backup)), type: 'text/plain' },
      { name: `${safeName}.f404.json`, data: new TextEncoder().encode(JSON.stringify(backup, null, 2)), type: 'application/json' },
      { name: `${safeName}-storyboard.csv`, data: new TextEncoder().encode(buildCsvText()), type: 'text/csv' },
      { name: `${safeName}-storyboard.md`, data: new TextEncoder().encode(buildMarkdownText()), type: 'text/markdown' },
    ];
    for (const asset of backup.assets || []) {
      const blob = dataUrlToBlob(asset.dataUrl);
      const bytes = new Uint8Array(await blob.arrayBuffer());
      files.push({ name: `assets/${safeFilename(asset.name || asset.id)}`, data: bytes, type: asset.type || 'application/octet-stream' });
    }
    const zip = createZip(files);
    downloadBlob(zip, `${safeName}-paquete-fotocinema404.zip`);
    toast('Paquete ZIP exportado con proyecto, assets y storyboard.');
  }

  function zipReadme(backup) {
    return [
      'FotoCinema 404 · Paquete exportado',
      '===================================',
      `Proyecto: ${backup.project.name}`,
      `Exportado: ${backup.exportedAt}`,
      `Escenas: ${backup.project.scenes.length}`,
      '',
      'Abre el archivo .f404.json desde FotoCinema 404 para seguir editando.',
      'La carpeta assets incluye una copia de los medios usados en el proyecto.',
    ].join('\n');
  }

  function buildCsvText() {
    const rows = [['orden', 'tipo', 'archivo', 'titulo', 'subtitulo', 'duracion', 'transicion', 'encuadre']];
    state.project.scenes.forEach((scene, index) => rows.push([
      index + 1,
      scene.type,
      scene.name,
      scene.title,
      scene.subtitle,
      scene.duration,
      labelForTransition(scene.transition),
      scene.fit,
    ]));
    return `\ufeff${rows.map((row) => row.map(csvEscape).join(',')).join('\n')}`;
  }

  function buildMarkdownText() {
    const duration = state.project.scenes.reduce((sum, scene) => sum + Number(scene.duration || 0), 0);
    return [
      `# ${state.project.name || 'FotoCinema 404'}`,
      '',
      `- Skin: ${SKIN_LABELS[state.project.skin] || state.project.skin}`,
      `- Escenas: ${state.project.scenes.length}`,
      `- Duración aproximada: ${formatDuration(duration)}`,
      `- Música: ${state.project.musicName || 'Sin música'}`,
      '',
      '## Storyboard',
      '',
      '| # | Tipo | Archivo | Título | Subtítulo | Duración | Transición |',
      '|---:|---|---|---|---|---:|---|',
      ...state.project.scenes.map((scene, index) => `| ${index + 1} | ${mdCell(scene.type)} | ${mdCell(scene.name)} | ${mdCell(scene.title || '')} | ${mdCell(scene.subtitle || '')} | ${scene.duration}s | ${mdCell(labelForTransition(scene.transition))} |`),
      '',
    ].join('\n');
  }

  function safeFilename(value) {
    return String(value || 'archivo').replace(/[\\/:*?"<>|]+/g, '-').replace(/\s+/g, ' ').trim() || 'archivo';
  }

  function createZip(files) {
    const localParts = [];
    const centralParts = [];
    let offset = 0;
    for (const file of files) {
      const nameBytes = new TextEncoder().encode(file.name);
      const data = file.data instanceof Uint8Array ? file.data : new Uint8Array(file.data);
      const crc = crc32(data);
      const localHeader = zipHeader(0x04034b50, nameBytes, data.length, crc, false, offset);
      localParts.push(localHeader, nameBytes, data);
      const centralHeader = zipHeader(0x02014b50, nameBytes, data.length, crc, true, offset);
      centralParts.push(centralHeader, nameBytes);
      offset += localHeader.length + nameBytes.length + data.length;
    }
    const centralSize = centralParts.reduce((sum, part) => sum + part.length, 0);
    const end = endCentralDirectory(files.length, centralSize, offset);
    return new Blob([...localParts, ...centralParts, end], { type: 'application/zip' });
  }

  function zipHeader(signature, nameBytes, size, crc, central = false, localOffset = 0) {
    const length = central ? 46 : 30;
    const view = new DataView(new ArrayBuffer(length));
    view.setUint32(0, signature, true);
    if (central) {
      view.setUint16(4, 20, true);
      view.setUint16(6, 20, true);
      view.setUint16(8, 0x0800, true);
      view.setUint16(10, 0, true);
      view.setUint16(12, 0, true);
      view.setUint16(14, 0, true);
      view.setUint32(16, crc, true);
      view.setUint32(20, size, true);
      view.setUint32(24, size, true);
      view.setUint16(28, nameBytes.length, true);
      view.setUint16(30, 0, true);
      view.setUint16(32, 0, true);
      view.setUint16(34, 0, true);
      view.setUint16(36, 0, true);
      view.setUint32(38, 0, true);
      view.setUint32(42, localOffset, true);
    } else {
      view.setUint16(4, 20, true);
      view.setUint16(6, 0x0800, true);
      view.setUint16(8, 0, true);
      view.setUint16(10, 0, true);
      view.setUint16(12, 0, true);
      view.setUint32(14, crc, true);
      view.setUint32(18, size, true);
      view.setUint32(22, size, true);
      view.setUint16(26, nameBytes.length, true);
      view.setUint16(28, 0, true);
    }
    return new Uint8Array(view.buffer);
  }

  function endCentralDirectory(fileCount, centralSize, centralOffset) {
    const view = new DataView(new ArrayBuffer(22));
    view.setUint32(0, 0x06054b50, true);
    view.setUint16(4, 0, true);
    view.setUint16(6, 0, true);
    view.setUint16(8, fileCount, true);
    view.setUint16(10, fileCount, true);
    view.setUint32(12, centralSize, true);
    view.setUint32(16, centralOffset, true);
    view.setUint16(20, 0, true);
    return new Uint8Array(view.buffer);
  }

  function crc32(data) {
    if (!crc32.table) {
      crc32.table = Array.from({ length: 256 }, (_, n) => {
        let c = n;
        for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
        return c >>> 0;
      });
    }
    let crc = 0xffffffff;
    for (let i = 0; i < data.length; i += 1) crc = crc32.table[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
    return (crc ^ 0xffffffff) >>> 0;
  }

  async function exportStandaloneHtml() {
    const backup = await buildBackup(true);
    const data = JSON.stringify(backup).replace(/<\/script/gi, '<\\/script');
    const html = `<!doctype html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${escapeHtml(state.project.name)} · FotoCinema 404</title>
<style>
:root{color-scheme:dark;font-family:Inter,system-ui,sans-serif;background:#050509;color:#fff}body{margin:0;min-height:100vh;background:radial-gradient(circle at 20% 10%,rgba(225,75,107,.25),transparent 34vw),linear-gradient(135deg,#050509,#10111b);display:grid;place-items:center}.player{width:min(1100px,100vw);padding:16px}.stage{position:relative;aspect-ratio:16/9;background:#020203;overflow:hidden;border:1px solid rgba(255,255,255,.12);border-radius:28px;box-shadow:0 30px 100px #000}.stage img,.stage video{width:100%;height:100%;object-fit:cover;display:block}.fit-contain{object-fit:contain!important;background:#000}.caption{position:absolute;left:6%;right:6%;bottom:8%;text-shadow:0 10px 30px #000}.caption h1{font-size:clamp(1.7rem,5vw,4rem);letter-spacing:-.07em;margin:0}.caption p{font-size:clamp(1rem,2vw,1.35rem);max-width:720px}.bar{display:flex;gap:10px;align-items:center;justify-content:space-between;margin-top:14px;flex-wrap:wrap}.bar button{border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.08);color:#fff;border-radius:999px;padding:12px 16px;cursor:pointer}.bar .primary{background:linear-gradient(135deg,#e14b6b,#d9ad62);color:#15090d;font-weight:900}.muted{color:#b9b3c8;font-size:.9rem}@media(max-width:640px){.player{padding:10px}.stage{border-radius:18px}.bar{align-items:stretch}.bar button{flex:1}}
</style></head><body><main class="player"><section class="stage" id="stage"></section><div class="bar"><div><strong id="counter">Escena 0/0</strong><div class="muted" id="meta"></div></div><div><button id="prev">Anterior</button><button class="primary" id="play">Reproducir</button><button id="next">Siguiente</button><button id="full">Pantalla completa</button></div></div><audio id="music" loop></audio></main>
<script>const backup=${data};const project=backup.project;const assets=new Map((backup.assets||[]).map(a=>[a.id,a]));let index=0,playing=false,timer=null;const stage=document.getElementById('stage'),counter=document.getElementById('counter'),meta=document.getElementById('meta'),music=document.getElementById('music');function esc(v){return String(v||'').replace(/[&<>"']/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]))}function scene(){return project.scenes[index]}function render(){clearTimeout(timer);stage.innerHTML='';const s=scene();counter.textContent=s?'Escena '+(index+1)+'/'+project.scenes.length:'Escena 0/0';meta.textContent=project.name||'FotoCinema 404';if(!s)return;const a=assets.get(s.assetId);let m;if(s.type==='video'){m=document.createElement('video');m.controls=!playing;m.playsInline=true;m.src=a?.dataUrl||'';if(playing){m.autoplay=true;m.onended=next}}else{m=document.createElement('img');m.src=a?.dataUrl||'';m.alt=s.title||'Escena'}if(s.fit==='contain')m.className='fit-contain';const cap=document.createElement('div');cap.className='caption';cap.innerHTML='<h1>'+esc(s.title||'')+'</h1><p>'+esc(s.subtitle||'')+'</p>';stage.append(m,cap);if(playing){if(s.type==='video')m.play().catch(()=>{});timer=setTimeout(next,Math.max(2,Number(s.duration||6))*1000)}}function next(){index=(index+1)%project.scenes.length;render()}function prev(){index=(index-1+project.scenes.length)%project.scenes.length;render()}document.getElementById('play').onclick=()=>{playing=!playing;document.getElementById('play').textContent=playing?'Pausar':'Reproducir';if(playing&&project.musicAssetId){const a=assets.get(project.musicAssetId);music.src=a?.dataUrl||'';music.volume=project.musicVolume||.35;music.play().catch(()=>{})}else music.pause();render()};document.getElementById('next').onclick=next;document.getElementById('prev').onclick=prev;document.getElementById('full').onclick=()=>document.documentElement.requestFullscreen?.();render();</script></body></html>`;
    downloadBlob(new Blob([html], { type: 'text/html;charset=utf-8' }), `${slugify(state.project.name)}-presentacion.html`);
    toast('Presentación HTML autónoma exportada.');
  }

  async function exportCurrentPng() {
    const scene = currentScene();
    if (!scene) return;
    const blob = await renderSceneToCanvasBlob(scene, 1920, 1080, 'image/png');
    downloadBlob(blob, `${slugify(state.project.name)}-escena-${state.currentIndex + 1}.png`);
    toast('Fotograma PNG exportado.');
  }

  async function exportCurrentJpg() {
    const scene = currentScene();
    if (!scene) return;
    const blob = await renderSceneToCanvasBlob(scene, 1920, 1080, 'image/jpeg', 0.88);
    downloadBlob(blob, `${slugify(state.project.name)}-escena-${state.currentIndex + 1}.jpg`);
    toast('Fotograma JPG exportado.');
  }

  async function exportCurrentWebp() {
    const scene = currentScene();
    if (!scene) return;
    const blob = await renderSceneToCanvasBlob(scene, 1920, 1080, 'image/webp', 0.86);
    if (!blob.type.includes('webp')) {
      toast('Este navegador no exporta WebP desde canvas. Usa PNG o JPG.');
      return;
    }
    downloadBlob(blob, `${slugify(state.project.name)}-escena-${state.currentIndex + 1}.webp`);
    toast('Fotograma WebP exportado.');
  }

  async function exportSvgPoster() {
    await saveProject(true);
    const scene = currentScene();
    if (!scene) return;
    const title = escapeHtml(scene.title || state.project.name || 'FotoCinema 404');
    const subtitle = escapeHtml(scene.subtitle || 'Memories Studio Web');
    const skin = escapeHtml(SKIN_LABELS[state.project.skin] || state.project.skin || 'Nocturne 404');
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1920" height="1080" viewBox="0 0 1920 1080">
  <defs>
    <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#07070b"/><stop offset=".55" stop-color="${skinThemeColor(state.project.skin)}"/><stop offset="1" stop-color="#000"/></linearGradient>
    <radialGradient id="glow" cx="24%" cy="18%" r="70%"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>
  </defs>
  <rect width="1920" height="1080" fill="url(#bg)"/>
  <rect width="1920" height="1080" fill="url(#glow)"/>
  <rect x="90" y="90" width="1740" height="900" rx="54" fill="rgba(255,255,255,.04)" stroke="rgba(255,255,255,.22)"/>
  <text x="130" y="185" fill="rgba(255,255,255,.72)" font-family="system-ui,Segoe UI,sans-serif" font-size="36" font-weight="700">FotoCinema 404 · ${skin}</text>
  <text x="130" y="760" fill="#fff" font-family="system-ui,Segoe UI,sans-serif" font-size="92" font-weight="900" letter-spacing="-4">${title}</text>
  <text x="136" y="842" fill="rgba(255,255,255,.82)" font-family="system-ui,Segoe UI,sans-serif" font-size="42" font-weight="500">${subtitle}</text>
  <text x="136" y="922" fill="rgba(255,255,255,.58)" font-family="system-ui,Segoe UI,sans-serif" font-size="28">Escena ${state.currentIndex + 1}/${state.project.scenes.length} · ${formatDuration(state.project.scenes.reduce((sum, item) => sum + Number(item.duration || 0), 0))}</text>
</svg>`;
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), `${slugify(state.project.name)}-poster.svg`);
    toast('Poster SVG exportado.');
  }

  async function exportWebm() {
    return exportVideo('webm');
  }

  async function exportAutoVideo() {
    return exportVideo('auto');
  }

  async function exportMp4() {
    return exportVideo('mp4');
  }

  async function exportVideo(target = 'webm') {
    if (!state.project.scenes.length) return;
    if (!HTMLCanvasElement.prototype.captureStream || !window.MediaRecorder) {
      toast('Tu navegador no permite exportar vídeo desde canvas. Usa Chrome, Edge o Safari actual.');
      return;
    }
    const picked = pickVideoMimeType(target);
    if (target === 'mp4' && !picked.mimeType) {
      toast('Este navegador no soporta grabación MP4 directa. Usa Vídeo automático o WebM.');
      return;
    }
    if (!picked.mimeType && target !== 'auto') {
      toast('Este navegador no declara soporte para ese formato. Prueba Vídeo automático.');
      return;
    }
    const button = target === 'mp4' ? dom.exportMp4Btn : target === 'auto' ? dom.exportAutoVideoBtn : dom.exportWebmBtn;
    const previousHtml = button?.innerHTML || '';
    if (button) {
      button.disabled = true;
      button.textContent = 'Renderizando…';
    }
    let recording = null;
    try {
      const canvas = document.createElement('canvas');
      canvas.width = 1280;
      canvas.height = 720;
      recording = await createRecordingStream(canvas);
      const stream = recording.stream;
      const recorder = new MediaRecorder(stream, picked.mimeType ? { mimeType: picked.mimeType } : undefined);
      const chunks = [];
      recorder.ondataavailable = (event) => { if (event.data.size) chunks.push(event.data); };
      recorder.start(500);
      for (const scene of state.project.scenes) {
        const seconds = clamp(Number(scene.duration || 5), 2, 18);
        const frames = Math.max(1, Math.round(seconds * 30));
        for (let frame = 0; frame < frames; frame += 1) {
          await drawSceneToCanvas(canvas, scene, frame / Math.max(1, frames - 1));
          await delay(1000 / 30);
        }
      }
      await new Promise((resolve) => { recorder.onstop = resolve; recorder.stop(); });
      const ext = picked.ext || (picked.mimeType?.includes('mp4') ? 'mp4' : 'webm');
      const blob = new Blob(chunks, { type: picked.mimeType || `video/${ext}` });
      downloadBlob(blob, `${slugify(state.project.name)}-render-${target === 'auto' ? 'auto' : 'beta'}.${ext}`);
      toast(`${ext.toUpperCase()} exportado desde navegador${recording.hasAudio ? ' con música' : ' sin pista de música'}. Para MP4 profesional con codec fijo: V2 Electron + FFmpeg.`);
    } catch (error) {
      showError(error);
      toast('No se pudo exportar el vídeo en este navegador.');
    } finally {
      if (recording?.cleanup) await recording.cleanup().catch(() => {});
      if (button) {
        button.disabled = false;
        button.innerHTML = previousHtml;
      }
    }
  }

  async function createRecordingStream(canvas) {
    const videoStream = canvas.captureStream(30);
    const tracks = [...videoStream.getVideoTracks()];
    const cleanupTasks = [];
    let hasAudio = false;
    if (state.project.musicAssetId && (window.AudioContext || window.webkitAudioContext)) {
      try {
        const url = await getAssetUrl(state.project.musicAssetId);
        const audio = new Audio(url);
        audio.loop = true;
        audio.volume = clamp(Number(state.project.musicVolume ?? 0.35), 0, 1);
        audio.crossOrigin = 'anonymous';
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        const audioContext = new AudioCtx();
        const source = audioContext.createMediaElementSource(audio);
        const gain = audioContext.createGain();
        gain.gain.value = audio.volume;
        const destination = audioContext.createMediaStreamDestination();
        source.connect(gain);
        gain.connect(destination);
        if (audioContext.state === 'suspended') await audioContext.resume();
        await audio.play();
        tracks.push(...destination.stream.getAudioTracks());
        hasAudio = destination.stream.getAudioTracks().length > 0;
        cleanupTasks.push(async () => { audio.pause(); audio.removeAttribute('src'); audio.load(); });
        cleanupTasks.push(async () => { await audioContext.close(); });
      } catch {
        hasAudio = false;
      }
    }
    return {
      stream: new MediaStream(tracks),
      hasAudio,
      cleanup: async () => {
        for (const task of cleanupTasks.reverse()) await task();
      },
    };
  }

  function pickVideoMimeType(target = 'webm') {
    if (!window.MediaRecorder?.isTypeSupported) return { mimeType: '', ext: target === 'mp4' ? 'mp4' : 'webm' };
    const mp4Options = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=h264', 'video/mp4'];
    const webmOptions = ['video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
    const ordered = target === 'mp4' ? mp4Options : target === 'webm' ? webmOptions : [...mp4Options, ...webmOptions];
    const mimeType = ordered.find((type) => MediaRecorder.isTypeSupported(type)) || '';
    return { mimeType, ext: mimeType.includes('mp4') ? 'mp4' : 'webm' };
  }

  function delay(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  async function renderSceneToCanvasBlob(scene, width, height, type, quality) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    await drawSceneToCanvas(canvas, scene, 0.35);
    return new Promise((resolve, reject) => canvas.toBlob((blob) => blob ? resolve(blob) : reject(new Error('No se pudo crear imagen')), type, quality));
  }

  async function drawSceneToCanvas(canvas, scene, progress = 0) {
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    const gradient = ctx.createLinearGradient(0, 0, w, h);
    gradient.addColorStop(0, '#07070b');
    gradient.addColorStop(1, '#18111d');
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, w, h);
    const url = await getAssetUrl(scene.assetId);
    try {
      const media = scene.type === 'video' ? await loadVideoFrame(url) : await loadImage(url);
      const scale = scene.kenburns ? 1 + progress * 0.05 : 1;
      drawMedia(ctx, media, w, h, scene.fit === 'contain', scale);
    } catch {
      ctx.fillStyle = 'rgba(255,255,255,.08)';
      ctx.fillRect(w * 0.08, h * 0.15, w * 0.84, h * 0.7);
      ctx.fillStyle = '#fff';
      ctx.font = '700 42px system-ui';
      ctx.fillText(scene.type === 'video' ? 'Vídeo' : 'Imagen', w * 0.11, h * 0.25);
    }
    const shade = ctx.createLinearGradient(0, h * 0.35, 0, h);
    shade.addColorStop(0, 'rgba(0,0,0,0)');
    shade.addColorStop(1, 'rgba(0,0,0,.72)');
    ctx.fillStyle = shade;
    ctx.fillRect(0, 0, w, h);
    drawCanvasCaption(ctx, scene, w, h);
  }

  function drawMedia(ctx, media, w, h, contain, extraScale = 1) {
    const mw = media.videoWidth || media.naturalWidth || media.width;
    const mh = media.videoHeight || media.naturalHeight || media.height;
    if (!mw || !mh) return;
    const scale = (contain ? Math.min(w / mw, h / mh) : Math.max(w / mw, h / mh)) * extraScale;
    const dw = mw * scale;
    const dh = mh * scale;
    const dx = (w - dw) / 2;
    const dy = (h - dh) / 2;
    ctx.drawImage(media, dx, dy, dw, dh);
  }

  function drawCanvasCaption(ctx, scene, w, h) {
    const x = w * 0.06;
    const maxWidth = w * 0.82;
    ctx.shadowColor = 'rgba(0,0,0,.85)';
    ctx.shadowBlur = 18;
    ctx.fillStyle = '#ffffff';
    ctx.font = `800 ${Math.round(w * 0.052)}px system-ui`;
    const title = (scene.title || '').trim();
    if (title) wrapText(ctx, title, x, h * 0.78, maxWidth, w * 0.06);
    if (scene.subtitle) {
      ctx.font = `500 ${Math.round(w * 0.026)}px system-ui`;
      ctx.fillStyle = 'rgba(255,255,255,.86)';
      wrapText(ctx, scene.subtitle, x, h * 0.86, maxWidth, w * 0.035);
    }
    ctx.shadowBlur = 0;
  }

  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = String(text || '').split(/\s+/).filter(Boolean);
    let line = '';
    for (const word of words) {
      const testLine = line ? `${line} ${word}` : word;
      if (ctx.measureText(testLine).width > maxWidth && line) {
        ctx.fillText(line, x, y);
        line = word;
        y += lineHeight;
      } else {
        line = testLine;
      }
    }
    if (line) ctx.fillText(line, x, y);
  }

  function loadImage(url) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = reject;
      img.src = url;
    });
  }

  function loadVideoFrame(url) {
    return new Promise((resolve, reject) => {
      const video = document.createElement('video');
      video.muted = true;
      video.playsInline = true;
      video.preload = 'metadata';
      video.onloadeddata = () => resolve(video);
      video.onerror = reject;
      video.src = url;
    });
  }

  async function importProjectJson(file) {
    if (!file) return;
    try {
      const text = await file.text();
      const backup = JSON.parse(text);
      if (!backup?.project || !Array.isArray(backup.assets)) throw new Error('Formato no reconocido');
      const importedProject = normalizeProject(backup.project);
      importedProject.id = uid();
      importedProject.name = `${importedProject.name || 'Proyecto importado'} importado`;
      importedProject.updatedAt = new Date().toISOString();

      const idMap = new Map();
      for (const asset of backup.assets) {
        const newId = uid();
        idMap.set(asset.id, newId);
        const blob = dataUrlToBlob(asset.dataUrl);
        await idbPut(ASSET_STORE, { id: newId, name: asset.name, type: asset.type, size: asset.size, blob, createdAt: new Date().toISOString() });
      }
      importedProject.scenes = (importedProject.scenes || []).map((scene) => ({ ...scene, id: uid(), assetId: idMap.get(scene.assetId) || scene.assetId }));
      importedProject.musicAssetId = idMap.get(importedProject.musicAssetId) || null;

      revokeAllUrls();
      state.project = importedProject;
      state.selectedId = state.project.scenes[0]?.id || null;
      state.currentIndex = 0;
      state.isPlaying = false;
      dom.projectName.value = state.project.name;
      dom.musicVolume.value = state.project.musicVolume ?? 0.35;
      dom.musicPlayer.volume = Number(dom.musicVolume.value);
      dom.volumeReadout.textContent = `${Math.round(dom.musicPlayer.volume * 100)}%`;
      applySkin(state.project.skin, false);
      await loadMusicUrl();
      await saveProject(true);
      renderAll();
      toast('Proyecto importado correctamente.');
    } catch (error) {
      showError(error);
      toast('No se pudo importar el proyecto JSON.');
    }
  }

  function slugify(value) {
    return (value || 'proyecto')
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'proyecto';
  }

  function escapeHtml(value) {
    return String(value ?? '').replace(/[&<>"']/g, (char) => ({
      '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#039;',
    })[char]);
  }

  function toast(message) {
    dom.toast.textContent = message;
    dom.toast.classList.add('show');
    clearTimeout(toast.timer);
    toast.timer = setTimeout(() => dom.toast.classList.remove('show'), 3400);
  }

  function showError(error) {
    console.error(error);
    dom.projectStatus.textContent = 'Error';
    if (error?.message) toast(`Error: ${error.message}`);
  }

  function openExportModal() {
    renderMeta();
    dom.exportModal.hidden = false;
    dom.closeExportModalBtn.focus();
  }

  function closeExportModal() {
    if (dom.exportModal.hidden) return;
    dom.exportModal.hidden = true;
    dom.exportProjectBtn.focus();
  }

  function initQuickGuide() {
    if (!dom.quickGuide) return;
    if (localStorage.getItem(GUIDE_DISMISSED_KEY) === '1') {
      dom.quickGuide.classList.add('is-dismissed');
    }
  }

  function dismissQuickGuide() {
    if (!dom.quickGuide) return;
    dom.quickGuide.classList.add('is-dismissed');
    localStorage.setItem(GUIDE_DISMISSED_KEY, '1');
    toast('Guía rápida oculta. Puedes seguir usando Importar, Línea de tiempo y Exportar.');
  }

  function updateDragOverlayCopy(event) {
    if (!dom.dragOverlayTitle || !dom.dragOverlayText) return;
    const items = Array.from(event?.dataTransfer?.items || []);
    const fileCount = items.filter((item) => item.kind === 'file').length;
    if (fileCount > 1) {
      dom.dragOverlayTitle.textContent = `Suelta ${fileCount} archivos aquí`;
      dom.dragOverlayText.textContent = 'Las fotos y vídeos compatibles se añadirán automáticamente a la línea de tiempo.';
    } else {
      dom.dragOverlayTitle.textContent = 'Suelta aquí tus fotos y vídeos';
      dom.dragOverlayText.textContent = 'Se añadirán automáticamente a la línea de tiempo.';
    }
  }

  function openMediaPicker() {
    dom.mediaInput.click();
  }

  function bindEvents() {
    dom.addMediaBtn.addEventListener('click', openMediaPicker);
    dom.addMusicBtn.addEventListener('click', () => dom.musicInput.click());
    dom.importProjectBtn.addEventListener('click', () => dom.projectImportInput.click());
    dom.dismissGuideBtn?.addEventListener('click', dismissQuickGuide);
    dom.dropCoachBtn?.addEventListener('click', openMediaPicker);
    dom.dropCoach?.addEventListener('click', (event) => { if (event.target === dom.dropCoachBtn) return; openMediaPicker(); });
    dom.dropCoach?.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        openMediaPicker();
      }
    });
    dom.mediaInput.addEventListener('change', (event) => importMedia(event.target.files).catch(showError).finally(() => { event.target.value = ''; }));
    dom.musicInput.addEventListener('change', (event) => importMusic(event.target.files[0]).catch(showError).finally(() => { event.target.value = ''; }));
    dom.projectImportInput.addEventListener('change', (event) => importProjectJson(event.target.files[0]).finally(() => { event.target.value = ''; }));

    dom.dropZone.addEventListener('click', (event) => {
      if (event.target === dom.addMediaBtn) return;
      dom.mediaInput.click();
    });
    dom.dropZone.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault();
        dom.mediaInput.click();
      }
    });
    ['dragenter', 'dragover'].forEach((name) => dom.dropZone.addEventListener(name, (event) => {
      event.preventDefault();
      event.stopPropagation();
      dom.dropZone.classList.add('drag-over');
    }));
    ['dragleave', 'drop'].forEach((name) => dom.dropZone.addEventListener(name, () => dom.dropZone.classList.remove('drag-over')));
    dom.dropZone.addEventListener('drop', (event) => {
      event.preventDefault();
      event.stopPropagation();
      importMedia(event.dataTransfer.files).catch(showError);
      hideGlobalDragOverlay();
    });

    document.addEventListener('dragenter', (event) => {
      if (!hasFileDrag(event)) return;
      event.preventDefault();
      state.dragDepth += 1;
      updateDragOverlayCopy(event);
      dom.dragOverlay.classList.add('show');
      dom.dragOverlay.setAttribute('aria-hidden', 'false');
    });
    document.addEventListener('dragover', (event) => {
      if (!hasFileDrag(event)) return;
      event.preventDefault();
      updateDragOverlayCopy(event);
      event.dataTransfer.dropEffect = 'copy';
    });
    document.addEventListener('dragleave', () => {
      state.dragDepth = Math.max(0, state.dragDepth - 1);
      if (!state.dragDepth) hideGlobalDragOverlay();
    });
    document.addEventListener('drop', (event) => {
      if (!hasFileDrag(event)) return;
      event.preventDefault();
      importMedia(event.dataTransfer.files).catch(showError);
      hideGlobalDragOverlay();
    });

    dom.projectName.addEventListener('input', () => {
      state.project.name = dom.projectName.value;
      scheduleSave();
    });
    dom.musicVolume.addEventListener('input', () => {
      const volume = Number(dom.musicVolume.value);
      dom.musicPlayer.volume = volume;
      dom.volumeReadout.textContent = `${Math.round(volume * 100)}%`;
      state.project.musicVolume = volume;
      scheduleSave();
    });
    dom.skinSelect.addEventListener('change', () => applySkin(dom.skinSelect.value));
    $$('.skin-chip').forEach((button) => button.addEventListener('click', () => applySkin(button.dataset.skin)));

    dom.saveProjectBtn.addEventListener('click', () => saveProject(false).catch(showError));
    dom.exportProjectBtn.addEventListener('click', openExportModal);
    dom.closeExportModalBtn.addEventListener('click', closeExportModal);
    dom.exportModal.addEventListener('click', (event) => { if (event.target === dom.exportModal) closeExportModal(); });
    dom.exportFullJsonBtn.addEventListener('click', () => exportFullJson().catch(showError));
    dom.exportLiteJsonBtn.addEventListener('click', () => exportLiteJson().catch(showError));
    dom.exportZipBtn.addEventListener('click', () => exportZipPackage().catch(showError));
    dom.exportHtmlBtn.addEventListener('click', () => exportStandaloneHtml().catch(showError));
    dom.exportCsvBtn.addEventListener('click', () => exportCsv().catch(showError));
    dom.exportTxtBtn.addEventListener('click', () => exportTxt().catch(showError));
    dom.exportMarkdownBtn.addEventListener('click', () => exportMarkdown().catch(showError));
    dom.exportSrtBtn.addEventListener('click', () => exportSrt().catch(showError));
    dom.exportVttBtn.addEventListener('click', () => exportVtt().catch(showError));
    dom.exportPngBtn.addEventListener('click', () => exportCurrentPng().catch(showError));
    dom.exportJpgBtn.addEventListener('click', () => exportCurrentJpg().catch(showError));
    dom.exportWebpBtn.addEventListener('click', () => exportCurrentWebp().catch(showError));
    dom.exportSvgBtn.addEventListener('click', () => exportSvgPoster().catch(showError));
    dom.exportWebmBtn.addEventListener('click', () => exportWebm().catch(showError));
    dom.exportAutoVideoBtn.addEventListener('click', () => exportAutoVideo().catch(showError));
    dom.exportMp4Btn.addEventListener('click', () => exportMp4().catch(showError));
    dom.newProjectBtn.addEventListener('click', () => newProject().catch(showError));
    dom.clearMusicBtn.addEventListener('click', () => clearMusic().catch(showError));
    dom.cleanupAssetsBtn.addEventListener('click', () => cleanupUnusedAssets().catch(showError));
    dom.clearTimelineBtn.addEventListener('click', () => clearTimeline().catch(showError));
    dom.shuffleBtn.addEventListener('click', shuffleScenes);

    dom.prevBtn.addEventListener('click', prevScene);
    dom.nextBtn.addEventListener('click', () => nextScene(state.isPlaying));
    dom.playBtn.addEventListener('click', () => play().catch(showError));
    dom.presentBtn.addEventListener('click', () => present().catch(showError));
    dom.fullscreenBtn.addEventListener('click', () => {
      if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
      document.body.classList.add('presentation-mode');
    });
    document.addEventListener('fullscreenchange', exitPresentationIfNeeded);

    dom.sceneTitle.addEventListener('input', () => updateSelectedScene({ title: dom.sceneTitle.value }));
    dom.sceneSubtitle.addEventListener('input', () => updateSelectedScene({ subtitle: dom.sceneSubtitle.value }));
    dom.sceneDuration.addEventListener('input', () => {
      dom.durationReadout.textContent = `${dom.sceneDuration.value}s`;
      updateSelectedScene({ duration: Number(dom.sceneDuration.value) });
    });
    dom.sceneTransition.addEventListener('change', () => updateSelectedScene({ transition: dom.sceneTransition.value }));
    dom.sceneFit.addEventListener('change', () => updateSelectedScene({ fit: dom.sceneFit.value }));
    dom.sceneKenburns.addEventListener('change', () => updateSelectedScene({ kenburns: dom.sceneKenburns.checked }));
    dom.moveSceneUpBtn.addEventListener('click', () => { const scene = selectedScene(); if (scene) moveScene(scene.id, -1); });
    dom.moveSceneDownBtn.addEventListener('click', () => { const scene = selectedScene(); if (scene) moveScene(scene.id, 1); });
    dom.duplicateSceneBtn.addEventListener('click', () => duplicateScene().catch(showError));
    dom.deleteSceneBtn.addEventListener('click', () => {
      const scene = selectedScene();
      if (scene) deleteScene(scene.id).catch(showError);
    });

    document.addEventListener('keydown', (event) => {
      const editing = ['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement?.tagName);
      if (event.key === 'Escape') {
        closeExportModal();
        document.body.classList.remove('presentation-mode');
        return;
      }
      if (editing || !dom.exportModal.hidden) return;
      if (event.key === ' ') {
        event.preventDefault();
        play().catch(showError);
      }
      if (event.key === 'ArrowRight') nextScene(state.isPlaying);
      if (event.key === 'ArrowLeft') prevScene();
      if (event.key.toLowerCase() === 'f') dom.fullscreenBtn.click();
    });
  }

  function hasFileDrag(event) {
    return Array.from(event.dataTransfer?.types || []).includes('Files');
  }

  function hideGlobalDragOverlay() {
    state.dragDepth = 0;
    dom.dragOverlay.classList.remove('show');
    dom.dragOverlay.setAttribute('aria-hidden', 'true');
  }

  async function registerServiceWorker() {
    if (!('serviceWorker' in navigator)) return;
    try {
      await navigator.serviceWorker.register('./sw.js');
    } catch (error) {
      console.info('Service worker no registrado:', error);
    }
  }

  async function init() {
    state.db = await openDb();
    bindEvents();
    initQuickGuide();
    await loadInitialProject();
    await saveProject(true);
    registerServiceWorker();
  }

  window.addEventListener('beforeunload', () => {
    clearTimeout(state.timer);
    clearTimeout(state.saveTimer);
    for (const node of document.querySelectorAll('video, audio')) {
      try { node.pause(); } catch {}
    }
  });

  init().catch((error) => {
    showError(error);
    toast('No se pudo iniciar FotoCinema 404. Revisa permisos del navegador.');
  });
})();
