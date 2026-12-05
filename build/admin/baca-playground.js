/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/ai/playground/Playground.jsx"
/*!******************************************!*\
  !*** ./src/ai/playground/Playground.jsx ***!
  \******************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   PromptLibrary: () => (/* binding */ PromptLibrary),
/* harmony export */   "default": () => (/* binding */ Playground)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _shared_api__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../shared/api */ "./src/ai/shared/api.js");
/* harmony import */ var _shared_chat__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../shared/chat */ "./src/ai/shared/chat.jsx");
/* harmony import */ var _shared_markdown__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ../shared/markdown */ "./src/ai/shared/markdown.jsx");
/* harmony import */ var _shared_ui__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ../shared/ui */ "./src/ai/shared/ui.jsx");







const DEFAULT_KB = {
  enabled: false,
  sources: ['rag'],
  limit: 5,
  threshold: 0.0,
  post_types: ['post', 'page']
};
function Playground() {
  const {
    loading,
    data: boot,
    error,
    reload
  } = (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.useBootstrap)();
  if (loading) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "baca-ai-root",
      style: {
        padding: 24
      }
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Skeleton, {
      lines: 6
    }));
  }
  if (error || !boot) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "baca-ai-root",
      style: {
        padding: 24
      }
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Notice, {
      type: "error"
    }, error || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Could not load the Playground.', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
      onClick: reload
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Retry', 'botisst-ai-chat-assistant')));
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(PlaygroundApp, {
    boot: boot
  });
}
function PlaygroundApp({
  boot
}) {
  const [notify, toasts] = (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.useToasts)();
  const init = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.pickDefaults)(boot, 'text'), [boot]);
  const [cfg, setCfg] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({
    provider: init.provider,
    model: init.model,
    system: boot.defaults.system || '',
    temperature: boot.defaults.temperature,
    max_tokens: boot.defaults.max_tokens,
    top_p: '',
    frequency_penalty: '',
    presence_penalty: '',
    reasoning_effort: '',
    stream: true
  });
  const [kb, setKb] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(DEFAULT_KB);
  const [leftOpen, setLeftOpen] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(true);
  const [rightOpen, setRightOpen] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(true);
  const [full, setFull] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [last, setLast] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null); // Last completed response metadata.
  const [modal, setModal] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null); // prompts | retrieval | compare
  const [confirmReset, setConfirmReset] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [presets, setPresets] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const model = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => (boot.models[cfg.provider] || []).find(m => m.id === cfg.model), [boot, cfg.provider, cfg.model]);
  const params = model?.text_params || {};
  const set = k => v => setCfg(c => ({
    ...c,
    [k]: v
  }));
  const getRequest = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => ({
    module: 'playground',
    provider: cfg.provider,
    model: cfg.model,
    system: cfg.system,
    stream: cfg.stream && params.streaming !== false,
    params: {
      temperature: cfg.temperature,
      max_tokens: cfg.max_tokens,
      top_p: cfg.top_p,
      frequency_penalty: cfg.frequency_penalty,
      presence_penalty: cfg.presence_penalty,
      reasoning_effort: cfg.reasoning_effort
    },
    knowledge: kb.enabled ? kb : undefined
  }), [cfg, kb, params.streaming]);
  const chat = (0,_shared_chat__WEBPACK_IMPORTED_MODULE_4__.useChat)({
    getRequest,
    onDone: result => setLast({
      ...result,
      status: 'success'
    }),
    onError: e => setLast(l => ({
      ...(l || {}),
      status: 'error',
      error: e.message,
      code: e.code
    }))
  });
  const loadPresets = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/presets', {
    query: {
      module: 'playground'
    }
  }).then(setPresets).catch(() => {}), []);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    loadPresets();
  }, [loadPresets]);
  const applyConfig = c => {
    setCfg(old => ({
      ...old,
      ...Object.fromEntries(Object.entries(c).filter(([k]) => k !== 'knowledge'))
    }));
    if (c.knowledge) {
      setKb(k => ({
        ...k,
        ...c.knowledge
      }));
    }
  };
  const loadChatbot = async () => {
    try {
      const c = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/chatbot-config');
      applyConfig(c);
      notify((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Loaded the chatbot configuration.', 'botisst-ai-chat-assistant'));
    } catch (e) {
      notify(e.message, 'error');
    }
  };
  const reset = () => {
    const d = (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.pickDefaults)(boot, 'text');
    setCfg({
      provider: d.provider,
      model: d.model,
      system: boot.defaults.system || '',
      temperature: boot.defaults.temperature,
      max_tokens: boot.defaults.max_tokens,
      top_p: '',
      frequency_penalty: '',
      presence_penalty: '',
      reasoning_effort: '',
      stream: true
    });
    setKb(DEFAULT_KB);
  };
  const savePreset = async name => {
    try {
      await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/presets', {
        method: 'POST',
        data: {
          module: 'playground',
          name,
          config: {
            ...cfg,
            knowledge: kb
          }
        }
      });
      await loadPresets();
      setModal(null);
      notify((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Preset saved.', 'botisst-ai-chat-assistant'));
    } catch (e) {
      notify(e.message, 'error');
    }
  };
  const noModel = !cfg.provider || !cfg.model;
  const kbSource = boot.knowledge.find(s => s.id === 'rag');
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.cx)('baca-ai-root', full && 'is-fullscreen')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-appbar"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h1", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-admin-generic",
    "aria-hidden": "true"
  }), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('AI Playground', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-appbar__spacer"
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    size: "sm",
    icon: "book",
    onClick: () => setModal('prompts')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Prompt library', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    size: "sm",
    icon: "trash",
    onClick: () => chat.messages.length ? setConfirmReset(true) : null,
    disabled: !chat.messages.length
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reset conversation', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.IconButton, {
    icon: "admin-settings",
    label: leftOpen ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Hide configuration', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Show configuration', 'botisst-ai-chat-assistant'),
    active: leftOpen,
    onClick: () => setLeftOpen(!leftOpen)
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.IconButton, {
    icon: "chart-bar",
    label: rightOpen ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Hide analytics', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Show analytics', 'botisst-ai-chat-assistant'),
    active: rightOpen,
    onClick: () => setRightOpen(!rightOpen)
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.IconButton, {
    icon: full ? 'editor-contract' : 'editor-expand',
    label: full ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Exit full screen', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Full screen', 'botisst-ai-chat-assistant'),
    onClick: () => setFull(!full)
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.cx)('baca-pg', !leftOpen && 'no-left', !rightOpen && 'no-right')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("aside", {
    className: (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.cx)('baca-side baca-pg__left', !leftOpen && 'is-hidden'),
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Configuration', 'botisst-ai-chat-assistant')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("details", {
    className: "baca-section",
    open: true
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("summary", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Model', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.ModelPicker, {
    boot: boot,
    kind: "text",
    provider: cfg.provider,
    model: cfg.model,
    onChange: v => setCfg(c => ({
      ...c,
      ...v
    }))
  }), model && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, model.vision ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-badge"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Vision', 'botisst-ai-chat-assistant')) : null, ' ', params.reasoning_effort ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-badge"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reasoning', 'botisst-ai-chat-assistant')) : null)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("details", {
    className: "baca-section",
    open: true
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("summary", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Parameters', 'botisst-ai-chat-assistant')), params.temperature && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Range, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Temperature', 'botisst-ai-chat-assistant'),
    min: 0,
    max: 2,
    step: 0.05,
    value: cfg.temperature,
    onChange: set('temperature')
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Range, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Max output tokens', 'botisst-ai-chat-assistant'),
    min: 16,
    max: boot.limits.max_tokens,
    step: 16,
    value: cfg.max_tokens,
    onChange: set('max_tokens')
  }), params.top_p && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Range, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Top P', 'botisst-ai-chat-assistant'),
    min: 0,
    max: 1,
    step: 0.05,
    value: cfg.top_p === '' ? 1 : cfg.top_p,
    onChange: set('top_p')
  }), params.frequency_penalty && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Range, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Frequency penalty', 'botisst-ai-chat-assistant'),
    min: -2,
    max: 2,
    step: 0.1,
    value: cfg.frequency_penalty === '' ? 0 : cfg.frequency_penalty,
    onChange: set('frequency_penalty')
  }), params.presence_penalty && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Range, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Presence penalty', 'botisst-ai-chat-assistant'),
    min: -2,
    max: 2,
    step: 0.1,
    value: cfg.presence_penalty === '' ? 0 : cfg.presence_penalty,
    onChange: set('presence_penalty')
  }), params.reasoning_effort && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Select, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reasoning effort', 'botisst-ai-chat-assistant'),
    value: cfg.reasoning_effort,
    onChange: set('reasoning_effort'),
    options: [{
      value: '',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Model default', 'botisst-ai-chat-assistant')
    }, {
      value: 'low',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Low', 'botisst-ai-chat-assistant')
    }, {
      value: 'medium',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Medium', 'botisst-ai-chat-assistant')
    }, {
      value: 'high',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('High', 'botisst-ai-chat-assistant')
    }]
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Toggle, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Stream response', 'botisst-ai-chat-assistant'),
    checked: cfg.stream && params.streaming !== false,
    disabled: params.streaming === false,
    onChange: set('stream'),
    help: params.streaming === false ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Not supported by this model.', 'botisst-ai-chat-assistant') : undefined
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("details", {
    className: "baca-section",
    open: true
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("summary", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Knowledge base', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Toggle, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use knowledge retrieval', 'botisst-ai-chat-assistant'),
    checked: kb.enabled,
    onChange: v => setKb({
      ...kb,
      enabled: v
    })
  }), kb.enabled && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, boot.knowledge.map(s => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Toggle, {
    key: s.id,
    label: s.label,
    disabled: !s.available,
    help: !s.available ? s.id === 'rag' ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Nothing indexed yet.', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Nothing to use.', 'botisst-ai-chat-assistant') : s.count ? `${s.count} ${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('documents', 'botisst-ai-chat-assistant')}` : undefined,
    checked: kb.sources.includes(s.id),
    onChange: on => setKb({
      ...kb,
      sources: on ? [...kb.sources, s.id] : kb.sources.filter(x => x !== s.id)
    })
  })), kb.sources.includes('posts') && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Field2, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Post types to search', 'botisst-ai-chat-assistant')
  }, (boot.knowledge.find(s => s.id === 'posts')?.post_types || []).map(t => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("label", {
    key: t.id,
    style: {
      display: 'block'
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    type: "checkbox",
    checked: kb.post_types.includes(t.id),
    onChange: e => setKb({
      ...kb,
      post_types: e.target.checked ? [...kb.post_types, t.id] : kb.post_types.filter(x => x !== t.id)
    })
  }), " ", t.label))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Range, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Max sources', 'botisst-ai-chat-assistant'),
    min: 1,
    max: 20,
    step: 1,
    value: kb.limit,
    onChange: v => setKb({
      ...kb,
      limit: v
    })
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Range, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Similarity threshold', 'botisst-ai-chat-assistant'),
    min: 0,
    max: 1,
    step: 0.05,
    value: kb.threshold,
    onChange: v => setKb({
      ...kb,
      threshold: v
    }),
    help: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Applies to indexed (vector) sources only.', 'botisst-ai-chat-assistant')
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    size: "sm",
    icon: "search",
    onClick: () => setModal('retrieval')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Test retrieval', 'botisst-ai-chat-assistant')), kbSource && !kbSource.available && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Index your content under Knowledge Base to enable vector retrieval.', 'botisst-ai-chat-assistant')))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("details", {
    className: "baca-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("summary", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Presets', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      display: 'flex',
      gap: 6,
      flexWrap: 'wrap',
      marginBottom: 8
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    size: "sm",
    onClick: () => setModal('preset')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Save preset', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    size: "sm",
    onClick: loadChatbot
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Load chatbot config', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    size: "sm",
    onClick: reset
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reset config', 'botisst-ai-chat-assistant'))), !presets.length && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No saved presets yet.', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("ul", {
    className: "baca-list"
  }, presets.map(p => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("li", {
    key: p.id,
    style: {
      display: 'flex',
      alignItems: 'center'
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    className: "baca-list__item",
    onClick: () => applyConfig(p.config)
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-list__label"
  }, p.name)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.IconButton, {
    icon: "trash",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Delete preset', 'botisst-ai-chat-assistant'),
    onClick: async () => {
      await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)(`ai/presets/${p.id}`, {
        method: 'DELETE'
      });
      loadPresets();
    }
  })))))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("section", {
    className: "baca-pg__center"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-pg__system"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.TextArea, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('System instructions', 'botisst-ai-chat-assistant'),
    rows: 2,
    value: cfg.system,
    onChange: set('system'),
    placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('You are a helpful assistant…', 'botisst-ai-chat-assistant')
  })), noModel && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      padding: '1rem'
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Notice, {
    type: "warning"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Configure an AI provider to start testing.', 'botisst-ai-chat-assistant'), " ", (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
    href: window.baca_ai.providers_url
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Add an API key', 'botisst-ai-chat-assistant')))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_chat__WEBPACK_IMPORTED_MODULE_4__.ChatThread, {
    chat: chat,
    empty: (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.EmptyState, {
      icon: "format-chat",
      title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Start a test conversation', 'botisst-ai-chat-assistant')
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Set your model and instructions on the left, then send a message. Use “Compare with / without knowledge” to see how retrieval changes answers.', 'botisst-ai-chat-assistant'))
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_chat__WEBPACK_IMPORTED_MODULE_4__.Composer, {
    onSend: chat.send,
    busy: chat.busy,
    onStop: chat.stop,
    disabled: noModel,
    maxMb: boot.limits.max_upload,
    canAttach: true,
    notify: notify,
    toolbar: kb.enabled && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
      size: "sm",
      icon: "columns",
      onClick: () => setModal('compare')
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Compare with / without knowledge', 'botisst-ai-chat-assistant'))
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("aside", {
    className: (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.cx)('baca-side baca-pg__right', !rightOpen && 'is-hidden'),
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Response analytics', 'botisst-ai-chat-assistant')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Analytics, {
    last: last,
    cfg: cfg,
    kb: kb
  }))), modal === 'prompts' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(PromptLibrary, {
    notify: notify,
    onClose: () => setModal(null),
    onUse: (p, as) => {
      if (as === 'system') {
        setCfg(c => ({
          ...c,
          system: p.content
        }));
      }
      setModal(null);
    }
  }), modal === 'preset' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(PresetName, {
    onSave: savePreset,
    onClose: () => setModal(null)
  }), modal === 'retrieval' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(RetrievalTest, {
    kb: kb,
    onClose: () => setModal(null)
  }), modal === 'compare' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Compare, {
    getRequest: getRequest,
    onClose: () => setModal(null)
  }), confirmReset && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Confirm, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reset conversation?', 'botisst-ai-chat-assistant'),
    message: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('This clears the current test conversation. Your configuration is kept.', 'botisst-ai-chat-assistant'),
    confirmLabel: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Reset', 'botisst-ai-chat-assistant'),
    onCancel: () => setConfirmReset(false),
    onConfirm: () => {
      chat.reset();
      setLast(null);
      setConfirmReset(false);
    }
  }), toasts);
}
function PresetName({
  onSave,
  onClose
}) {
  const [name, setName] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Modal, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Save preset', 'botisst-ai-chat-assistant'),
    onClose: onClose,
    footer: (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
      onClick: onClose
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
      variant: "primary",
      disabled: !name.trim(),
      onClick: () => onSave(name.trim())
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Save', 'botisst-ai-chat-assistant')))
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.TextInput, {
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Preset name', 'botisst-ai-chat-assistant'),
    value: name,
    onChange: setName,
    onKeyDown: e => e.key === 'Enter' && name.trim() && onSave(name.trim())
  }));
}
function Field2({
  label,
  children
}) {
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-field"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-field__label"
  }, label), children);
}

/* ------------------------------ Analytics ------------------------------ */

function Analytics({
  last,
  cfg,
  kb
}) {
  const sources = last?.sources || [];
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h2", {
    className: "baca-panel-title"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Response analytics', 'botisst-ai-chat-assistant')), !last && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Send a message to see token usage, cost and timing.', 'botisst-ai-chat-assistant')), last && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dl", {
    className: "baca-stats"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Status', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, last.status === 'error' ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-badge",
    style: {
      background: '#fee2e2',
      color: '#991b1b'
    }
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Error', 'botisst-ai-chat-assistant')) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-badge"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Success', 'botisst-ai-chat-assistant')))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Provider', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, last.provider || cfg.provider)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Model', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, last.model || cfg.model))), last.status === 'error' ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Notice, {
    type: "error"
  }, last.error) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_chat__WEBPACK_IMPORTED_MODULE_4__.UsageSummary, {
    meta: last
  }), last.finish && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Finish reason:', 'botisst-ai-chat-assistant'), " ", last.finish))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h2", {
    className: "baca-panel-title"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Knowledge retrieval', 'botisst-ai-chat-assistant')), !kb.enabled && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Retrieval is off.', 'botisst-ai-chat-assistant')), kb.enabled && last?.retrieval && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dl", {
    className: "baca-stats"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Retrieval time', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.fmtMs)(last.retrieval.time_ms))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Sources found', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, last.retrieval.count))), kb.enabled && last?.retrieval?.message && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Notice, {
    type: "warning"
  }, last.retrieval.message), sources.map((s, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-source",
    key: i
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-source__head"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", null, s.url ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
    href: s.url,
    target: "_blank",
    rel: "noopener noreferrer"
  }, s.title) : s.title), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-badge baca-badge--muted"
  }, s.score === null || s.score === undefined ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('n/a', 'botisst-ai-chat-assistant') : s.score.toFixed(3))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("pre", null, s.content)))));
}

/* --------------------------- Retrieval tester --------------------------- */

function RetrievalTest({
  kb,
  onClose
}) {
  const [q, setQ] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [res, setRes] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [busy, setBusy] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [err, setErr] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const run = async () => {
    setBusy(true);
    setErr('');
    try {
      setRes(await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/retrieve', {
        method: 'POST',
        data: {
          query: q,
          knowledge: kb
        }
      }));
    } catch (e) {
      setErr(e.message);
    } finally {
      setBusy(false);
    }
  };
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Modal, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Test knowledge retrieval', 'botisst-ai-chat-assistant'),
    onClose: onClose,
    wide: true
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    className: "baca-input",
    value: q,
    placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Enter a question a visitor might ask…', 'botisst-ai-chat-assistant'),
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Test query', 'botisst-ai-chat-assistant'),
    onChange: e => setQ(e.target.value),
    onKeyDown: e => e.key === 'Enter' && q.trim() && run()
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    variant: "primary",
    busy: busy,
    disabled: !q.trim(),
    onClick: run
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Search', 'botisst-ai-chat-assistant'))), err && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Notice, {
    type: "error"
  }, err), res && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      marginTop: 12
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "baca-field__help"
  }, res.chunks.length, " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('results in', 'botisst-ai-chat-assistant'), " ", (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.fmtMs)(res.time_ms)), res.message && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Notice, {
    type: "warning"
  }, res.message), res.chunks.map((c, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-source",
    key: i
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-source__head"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", null, c.url ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
    href: c.url,
    target: "_blank",
    rel: "noopener noreferrer"
  }, c.title) : c.title, " ", (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-badge baca-badge--muted"
  }, c.source)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-badge"
  }, c.score === null ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('no score', 'botisst-ai-chat-assistant') : c.score.toFixed(3))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("pre", null, c.content)))));
}

/* ------------------------------- Compare ------------------------------- */

function Compare({
  getRequest,
  onClose
}) {
  const [q, setQ] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [out, setOut] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({
    on: null,
    off: null
  });
  const [busy, setBusy] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const run = async () => {
    setBusy(true);
    setOut({
      on: null,
      off: null
    });
    const base = getRequest();
    const msgs = [{
      role: 'user',
      content: q
    }];
    const call = knowledge => (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/chat', {
      method: 'POST',
      data: {
        ...base,
        stream: false,
        messages: msgs,
        knowledge
      }
    }).catch(e => ({
      error: e.message
    }));
    const [on, off] = await Promise.all([call(base.knowledge || {
      enabled: true,
      sources: ['rag'],
      limit: 5
    }), call(undefined)]);
    setOut({
      on,
      off
    });
    setBusy(false);
  };
  const col = (title, r) => {
    var _r$usage$total_tokens;
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h4", {
      style: {
        margin: '0 0 6px'
      }
    }, title), !r && busy && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Skeleton, {
      lines: 5
    }), r?.error && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Notice, {
      type: "error"
    }, r.error), r?.text && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_markdown__WEBPACK_IMPORTED_MODULE_5__.Markdown, null, r.text), r?.text && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
      className: "baca-msg__meta"
    }, (_r$usage$total_tokens = r.usage?.total_tokens) !== null && _r$usage$total_tokens !== void 0 ? _r$usage$total_tokens : '—', " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('tokens', 'botisst-ai-chat-assistant'), " \xB7 ", (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.fmtMs)(r.duration_ms), " ", r.retrieval ? ` · ${r.retrieval.count} ${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('sources', 'botisst-ai-chat-assistant')}` : ''), r?.retrieval?.message && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Notice, {
      type: "warning"
    }, r.retrieval.message));
  };
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Modal, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Compare with and without knowledge', 'botisst-ai-chat-assistant'),
    onClose: onClose,
    wide: true
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    style: {
      display: 'flex',
      gap: 8
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    className: "baca-input",
    value: q,
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Question', 'botisst-ai-chat-assistant'),
    placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Ask a question…', 'botisst-ai-chat-assistant'),
    onChange: e => setQ(e.target.value),
    onKeyDown: e => e.key === 'Enter' && q.trim() && run()
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    variant: "primary",
    busy: busy,
    disabled: !q.trim(),
    onClick: run
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Compare', 'botisst-ai-chat-assistant'))), (busy || out.on || out.off) && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-compare",
    style: {
      padding: '1rem 0 0'
    }
  }, col((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('With knowledge', 'botisst-ai-chat-assistant'), out.on), col((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Without knowledge', 'botisst-ai-chat-assistant'), out.off)));
}

/* ---------------------------- Prompt library ---------------------------- */

const CATEGORIES = [['customer-support', 'Customer support'], ['content-writing', 'Content writing'], ['seo', 'SEO'], ['translation', 'Translation'], ['summarization', 'Summarization'], ['product-descriptions', 'Product descriptions'], ['code-assistance', 'Code assistance'], ['business-communication', 'Business communication'], ['faq-generation', 'FAQ generation'], ['marketing-content', 'Marketing content'], ['general', 'General']];
function PromptLibrary({
  onClose,
  onUse,
  notify
}) {
  const [items, setItems] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [search, setSearch] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [cat, setCat] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [edit, setEdit] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [del, setDel] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const fileRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)();
  const load = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/prompts', {
    query: {
      search,
      category: cat
    }
  }).then(setItems).catch(e => notify(e.message, 'error')), [search, cat, notify]);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const t = setTimeout(load, 200);
    return () => clearTimeout(t);
  }, [load]);
  const save = async () => {
    try {
      if (edit.id && !edit.builtin) {
        await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)(`ai/prompts/${edit.id}`, {
          method: 'PUT',
          data: edit
        });
      } else {
        await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/prompts', {
          method: 'POST',
          data: {
            ...edit,
            id: undefined
          }
        });
      }
      setEdit(null);
      load();
      notify((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Prompt saved.', 'botisst-ai-chat-assistant'));
    } catch (e) {
      notify(e.message, 'error');
    }
  };
  const exportAll = () => (0,_shared_ui__WEBPACK_IMPORTED_MODULE_6__.downloadText)('botisst-prompts.json', JSON.stringify((items || []).filter(p => !p.builtin).map(({
    title,
    category,
    content
  }) => ({
    title,
    category,
    content
  })), null, 2), 'application/json');
  const importFile = async f => {
    try {
      const parsed = JSON.parse(await f.text());
      const r = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)('ai/prompts/import', {
        method: 'POST',
        data: {
          prompts: Array.isArray(parsed) ? parsed : parsed.prompts
        }
      });
      notify(`${r.imported} ${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('prompts imported.', 'botisst-ai-chat-assistant')}`);
      load();
    } catch (e) {
      notify((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('That file is not a valid prompt export.', 'botisst-ai-chat-assistant'), 'error');
    }
  };
  if (edit) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Modal, {
      title: edit.id && !edit.builtin ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit prompt', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('New prompt', 'botisst-ai-chat-assistant'),
      onClose: () => setEdit(null),
      footer: (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
        onClick: () => setEdit(null)
      }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
        variant: "primary",
        disabled: !edit.title?.trim() || !edit.content?.trim(),
        onClick: save
      }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Save', 'botisst-ai-chat-assistant')))
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.TextInput, {
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Title', 'botisst-ai-chat-assistant'),
      value: edit.title,
      onChange: v => setEdit({
        ...edit,
        title: v
      })
    }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Select, {
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Category', 'botisst-ai-chat-assistant'),
      value: edit.category,
      onChange: v => setEdit({
        ...edit,
        category: v
      }),
      options: CATEGORIES.map(([v, l]) => ({
        value: v,
        label: l
      }))
    }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.TextArea, {
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Prompt', 'botisst-ai-chat-assistant'),
      rows: 8,
      value: edit.content,
      onChange: v => setEdit({
        ...edit,
        content: v
      })
    }));
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Modal, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Prompt library', 'botisst-ai-chat-assistant'),
    onClose: onClose,
    wide: true
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-filters"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    className: "baca-input",
    style: {
      flex: 1
    },
    type: "search",
    value: search,
    placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Search prompts…', 'botisst-ai-chat-assistant'),
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Search prompts', 'botisst-ai-chat-assistant'),
    onChange: e => setSearch(e.target.value)
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("select", {
    className: "baca-input",
    value: cat,
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Category', 'botisst-ai-chat-assistant'),
    onChange: e => setCat(e.target.value)
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("option", {
    value: ""
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('All categories', 'botisst-ai-chat-assistant')), CATEGORIES.map(([v, l]) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("option", {
    key: v,
    value: v
  }, l))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    size: "sm",
    icon: "plus",
    onClick: () => setEdit({
      title: '',
      category: 'general',
      content: ''
    })
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('New', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    size: "sm",
    icon: "upload",
    onClick: () => fileRef.current?.click()
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Import', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    size: "sm",
    icon: "download",
    onClick: exportAll
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Export', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    ref: fileRef,
    type: "file",
    accept: "application/json,.json",
    hidden: true,
    onChange: e => {
      if (e.target.files[0]) {
        importFile(e.target.files[0]);
      }
      e.target.value = '';
    }
  })), !items && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Skeleton, {
    lines: 5
  }), items && !items.length && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.EmptyState, {
    icon: "book",
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No prompts found', 'botisst-ai-chat-assistant')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Try a different search or create a new prompt.', 'botisst-ai-chat-assistant')), items?.map(p => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-source",
    key: p.id
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-source__head"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", null, p.title, " ", (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-badge baca-badge--muted"
  }, (CATEGORIES.find(c => c[0] === p.category) || [0, p.category])[1]), p.builtin && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, " ", (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-badge"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Built-in', 'botisst-ai-chat-assistant')))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    style: {
      display: 'flex',
      gap: 4
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Button, {
    size: "sm",
    variant: "primary",
    onClick: () => onUse(p, 'system')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use as system prompt', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.IconButton, {
    icon: "admin-page",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Duplicate', 'botisst-ai-chat-assistant'),
    onClick: () => setEdit({
      ...p,
      id: undefined,
      builtin: false,
      title: `${p.title} (${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('copy', 'botisst-ai-chat-assistant')})`
    })
  }), !p.builtin && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.IconButton, {
    icon: "edit",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit', 'botisst-ai-chat-assistant'),
    onClick: () => setEdit(p)
  }), !p.builtin && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.IconButton, {
    icon: "trash",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Delete', 'botisst-ai-chat-assistant'),
    onClick: () => setDel(p)
  }))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("pre", null, p.content))), del && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_ui__WEBPACK_IMPORTED_MODULE_6__.Confirm, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Delete prompt?', 'botisst-ai-chat-assistant'),
    message: del.title,
    confirmLabel: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Delete', 'botisst-ai-chat-assistant'),
    onCancel: () => setDel(null),
    onConfirm: async () => {
      await (0,_shared_api__WEBPACK_IMPORTED_MODULE_3__.request)(`ai/prompts/${del.id}`, {
        method: 'DELETE'
      });
      setDel(null);
      load();
    }
  }));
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

/***/ "./src/ai/shared/chat.jsx"
/*!********************************!*\
  !*** ./src/ai/shared/chat.jsx ***!
  \********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   ChatThread: () => (/* binding */ ChatThread),
/* harmony export */   Composer: () => (/* binding */ Composer),
/* harmony export */   UsageSummary: () => (/* binding */ UsageSummary),
/* harmony export */   useChat: () => (/* binding */ useChat)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _api__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./api */ "./src/ai/shared/api.js");
/* harmony import */ var _markdown__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./markdown */ "./src/ai/shared/markdown.jsx");
/* harmony import */ var _ui__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./ui */ "./src/ai/shared/ui.jsx");

/**
 * Shared chat engine + UI used by both the Playground and the Workspace.
 */





let keySeq = 0;
const newKey = () => `m${++keySeq}`;

/**
 * Chat state machine.
 *
 * @param {Object}   opts
 * @param {Function} opts.getRequest  () => request fields (provider, model, system, params, knowledge, stream, module, conversation_id).
 * @param {Function} opts.beforeSend  async () => conversationId | null (lazily create a conversation).
 * @param {Function} opts.onDone      ( result, assistantMessage ) => void.
 * @param {Function} opts.onError     ( error ) => void.
 */
function useChat({
  getRequest,
  beforeSend,
  onDone,
  onError
} = {}) {
  const [messages, setMessages] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const [busy, setBusy] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const abortRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);
  const messagesRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(messages);
  messagesRef.current = messages;
  const patch = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)((key, fn) => {
    setMessages(list => list.map(m => m.key === key ? {
      ...m,
      ...fn(m)
    } : m));
  }, []);
  const run = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(async (history, truncateFrom) => {
    const key = newKey();
    setMessages([...history, {
      key,
      role: 'assistant',
      content: '',
      streaming: true,
      meta: {}
    }]);
    setBusy(true);
    const controller = new AbortController();
    abortRef.current = controller;
    const req = getRequest();
    let lastUserKey = null;
    for (let i = history.length - 1; i >= 0; i--) {
      if (history[i].role === 'user') {
        lastUserKey = history[i].key;
        break;
      }
    }
    try {
      var _result$text;
      let conversationId = req.conversation_id;
      if (beforeSend) {
        conversationId = (await beforeSend()) || conversationId;
      }
      const body = {
        ...req,
        conversation_id: conversationId || undefined,
        truncate_from: truncateFrom || undefined,
        messages: history.filter(m => !m.error).map(m => ({
          role: m.role,
          content: m.content,
          attachments: m.role === 'user' && m.attachments ? m.attachments.map(_api__WEBPACK_IMPORTED_MODULE_3__.attachmentPayload) : undefined
        }))
      };
      let acc = '';
      const result = await (0,_api__WEBPACK_IMPORTED_MODULE_3__.chat)(body, {
        signal: controller.signal,
        onMeta: meta => {
          patch(key, m => ({
            meta: {
              ...m.meta,
              ...meta
            }
          }));
          if (meta.user_message_id && lastUserKey) {
            patch(lastUserKey, () => ({
              id: meta.user_message_id
            }));
          }
        },
        onDelta: text => {
          acc += text;
          patch(key, () => ({
            content: acc
          }));
        }
      });
      const finalText = (_result$text = result.text) !== null && _result$text !== void 0 ? _result$text : acc;
      patch(key, m => ({
        id: result.assistant_message_id,
        content: finalText,
        streaming: false,
        meta: {
          ...m.meta,
          ...result
        }
      }));
      onDone?.(result, {
        key,
        content: finalText
      });
    } catch (e) {
      if (e.name === 'AbortError') {
        patch(key, m => ({
          streaming: false,
          stopped: true,
          content: m.content
        }));
      } else {
        patch(key, m => ({
          streaming: false,
          error: e.message,
          content: e.partial || m.content,
          meta: {
            ...m.meta,
            status: 'error',
            code: e.code
          }
        }));
        onError?.(e);
      }
    } finally {
      setBusy(false);
      abortRef.current = null;
    }
  }, [getRequest, beforeSend, onDone, onError, patch]);
  const send = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)((text, attachments = []) => {
    if (busy || !text.trim() && !attachments.length) {
      return;
    }
    run([...messagesRef.current.filter(m => !m.error || m.role === 'user'), {
      key: newKey(),
      role: 'user',
      content: text,
      attachments
    }]);
  }, [busy, run]);
  const stop = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => abortRef.current?.abort(), []);
  const regenerate = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    if (busy) {
      return;
    }
    const list = messagesRef.current;
    let idx = list.length - 1;
    while (idx >= 0 && list[idx].role !== 'user') {
      idx--;
    }
    if (idx < 0) {
      return;
    }
    const history = list.slice(0, idx + 1);
    run(history, list[idx].id);
  }, [busy, run]);
  const editAndResend = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)((index, text) => {
    if (busy) {
      return;
    }
    const list = messagesRef.current;
    const target = list[index];
    if (!target || target.role !== 'user' || !text.trim()) {
      return;
    }
    run([...list.slice(0, index), {
      ...target,
      content: text
    }], target.id);
  }, [busy, run]);
  const reset = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(() => {
    abortRef.current?.abort();
    setMessages([]);
  }, []);
  const load = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(list => {
    setMessages((list || []).map(m => ({
      key: newKey(),
      id: m.id,
      role: m.role,
      content: m.content,
      meta: m.meta && Object.keys(m.meta).length ? m.meta : {},
      attachments: (m.meta?.attachments || []).map(a => ({
        ...a,
        restored: true
      }))
    })));
  }, []);
  return {
    messages,
    busy,
    send,
    stop,
    regenerate,
    editAndResend,
    reset,
    load,
    setMessages
  };
}

/* ------------------------------- Thread ------------------------------- */

function AssistantMeta({
  meta
}) {
  if (!meta || !meta.model && !meta.usage) {
    return null;
  }
  const parts = [];
  if (meta.model) {
    parts.push(meta.model);
  }
  if (meta.usage?.total_tokens !== undefined && meta.usage?.total_tokens !== null) {
    /* translators: %s: token count */
    parts.push(`${(0,_ui__WEBPACK_IMPORTED_MODULE_5__.fmtTokens)(meta.usage.total_tokens)} ${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('tokens', 'botisst-ai-chat-assistant')}`);
  }
  if (meta.duration_ms) {
    parts.push((0,_ui__WEBPACK_IMPORTED_MODULE_5__.fmtMs)(meta.duration_ms));
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg__meta"
  }, parts.join(' · '));
}
function Sources({
  sources
}) {
  const [open, setOpen] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  if (!sources?.length) {
    return null;
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg__sources"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    onClick: () => setOpen(!open),
    "aria-expanded": open
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: `dashicons dashicons-arrow-${open ? 'down' : 'right'}-alt2`,
    "aria-hidden": "true"
  }), sources.length, " ", sources.length === 1 ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('source', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('sources', 'botisst-ai-chat-assistant')), open && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("ul", null, sources.map((s, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("li", {
    key: i
  }, s.url ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
    href: s.url,
    target: "_blank",
    rel: "noopener noreferrer"
  }, s.title || s.url) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("strong", null, s.title)))));
}
function UserMessage({
  message,
  index,
  onEdit,
  disabled
}) {
  const [editing, setEditing] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [draft, setDraft] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(message.content);
  if (editing) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "baca-msg baca-msg--user is-editing"
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("textarea", {
      className: "baca-input baca-textarea",
      rows: 3,
      value: draft,
      onChange: e => setDraft(e.target.value),
      "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit message', 'botisst-ai-chat-assistant')
    }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
      className: "baca-msg__actions is-visible"
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
      size: "sm",
      onClick: () => setEditing(false)
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Cancel', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
      size: "sm",
      variant: "primary",
      onClick: () => {
        setEditing(false);
        onEdit(index, draft);
      }
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Save & resend', 'botisst-ai-chat-assistant'))));
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg baca-msg--user"
  }, message.attachments?.length > 0 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg__atts"
  }, message.attachments.map((a, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    key: i,
    className: "baca-chip"
  }, a.preview ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    src: a.preview,
    alt: ""
  }) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-media-default",
    "aria-hidden": "true"
  }), a.name))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg__bubble"
  }, message.content), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg__actions"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "admin-page",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Copy message', 'botisst-ai-chat-assistant'),
    onClick: () => (0,_markdown__WEBPACK_IMPORTED_MODULE_4__.copyText)(message.content)
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "edit",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Edit and resend', 'botisst-ai-chat-assistant'),
    disabled: disabled,
    onClick: () => {
      setDraft(message.content);
      setEditing(true);
    }
  })));
}

/**
 * Message list with stick-to-bottom scrolling.
 */
function ChatThread({
  chat,
  empty,
  showSources = true
}) {
  const {
    messages,
    busy,
    regenerate,
    editAndResend
  } = chat;
  const endRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)();
  const boxRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)();
  const stick = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(true);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (stick.current) {
      endRef.current?.scrollIntoView({
        block: 'end'
      });
    }
  }, [messages]);
  const lastAssistant = [...messages].reverse().findIndex(m => m.role === 'assistant');
  const lastIdx = lastAssistant === -1 ? -1 : messages.length - 1 - lastAssistant;
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-thread",
    ref: boxRef,
    role: "log",
    "aria-live": "polite",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Conversation', 'botisst-ai-chat-assistant'),
    onScroll: e => {
      const el = e.currentTarget;
      stick.current = el.scrollHeight - el.scrollTop - el.clientHeight < 80;
    }
  }, !messages.length && empty, messages.map((m, i) => m.role === 'user' ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(UserMessage, {
    key: m.key,
    message: m,
    index: i,
    onEdit: editAndResend,
    disabled: busy
  }) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    key: m.key,
    className: (0,_ui__WEBPACK_IMPORTED_MODULE_5__.cx)('baca-msg baca-msg--assistant', m.error && 'has-error')
  }, m.content ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_markdown__WEBPACK_IMPORTED_MODULE_4__.Markdown, null, m.content) : m.streaming ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-typing",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generating', 'botisst-ai-chat-assistant')
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("i", null), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("i", null), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("i", null)) : null, m.streaming && m.content && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "baca-caret",
    "aria-hidden": "true"
  }), m.stopped && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg__note"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generation stopped.', 'botisst-ai-chat-assistant')), m.error && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg__error",
    role: "alert"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-warning",
    "aria-hidden": "true"
  }), " ", m.error), showSources && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(Sources, {
    sources: m.meta?.sources
  }), m.meta?.context_trimmed > 0 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg__note"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Older messages were left out to fit the context window.', 'botisst-ai-chat-assistant')), m.meta?.dropped_params?.length > 0 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg__note"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Not supported by this model and not sent:', 'botisst-ai-chat-assistant'), " ", m.meta.dropped_params.join(', ')), !m.streaming && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(AssistantMeta, {
    meta: m.meta
  }), !m.streaming && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-msg__actions"
  }, m.content && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "admin-page",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Copy response', 'botisst-ai-chat-assistant'),
    onClick: () => (0,_markdown__WEBPACK_IMPORTED_MODULE_4__.copyText)(m.content)
  }), i === lastIdx && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "update",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Regenerate response', 'botisst-ai-chat-assistant'),
    disabled: busy,
    onClick: regenerate
  })))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    ref: endRef
  }));
}

/* ------------------------------- Composer ------------------------------- */

const ACCEPT = 'image/png,image/jpeg,image/webp,image/gif,application/pdf,.txt,.md,.csv,.json,.html,.xml,.log,.js,.css,.php,.py,.yml,.yaml';
function Composer({
  onSend,
  busy,
  onStop,
  canAttach = true,
  maxMb = 8,
  placeholder,
  toolbar,
  extraAttachments = [],
  onRemoveExtra,
  notify,
  disabled
}) {
  const [text, setText] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [atts, setAtts] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const [drag, setDrag] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const fileRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)();
  const taRef = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)();
  const addFiles = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(async files => {
    for (const f of Array.from(files)) {
      try {
        const att = await (0,_api__WEBPACK_IMPORTED_MODULE_3__.toAttachment)(f, maxMb);
        setAtts(a => [...a, att].slice(0, 6));
      } catch (e) {
        notify?.(e.message, 'error');
      }
    }
  }, [maxMb, notify]);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    const ta = taRef.current;
    if (ta) {
      ta.style.height = 'auto';
      ta.style.height = Math.min(ta.scrollHeight, 220) + 'px';
    }
  }, [text]);
  const submit = () => {
    if (busy || disabled) {
      return;
    }
    const all = [...extraAttachments, ...atts];
    if (!text.trim() && !all.length) {
      return;
    }
    onSend(text, all);
    setText('');
    setAtts([]);
  };
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: (0,_ui__WEBPACK_IMPORTED_MODULE_5__.cx)('baca-composer', drag && 'is-drag'),
    onDragOver: e => {
      if (canAttach) {
        e.preventDefault();
        setDrag(true);
      }
    },
    onDragLeave: () => setDrag(false),
    onDrop: e => {
      setDrag(false);
      if (canAttach && e.dataTransfer.files?.length) {
        e.preventDefault();
        addFiles(e.dataTransfer.files);
      }
    }
  }, (atts.length > 0 || extraAttachments.length > 0) && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-composer__atts"
  }, extraAttachments.map((a, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    key: 'x' + i,
    className: "baca-chip"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-admin-page",
    "aria-hidden": "true"
  }), a.name, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Remove attachment', 'botisst-ai-chat-assistant'),
    onClick: () => onRemoveExtra?.(i)
  }, "\xD7"))), atts.map((a, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    key: i,
    className: "baca-chip"
  }, a.preview ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    src: a.preview,
    alt: ""
  }) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    className: "dashicons dashicons-media-default",
    "aria-hidden": "true"
  }), a.name, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("button", {
    type: "button",
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Remove attachment', 'botisst-ai-chat-assistant'),
    onClick: () => setAtts(x => x.filter((_, j) => j !== i))
  }, "\xD7")))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("textarea", {
    ref: taRef,
    className: "baca-composer__input",
    rows: 1,
    value: text,
    disabled: disabled,
    placeholder: placeholder || (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Type a message… (Enter to send, Shift+Enter for a new line)', 'botisst-ai-chat-assistant'),
    "aria-label": (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Message', 'botisst-ai-chat-assistant'),
    onChange: e => setText(e.target.value),
    onKeyDown: e => {
      if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
        e.preventDefault();
        submit();
      }
    },
    onPaste: e => {
      const files = Array.from(e.clipboardData?.files || []);
      if (canAttach && files.length) {
        e.preventDefault();
        addFiles(files);
      }
    }
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-composer__bar"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-composer__tools"
  }, canAttach && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("input", {
    ref: fileRef,
    type: "file",
    multiple: true,
    hidden: true,
    accept: ACCEPT,
    onChange: e => {
      addFiles(e.target.files);
      e.target.value = '';
    }
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ui__WEBPACK_IMPORTED_MODULE_5__.IconButton, {
    icon: "paperclip",
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Attach files or images', 'botisst-ai-chat-assistant'),
    onClick: () => fileRef.current?.click()
  })), toolbar), busy ? (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    variant: "secondary",
    icon: "controls-pause",
    onClick: onStop
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Stop', 'botisst-ai-chat-assistant')) : (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_ui__WEBPACK_IMPORTED_MODULE_5__.Button, {
    variant: "primary",
    icon: "arrow-up-alt2",
    onClick: submit,
    disabled: disabled || !text.trim() && !atts.length && !extraAttachments.length
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Send', 'botisst-ai-chat-assistant'))));
}

/** Compact token / cost / timing summary for a message. */
function UsageSummary({
  meta
}) {
  if (!meta) {
    return null;
  }
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dl", {
    className: "baca-stats"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Input tokens', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, (0,_ui__WEBPACK_IMPORTED_MODULE_5__.fmtTokens)(meta.usage?.input_tokens))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Output tokens', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, (0,_ui__WEBPACK_IMPORTED_MODULE_5__.fmtTokens)(meta.usage?.output_tokens))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Total tokens', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, (0,_ui__WEBPACK_IMPORTED_MODULE_5__.fmtTokens)(meta.usage?.total_tokens))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Estimated cost', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, (0,_ui__WEBPACK_IMPORTED_MODULE_5__.fmtCost)(meta.cost))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dt", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Response time', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("dd", null, (0,_ui__WEBPACK_IMPORTED_MODULE_5__.fmtMs)(meta.duration_ms))));
}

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
/*!************************************!*\
  !*** ./src/ai/playground/index.js ***!
  \************************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _shared_ai_css__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! ../shared/ai.css */ "./src/ai/shared/ai.css");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _Playground__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./Playground */ "./src/ai/playground/Playground.jsx");




document.addEventListener('DOMContentLoaded', () => {
  const root = document.getElementById('baca-ai-root');
  if (root) {
    (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_2__.render)((0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_Playground__WEBPACK_IMPORTED_MODULE_3__["default"], null), root);
  }
});
})();

/******/ })()
;
//# sourceMappingURL=baca-playground.js.map