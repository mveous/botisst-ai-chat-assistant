/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/ai/images/ImageStudio.jsx"
/*!***************************************!*\
  !*** ./src/ai/images/ImageStudio.jsx ***!
  \***************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ ImageStudio)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _shared_api__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../shared/api */ "./src/ai/shared/api.js");
/* harmony import */ var _shared_markdown__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../shared/markdown */ "./src/ai/shared/markdown.jsx");
/* harmony import */ var _shared_ui__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../shared/ui */ "./src/ai/shared/ui.jsx");
/* harmony import */ var _imageTools__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./imageTools */ "./src/ai/images/imageTools.js");







function ImageStudio() {
  const {
    loading,
    data: boot,
    error,
    reload
  } = (0,_shared_ui__WEBPACK_IMPORTED_MODULE_5__.useBootstrap)();
  if (loading) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "baca-ai-root",
      style: {
        padding: 24
      }
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Skeleton, {
      lines: 6
    }));
  }
  if (error || !boot) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "baca-ai-root",
      style: {
        padding: 24
      }
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Notice, {
      type: "error"
    }, error || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Could not load the Image Generator.', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
      onClick: reload
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Retry', 'botisst-ai-chat-assistant')));
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Studio, {
    boot: boot
  });
}
const downloadUrl = async (url, name) => {
  const res = await fetch(url);
  const blob = await res.blob();
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = name;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
};
function Studio({
  boot
}) {
  const [notify, toasts] = (0,_shared_ui__WEBPACK_IMPORTED_MODULE_5__.useToasts)();
  const init = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => (0,_shared_ui__WEBPACK_IMPORTED_MODULE_5__.pickDefaults)(boot, 'image'), [boot]);
  const textInit = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => (0,_shared_ui__WEBPACK_IMPORTED_MODULE_5__.pickDefaults)(boot, 'text'), [boot]);
  const [sel, setSel] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(init);
  const [prompt, setPrompt] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [negative, setNegative] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [style, setStyle] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [styles, setStyles] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const [ratio, setRatio] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [quality, setQuality] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [format, setFormat] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [count, setCount] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(1);
  const [transparent, setTransparent] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [seed, setSeed] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [refs, setRefs] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const [busy, setBusy] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [enhancing, setEnhancing] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [error, setError] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [results, setResults] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const [pending, setPending] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(0);
  const [history, setHistory] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({
    items: [],
    total: 0,
    pages: 0,
    loading: true
  });
  const [filters, setFilters] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({
    search: '',
    provider: '',
    model: '',
    from: '',
    to: '',
    favorite: false,
    saved: false
  });
  const [page, setPage] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(1);
  const [view, setView] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [saving, setSaving] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [editing, setEditing] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [delItem, setDelItem] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [styleEditor, setStyleEditor] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const abortRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);
  const refInput = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)();
  const meta = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => (boot.models[sel.provider] || []).find(m => m.id === sel.model), [boot, sel]);
  const caps = meta?.image_caps;

  // Reset model-specific options when the model changes.
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!caps) {
      return;
    }
    setRatio(r => caps.aspect_ratios.includes(r) ? r : caps.aspect_ratios[0]);
    setQuality(q => caps.qualities.includes(q) ? q : caps.qualities[0] || '');
    setFormat(f => caps.formats.includes(f) ? f : caps.formats[0]);
    setCount(c => Math.min(c, caps.max_n, boot.limits.max_images));
    if (!caps.transparent) {
      setTransparent(false);
    }
    if (!caps.edit) {
      setRefs([]);
    }
  }, [caps, boot.limits.max_images]);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/images/styles').then(setStyles).catch(() => {});
  }, []);
  const loadHistory = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(async () => {
    try {
      const r = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/images/history', {
        query: {
          ...filters,
          favorite: filters.favorite ? 1 : '',
          saved: filters.saved ? 1 : '',
          page,
          per_page: 24
        }
      });
      setHistory({
        ...r,
        loading: false
      });
    } catch (e) {
      setHistory(h => ({
        ...h,
        loading: false
      }));
      notify(e.message, 'error');
    }
  }, [filters, page, notify]);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const t = setTimeout(loadHistory, 250);
    return () => clearTimeout(t);
  }, [loadHistory]);
  const generate = async override => {
    const body = override || {
      provider: sel.provider,
      model: sel.model,
      prompt,
      negative_prompt: negative,
      style,
      aspect_ratio: ratio,
      quality,
      format,
      n: count,
      transparent,
      seed: seed === '' ? undefined : Number(seed),
      images: refs.map(r => r.data)
    };
    if (!body.prompt.trim()) {
      return;
    }
    setBusy(true);
    setError(null);
    setPending(body.n || 1);
    const controller = new AbortController();
    abortRef.current = controller;
    try {
      const r = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/images/generate', {
        method: 'POST',
        data: body,
        signal: controller.signal
      });
      setResults(list => [...r.items, ...list]);
      setPage(1);
      loadHistory();
      notify((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Image generated.', 'botisst-ai-chat-assistant'));
      return r;
    } catch (e) {
      if (e.name === 'AbortError') {
        setError({
          message: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generation cancelled. The provider may still complete and bill the request.', 'botisst-ai-chat-assistant'),
          retry: true,
          type: 'warning'
        });
      } else {
        setError({
          message: e.message,
          retry: true
        });
      }
    } finally {
      setBusy(false);
      setPending(0);
      abortRef.current = null;
    }
  };
  const enhance = async () => {
    setEnhancing(true);
    try {
      const r = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/images/enhance', {
        method: 'POST',
        data: {
          prompt,
          provider: textInit.provider,
          model: textInit.model
        }
      });
      setPrompt(r.prompt);
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setEnhancing(false);
    }
  };
  const addRefs = async files => {
    for (const f of Array.from(files)) {
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(f.type)) {
        notify((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reference images must be PNG, JPEG or WebP.', 'botisst-ai-chat-assistant'), 'error');
        continue;
      }
      if (f.size > boot.limits.max_upload * 1024 * 1024) {
        notify(`${f.name}: ${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('too large.', 'botisst-ai-chat-assistant')}`, 'error');
        continue;
      }
      setRefs(r => [...r, {
        name: f.name,
        data: '',
        preview: URL.createObjectURL(f),
        file: f
      }].slice(0, 4));
      const data = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.fileToBase64)(f);
      setRefs(r => r.map(x => x.file === f ? {
        ...x,
        data
      } : x));
    }
  };
  const toggleFav = async item => {
    try {
      await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)(`ai/images/${item.id}/favorite`, {
        method: 'POST',
        data: {
          favorite: !item.favorite
        }
      });
      const upd = list => list.map(i => i.id === item.id ? {
        ...i,
        favorite: !i.favorite
      } : i);
      setResults(upd);
      setHistory(h => ({
        ...h,
        items: upd(h.items)
      }));
      setView(v => v && v.id === item.id ? {
        ...v,
        favorite: !v.favorite
      } : v);
    } catch (e) {
      notify(e.message, 'error');
    }
  };
  const removeItem = async item => {
    await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)(`ai/images/${item.id}`, {
      method: 'DELETE'
    });
    setResults(l => l.filter(i => i.id !== item.id));
    setView(null);
    setDelItem(null);
    loadHistory();
    notify(item.attachment_id ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('History entry deleted. The Media Library image was kept.', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Image deleted.', 'botisst-ai-chat-assistant'));
  };
  const reuse = item => {
    setPrompt(item.prompt);
    setNegative(item.negative_prompt || '');
    setStyle(item.style || '');
    setSel({
      provider: item.provider,
      model: item.model
    });
    if (item.params?.aspect_ratio) {
      setTimeout(() => setRatio(item.params.aspect_ratio), 0);
    }
    setView(null);
    window.scrollTo({
      top: 0
    });
  };
  const regenerate = item => generate({
    provider: item.provider,
    model: item.model,
    prompt: item.prompt,
    negative_prompt: item.negative_prompt,
    style: item.style,
    aspect_ratio: item.params?.aspect_ratio,
    quality: item.params?.quality,
    format: item.params?.format,
    n: 1,
    transparent: item.params?.transparent
  }).then(() => setView(null));
  const card = item => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-card",
    key: item.id
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    className: "baca-card__open",
    onClick: () => setView(item),
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('View image details', 'botisst-ai-chat-assistant')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    className: "baca-card__img",
    src: item.url,
    alt: item.prompt,
    loading: "lazy"
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    className: "baca-card__fav",
    icon: item.favorite ? 'star-filled' : 'star-empty',
    label: item.favorite ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Remove favorite', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Add to favorites', 'botisst-ai-chat-assistant'),
    onClick: () => toggleFav(item),
    active: item.favorite
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-card__body",
    title: item.prompt
  }, item.width, "\xD7", item.height, " \xB7 ", item.model, item.attachment_id > 0 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, " \xB7 ", (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-badge"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('In library', 'botisst-ai-chat-assistant')))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-card__actions"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "admin-media",
    label: item.attachment_id ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Already in Media Library', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Save to Media Library', 'botisst-ai-chat-assistant'),
    disabled: item.attachment_id > 0,
    onClick: () => setSaving(item)
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "download",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Download', 'botisst-ai-chat-assistant'),
    onClick: () => downloadUrl(item.url, `botisst-${item.id}.${item.mime.split('/')[1] === 'jpeg' ? 'jpg' : item.mime.split('/')[1]}`)
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "admin-links",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Copy image URL', 'botisst-ai-chat-assistant'),
    onClick: async () => notify((await (0,_shared_markdown__WEBPACK_IMPORTED_MODULE_4__.copyText)(item.url)) ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('URL copied.', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Could not copy.', 'botisst-ai-chat-assistant'), 'success')
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "edit",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit image', 'botisst-ai-chat-assistant'),
    onClick: () => setEditing(item)
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "update",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Regenerate', 'botisst-ai-chat-assistant'),
    disabled: busy,
    onClick: () => regenerate(item)
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "trash",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Delete from history', 'botisst-ai-chat-assistant'),
    onClick: () => setDelItem(item)
  })));
  const noModel = !sel.model || !caps;
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-ai-root"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-appbar"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h1", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-format-image",
    "aria-hidden": "true"
  }), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('AI Image Generator', 'botisst-ai-chat-assistant'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-img"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("aside", {
    className: "baca-side baca-img__side",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Image settings', 'botisst-ai-chat-assistant')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.TextArea, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Prompt', 'botisst-ai-chat-assistant'),
    rows: 4,
    value: prompt,
    onChange: setPrompt,
    placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Describe the image you want to create…', 'botisst-ai-chat-assistant')
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      display: 'flex',
      gap: 6,
      flexWrap: 'wrap'
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    icon: "lightbulb",
    busy: enhancing,
    disabled: !prompt.trim() || !textInit.model,
    onClick: enhance,
    title: textInit.model ? '' : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Needs a configured text model', 'botisst-ai-chat-assistant')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Enhance prompt', 'botisst-ai-chat-assistant'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      marginTop: 10
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.TextInput, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Exclude (optional)', 'botisst-ai-chat-assistant'),
    value: negative,
    onChange: setNegative,
    help: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Added to the prompt as “Avoid: …”. These models have no native negative-prompt field.', 'botisst-ai-chat-assistant')
  }))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.ModelPicker, {
    boot: boot,
    kind: "image",
    provider: sel.provider,
    model: sel.model,
    onChange: setSel
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-field__row",
    style: {
      marginBottom: 6
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h2", {
    className: "baca-panel-title",
    style: {
      margin: 0
    }
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Style', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    onClick: () => setStyleEditor(true)
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit presets', 'botisst-ai-chat-assistant'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-styles",
    role: "group",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Style presets', 'botisst-ai-chat-assistant')
  }, styles.map(s => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    key: s.id,
    type: "button",
    className: "baca-style",
    "aria-pressed": style === s.id,
    title: s.suffix,
    onClick: () => setStyle(style === s.id ? '' : s.id)
  }, s.label))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Styles add descriptive wording to your prompt; they are not native model modes.', 'botisst-ai-chat-assistant'))), caps && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Select, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Aspect ratio', 'botisst-ai-chat-assistant'),
    value: ratio,
    onChange: setRatio,
    options: caps.aspect_ratios.map(r => ({
      value: r,
      label: r
    }))
  }), caps.qualities.length > 0 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Select, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Quality', 'botisst-ai-chat-assistant'),
    value: quality,
    onChange: setQuality,
    options: caps.qualities.map(q => ({
      value: q,
      label: q
    }))
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Select, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Number of images', 'botisst-ai-chat-assistant'),
    value: String(count),
    onChange: v => setCount(Number(v)),
    options: Array.from({
      length: Math.min(caps.max_n, boot.limits.max_images)
    }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1)
    }))
  }), caps.formats.length > 1 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Select, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Output format', 'botisst-ai-chat-assistant'),
    value: format,
    onChange: setFormat,
    options: caps.formats.map(f => ({
      value: f,
      label: f.replace('image/', '').toUpperCase()
    }))
  }), caps.transparent && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Toggle, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Transparent background', 'botisst-ai-chat-assistant'),
    checked: transparent,
    onChange: setTransparent
  }), caps.seed && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.TextInput, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Seed (optional)', 'botisst-ai-chat-assistant'),
    type: "number",
    value: seed,
    onChange: setSeed
  })), caps?.edit && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h2", {
    className: "baca-panel-title"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reference images', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    ref: refInput,
    type: "file",
    hidden: true,
    multiple: true,
    accept: "image/png,image/jpeg,image/webp",
    onChange: e => {
      addRefs(e.target.files);
      e.target.value = '';
    }
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      display: 'flex',
      gap: 6,
      flexWrap: 'wrap'
    }
  }, refs.map((r, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    key: i,
    className: "baca-chip"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    src: r.preview,
    alt: ""
  }), r.name, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Remove reference image', 'botisst-ai-chat-assistant'),
    onClick: () => setRefs(refs.filter((_, j) => j !== i))
  }, "\xD7")))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    icon: "plus",
    onClick: () => refInput.current?.click(),
    disabled: refs.length >= 4
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Add reference image', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reference images guide the result (image-to-image).', 'botisst-ai-chat-assistant'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-section"
  }, busy ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    style: {
      width: '100%'
    },
    onClick: () => abortRef.current?.abort()
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'botisst-ai-chat-assistant')) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    variant: "primary",
    style: {
      width: '100%'
    },
    icon: "images-alt2",
    disabled: noModel || !prompt.trim() || refs.some(r => !r.data),
    onClick: () => generate()
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generate', 'botisst-ai-chat-assistant')))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("main", {
    className: "baca-img__main"
  }, error && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Notice, {
    type: error.type || 'error',
    onDismiss: () => setError(null)
  }, error.message, " ", error.retry && !busy && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    onClick: () => generate()
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Retry', 'botisst-ai-chat-assistant'))), !boot.providers.some(p => p.configured) && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Notice, {
    type: "warning"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Add an API key to generate images.', 'botisst-ai-chat-assistant'), " ", (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
    href: window.baca_ai.providers_url
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Open AI Providers', 'botisst-ai-chat-assistant'))), boot.providers.some(p => p.configured) && !Object.values(boot.models).flat().some(m => m.image) && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Notice, {
    type: "warning"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('None of your configured providers offer an image model for this API key.', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h2", {
    className: "baca-panel-title"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Results', 'botisst-ai-chat-assistant')), !results.length && !pending && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.EmptyState, {
    icon: "format-image",
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Your images appear here', 'botisst-ai-chat-assistant')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Write a prompt, pick a style and press Generate.', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-grid baca-grid--results"
  }, pending > 0 && Array.from({
    length: pending
  }).map((_, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-card",
    key: 'p' + i,
    "aria-busy": "true"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-card__skeleton"
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-card__body"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generating…', 'botisst-ai-chat-assistant')))), results.map(card)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h2", {
    className: "baca-panel-title",
    style: {
      marginTop: 28
    }
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('History', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-filters"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    className: "baca-input",
    type: "search",
    placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Search prompts…', 'botisst-ai-chat-assistant'),
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Search prompts', 'botisst-ai-chat-assistant'),
    value: filters.search,
    onChange: e => {
      setPage(1);
      setFilters({
        ...filters,
        search: e.target.value
      });
    }
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("select", {
    className: "baca-input",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Filter by provider', 'botisst-ai-chat-assistant'),
    value: filters.provider,
    onChange: e => {
      setPage(1);
      setFilters({
        ...filters,
        provider: e.target.value,
        model: ''
      });
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("option", {
    value: ""
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('All providers', 'botisst-ai-chat-assistant')), boot.providers.map(p => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("option", {
    key: p.id,
    value: p.id
  }, p.label))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("select", {
    className: "baca-input",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Filter by model', 'botisst-ai-chat-assistant'),
    value: filters.model,
    onChange: e => {
      setPage(1);
      setFilters({
        ...filters,
        model: e.target.value
      });
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("option", {
    value: ""
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('All models', 'botisst-ai-chat-assistant')), Object.values(boot.models).flat().filter(m => m.image && (!filters.provider || m.provider === filters.provider)).map(m => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("option", {
    key: m.provider + m.id,
    value: m.id
  }, m.name || m.id))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    className: "baca-input",
    type: "date",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('From date', 'botisst-ai-chat-assistant'),
    value: filters.from,
    onChange: e => {
      setPage(1);
      setFilters({
        ...filters,
        from: e.target.value
      });
    }
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    className: "baca-input",
    type: "date",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('To date', 'botisst-ai-chat-assistant'),
    value: filters.to,
    onChange: e => {
      setPage(1);
      setFilters({
        ...filters,
        to: e.target.value
      });
    }
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("label", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    type: "checkbox",
    checked: filters.favorite,
    onChange: e => {
      setPage(1);
      setFilters({
        ...filters,
        favorite: e.target.checked
      });
    }
  }), " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Favorites', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("label", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    type: "checkbox",
    checked: filters.saved,
    onChange: e => {
      setPage(1);
      setFilters({
        ...filters,
        saved: e.target.checked
      });
    }
  }), " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Saved to library', 'botisst-ai-chat-assistant'))), history.loading && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Skeleton, {
    lines: 4,
    height: 60
  }), !history.loading && !history.items.length && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.EmptyState, {
    icon: "images-alt2",
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No images yet', 'botisst-ai-chat-assistant')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generated images are listed here so you can reuse, favorite or save them.', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-grid"
  }, history.items.map(card)), history.pages > 1 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      display: 'flex',
      justifyContent: 'center',
      gap: 8,
      marginTop: 16,
      alignItems: 'center'
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    disabled: page <= 1,
    onClick: () => setPage(page - 1)
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Previous', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", null, page, " / ", history.pages), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    disabled: page >= history.pages,
    onClick: () => setPage(page + 1)
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Next', 'botisst-ai-chat-assistant'))))), view && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Modal, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Image details', 'botisst-ai-chat-assistant'),
    wide: true,
    onClose: () => setView(null)
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-viewer"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    src: view.url,
    alt: view.prompt
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dl", {
    className: "baca-stats"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Model', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, view.provider, " / ", view.model)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Dimensions', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, view.width, "\xD7", view.height)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generation time', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, (0,_shared_ui__WEBPACK_IMPORTED_MODULE_5__.fmtMs)(view.duration_ms))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Estimated cost', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, (0,_shared_ui__WEBPACK_IMPORTED_MODULE_5__.fmtCost)(view.cost))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Created', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, new Date(view.created_at).toLocaleString()))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h3", {
    style: {
      fontSize: 13
    }
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Prompt', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    style: {
      whiteSpace: 'pre-wrap'
    }
  }, view.prompt), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      display: 'flex',
      gap: 6,
      flexWrap: 'wrap'
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    onClick: () => reuse(view)
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reuse prompt', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    onClick: () => regenerate(view),
    disabled: busy
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Regenerate', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    onClick: () => {
      setEditing(view);
      setView(null);
    }
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    variant: "primary",
    disabled: view.attachment_id > 0,
    onClick: () => {
      setSaving(view);
      setView(null);
    }
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Save to Media Library', 'botisst-ai-chat-assistant')), view.attachment_id > 0 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
    className: "baca-btn baca-btn-sm",
    href: `${window.baca_ai.admin_url}post.php?post=${view.attachment_id}&action=edit`
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Open attachment', 'botisst-ai-chat-assistant')))))), saving && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(SaveDialog, {
    item: saving,
    textInit: textInit,
    notify: notify,
    onClose: () => setSaving(null),
    onSaved: r => {
      const upd = l => l.map(i => i.id === saving.id ? {
        ...i,
        attachment_id: r.attachment_id,
        url: r.url
      } : i);
      setResults(upd);
      setHistory(h => ({
        ...h,
        items: upd(h.items)
      }));
      setSaving(null);
    }
  }), editing && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(EditDialog, {
    item: editing,
    caps: caps,
    sel: sel,
    onClose: () => setEditing(null),
    onDone: items => {
      setResults(l => [...items, ...l]);
      setEditing(null);
      loadHistory();
      notify((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edited image created.', 'botisst-ai-chat-assistant'));
    }
  }), delItem && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Confirm, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Delete from history?', 'botisst-ai-chat-assistant'),
    message: delItem.attachment_id ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('This removes the history entry only. The image stays in your Media Library.', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('This permanently deletes the generated image.', 'botisst-ai-chat-assistant'),
    confirmLabel: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Delete', 'botisst-ai-chat-assistant'),
    onCancel: () => setDelItem(null),
    onConfirm: () => removeItem(delItem)
  }), styleEditor && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(StyleEditor, {
    styles: styles,
    onClose: () => setStyleEditor(false),
    onSave: setStyles,
    notify: notify
  }), toasts);
}

/* ---------------------- Save to Media Library ---------------------- */

function SaveDialog({
  item,
  textInit,
  notify,
  onClose,
  onSaved
}) {
  const [f, setF] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({
    title: '',
    alt: '',
    caption: '',
    description: ''
  });
  const [ai, setAi] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [busy, setBusy] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const gen = async () => {
    setAi(true);
    try {
      const r = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)(`ai/images/${item.id}/describe`, {
        method: 'POST',
        data: {
          provider: textInit.provider,
          model: textInit.model
        }
      });
      setF(r.meta);
    } catch (e) {
      notify(e.message, 'error');
    } finally {
      setAi(false);
    }
  };
  const save = async () => {
    setBusy(true);
    try {
      const r = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)(`ai/images/${item.id}/save`, {
        method: 'POST',
        data: f
      });
      notify((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Saved to the Media Library.', 'botisst-ai-chat-assistant'));
      onSaved(r);
    } catch (e) {
      notify(e.message, 'error');
      setBusy(false);
    }
  };
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Modal, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Save to Media Library', 'botisst-ai-chat-assistant'),
    onClose: onClose,
    footer: (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
      onClick: onClose
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
      variant: "primary",
      busy: busy,
      onClick: save
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Save', 'botisst-ai-chat-assistant')))
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    icon: "admin-customizer",
    busy: ai,
    onClick: gen,
    disabled: !textInit.model
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generate title, alt text, caption & description with AI', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      marginTop: 12
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.TextInput, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Title', 'botisst-ai-chat-assistant'),
    value: f.title,
    onChange: v => setF({
      ...f,
      title: v
    })
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.TextInput, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Alt text', 'botisst-ai-chat-assistant'),
    value: f.alt,
    onChange: v => setF({
      ...f,
      alt: v
    })
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.TextInput, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Caption', 'botisst-ai-chat-assistant'),
    value: f.caption,
    onChange: v => setF({
      ...f,
      caption: v
    })
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.TextArea, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Description', 'botisst-ai-chat-assistant'),
    rows: 3,
    value: f.description,
    onChange: v => setF({
      ...f,
      description: v
    })
  })));
}

/* ------------------------------ Style editor ------------------------------ */

function StyleEditor({
  styles,
  onClose,
  onSave,
  notify
}) {
  const [list, setList] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(styles.map(s => ({
    ...s
  })));
  const save = async () => {
    try {
      onSave(await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/images/styles', {
        method: 'POST',
        data: {
          styles: list
        }
      }));
      onClose();
    } catch (e) {
      notify(e.message, 'error');
    }
  };
  const reset = async () => {
    onSave(await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/images/styles', {
      method: 'POST',
      data: {
        reset: true
      }
    }));
    onClose();
  };
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Modal, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit style presets', 'botisst-ai-chat-assistant'),
    wide: true,
    onClose: onClose,
    footer: (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
      onClick: reset
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reset to defaults', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
      variant: "primary",
      onClick: save
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Save', 'botisst-ai-chat-assistant')))
  }, list.map((s, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    key: i,
    style: {
      display: 'grid',
      gridTemplateColumns: '160px 1fr auto',
      gap: 6,
      marginBottom: 6
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    className: "baca-input",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Style name', 'botisst-ai-chat-assistant'),
    value: s.label,
    onChange: e => setList(list.map((x, j) => j === i ? {
      ...x,
      label: e.target.value,
      id: x.id || e.target.value.toLowerCase().replace(/\W+/g, '-')
    } : x))
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    className: "baca-input",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Prompt wording', 'botisst-ai-chat-assistant'),
    value: s.suffix,
    onChange: e => setList(list.map((x, j) => j === i ? {
      ...x,
      suffix: e.target.value
    } : x))
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "trash",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Remove style', 'botisst-ai-chat-assistant'),
    onClick: () => setList(list.filter((_, j) => j !== i))
  }))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    size: "sm",
    icon: "plus",
    onClick: () => setList([...list, {
      id: '',
      label: '',
      suffix: ''
    }])
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Add style', 'botisst-ai-chat-assistant')));
}

/* ------------------------------ Image editing ------------------------------ */

function EditDialog({
  item,
  caps,
  sel,
  onClose,
  onDone
}) {
  const modes = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => [{
    id: 'instruct',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit with instructions', 'botisst-ai-chat-assistant'),
    needs: 'edit',
    hint: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Describe the change, e.g. “make it night time”.', 'botisst-ai-chat-assistant')
  }, {
    id: 'variation',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Create variations', 'botisst-ai-chat-assistant'),
    needs: 'edit',
    hint: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generates a new take on this image.', 'botisst-ai-chat-assistant'),
    fixed: 'Create a variation of this image, keeping the same subject, style and composition but changing details.'
  }, {
    id: 'background',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Replace background', 'botisst-ai-chat-assistant'),
    needs: 'edit',
    hint: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Describe the new background.', 'botisst-ai-chat-assistant'),
    prefix: 'Keep the main subject exactly as is and replace the background with: '
  }, {
    id: 'remove-bg',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Remove background', 'botisst-ai-chat-assistant'),
    needs: 'transparent',
    hint: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Outputs the subject on a transparent background.', 'botisst-ai-chat-assistant'),
    fixed: 'Remove the background completely. Keep the main subject unchanged on a fully transparent background.'
  }, {
    id: 'inpaint',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Inpaint (paint over an area)', 'botisst-ai-chat-assistant'),
    needs: 'mask',
    hint: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Paint the area to change, then describe what should appear there.', 'botisst-ai-chat-assistant')
  }, {
    id: 'outpaint',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Outpaint (extend the image)', 'botisst-ai-chat-assistant'),
    needs: 'mask',
    hint: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Extends the canvas and fills the new area.', 'botisst-ai-chat-assistant')
  }, {
    id: 'upscale',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Upscale', 'botisst-ai-chat-assistant'),
    needs: 'never',
    hint: ''
  }], []);
  const supported = m => m.needs === 'never' ? false : m.needs === 'edit' ? !!caps?.edit : m.needs === 'mask' ? !!caps?.mask : m.needs === 'transparent' ? !!(caps?.edit && caps?.transparent) : false;
  const first = modes.find(supported);
  const [mode, setMode] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(first?.id || 'instruct');
  const [text, setText] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [dir, setDir] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('right');
  const [amount, setAmount] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(0.5);
  const [busy, setBusy] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [err, setErr] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [img, setImg] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [brush, setBrush] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(40);
  const view = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)();
  const overlay = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)();
  const drawing = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(false);
  const m = modes.find(x => x.id === mode);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    (0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.loadImage)(item.url + (item.url.includes('?') ? '&' : '?') + 'cb=' + Date.now()).then(setImg).catch(e => setErr(e.message));
  }, [item.url]);

  // Prepare the inpaint painting surface.
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (mode !== 'inpaint' || !img || !view.current) {
      return;
    }
    const {
      w,
      h
    } = (0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.fitSize)(img.naturalWidth, img.naturalHeight, 768);
    view.current.width = w;
    view.current.height = h;
    view.current.getContext('2d').drawImage(img, 0, 0, w, h);
    overlay.current = document.createElement('canvas');
    overlay.current.width = w;
    overlay.current.height = h;
  }, [mode, img]);
  const paint = e => {
    if (!drawing.current || !overlay.current) {
      return;
    }
    const rect = view.current.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width * view.current.width;
    const y = (e.clientY - rect.top) / rect.height * view.current.height;
    [overlay.current.getContext('2d'), view.current.getContext('2d')].forEach((ctx, i) => {
      ctx.fillStyle = i === 0 ? '#000' : 'rgba(99,102,241,0.55)';
      ctx.beginPath();
      ctx.arc(x, y, brush / 2, 0, Math.PI * 2);
      ctx.fill();
    });
  };
  const run = async () => {
    setBusy(true);
    setErr('');
    try {
      const base = {
        provider: sel.provider,
        model: sel.model,
        n: 1,
        style: ''
      };
      const pre = m.fixed || (m.prefix || '') + text;
      let body;
      if (mode === 'inpaint') {
        const {
          w,
          h
        } = {
          w: view.current.width,
          h: view.current.height
        };
        const original = (0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.imageToCanvas)(img, w, h);
        body = {
          ...base,
          prompt: text,
          images: [await (0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.canvasToBase64)(original)],
          mask: await (0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.canvasToBase64)((0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.overlayToMask)(overlay.current))
        };
      } else if (mode === 'outpaint') {
        const {
          image,
          mask
        } = (0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.buildOutpaint)(img, dir, amount);
        body = {
          ...base,
          prompt: `Extend the image naturally into the transparent area. ${text}`,
          images: [await (0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.canvasToBase64)(image)],
          mask: await (0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.canvasToBase64)(mask)
        };
      } else {
        const {
          w,
          h
        } = (0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.fitSize)(img.naturalWidth, img.naturalHeight, 1024);
        body = {
          ...base,
          prompt: pre,
          images: [await (0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.canvasToBase64)((0,_imageTools__WEBPACK_IMPORTED_MODULE_6__.imageToCanvas)(img, w, h))],
          transparent: mode === 'remove-bg',
          format: mode === 'remove-bg' ? 'image/png' : undefined
        };
      }
      const r = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/images/generate', {
        method: 'POST',
        data: body
      });
      onDone(r.items);
    } catch (e) {
      setErr(e.message);
      setBusy(false);
    }
  };
  const needsText = !m.fixed && mode !== 'outpaint' ? true : false;
  const disabled = !supported(m) || !img || needsText && !text.trim();
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Modal, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit image', 'botisst-ai-chat-assistant'),
    wide: true,
    onClose: onClose,
    footer: (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
      onClick: onClose
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
      variant: "primary",
      busy: busy,
      disabled: disabled,
      onClick: run
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Apply', 'botisst-ai-chat-assistant')))
  }, !caps?.edit && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Notice, {
    type: "warning"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('The selected model does not support image editing. Choose an editing-capable model (for example gpt-image-1 or a Gemini image model) in the settings panel, then reopen this dialog.', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Select, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit type', 'botisst-ai-chat-assistant'),
    value: mode,
    onChange: setMode,
    options: modes.map(x => ({
      value: x.id,
      label: x.label + (supported(x) ? '' : ` — ${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('not supported by this model', 'botisst-ai-chat-assistant')}`),
      disabled: !supported(x)
    }))
  }), m.hint && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, m.hint), mode === 'inpaint' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("canvas", {
    ref: view,
    className: "baca-maskcanvas",
    onPointerDown: e => {
      drawing.current = true;
      e.currentTarget.setPointerCapture(e.pointerId);
      paint(e);
    },
    onPointerMove: paint,
    onPointerUp: () => {
      drawing.current = false;
    },
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Paint the area to change', 'botisst-ai-chat-assistant')
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-field",
    style: {
      marginTop: 8
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("label", {
    className: "baca-field__label",
    htmlFor: "baca-brush"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Brush size', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    id: "baca-brush",
    className: "baca-range",
    type: "range",
    min: 10,
    max: 120,
    value: brush,
    onChange: e => setBrush(Number(e.target.value))
  }))), mode === 'outpaint' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Select, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Direction', 'botisst-ai-chat-assistant'),
    value: dir,
    onChange: setDir,
    options: [['right', 'Right'], ['left', 'Left'], ['top', 'Top'], ['bottom', 'Bottom'], ['all', 'All sides']].map(([v, l]) => ({
      value: v,
      label: l
    }))
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Select, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Extend by', 'botisst-ai-chat-assistant'),
    value: String(amount),
    onChange: v => setAmount(Number(v)),
    options: [['0.25', '25%'], ['0.5', '50%'], ['1', '100%']].map(([v, l]) => ({
      value: v,
      label: l
    }))
  })), !m.fixed && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.TextArea, {
    label: mode === 'outpaint' ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('What should appear in the new area? (optional)', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Instructions', 'botisst-ai-chat-assistant'),
    rows: 3,
    value: text,
    onChange: setText
  }), err && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_5__.Notice, {
    type: "error"
  }, err));
}

/***/ },

/***/ "./src/ai/images/imageTools.js"
/*!*************************************!*\
  !*** ./src/ai/images/imageTools.js ***!
  \*************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   buildOutpaint: () => (/* binding */ buildOutpaint),
/* harmony export */   canvasToBase64: () => (/* binding */ canvasToBase64),
/* harmony export */   fitSize: () => (/* binding */ fitSize),
/* harmony export */   imageToCanvas: () => (/* binding */ imageToCanvas),
/* harmony export */   loadImage: () => (/* binding */ loadImage),
/* harmony export */   overlayToMask: () => (/* binding */ overlayToMask)
/* harmony export */ });
/**
 * Client-side canvas helpers for image editing (masks, outpainting).
 * Everything runs in the browser; only the final PNG/JPEG bytes are sent
 * to the server, which validates them again.
 */

const loadImage = src => new Promise((resolve, reject) => {
  const img = new window.Image();
  img.crossOrigin = 'anonymous';
  img.onload = () => resolve(img);
  img.onerror = () => reject(new Error('Could not load the image.'));
  img.src = src;
});
const canvasToBase64 = (canvas, type = 'image/png') => new Promise((resolve, reject) => {
  canvas.toBlob(blob => {
    if (!blob) {
      reject(new Error('Could not export the image.'));
      return;
    }
    const r = new window.FileReader();
    r.onload = () => resolve(String(r.result).split(',')[1]);
    r.onerror = reject;
    r.readAsDataURL(blob);
  }, type);
});

/** Scale so the longest side is at most `max` (providers cap edit sizes). */
function fitSize(w, h, max = 1024) {
  const s = Math.min(1, max / Math.max(w, h));
  return {
    w: Math.round(w * s),
    h: Math.round(h * s)
  };
}

/** Draw an image to a canvas at a given size. */
function imageToCanvas(img, w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  c.getContext('2d').drawImage(img, 0, 0, w, h);
  return c;
}

/**
 * Build an outpainting pair: an enlarged canvas with the original placed on
 * it (new area transparent) and a matching mask (transparent = generate).
 *
 * @param {HTMLImageElement} img       Source.
 * @param {string}           direction left|right|top|bottom|all.
 * @param {number}           amount    Extra fraction of the side (0.25 = +25%).
 */
function buildOutpaint(img, direction, amount) {
  const base = fitSize(img.naturalWidth, img.naturalHeight, 768);
  const addX = Math.round(base.w * amount);
  const addY = Math.round(base.h * amount);
  const left = direction === 'left' || direction === 'all' ? addX : 0;
  const right = direction === 'right' || direction === 'all' ? addX : 0;
  const top = direction === 'top' || direction === 'all' ? addY : 0;
  const bottom = direction === 'bottom' || direction === 'all' ? addY : 0;
  const w = base.w + left + right;
  const h = base.h + top + bottom;
  const image = document.createElement('canvas');
  image.width = w;
  image.height = h;
  image.getContext('2d').drawImage(img, left, top, base.w, base.h);
  const mask = document.createElement('canvas');
  mask.width = w;
  mask.height = h;
  const mctx = mask.getContext('2d');
  mctx.fillStyle = '#000';
  mctx.fillRect(left, top, base.w, base.h); // Opaque = keep.
  return {
    image,
    mask
  };
}

/**
 * Convert a painted overlay (opaque where the user painted) into an
 * OpenAI-style edit mask: painted area transparent, everything else opaque.
 */
function overlayToMask(overlay) {
  const mask = document.createElement('canvas');
  mask.width = overlay.width;
  mask.height = overlay.height;
  const ctx = mask.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, mask.width, mask.height);
  ctx.globalCompositeOperation = 'destination-out';
  ctx.drawImage(overlay, 0, 0);
  return mask;
}

/***/ },

/***/ "./src/ai/shared/api.js"
/*!******************************!*\
  !*** ./src/ai/shared/api.js ***!
  \******************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ApiError: () => (/* binding */ ApiError),
/* harmony export */   attachmentPayload: () => (/* binding */ attachmentPayload),
/* harmony export */   chat: () => (/* binding */ chat),
/* harmony export */   fileToBase64: () => (/* binding */ fileToBase64),
/* harmony export */   fileToText: () => (/* binding */ fileToText),
/* harmony export */   request: () => (/* binding */ request),
/* harmony export */   toAttachment: () => (/* binding */ toAttachment)
/* harmony export */ });
/**
 * REST + SSE client shared by every AI Toolkit module.
 * The nonce and REST root come from the localized `baca_ai` object.
 * API keys are never present in the browser.
 */
const boot = () => window.baca_ai || {};
class ApiError extends Error {
  constructor(message, code, status) {
    super(message);
    this.code = code || 'error';
    this.status = status || 0;
  }
}
const headers = (json = true) => {
  const h = {
    'X-WP-Nonce': boot().nonce
  };
  if (json) {
    h['Content-Type'] = 'application/json';
  }
  return h;
};
const toError = async res => {
  let data = {};
  try {
    data = await res.json();
  } catch (e) {
    // Non-JSON body (e.g. a security plugin or proxy page).
  }
  return new ApiError(data.message || `Request failed (${res.status}).`, data.code, res.status);
};

/**
 * JSON request to baca/v1/{path}.
 *
 * @param {string} path    Path, e.g. "ai/prompts".
 * @param {Object} options { method, data, query, signal }.
 */
async function request(path, {
  method = 'GET',
  data,
  query,
  signal
} = {}) {
  let url = boot().rest_url + path;
  if (query) {
    const qs = new URLSearchParams();
    Object.entries(query).forEach(([k, v]) => {
      if (v !== undefined && v !== null && v !== '') {
        qs.append(k, v);
      }
    });
    const s = qs.toString();
    if (s) {
      url += (url.includes('?') ? '&' : '?') + s;
    }
  }
  let res;
  try {
    // Some hosts / WAFs block PUT, PATCH and DELETE; WordPress honours the
    // method-override header on POST, so tunnel those verbs through POST.
    const tunnel = !['GET', 'POST'].includes(method);
    const h = headers(data !== undefined || tunnel);
    if (tunnel) {
      h['X-HTTP-Method-Override'] = method;
    }
    res = await fetch(url, {
      method: tunnel ? 'POST' : method,
      headers: h,
      body: data !== undefined ? JSON.stringify(data) : tunnel ? '{}' : undefined,
      credentials: 'same-origin',
      signal
    });
  } catch (e) {
    if (e.name === 'AbortError') {
      throw e;
    }
    throw new ApiError('Network error. Check your connection and try again.', 'network_error', 0);
  }
  if (!res.ok) {
    throw await toError(res);
  }
  return res.json();
}

/**
 * Chat request. If `body.stream` is true the response is consumed as
 * Server-Sent Events and handlers fire as data arrives; otherwise a single
 * JSON response resolves.
 *
 * @param {Object} body     Request body.
 * @param {Object} handlers { onMeta, onDelta, signal }.
 * @return {Promise<Object>} Final result ({ text, usage, cost, duration_ms, ... }).
 */
async function chat(body, {
  onMeta,
  onDelta,
  signal
} = {}) {
  if (!body.stream) {
    const out = await request('ai/chat', {
      method: 'POST',
      data: body,
      signal
    });
    onMeta?.(out);
    return out;
  }
  let res;
  try {
    res = await fetch(boot().rest_url + 'ai/chat', {
      method: 'POST',
      headers: {
        ...headers(),
        Accept: 'text/event-stream'
      },
      body: JSON.stringify(body),
      credentials: 'same-origin',
      signal
    });
  } catch (e) {
    if (e.name === 'AbortError') {
      throw e;
    }
    throw new ApiError('Network error. Check your connection and try again.', 'network_error', 0);
  }
  if (!res.ok) {
    throw await toError(res);
  }
  const type = res.headers.get('Content-Type') || '';
  if (!type.includes('text/event-stream')) {
    // A cache / security layer replaced the stream with a normal response.
    const data = await res.json().catch(() => ({}));
    if (data && data.text) {
      onMeta?.(data);
      onDelta?.(data.text);
      return data;
    }
    throw new ApiError(data.message || 'Streaming is not available on this server.', data.code || 'stream_unavailable', res.status);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  let result = null;
  let text = '';
  let meta = {};
  const dispatch = raw => {
    let event = 'message';
    let dataLine = '';
    raw.split('\n').forEach(line => {
      if (line.startsWith('event:')) {
        event = line.slice(6).trim();
      } else if (line.startsWith('data:')) {
        dataLine += line.slice(5).trim();
      }
    });
    if (!dataLine) {
      return;
    }
    let data;
    try {
      data = JSON.parse(dataLine);
    } catch (e) {
      return;
    }
    if (event === 'meta') {
      meta = data;
      onMeta?.(data);
    } else if (event === 'delta') {
      text += data.text;
      onDelta?.(data.text);
    } else if (event === 'done') {
      result = {
        ...meta,
        ...data
      };
    } else if (event === 'error') {
      throw new ApiError(data.message, data.code, 0);
    }
  };
  try {
    for (;;) {
      const {
        done,
        value
      } = await reader.read();
      if (done) {
        break;
      }
      buffer += decoder.decode(value, {
        stream: true
      });
      let idx;
      while ((idx = buffer.indexOf('\n\n')) !== -1) {
        dispatch(buffer.slice(0, idx));
        buffer = buffer.slice(idx + 2);
      }
    }
  } catch (e) {
    if (e.name === 'AbortError') {
      throw e;
    }
    if (e instanceof ApiError) {
      e.partial = text;
      throw e;
    }
    const err = new ApiError('The response stream was interrupted.', 'stream_interrupted', 0);
    err.partial = text;
    throw err;
  }
  if (!result) {
    const err = new ApiError('The response stream ended unexpectedly.', 'stream_interrupted', 0);
    err.partial = text;
    throw err;
  }
  return result;
}

/** Read a File as base64 (no data: prefix). */
const fileToBase64 = file => new Promise((resolve, reject) => {
  const r = new window.FileReader();
  r.onload = () => resolve(String(r.result).split(',')[1] || '');
  r.onerror = () => reject(new Error('Could not read file.'));
  r.readAsDataURL(file);
});
const fileToText = file => new Promise((resolve, reject) => {
  const r = new window.FileReader();
  r.onload = () => resolve(String(r.result));
  r.onerror = () => reject(new Error('Could not read file.'));
  r.readAsText(file);
});
const TEXT_EXT = ['txt', 'md', 'csv', 'json', 'html', 'xml', 'log', 'js', 'css', 'php', 'py', 'yml', 'yaml'];

/**
 * Convert a File to a chat attachment payload, validating type and size
 * client-side (the server validates again).
 */
async function toAttachment(file, maxMb = 8) {
  if (file.size > maxMb * 1024 * 1024) {
    throw new Error(`${file.name} is larger than ${maxMb} MB.`);
  }
  const ext = (file.name.split('.').pop() || '').toLowerCase();
  if (TEXT_EXT.includes(ext)) {
    return {
      type: 'text',
      name: file.name,
      text: await fileToText(file)
    };
  }
  if (['image/png', 'image/jpeg', 'image/webp', 'image/gif'].includes(file.type)) {
    return {
      type: 'image',
      name: file.name,
      mime: file.type,
      data: await fileToBase64(file),
      preview: URL.createObjectURL(file)
    };
  }
  if (file.type === 'application/pdf') {
    return {
      type: 'file',
      name: file.name,
      mime: file.type,
      data: await fileToBase64(file)
    };
  }
  throw new Error(`${file.name}: unsupported file type.`);
}

/** The payload form of an attachment (drops UI-only fields). */
const attachmentPayload = a => {
  if (a.type === 'text') {
    return {
      name: a.name,
      text: a.text
    };
  }
  return {
    name: a.name,
    data: a.data
  };
};

/***/ },

/***/ "./src/ai/shared/markdown.jsx"
/*!************************************!*\
  !*** ./src/ai/shared/markdown.jsx ***!
  \************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Markdown: () => (/* binding */ Markdown),
/* harmony export */   copyText: () => (/* binding */ copyText),
/* harmony export */   highlight: () => (/* binding */ highlight),
/* harmony export */   markdownToHtml: () => (/* binding */ markdownToHtml),
/* harmony export */   markdownToPlain: () => (/* binding */ markdownToPlain),
/* harmony export */   parseBlocks: () => (/* binding */ parseBlocks),
/* harmony export */   parseInline: () => (/* binding */ parseInline)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);

/**
 * Dependency-free, XSS-safe Markdown for AI output.
 *
 * AI responses are untrusted. This renderer never uses
 * dangerouslySetInnerHTML: it builds React elements from a small AST, only
 * allows http(s)/mailto links, and escapes everything else. A string/HTML
 * renderer (used by the Gutenberg Copilot to create blocks) escapes text
 * the same way.
 */



/* ------------------------------ Inline ------------------------------ */

const SAFE_URL = /^(https?:\/\/|mailto:)/i;
function parseInline(text) {
  const out = [];
  let rest = text;
  const rules = [{
    re: /^`([^`\n]+)`/,
    make: m => ({
      t: 'code',
      v: m[1]
    })
  }, {
    re: /^\*\*([^\n]+?)\*\*/,
    make: m => ({
      t: 'b',
      c: parseInline(m[1])
    })
  }, {
    re: /^__([^\n]+?)__/,
    make: m => ({
      t: 'b',
      c: parseInline(m[1])
    })
  }, {
    re: /^\*([^*\n]+?)\*/,
    make: m => ({
      t: 'i',
      c: parseInline(m[1])
    })
  }, {
    re: /^_([^_\n]+?)_(?!\w)/,
    make: m => ({
      t: 'i',
      c: parseInline(m[1])
    })
  }, {
    re: /^~~([^~\n]+?)~~/,
    make: m => ({
      t: 's',
      c: parseInline(m[1])
    })
  }, {
    re: /^\[([^\]\n]+)\]\(([^)\s]+)(?:\s+"[^"]*")?\)/,
    make: m => ({
      t: 'a',
      href: m[2],
      c: parseInline(m[1])
    })
  }, {
    re: /^(https?:\/\/[^\s<>)]+[^\s<>).,;:!?])/,
    make: m => ({
      t: 'a',
      href: m[1],
      c: [{
        t: 'text',
        v: m[1]
      }]
    })
  }];
  let buf = '';
  const flush = () => {
    if (buf) {
      out.push({
        t: 'text',
        v: buf
      });
      buf = '';
    }
  };
  while (rest.length) {
    if (rest[0] === '\\' && rest.length > 1) {
      buf += rest[1];
      rest = rest.slice(2);
      continue;
    }
    let matched = false;
    for (const rule of rules) {
      const m = rest.match(rule.re);
      if (m) {
        flush();
        out.push(rule.make(m));
        rest = rest.slice(m[0].length);
        matched = true;
        break;
      }
    }
    if (!matched) {
      buf += rest[0];
      rest = rest.slice(1);
    }
  }
  flush();
  return out;
}

/* ------------------------------ Blocks ------------------------------ */

const isTableSep = l => l.includes('|') && /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(l);
const splitRow = l => {
  let s = l.trim();
  if (s.startsWith('|')) {
    s = s.slice(1);
  }
  if (s.endsWith('|')) {
    s = s.slice(0, -1);
  }
  return s.split(/(?<!\\)\|/).map(c => c.trim().replace(/\\\|/g, '|'));
};
const LIST_RE = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
function parseBlocks(src) {
  const lines = String(src).replace(/\r\n?/g, '\n').split('\n');
  const blocks = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    const fence = line.match(/^\s*(```+|~~~+)\s*([\w+#.-]*)/);
    if (fence) {
      const body = [];
      i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence[1])) {
        body.push(lines[i]);
        i++;
      }
      i++; // closing fence (absent while streaming).
      blocks.push({
        t: 'code',
        lang: fence[2],
        text: body.join('\n')
      });
      continue;
    }
    const h = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/);
    if (h) {
      blocks.push({
        t: 'h',
        l: h[1].length,
        c: parseInline(h[2])
      });
      i++;
      continue;
    }
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      blocks.push({
        t: 'hr'
      });
      i++;
      continue;
    }
    if (line.includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1])) {
      const head = splitRow(line);
      const align = splitRow(lines[i + 1]).map(c => c.startsWith(':') && c.endsWith(':') ? 'center' : c.endsWith(':') ? 'right' : undefined);
      const rows = [];
      i += 2;
      while (i < lines.length && lines[i].trim() && lines[i].includes('|')) {
        rows.push(splitRow(lines[i]));
        i++;
      }
      blocks.push({
        t: 'table',
        head: head.map(parseInline),
        align,
        rows: rows.map(r => r.map(parseInline))
      });
      continue;
    }
    if (/^\s*>/.test(line)) {
      const q = [];
      while (i < lines.length && /^\s*>/.test(lines[i])) {
        q.push(lines[i].replace(/^\s*>\s?/, ''));
        i++;
      }
      blocks.push({
        t: 'quote',
        c: parseBlocks(q.join('\n'))
      });
      continue;
    }
    const li = line.match(LIST_RE);
    if (li) {
      const baseIndent = li[1].length;
      const ordered = /\d/.test(li[2]);
      const items = [];
      while (i < lines.length) {
        const m = lines[i].match(LIST_RE);
        if (m && m[1].length <= baseIndent) {
          if (/\d/.test(m[2]) !== ordered) {
            break;
          }
          items.push({
            c: parseInline(m[3]),
            sub: []
          });
          i++;
        } else if (m && m[1].length > baseIndent && items.length) {
          const subLines = [];
          while (i < lines.length && LIST_RE.test(lines[i]) && lines[i].match(LIST_RE)[1].length > baseIndent) {
            subLines.push(lines[i]);
            i++;
          }
          items[items.length - 1].sub = parseBlocks(subLines.join('\n'));
        } else if (lines[i].trim() && /^\s+\S/.test(lines[i]) && items.length && !m) {
          items[items.length - 1].c.push({
            t: 'text',
            v: ' '
          }, ...parseInline(lines[i].trim()));
          i++;
        } else {
          break;
        }
      }
      blocks.push({
        t: ordered ? 'ol' : 'ul',
        items
      });
      continue;
    }
    // Paragraph.
    const para = [line];
    i++;
    while (i < lines.length && lines[i].trim() && !/^\s*(```|~~~|#{1,6}\s|>|([-*_])(\s*\2){2,}\s*$)/.test(lines[i]) && !LIST_RE.test(lines[i]) && !(lines[i].includes('|') && i + 1 < lines.length && isTableSep(lines[i + 1]))) {
      para.push(lines[i]);
      i++;
    }
    blocks.push({
      t: 'p',
      c: parseInline(para.join('\n'))
    });
  }
  return blocks;
}

/* ---------------------------- Highlighting ---------------------------- */

const KEYWORDS = 'abstract|and|as|async|await|break|case|catch|class|const|continue|default|def|do|echo|elif|else|elseif|enum|export|extends|false|final|finally|fn|for|foreach|from|function|global|if|implements|import|in|instanceof|interface|is|let|namespace|new|nil|none|not|null|or|package|private|protected|public|return|self|static|struct|super|switch|this|throw|trait|true|try|type|use|var|void|while|with|yield|select|insert|update|delete|where|join|create|table|values|set|into|order|group|by|limit|having|and|int|string|bool|float|array';
function highlight(code, lang = '') {
  lang = lang.toLowerCase();
  const hashComment = ['py', 'python', 'bash', 'sh', 'shell', 'yaml', 'yml', 'php', 'ruby', 'rb', 'toml', 'ini', 'r'].includes(lang);
  const dashComment = ['sql', 'lua', 'mysql'].includes(lang);
  const slashComment = !hashComment || lang === 'php';
  const comment = [slashComment ? '\\/\\*[\\s\\S]*?\\*\\/|\\/\\/[^\\n]*' : '', hashComment ? '#[^\\n]*' : '', dashComment ? '--[^\\n]*' : ''].filter(Boolean).join('|');
  const re = new RegExp(`(${comment || '(?!)'})|("(?:\\\\.|[^"\\\\\\n])*"|'(?:\\\\.|[^'\\\\\\n])*'|\`(?:\\\\.|[^\`\\\\])*\`)|(\\b\\d+(?:\\.\\d+)?\\b)|(\\b(?:${KEYWORDS})\\b)`, 'gi');
  const out = [];
  let last = 0;
  let m;
  while ((m = re.exec(code)) !== null) {
    if (m.index > last) {
      out.push({
        v: code.slice(last, m.index)
      });
    }
    const cls = m[1] ? 'c' : m[2] ? 's' : m[3] ? 'n' : 'k';
    out.push({
      cls,
      v: m[0]
    });
    last = m.index + m[0].length;
    if (m[0].length === 0) {
      re.lastIndex++;
    }
  }
  if (last < code.length) {
    out.push({
      v: code.slice(last)
    });
  }
  return out;
}

/* ------------------------------ Rendering ------------------------------ */

async function copyText(text) {
  try {
    await window.navigator.clipboard.writeText(text);
    return true;
  } catch (e) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try {
      ok = document.execCommand('copy');
    } catch (err) {
      ok = false;
    }
    document.body.removeChild(ta);
    return ok;
  }
}

function CodeBlock({
  lang,
  text
}) {
  const [copied, setCopied] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const tokens = highlight(text, lang);
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-md-code"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-md-code__bar"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", null, lang || 'code'), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    className: "baca-md-code__copy",
    onClick: async () => {
      if (await copyText(text)) {
        setCopied(true);
        setTimeout(() => setCopied(false), 1500);
      }
    }
  }, copied ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Copied', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Copy code', 'botisst-ai-chat-assistant'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("pre", {
    tabIndex: 0
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("code", null, tokens.map((t, i) => t.cls ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    key: i,
    className: `baca-tok-${t.cls}`
  }, t.v) : t.v))));
}
function renderInline(nodes, keyPrefix = '') {
  return nodes.map((n, i) => {
    const key = keyPrefix + i;
    switch (n.t) {
      case 'text':
        return n.v.split('\n').flatMap((part, j, arr) => j < arr.length - 1 ? [part, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("br", {
          key: key + 'br' + j
        })] : [part]);
      case 'code':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("code", {
          key: key
        }, n.v);
      case 'b':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("strong", {
          key: key
        }, renderInline(n.c, key));
      case 'i':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("em", {
          key: key
        }, renderInline(n.c, key));
      case 's':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("s", {
          key: key
        }, renderInline(n.c, key));
      case 'a':
        return SAFE_URL.test(n.href) ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
          key: key,
          href: n.href,
          target: "_blank",
          rel: "noopener noreferrer nofollow"
        }, renderInline(n.c, key)) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
          key: key
        }, renderInline(n.c, key));
      default:
        return null;
    }
  });
}
function renderBlocks(blocks, keyPrefix = '') {
  return blocks.map((b, i) => {
    const key = keyPrefix + i;
    switch (b.t) {
      case 'h':
        {
          const Tag = `h${Math.min(6, b.l + 1)}`;
          return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Tag, {
            key: key
          }, renderInline(b.c, key));
        }
      case 'p':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
          key: key
        }, renderInline(b.c, key));
      case 'code':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(CodeBlock, {
          key: key,
          lang: b.lang,
          text: b.text
        });
      case 'hr':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("hr", {
          key: key
        });
      case 'quote':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("blockquote", {
          key: key
        }, renderBlocks(b.c, key));
      case 'ul':
      case 'ol':
        {
          const Tag = b.t;
          return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Tag, {
            key: key
          }, b.items.map((it, j) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("li", {
            key: j
          }, renderInline(it.c, key + j), it.sub && it.sub.length ? renderBlocks(it.sub, key + j + '-') : null)));
        }
      case 'table':
        return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
          className: "baca-md-table",
          key: key
        }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("table", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("thead", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("tr", null, b.head.map((c, j) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("th", {
          key: j,
          style: {
            textAlign: b.align[j]
          }
        }, renderInline(c, key + 'h' + j))))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("tbody", null, b.rows.map((r, j) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("tr", {
          key: j
        }, r.map((c, k) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("td", {
          key: k,
          style: {
            textAlign: b.align[k]
          }
        }, renderInline(c, key + j + '-' + k))))))));
      default:
        return null;
    }
  });
}

/** Render Markdown as React elements (safe). */
function Markdown({
  children
}) {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-md"
  }, renderBlocks(parseBlocks(children || '')));
}

/* --------------------------- HTML (for blocks) --------------------------- */

const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
function inlineHtml(nodes) {
  return nodes.map(n => {
    switch (n.t) {
      case 'text':
        return esc(n.v).replace(/\n/g, '<br>');
      case 'code':
        return `<code>${esc(n.v)}</code>`;
      case 'b':
        return `<strong>${inlineHtml(n.c)}</strong>`;
      case 'i':
        return `<em>${inlineHtml(n.c)}</em>`;
      case 's':
        return `<s>${inlineHtml(n.c)}</s>`;
      case 'a':
        return SAFE_URL.test(n.href) ? `<a href="${esc(n.href)}">${inlineHtml(n.c)}</a>` : inlineHtml(n.c);
      default:
        return '';
    }
  }).join('');
}
function blocksHtml(blocks) {
  return blocks.map(b => {
    switch (b.t) {
      case 'h':
        return `<h${Math.min(6, b.l)}>${inlineHtml(b.c)}</h${Math.min(6, b.l)}>`;
      case 'p':
        return `<p>${inlineHtml(b.c)}</p>`;
      case 'code':
        return `<pre class="wp-block-code"><code>${esc(b.text)}</code></pre>`;
      case 'hr':
        return '<hr>';
      case 'quote':
        return `<blockquote>${blocksHtml(b.c)}</blockquote>`;
      case 'ul':
      case 'ol':
        return `<${b.t}>${b.items.map(it => `<li>${inlineHtml(it.c)}${it.sub && it.sub.length ? blocksHtml(it.sub) : ''}</li>`).join('')}</${b.t}>`;
      case 'table':
        return `<table><thead><tr>${b.head.map(c => `<th>${inlineHtml(c)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(r => `<tr>${r.map(c => `<td>${inlineHtml(c)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      default:
        return '';
    }
  }).join('\n');
}

/** Convert Markdown to escaped HTML (for wp.blocks.rawHandler). */
const markdownToHtml = md => blocksHtml(parseBlocks(md || ''));

/** Strip Markdown to plain text. */
function markdownToPlain(md) {
  const plainInline = nodes => nodes.map(n => n.t === 'text' || n.t === 'code' ? n.v : plainInline(n.c || [])).join('');
  const plainBlocks = blocks => blocks.map(b => {
    switch (b.t) {
      case 'h':
      case 'p':
        return plainInline(b.c);
      case 'code':
        return b.text;
      case 'quote':
        return plainBlocks(b.c);
      case 'ul':
      case 'ol':
        return b.items.map((it, i) => `${b.t === 'ol' ? i + 1 + '.' : '•'} ${plainInline(it.c)}`).join('\n');
      case 'table':
        return [b.head, ...b.rows].map(r => r.map(plainInline).join(' | ')).join('\n');
      default:
        return '';
    }
  }).filter(Boolean).join('\n\n');
  return plainBlocks(parseBlocks(md || ''));
}

/***/ },

/***/ "./src/ai/shared/ui.jsx"
/*!******************************!*\
  !*** ./src/ai/shared/ui.jsx ***!
  \******************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   Button: () => (/* binding */ Button),
/* harmony export */   Confirm: () => (/* binding */ Confirm),
/* harmony export */   EmptyState: () => (/* binding */ EmptyState),
/* harmony export */   Field: () => (/* binding */ Field),
/* harmony export */   IconButton: () => (/* binding */ IconButton),
/* harmony export */   Modal: () => (/* binding */ Modal),
/* harmony export */   ModelPicker: () => (/* binding */ ModelPicker),
/* harmony export */   Notice: () => (/* binding */ Notice),
/* harmony export */   Range: () => (/* binding */ Range),
/* harmony export */   Select: () => (/* binding */ Select),
/* harmony export */   Skeleton: () => (/* binding */ Skeleton),
/* harmony export */   Spinner: () => (/* binding */ Spinner),
/* harmony export */   TextArea: () => (/* binding */ TextArea),
/* harmony export */   TextInput: () => (/* binding */ TextInput),
/* harmony export */   Toggle: () => (/* binding */ Toggle),
/* harmony export */   cx: () => (/* binding */ cx),
/* harmony export */   downloadText: () => (/* binding */ downloadText),
/* harmony export */   fmtCost: () => (/* binding */ fmtCost),
/* harmony export */   fmtMs: () => (/* binding */ fmtMs),
/* harmony export */   fmtTokens: () => (/* binding */ fmtTokens),
/* harmony export */   pickDefaults: () => (/* binding */ pickDefaults),
/* harmony export */   useBootstrap: () => (/* binding */ useBootstrap),
/* harmony export */   useToasts: () => (/* binding */ useToasts)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _api__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./api */ "./src/ai/shared/api.js");

/**
 * Shared UI primitives for the AI Toolkit. Visual tokens mirror the Botisst
 * dashboard design system (see ai.css), so Playground / Images / Workspace /
 * Copilot look consistent with the rest of the plugin.
 */



const cx = (...c) => c.filter(Boolean).join(' ');

/* ------------------------------ Formatting ------------------------------ */

const fmtTokens = n => n === null || n === undefined ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Unavailable', 'botisst-ai-chat-assistant') : Number(n).toLocaleString();
const fmtMs = ms => {
  if (ms === null || ms === undefined) {
    return (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Unavailable', 'botisst-ai-chat-assistant');
  }
  return ms >= 1000 ? `${(ms / 1000).toFixed(2)} s` : `${ms} ms`;
};
const fmtCost = c => {
  if (c === null || c === undefined) {
    return (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Unavailable', 'botisst-ai-chat-assistant');
  }
  return c < 0.01 ? `$${c.toFixed(6).replace(/0+$/, '')}` : `$${c.toFixed(4)}`;
};

/* ------------------------------ Primitives ------------------------------ */

function Button({
  variant = 'secondary',
  size,
  icon,
  children,
  className,
  busy,
  ...rest
}) {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    ...rest,
    disabled: rest.disabled || busy,
    className: cx('baca-btn', `baca-btn-${variant}`, size === 'sm' && 'baca-btn-sm', className)
  }, busy ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-spinner",
    "aria-hidden": "true"
  }) : icon ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: `dashicons dashicons-${icon}`,
    "aria-hidden": "true"
  }) : null, children);
}
function IconButton({
  icon,
  label,
  className,
  active,
  ...rest
}) {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    ...rest,
    "aria-label": label,
    title: label,
    "aria-pressed": active,
    className: cx('baca-iconbtn', active && 'is-active', className)
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: `dashicons dashicons-${icon}`,
    "aria-hidden": "true"
  }));
}
function Field({
  label,
  help,
  children,
  inline
}) {
  const id = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useId)();
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: cx('baca-field', inline && 'is-inline')
  }, label && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("label", {
    className: "baca-field__label",
    htmlFor: id
  }, label), typeof children === 'function' ? children(id) : children, help && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, help));
}
function Select({
  label,
  help,
  value,
  onChange,
  options,
  disabled,
  placeholder
}) {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Field, {
    label: label,
    help: help
  }, id => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("select", {
    id: id,
    className: "baca-input",
    value: value !== null && value !== void 0 ? value : '',
    disabled: disabled,
    onChange: e => onChange(e.target.value)
  }, placeholder && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("option", {
    value: ""
  }, placeholder), options.map(o => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("option", {
    key: o.value,
    value: o.value,
    disabled: o.disabled
  }, o.label))));
}
function TextInput({
  label,
  help,
  value,
  onChange,
  ...rest
}) {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Field, {
    label: label,
    help: help
  }, id => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    id: id,
    className: "baca-input",
    type: "text",
    value: value !== null && value !== void 0 ? value : '',
    onChange: e => onChange(e.target.value),
    ...rest
  }));
}
function TextArea({
  label,
  help,
  value,
  onChange,
  rows = 4,
  ...rest
}) {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Field, {
    label: label,
    help: help
  }, id => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("textarea", {
    id: id,
    className: "baca-input baca-textarea",
    rows: rows,
    value: value !== null && value !== void 0 ? value : '',
    onChange: e => onChange(e.target.value),
    ...rest
  }));
}
function Range({
  label,
  value,
  onChange,
  min,
  max,
  step = 0.1,
  help,
  disabled
}) {
  const id = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useId)();
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: cx('baca-field', disabled && 'is-disabled')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-field__row"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("label", {
    className: "baca-field__label",
    htmlFor: id
  }, label), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    type: "number",
    className: "baca-input baca-input--num",
    "aria-label": label,
    min: min,
    max: max,
    step: step,
    value: value !== null && value !== void 0 ? value : '',
    disabled: disabled,
    onChange: e => onChange(e.target.value === '' ? '' : Number(e.target.value))
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    id: id,
    type: "range",
    className: "baca-range",
    min: min,
    max: max,
    step: step,
    value: value === '' || value === undefined ? min : value,
    disabled: disabled,
    onChange: e => onChange(Number(e.target.value))
  }), help && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, help));
}
function Toggle({
  label,
  checked,
  onChange,
  help,
  disabled
}) {
  const id = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useId)();
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: cx('baca-field baca-field--toggle', disabled && 'is-disabled')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("label", {
    className: "baca-field__label",
    htmlFor: id
  }, label), help && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, help)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("label", {
    className: "baca-toggle"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    id: id,
    type: "checkbox",
    checked: !!checked,
    disabled: disabled,
    onChange: e => onChange(e.target.checked)
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-toggle-slider"
  })));
}
const Spinner = () => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
  className: "baca-spinner baca-spinner--muted",
  role: "status",
  "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Loading', 'botisst-ai-chat-assistant')
});
const Skeleton = ({
  lines = 3,
  height = 14
}) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
  className: "baca-skeleton",
  "aria-hidden": "true"
}, Array.from({
  length: lines
}).map((_, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
  key: i,
  style: {
    height,
    width: `${100 - i % 3 * 18}%`
  }
})));
function EmptyState({
  icon = 'info-outline',
  title,
  children,
  action
}) {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-empty"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: `dashicons dashicons-${icon}`,
    "aria-hidden": "true"
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h3", null, title), children && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, children), action);
}
function Notice({
  type = 'info',
  children,
  onDismiss
}) {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: `baca-notice baca-notice--${type}`,
    role: type === 'error' ? 'alert' : 'status'
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", null, children), onDismiss && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(IconButton, {
    icon: "no-alt",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Dismiss', 'botisst-ai-chat-assistant'),
    onClick: onDismiss
  }));
}

/* -------------------------------- Toasts -------------------------------- */

function useToasts() {
  const [toasts, setToasts] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const notify = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts(t => [...t, {
      id,
      message,
      type
    }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), type === 'error' ? 9000 : 4000);
  }, []);
  const node = (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-toasts",
    "aria-live": "polite"
  }, toasts.map(t => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    key: t.id,
    className: `baca-toast-item baca-toast-item--${t.type}`,
    role: t.type === 'error' ? 'alert' : 'status'
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: `dashicons dashicons-${t.type === 'error' ? 'warning' : 'yes-alt'}`,
    "aria-hidden": "true"
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", null, t.message), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(IconButton, {
    icon: "no-alt",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Dismiss', 'botisst-ai-chat-assistant'),
    onClick: () => setToasts(x => x.filter(y => y.id !== t.id))
  }))));
  return [notify, node];
}

/* -------------------------------- Dialogs -------------------------------- */

function Modal({
  title,
  onClose,
  children,
  footer,
  wide
}) {
  const ref = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)();
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const doc = ref.current?.ownerDocument || window.document;
    const prev = doc.activeElement;
    ref.current?.focus();
    const onKey = e => {
      if (e.key === 'Escape') {
        onClose();
      }
      if (e.key === 'Tab' && ref.current) {
        const f = ref.current.querySelectorAll('button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])');
        if (!f.length) {
          return;
        }
        const first = f[0];
        const last = f[f.length - 1];
        if (e.shiftKey && doc.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && doc.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('keydown', onKey);
      prev?.focus?.();
    };
  }, [onClose]);
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-dialog"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-dialog__overlay",
    role: "presentation",
    "aria-hidden": "true",
    onClick: onClose,
    onKeyDown: () => {}
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: cx('baca-dialog__box', wide && 'is-wide'),
    role: "dialog",
    "aria-modal": "true",
    "aria-label": title,
    tabIndex: -1,
    ref: ref
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("header", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h3", null, title), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(IconButton, {
    icon: "no-alt",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Close', 'botisst-ai-chat-assistant'),
    onClick: onClose
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-dialog__body"
  }, children), footer && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("footer", null, footer)));
}
function Confirm({
  title,
  message,
  confirmLabel,
  danger = true,
  onConfirm,
  onCancel
}) {
  const [busy, setBusy] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Modal, {
    title: title,
    onClose: onCancel,
    footer: (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Button, {
      onClick: onCancel,
      disabled: busy
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Button, {
      variant: danger ? 'danger' : 'primary',
      busy: busy,
      onClick: async () => {
        setBusy(true);
        try {
          await onConfirm();
        } finally {
          setBusy(false);
        }
      }
    }, confirmLabel || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Confirm', 'botisst-ai-chat-assistant')))
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, message));
}

/* ---------------------------- Data / providers ---------------------------- */

/** Load shared bootstrap data (providers, models, defaults, limits). */
function useBootstrap() {
  const [state, setState] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({
    loading: true,
    data: null,
    error: null
  });
  const load = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(async () => {
    setState(s => ({
      ...s,
      loading: true,
      error: null
    }));
    try {
      setState({
        loading: false,
        data: await (0,_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/bootstrap'),
        error: null
      });
    } catch (e) {
      setState({
        loading: false,
        data: null,
        error: e.message
      });
    }
  }, []);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    load();
  }, [load]);
  return {
    ...state,
    reload: load
  };
}

/** First configured provider that has a model of the requested kind. */
function pickDefaults(boot, kind = 'text') {
  const d = boot.defaults;
  const configured = boot.providers.filter(p => p.configured);
  const modelKey = kind === 'image' ? 'image_model' : 'text_model';
  let provider = configured.find(p => p.id === d.provider)?.id || configured[0]?.id || '';
  const list = p => (boot.models[p] || []).filter(m => kind === 'image' ? m.image : m.text);
  if (provider && !list(provider).length) {
    provider = configured.find(p => list(p.id).length)?.id || provider;
  }
  const models = list(provider);
  const model = models.find(m => m.id === d[modelKey])?.id || models[0]?.id || '';
  return {
    provider,
    model
  };
}

/**
 * Provider + model picker. Only configured providers and models that
 * support the requested kind are offered.
 */
function ModelPicker({
  boot,
  kind = 'text',
  provider,
  model,
  onChange,
  requireVision
}) {
  const configured = boot.providers.filter(p => p.configured);
  if (!configured.length) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Notice, {
      type: "warning"
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No AI provider is configured yet.', 'botisst-ai-chat-assistant'), ' ', (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
      href: window.baca_ai?.providers_url
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Add an API key', 'botisst-ai-chat-assistant')));
  }
  const models = (boot.models[provider] || []).filter(m => (kind === 'image' ? m.image : m.text) && (!requireVision || m.vision));
  const modelError = boot.model_errors?.[provider];
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, modelError && !models.length && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Notice, {
    type: "error"
  }, modelError, " ", (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
    href: window.baca_ai?.providers_url
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Open API Keys', 'botisst-ai-chat-assistant'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Select, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Provider', 'botisst-ai-chat-assistant'),
    value: provider,
    options: configured.map(p => ({
      value: p.id,
      label: p.label
    })),
    onChange: p => {
      const first = (boot.models[p] || []).find(m => kind === 'image' ? m.image : m.text);
      onChange({
        provider: p,
        model: first?.id || ''
      });
    }
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Select, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Model', 'botisst-ai-chat-assistant'),
    value: model,
    options: models.length ? models.map(m => ({
      value: m.id,
      label: m.name || m.id
    })) : [{
      value: '',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No models available', 'botisst-ai-chat-assistant')
    }],
    onChange: m => onChange({
      provider,
      model: m
    })
  }));
}
const downloadText = (filename, content, mime = 'text/plain') => {
  const url = URL.createObjectURL(new Blob([content], {
    type: mime
  }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

/***/ },

/***/ "./src/ai/shared/ai.css"
/*!******************************!*\
  !*** ./src/ai/shared/ai.css ***!
  \******************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
// extracted by mini-css-extract-plugin


/***/ },

/***/ "react"
/*!************************!*\
  !*** external "React" ***!
  \************************/
(module) {

module.exports = window["React"];

/***/ },

/***/ "@wordpress/element"
/*!*********************************!*\
  !*** external ["wp","element"] ***!
  \*********************************/
(module) {

module.exports = window["wp"]["element"];

/***/ },

/***/ "@wordpress/i18n"
/*!******************************!*\
  !*** external ["wp","i18n"] ***!
  \******************************/
(module) {

module.exports = window["wp"]["i18n"];

/***/ }

/******/ 	});
/************************************************************************/
/******/ 	// The module cache
/******/ 	var __webpack_module_cache__ = {};
/******/ 	
/******/ 	// The require function
/******/ 	function __webpack_require__(moduleId) {
/******/ 		// Check if module is in cache
/******/ 		var cachedModule = __webpack_module_cache__[moduleId];
/******/ 		if (cachedModule !== undefined) {
/******/ 			return cachedModule.exports;
/******/ 		}
/******/ 		// Create a new module (and put it into the cache)
/******/ 		var module = __webpack_module_cache__[moduleId] = {
/******/ 			// no module.id needed
/******/ 			// no module.loaded needed
/******/ 			exports: {}
/******/ 		};
/******/ 	
/******/ 		// Execute the module function
/******/ 		if (!(moduleId in __webpack_modules__)) {
/******/ 			delete __webpack_module_cache__[moduleId];
/******/ 			var e = new Error("Cannot find module '" + moduleId + "'");
/******/ 			e.code = 'MODULE_NOT_FOUND';
/******/ 			throw e;
/******/ 		}
/******/ 		__webpack_modules__[moduleId](module, module.exports, __webpack_require__);
/******/ 	
/******/ 		// Return the exports of the module
/******/ 		return module.exports;
/******/ 	}
/******/ 	
/************************************************************************/
/******/ 	/* webpack/runtime/compat get default export */
/******/ 	(() => {
/******/ 		// getDefaultExport function for compatibility with non-harmony modules
/******/ 		__webpack_require__.n = (module) => {
/******/ 			var getter = module && module.__esModule ?
/******/ 				() => (module['default']) :
/******/ 				() => (module);
/******/ 			__webpack_require__.d(getter, { a: getter });
/******/ 			return getter;
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/define property getters */
/******/ 	(() => {
/******/ 		// define getter functions for harmony exports
/******/ 		__webpack_require__.d = (exports, definition) => {
/******/ 			for(var key in definition) {
/******/ 				if(__webpack_require__.o(definition, key) && !__webpack_require__.o(exports, key)) {
/******/ 					Object.defineProperty(exports, key, { enumerable: true, get: definition[key] });
/******/ 				}
/******/ 			}
/******/ 		};
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/hasOwnProperty shorthand */
/******/ 	(() => {
/******/ 		__webpack_require__.o = (obj, prop) => (Object.prototype.hasOwnProperty.call(obj, prop))
/******/ 	})();
/******/ 	
/******/ 	/* webpack/runtime/make namespace object */
/******/ 	(() => {
/******/ 		// define __esModule on exports
/******/ 		__webpack_require__.r = (exports) => {
/******/ 			if(typeof Symbol !== 'undefined' && Symbol.toStringTag) {
/******/ 				Object.defineProperty(exports, Symbol.toStringTag, { value: 'Module' });
/******/ 			}
/******/ 			Object.defineProperty(exports, '__esModule', { value: true });
/******/ 		};
/******/ 	})();
/******/ 	
/************************************************************************/
var __webpack_exports__ = {};
// This entry needs to be wrapped in an IIFE because it needs to be isolated against other modules in the chunk.
(() => {
/*!********************************!*\
  !*** ./src/ai/images/index.js ***!
  \********************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _shared_ai_css__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../shared/ai.css */ "./src/ai/shared/ai.css");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _ImageStudio__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./ImageStudio */ "./src/ai/images/ImageStudio.jsx");




document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('baca-ai-root');
  if (root) {
    (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_2__.render)((0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ImageStudio__WEBPACK_IMPORTED_MODULE_3__["default"], null), root);
  }
});
})();

/******/ })()
;
//# sourceMappingURL=baca-images.js.map