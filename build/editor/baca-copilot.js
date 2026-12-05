/******/ (() => { // webpackBootstrap
/******/ 	"use strict";
/******/ 	var __webpack_modules__ = ({

/***/ "./src/ai/copilot/Copilot.jsx"
/*!************************************!*\
  !*** ./src/ai/copilot/Copilot.jsx ***!
  \************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ Copilot)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_data__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _wordpress_editor__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @wordpress/editor */ "@wordpress/editor");
/* harmony import */ var _wordpress_editor__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(_wordpress_editor__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var _wordpress_edit_post__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! @wordpress/edit-post */ "@wordpress/edit-post");
/* harmony import */ var _wordpress_edit_post__WEBPACK_IMPORTED_MODULE_6___default = /*#__PURE__*/__webpack_require__.n(_wordpress_edit_post__WEBPACK_IMPORTED_MODULE_6__);
/* harmony import */ var _wordpress_commands__WEBPACK_IMPORTED_MODULE_7__ = __webpack_require__(/*! @wordpress/commands */ "@wordpress/commands");
/* harmony import */ var _wordpress_commands__WEBPACK_IMPORTED_MODULE_7___default = /*#__PURE__*/__webpack_require__.n(_wordpress_commands__WEBPACK_IMPORTED_MODULE_7__);
/* harmony import */ var _shared_api__WEBPACK_IMPORTED_MODULE_8__ = __webpack_require__(/*! ../shared/api */ "./src/ai/shared/api.js");
/* harmony import */ var _shared_markdown__WEBPACK_IMPORTED_MODULE_9__ = __webpack_require__(/*! ../shared/markdown */ "./src/ai/shared/markdown.jsx");
/* harmony import */ var _shared_ui__WEBPACK_IMPORTED_MODULE_10__ = __webpack_require__(/*! ../shared/ui */ "./src/ai/shared/ui.jsx");
/* harmony import */ var _bus__WEBPACK_IMPORTED_MODULE_11__ = __webpack_require__(/*! ./bus */ "./src/ai/copilot/bus.js");
/* harmony import */ var _toolbar__WEBPACK_IMPORTED_MODULE_12__ = __webpack_require__(/*! ./toolbar */ "./src/ai/copilot/toolbar.js");
/* harmony import */ var _editor__WEBPACK_IMPORTED_MODULE_13__ = __webpack_require__(/*! ./editor */ "./src/ai/copilot/editor.js");
/* harmony import */ var _CopilotImages__WEBPACK_IMPORTED_MODULE_14__ = __webpack_require__(/*! ./CopilotImages */ "./src/ai/copilot/CopilotImages.jsx");















const PluginSidebar = _wordpress_editor__WEBPACK_IMPORTED_MODULE_5__.PluginSidebar || _wordpress_edit_post__WEBPACK_IMPORTED_MODULE_6__.PluginSidebar;
const PluginSidebarMoreMenuItem = _wordpress_editor__WEBPACK_IMPORTED_MODULE_5__.PluginSidebarMoreMenuItem || _wordpress_edit_post__WEBPACK_IMPORTED_MODULE_6__.PluginSidebarMoreMenuItem;
const QUICK_COMMANDS = [['improve', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Improve writing', 'botisst-ai-chat-assistant')], ['fix_grammar', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Fix grammar', 'botisst-ai-chat-assistant')], ['shorter', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Make text shorter', 'botisst-ai-chat-assistant')], ['longer', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Make text longer', 'botisst-ai-chat-assistant')], ['simplify', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Simplify text', 'botisst-ai-chat-assistant')], ['continue', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Continue writing', 'botisst-ai-chat-assistant')], ['summarize', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Summarize', 'botisst-ai-chat-assistant')], ['outline', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generate article outline', 'botisst-ai-chat-assistant')]];

/** Registers AI commands in the editor command palette (Ctrl/Cmd+K). */
function CopilotCommands() {
  QUICK_COMMANDS.forEach(([action, label]) => {
    // eslint-disable-next-line react-hooks/rules-of-hooks -- static list, stable order.
    (0,_wordpress_commands__WEBPACK_IMPORTED_MODULE_7__.useCommand)({
      name: `baca-ai/${action}`,
      label: `${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('AI:', 'botisst-ai-chat-assistant')} ${label}`,
      icon: 'format-chat',
      callback: ({
        close
      }) => {
        close();
        (0,_toolbar__WEBPACK_IMPORTED_MODULE_12__.openSidebar)();
        setTimeout(() => _bus__WEBPACK_IMPORTED_MODULE_11__.bus.run({
          action,
          source: 'command'
        }), 80);
      }
    });
  });
  return null;
}
const WRITING_GROUPS = cfg => {
  const by = g => cfg.actions.filter(a => a.group === g);
  return {
    writing: by('writing'),
    seo: by('seo')
  };
};
function Copilot() {
  const [boot, setBoot] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [cfg, setCfg] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [loadErr, setLoadErr] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [sel, setSel] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({
    provider: '',
    model: ''
  });
  const [tone, setTone] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [customTone, setCustomTone] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [language, setLanguage] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [prompt, setPrompt] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [ctx, setCtx] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({
    selection: true,
    block: true,
    title: false,
    post: false,
    excerpt: false,
    knowledge: false
  });
  const [busy, setBusy] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [error, setError] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [result, setResult] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(null);
  const [note, setNote] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const lastRun = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useRef)(null);
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    Promise.all([(0,_shared_api__WEBPACK_IMPORTED_MODULE_8__.request)('ai/bootstrap'), (0,_shared_api__WEBPACK_IMPORTED_MODULE_8__.request)('ai/copilot/config')]).then(([b, c]) => {
      setBoot(b);
      setCfg(c);
      setTone(c.copilot.default_tone || '');
      setLanguage(c.copilot.default_language || '');
      const configured = b.providers.filter(p => p.configured);
      const has = p => (b.models[p] || []).some(m => m.text);
      const provider = configured.find(p => p.id === b.defaults.provider && has(p.id))?.id || configured.find(p => has(p.id))?.id || '';
      const models = (b.models[provider] || []).filter(m => m.text);
      setSel({
        provider,
        model: models.find(m => m.id === b.defaults.text_model)?.id || models[0]?.id || ''
      });
    }).catch(e => setLoadErr(e.message));
  }, []);
  const run = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useCallback)(async (action, opts = {}) => {
    if (!sel.model) {
      setError((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Choose a provider and model first.', 'botisst-ai-chat-assistant'));
      return;
    }
    const c = (0,_editor__WEBPACK_IMPORTED_MODULE_13__.collectContext)();
    const choice = opts.forceCtx || ctx;
    const context = {};
    ['selection', 'block', 'title', 'post', 'excerpt'].forEach(k => {
      if (choice[k] && c[k]) {
        context[k] = c[k];
      }
    });
    // Toolbar / command invocations on a block always send that block.
    if (opts.source === 'block' && c.block) {
      context.block = c.block;
    }
    setBusy(true);
    setError('');
    setNote('');
    lastRun.current = {
      action,
      opts
    };
    try {
      var _opts$prompt;
      const r = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_8__.request)('ai/copilot/run', {
        method: 'POST',
        data: {
          action,
          prompt: (_opts$prompt = opts.prompt) !== null && _opts$prompt !== void 0 ? _opts$prompt : prompt,
          tone: tone === 'custom' ? 'custom' : tone,
          custom_tone: customTone,
          language,
          provider: sel.provider,
          model: sel.model,
          context,
          knowledge: ctx.knowledge ? {
            enabled: true,
            sources: ['rag', 'posts']
          } : undefined,
          post_id: c.postId
        }
      });
      setResult({
        ...r,
        action,
        usedSelection: !!context.selection && c.selectionInfo,
        blockId: c.selectedBlock?.clientId,
        sentContext: Object.keys(context)
      });
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  }, [sel, ctx, prompt, tone, customTone, language]);

  // Requests coming from the block toolbar / command palette.
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (!cfg) {
      return undefined;
    }
    return _bus__WEBPACK_IMPORTED_MODULE_11__.bus.onRun(d => {
      if (d.images) {
        document.querySelector('.baca-cp-images-anchor')?.scrollIntoView?.();
        return;
      }
      if (d.action) {
        run(d.action, {
          source: d.source
        });
      }
    });
  }, [cfg, run]);
  const textModels = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => boot ? (boot.models[sel.provider] || []).filter(m => m.text) : [], [boot, sel.provider]);
  const configured = boot?.providers.filter(p => p.configured) || [];

  /* ----------------------------- Insertion ----------------------------- */

  const blocks = () => (0,_editor__WEBPACK_IMPORTED_MODULE_13__.markdownToBlocks)(result.text);
  const guard = fn => () => {
    try {
      fn();
      setNote('');
    } catch (e) {
      setError((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Could not insert the content. Please try again or copy it instead.', 'botisst-ai-chat-assistant'));
    }
  };
  const doReplace = guard(() => {
    if (result.usedSelection) {
      var _cur$attributes$resul;
      const cur = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_3__.select)('core/block-editor').getBlock(result.usedSelection.clientId);
      const html = String((_cur$attributes$resul = cur?.attributes?.[result.usedSelection.attributeKey]) !== null && _cur$attributes$resul !== void 0 ? _cur$attributes$resul : '');
      if (html !== result.usedSelection.html) {
        throw new Error('stale');
      }
      (0,_editor__WEBPACK_IMPORTED_MODULE_13__.replaceSelection)(result.usedSelection, (0,_shared_markdown__WEBPACK_IMPORTED_MODULE_9__.markdownToPlain)(result.text));
    } else if (result.blockId && (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_3__.select)('core/block-editor').getBlock(result.blockId)) {
      const b = blocks();
      if (!b.length) {
        throw new Error('empty');
      }
      (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_3__.dispatch)('core/block-editor').selectBlock(result.blockId);
      (0,_editor__WEBPACK_IMPORTED_MODULE_13__.replaceSelectedBlock)(b);
    } else {
      throw new Error('nothing');
    }
    setResult(null);
  });
  const doInsert = where => guard(() => {
    const b = blocks();
    if (!b.length) {
      throw new Error('empty');
    }
    if (where === 'end') {
      (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_3__.dispatch)('core/block-editor').insertBlocks(b);
    } else {
      (0,_editor__WEBPACK_IMPORTED_MODULE_13__.insertBlocks)(b, where);
    }
    setResult(null);
  });
  const canReplace = result && (result.usedSelection || result.blockId && (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_3__.select)('core/block-editor').getBlock(result.blockId));
  const groups = cfg ? WRITING_GROUPS(cfg) : null;
  const applyAs = (kind, text) => () => {
    const ed = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_3__.dispatch)('core/editor');
    if (kind === 'title') {
      ed.editPost({
        title: text
      });
    } else if (kind === 'excerpt') {
      ed.editPost({
        excerpt: text
      });
    } else if (kind === 'slug') {
      ed.editPost({
        slug: text
      });
    } else if (kind === 'alt') {
      const b = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_3__.select)('core/block-editor').getSelectedBlock();
      if (b && ['core/image', 'core/cover'].includes(b.name)) {
        (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_3__.dispatch)('core/block-editor').updateBlockAttributes(b.clientId, b.name === 'core/image' ? {
          alt: text
        } : {
          alt: text
        });
      } else {
        setNote((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Select an Image or Cover block first.', 'botisst-ai-chat-assistant'));
        return;
      }
    }
    setNote((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Applied. Use Undo to revert.', 'botisst-ai-chat-assistant'));
  };
  const jsonActions = {
    seo_titles: [['title', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use as post title', 'botisst-ai-chat-assistant')]],
    seo_excerpt: [['excerpt', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use as excerpt', 'botisst-ai-chat-assistant')]],
    seo_slug: [['slug', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Use as slug', 'botisst-ai-chat-assistant')]],
    seo_alt: [['alt', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Apply to selected image', 'botisst-ai-chat-assistant')]]
  };
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(CopilotCommands, null), PluginSidebarMoreMenuItem && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(PluginSidebarMoreMenuItem, {
    target: "baca-copilot",
    icon: "format-chat"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Botisst AI Copilot', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(PluginSidebar, {
    name: "baca-copilot",
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Botisst AI Copilot', 'botisst-ai-chat-assistant'),
    icon: "format-chat"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp"
  }, loadErr && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Notice, {
    status: "error",
    isDismissible: false
  }, loadErr), !cfg && !loadErr && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Spinner, null)), cfg && boot && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, !configured.length && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Notice, {
    status: "warning",
    isDismissible: false
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No AI provider is configured.', 'botisst-ai-chat-assistant'), " ", (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
    href: window.baca_ai.providers_url
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Add an API key', 'botisst-ai-chat-assistant')))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Model', 'botisst-ai-chat-assistant'),
    initialOpen: false
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.SelectControl, {
    __nextHasNoMarginBottom: true,
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Provider', 'botisst-ai-chat-assistant'),
    value: sel.provider,
    options: configured.map(p => ({
      value: p.id,
      label: p.label
    })),
    onChange: p => setSel({
      provider: p,
      model: (boot.models[p] || []).find(m => m.text)?.id || ''
    })
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.SelectControl, {
    __nextHasNoMarginBottom: true,
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Model', 'botisst-ai-chat-assistant'),
    value: sel.model,
    options: textModels.map(m => ({
      value: m.id,
      label: m.name || m.id
    })),
    onChange: m => setSel({
      ...sel,
      model: m
    })
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Context to send', 'botisst-ai-chat-assistant'),
    initialOpen: false
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "description"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Only ticked items are sent to your AI provider.', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-ctx"
  }, [['selection', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Selected text', 'botisst-ai-chat-assistant')], ['block', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Current block', 'botisst-ai-chat-assistant')], ['title', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Post title', 'botisst-ai-chat-assistant')], ['excerpt', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Post excerpt', 'botisst-ai-chat-assistant')], ['post', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Entire post', 'botisst-ai-chat-assistant')], ['knowledge', (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Knowledge base sources', 'botisst-ai-chat-assistant')]].map(([k, label]) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.CheckboxControl, {
    key: k,
    __nextHasNoMarginBottom: true,
    label: label,
    checked: !!ctx[k],
    onChange: v => setCtx({
      ...ctx,
      [k]: v
    })
  })))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Tone & language', 'botisst-ai-chat-assistant'),
    initialOpen: false
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.SelectControl, {
    __nextHasNoMarginBottom: true,
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Tone', 'botisst-ai-chat-assistant'),
    value: tone,
    options: [{
      value: '',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Default', 'botisst-ai-chat-assistant')
    }, ...cfg.tones.map(t => ({
      value: t,
      label: t.charAt(0).toUpperCase() + t.slice(1)
    })), {
      value: 'custom',
      label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Custom…', 'botisst-ai-chat-assistant')
    }],
    onChange: setTone
  }), tone === 'custom' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.TextControl, {
    __nextHasNoMarginBottom: true,
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Custom tone', 'botisst-ai-chat-assistant'),
    value: customTone,
    onChange: setCustomTone,
    placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('e.g. witty but respectful', 'botisst-ai-chat-assistant')
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.TextControl, {
    __nextHasNoMarginBottom: true,
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Language', 'botisst-ai-chat-assistant'),
    help: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Leave empty to match the content. Also used as the translation target.', 'botisst-ai-chat-assistant'),
    value: language,
    onChange: setLanguage,
    placeholder: "English, Espa\xF1ol, Deutsch\u2026"
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-section"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h3", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Custom prompt', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.TextareaControl, {
    __nextHasNoMarginBottom: true,
    rows: 3,
    value: prompt,
    onChange: setPrompt,
    placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Describe what to write, or add extra instructions…', 'botisst-ai-chat-assistant')
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-btnrow"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    variant: "primary",
    isBusy: busy,
    disabled: busy || !sel.model || !prompt.trim(),
    onClick: () => run('generate')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generate content', 'botisst-ai-chat-assistant')))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Writing tools', 'botisst-ai-chat-assistant'),
    initialOpen: true
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-actions"
  }, groups.writing.filter(a => a.id !== 'generate').map(a => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    key: a.id,
    size: "small",
    variant: "secondary",
    disabled: busy || !sel.model,
    onClick: () => run(a.id)
  }, a.label)))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('SEO assistance', 'botisst-ai-chat-assistant'),
    initialOpen: false
  }, cfg.seo_plugin && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "description"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Detected:', 'botisst-ai-chat-assistant'), " ", cfg.seo_plugin, ". ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Suggestions never overwrite your SEO plugin fields — copy them in yourself.', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-actions"
  }, groups.seo.map(a => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    key: a.id,
    size: "small",
    variant: "secondary",
    disabled: busy || !sel.model,
    onClick: () => run(a.id)
  }, a.label))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "description"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Suggestions are ideas, not guarantees of search rankings.', 'botisst-ai-chat-assistant'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-section",
    "aria-live": "polite"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("h3", null, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Result', 'botisst-ai-chat-assistant')), busy && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Spinner, null), " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generating…', 'botisst-ai-chat-assistant')), error && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Notice, {
    status: "error",
    onRemove: () => setError('')
  }, error), note && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Notice, {
    status: "success",
    onRemove: () => setNote('')
  }, note), !busy && !result && !error && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "description"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Pick an action, or select text and use the AI button in the block toolbar. Results are previewed here before anything changes in your post.', 'botisst-ai-chat-assistant')), result && !busy && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, result.format === 'markdown' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-preview"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_shared_markdown__WEBPACK_IMPORTED_MODULE_9__.Markdown, null, result.text)), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-btnrow"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    variant: "primary",
    size: "small",
    disabled: !canReplace,
    onClick: doReplace,
    title: canReplace ? '' : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Select text or a block to replace.', 'botisst-ai-chat-assistant')
  }, result.usedSelection ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Replace selected text', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Replace block', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    size: "small",
    variant: "secondary",
    onClick: doInsert('before')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Insert before', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    size: "small",
    variant: "secondary",
    onClick: doInsert('after')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Insert after', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    size: "small",
    variant: "secondary",
    onClick: doInsert('end')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Insert as new blocks', 'botisst-ai-chat-assistant'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-btnrow"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    size: "small",
    variant: "tertiary",
    onClick: async () => setNote((await (0,_shared_markdown__WEBPACK_IMPORTED_MODULE_9__.copyText)(result.text)) ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Copied.', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Could not copy.', 'botisst-ai-chat-assistant'))
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Copy', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    size: "small",
    variant: "tertiary",
    onClick: () => lastRun.current && run(lastRun.current.action, lastRun.current.opts)
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Regenerate', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    size: "small",
    variant: "tertiary",
    isDestructive: true,
    onClick: () => setResult(null)
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Discard', 'botisst-ai-chat-assistant')))), result.format === 'json' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("ul", {
    className: "baca-cp-list"
  }, result.items.map((it, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("li", {
    key: i
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", null, it), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("span", {
    style: {
      display: 'flex',
      gap: 4,
      flexShrink: 0,
      flexWrap: 'wrap',
      justifyContent: 'flex-end'
    }
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    size: "small",
    variant: "tertiary",
    onClick: async () => setNote((await (0,_shared_markdown__WEBPACK_IMPORTED_MODULE_9__.copyText)(it)) ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Copied.', 'botisst-ai-chat-assistant') : '')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Copy', 'botisst-ai-chat-assistant')), (jsonActions[result.action] || []).map(([k, label]) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    key: k,
    size: "small",
    variant: "secondary",
    onClick: applyAs(k, it)
  }, label)))))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-btnrow"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    size: "small",
    variant: "tertiary",
    onClick: () => lastRun.current && run(lastRun.current.action, lastRun.current.opts)
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Regenerate', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    size: "small",
    variant: "tertiary",
    isDestructive: true,
    onClick: () => setResult(null)
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Discard', 'botisst-ai-chat-assistant')))), result.format === 'links' && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, !result.items.length && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "description"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No related published content was found.', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("ul", {
    className: "baca-cp-list"
  }, result.items.map((it, i) => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("li", {
    key: i
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("a", {
    href: it.url,
    target: "_blank",
    rel: "noopener noreferrer"
  }, it.title), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_4__.Button, {
    size: "small",
    variant: "tertiary",
    onClick: async () => setNote((await (0,_shared_markdown__WEBPACK_IMPORTED_MODULE_9__.copyText)(it.url)) ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Link copied.', 'botisst-ai-chat-assistant') : '')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Copy link', 'botisst-ai-chat-assistant')))))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "description",
    style: {
      marginTop: 8
    }
  }, result.model && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, result.provider, " / ", result.model, " \xB7 "), result.usage ? `${(0,_shared_ui__WEBPACK_IMPORTED_MODULE_10__.fmtTokens)(result.usage.input_tokens)} → ${(0,_shared_ui__WEBPACK_IMPORTED_MODULE_10__.fmtTokens)(result.usage.output_tokens)} ${(0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('tokens', 'botisst-ai-chat-assistant')} · ` : '', (0,_shared_ui__WEBPACK_IMPORTED_MODULE_10__.fmtMs)(result.duration_ms), result.cost !== null && result.cost !== undefined ? ` · ${(0,_shared_ui__WEBPACK_IMPORTED_MODULE_10__.fmtCost)(result.cost)}` : '', (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("br", null), (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Sent:', 'botisst-ai-chat-assistant'), " ", result.sentContext.length ? result.sentContext.join(', ') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('your prompt only', 'botisst-ai-chat-assistant')), result.sources?.length > 0 && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "description"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Knowledge used:', 'botisst-ai-chat-assistant'), " ", result.sources.map(s => s.title).join(', ')))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-images-anchor"
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_CopilotImages__WEBPACK_IMPORTED_MODULE_14__["default"], {
    boot: boot,
    cfg: cfg,
    getContext: _editor__WEBPACK_IMPORTED_MODULE_13__.collectContext,
    textSel: sel
  })))));
}

/***/ },

/***/ "./src/ai/copilot/CopilotImages.jsx"
/*!******************************************!*\
  !*** ./src/ai/copilot/CopilotImages.jsx ***!
  \******************************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   "default": () => (/* binding */ CopilotImages)
/* harmony export */ });
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! react */ "react");
/* harmony import */ var react__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(react__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _shared_api__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ../shared/api */ "./src/ai/shared/api.js");
/* harmony import */ var _editor__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! ./editor */ "./src/ai/copilot/editor.js");







/**
 * Image generation inside the editor. Reuses the shared Image Generator
 * backend (ai/images/*): history, Media Library saving and cost tracking are
 * identical to the standalone studio.
 */
function CopilotImages({
  boot,
  cfg,
  getContext,
  textSel
}) {
  const imageModels = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useMemo)(() => boot.providers.filter(p => p.configured).flatMap(p => (boot.models[p.id] || []).filter(m => m.image).map(m => ({
    ...m,
    provider: p.id,
    label: `${p.label}: ${m.name || m.id}`
  }))), [boot]);
  const [key, setKey] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(() => {
    const d = boot.defaults.image_model;
    const m = imageModels.find(x => x.id === d) || imageModels[0];
    return m ? `${m.provider}|${m.id}` : '';
  });
  const [prompt, setPrompt] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [ratio, setRatio] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [n, setN] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('1');
  const [busy, setBusy] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(false);
  const [error, setError] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [items, setItems] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)([]);
  const [saved, setSaved] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)({});
  const [note, setNote] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)('');
  const [working, setWorking] = (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useState)(0);
  const [provider, model] = key.split('|');
  const meta = imageModels.find(m => m.provider === provider && m.id === model);
  const caps = meta?.image_caps;
  (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_1__.useEffect)(() => {
    if (caps) {
      setRatio(r => caps.aspect_ratios.includes(r) ? r : caps.aspect_ratios[0]);
      setN(v => String(Math.min(Number(v), caps.max_n, boot.limits.max_images)));
    }
  }, [caps, boot.limits.max_images]);
  if (!imageModels.length) {
    return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.PanelBody, {
      title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('AI Images', 'botisst-ai-chat-assistant'),
      initialOpen: false
    }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
      className: "description"
    }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('No image-capable model is available for your configured providers.', 'botisst-ai-chat-assistant')));
  }
  const fromText = source => {
    const c = getContext();
    const base = source === 'selection' ? c.selection || c.block : source === 'article' ? c.post : c.title;
    if (!base) {
      setError((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('There is no text to use. Select some text or write something first.', 'botisst-ai-chat-assistant'));
      return;
    }
    setError('');
    setPrompt(`An illustration for this content (no text in the image): ${base.slice(0, 800)}`);
  };
  const generate = async () => {
    setBusy(true);
    setError('');
    try {
      const r = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_4__.request)('ai/images/generate', {
        method: 'POST',
        data: {
          provider,
          model,
          prompt,
          aspect_ratio: ratio,
          n: Number(n)
        }
      });
      setItems(r.items);
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const ensureSaved = async item => {
    if (saved[item.id]) {
      return saved[item.id];
    }
    const postId = getContext().postId;
    let meta2 = {};
    try {
      meta2 = (await (0,_shared_api__WEBPACK_IMPORTED_MODULE_4__.request)(`ai/images/${item.id}/describe`, {
        method: 'POST',
        data: {
          provider: textSel.provider,
          model: textSel.model
        }
      })).meta;
    } catch (e) {
      // Alt text generation is best-effort; saving continues without it.
    }
    const r = await (0,_shared_api__WEBPACK_IMPORTED_MODULE_4__.request)(`ai/images/${item.id}/save`, {
      method: 'POST',
      data: {
        ...meta2,
        post_id: postId
      }
    });
    const att = {
      attachment_id: r.attachment_id,
      url: r.url,
      alt: r.alt || meta2.alt || ''
    };
    setSaved(s => ({
      ...s,
      [item.id]: att
    }));
    return att;
  };
  const insert = async (item, mode) => {
    setWorking(item.id);
    setError('');
    try {
      const att = await ensureSaved(item);
      (0,_editor__WEBPACK_IMPORTED_MODULE_5__.applyImage)(att, mode);
      setNote(mode === 'featured' ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Featured image set. Use Undo to revert.', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Image added. It is saved in your Media Library.', 'botisst-ai-chat-assistant'));
    } catch (e) {
      setError(e.message);
    } finally {
      setWorking(0);
    }
  };
  return (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.PanelBody, {
    title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('AI Images', 'botisst-ai-chat-assistant'),
    initialOpen: false
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.SelectControl, {
    __nextHasNoMarginBottom: true,
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Image model', 'botisst-ai-chat-assistant'),
    value: key,
    options: imageModels.map(m => ({
      value: `${m.provider}|${m.id}`,
      label: m.label
    })),
    onChange: setKey
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-btnrow"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    size: "small",
    variant: "secondary",
    onClick: () => fromText('selection')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('From selected text', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    size: "small",
    variant: "secondary",
    onClick: () => fromText('article')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('From article', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    size: "small",
    variant: "secondary",
    onClick: () => fromText('title')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('From title', 'botisst-ai-chat-assistant'))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.TextareaControl, {
    __nextHasNoMarginBottom: true,
    rows: 4,
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Image prompt', 'botisst-ai-chat-assistant'),
    value: prompt,
    onChange: setPrompt,
    placeholder: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Describe the image…', 'botisst-ai-chat-assistant')
  }), caps && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(react__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.SelectControl, {
    __nextHasNoMarginBottom: true,
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Aspect ratio', 'botisst-ai-chat-assistant'),
    value: ratio,
    options: caps.aspect_ratios.map(r => ({
      value: r,
      label: r
    })),
    onChange: setRatio
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.SelectControl, {
    __nextHasNoMarginBottom: true,
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Images', 'botisst-ai-chat-assistant'),
    value: n,
    options: Array.from({
      length: Math.min(caps.max_n, boot.limits.max_images, 4)
    }, (_, i) => ({
      value: String(i + 1),
      label: String(i + 1)
    })),
    onChange: setN
  })), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-btnrow"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    variant: "primary",
    isBusy: busy,
    disabled: busy || !prompt.trim(),
    onClick: generate
  }, items.length ? (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Regenerate', 'botisst-ai-chat-assistant') : (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generate image', 'botisst-ai-chat-assistant'))), busy && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", null, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Spinner, null), " ", (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Generating…', 'botisst-ai-chat-assistant')), error && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Notice, {
    status: "error",
    onRemove: () => setError('')
  }, error), note && (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Notice, {
    status: "success",
    onRemove: () => setNote('')
  }, note), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-images",
    style: {
      marginTop: 8
    }
  }, items.map(it => (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    key: it.id
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("img", {
    src: it.url,
    alt: it.prompt
  }), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("div", {
    className: "baca-cp-btnrow"
  }, (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    size: "small",
    variant: "secondary",
    isBusy: working === it.id,
    disabled: !!working,
    onClick: () => insert(it, 'image')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Insert', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    size: "small",
    variant: "tertiary",
    disabled: !!working,
    onClick: () => insert(it, 'replace')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Replace image', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    size: "small",
    variant: "tertiary",
    disabled: !!working,
    onClick: () => insert(it, 'cover')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('As cover', 'botisst-ai-chat-assistant')), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_3__.Button, {
    size: "small",
    variant: "tertiary",
    disabled: !!working || !cfg.can_upload,
    onClick: () => insert(it, 'featured')
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Featured', 'botisst-ai-chat-assistant')))))), (0,react__WEBPACK_IMPORTED_MODULE_0__.createElement)("p", {
    className: "description"
  }, (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_2__.__)('Inserting saves the image to your Media Library with AI-generated alt text.', 'botisst-ai-chat-assistant')));
}

/***/ },

/***/ "./src/ai/copilot/bus.js"
/*!*******************************!*\
  !*** ./src/ai/copilot/bus.js ***!
  \*******************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   SIDEBAR: () => (/* binding */ SIDEBAR),
/* harmony export */   bus: () => (/* binding */ bus)
/* harmony export */ });
/**
 * Tiny event bus so the block toolbar and the command palette can ask the
 * sidebar (which owns state and the preview) to run an action.
 */
const target = new EventTarget();
const bus = {
  run: detail => target.dispatchEvent(new CustomEvent('run', {
    detail
  })),
  onRun: fn => {
    const h = e => fn(e.detail);
    target.addEventListener('run', h);
    return () => target.removeEventListener('run', h);
  }
};
const SIDEBAR = 'baca-ai-copilot/baca-copilot';

/***/ },

/***/ "./src/ai/copilot/editor.js"
/*!**********************************!*\
  !*** ./src/ai/copilot/editor.js ***!
  \**********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   applyImage: () => (/* binding */ applyImage),
/* harmony export */   blockText: () => (/* binding */ blockText),
/* harmony export */   collectContext: () => (/* binding */ collectContext),
/* harmony export */   getSelection: () => (/* binding */ getSelection),
/* harmony export */   htmlToText: () => (/* binding */ htmlToText),
/* harmony export */   insertBlocks: () => (/* binding */ insertBlocks),
/* harmony export */   markdownToBlocks: () => (/* binding */ markdownToBlocks),
/* harmony export */   replaceSelectedBlock: () => (/* binding */ replaceSelectedBlock),
/* harmony export */   replaceSelection: () => (/* binding */ replaceSelection)
/* harmony export */ });
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_data__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_rich_text__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/rich-text */ "@wordpress/rich-text");
/* harmony import */ var _wordpress_rich_text__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_rich_text__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/blocks */ "@wordpress/blocks");
/* harmony import */ var _wordpress_blocks__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_blocks__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _shared_markdown__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ../shared/markdown */ "./src/ai/shared/markdown.jsx");
/**
 * Editor helpers built only on official Gutenberg data / rich-text APIs
 * (no DOM scraping of the editor canvas).
 */




const be = () => (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_0__.select)('core/block-editor');

/** Plain text of an HTML string (DOMParser never runs scripts or loads images). */
function htmlToText(html) {
  const doc = new window.DOMParser().parseFromString(String(html || ''), 'text/html');
  return (doc.body.textContent || '').replace(/\u00a0/g, ' ').replace(/\n{3,}/g, '\n\n').trim();
}
const attrToString = v => typeof v === 'string' ? v : v && v.toString ? v.toString() : '';

/** Text of a block (via its serialized markup). */
function blockText(block) {
  if (!block) {
    return '';
  }
  try {
    return htmlToText((0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_2__.serialize)([block]));
  } catch (e) {
    return '';
  }
}

/** The currently selected text inside a single RichText, or null. */
function getSelection() {
  const start = be().getSelectionStart();
  const end = be().getSelectionEnd();
  if (!start || !end || start.clientId !== end.clientId || start.attributeKey !== end.attributeKey) {
    return null;
  }
  if (start.offset === end.offset) {
    return null;
  }
  const block = be().getBlock(start.clientId);
  const html = attrToString(block?.attributes?.[start.attributeKey]);
  if (!html) {
    return null;
  }
  const value = (0,_wordpress_rich_text__WEBPACK_IMPORTED_MODULE_1__.create)({
    html
  });
  const text = (0,_wordpress_rich_text__WEBPACK_IMPORTED_MODULE_1__.getTextContent)((0,_wordpress_rich_text__WEBPACK_IMPORTED_MODULE_1__.slice)(value, Math.min(start.offset, end.offset), Math.max(start.offset, end.offset)));
  return text.trim() ? {
    clientId: start.clientId,
    attributeKey: start.attributeKey,
    start: Math.min(start.offset, end.offset),
    end: Math.max(start.offset, end.offset),
    text,
    html
  } : null;
}

/** Replace the selected text (keeps surrounding formatting). */
function replaceSelection(sel, newText) {
  const value = (0,_wordpress_rich_text__WEBPACK_IMPORTED_MODULE_1__.create)({
    html: sel.html
  });
  const next = (0,_wordpress_rich_text__WEBPACK_IMPORTED_MODULE_1__.insert)(value, newText, sel.start, sel.end);
  (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_0__.dispatch)('core/block-editor').updateBlockAttributes(sel.clientId, {
    [sel.attributeKey]: (0,_wordpress_rich_text__WEBPACK_IMPORTED_MODULE_1__.toHTMLString)({
      value: next
    })
  });
}

/** Gather every context the user may choose to send. */
function collectContext() {
  const ed = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_0__.select)('core/editor');
  const sel = getSelection();
  const block = be().getSelectedBlock();
  return {
    selection: sel ? sel.text : '',
    block: blockText(block),
    title: ed.getEditedPostAttribute('title') || '',
    excerpt: ed.getEditedPostAttribute('excerpt') || '',
    post: htmlToText(ed.getEditedPostContent()),
    selectionInfo: sel,
    selectedBlock: block,
    postId: ed.getCurrentPostId()
  };
}

/**
 * Markdown → valid native blocks via the official rawHandler.
 * Blocks that fail validation are dropped.
 */
function markdownToBlocks(markdown) {
  const blocks = (0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_2__.rawHandler)({
    HTML: (0,_shared_markdown__WEBPACK_IMPORTED_MODULE_3__.markdownToHtml)(markdown)
  });
  return blocks.filter(b => b.isValid !== false);
}

/** Insert blocks relative to the selection (or at the end). */
function insertBlocks(blocks, where = 'after') {
  const d = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_0__.dispatch)('core/block-editor');
  const selected = be().getSelectedBlockClientId();
  if (!selected) {
    d.insertBlocks(blocks);
    return;
  }
  const root = be().getBlockRootClientId(selected);
  const index = be().getBlockIndex(selected);
  d.insertBlocks(blocks, where === 'before' ? index : index + 1, root);
}

/** Replace the selected block with new blocks. */
function replaceSelectedBlock(blocks) {
  const selected = be().getSelectedBlockClientId();
  if (selected) {
    (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_0__.dispatch)('core/block-editor').replaceBlocks(selected, blocks);
    return true;
  }
  return false;
}
function applyImage(att, mode) {
  if (mode === 'featured') {
    (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_0__.dispatch)('core/editor').editPost({
      featured_media: att.attachment_id
    });
    return;
  }
  const d = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_0__.dispatch)('core/block-editor');
  const selected = be().getSelectedBlock();
  if (mode === 'cover') {
    if (selected?.name === 'core/cover') {
      d.updateBlockAttributes(selected.clientId, {
        url: att.url,
        id: att.attachment_id
      });
    } else {
      insertBlocks([(0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_2__.createBlock)('core/cover', {
        url: att.url,
        id: att.attachment_id,
        dimRatio: 30
      })], 'after');
    }
    return;
  }
  if (selected?.name === 'core/image' && mode === 'replace') {
    d.updateBlockAttributes(selected.clientId, {
      url: att.url,
      id: att.attachment_id,
      alt: att.alt || ''
    });
  } else {
    insertBlocks([(0,_wordpress_blocks__WEBPACK_IMPORTED_MODULE_2__.createBlock)('core/image', {
      url: att.url,
      id: att.attachment_id,
      alt: att.alt || ''
    })], 'after');
  }
}

/***/ },

/***/ "./src/ai/copilot/toolbar.js"
/*!***********************************!*\
  !*** ./src/ai/copilot/toolbar.js ***!
  \***********************************/
(__unused_webpack_module, __webpack_exports__, __webpack_require__) {

__webpack_require__.r(__webpack_exports__);
/* harmony export */ __webpack_require__.d(__webpack_exports__, {
/* harmony export */   openSidebar: () => (/* binding */ openSidebar),
/* harmony export */   runFromEditor: () => (/* binding */ runFromEditor),
/* harmony export */   withCopilotToolbar: () => (/* binding */ withCopilotToolbar)
/* harmony export */ });
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! @wordpress/element */ "@wordpress/element");
/* harmony import */ var _wordpress_element__WEBPACK_IMPORTED_MODULE_0___default = /*#__PURE__*/__webpack_require__.n(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__);
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/block-editor */ "@wordpress/block-editor");
/* harmony import */ var _wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/components */ "@wordpress/components");
/* harmony import */ var _wordpress_components__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _wordpress_compose__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! @wordpress/compose */ "@wordpress/compose");
/* harmony import */ var _wordpress_compose__WEBPACK_IMPORTED_MODULE_3___default = /*#__PURE__*/__webpack_require__.n(_wordpress_compose__WEBPACK_IMPORTED_MODULE_3__);
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! @wordpress/data */ "@wordpress/data");
/* harmony import */ var _wordpress_data__WEBPACK_IMPORTED_MODULE_4___default = /*#__PURE__*/__webpack_require__.n(_wordpress_data__WEBPACK_IMPORTED_MODULE_4__);
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__ = __webpack_require__(/*! @wordpress/i18n */ "@wordpress/i18n");
/* harmony import */ var _wordpress_i18n__WEBPACK_IMPORTED_MODULE_5___default = /*#__PURE__*/__webpack_require__.n(_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__);
/* harmony import */ var _bus__WEBPACK_IMPORTED_MODULE_6__ = __webpack_require__(/*! ./bus */ "./src/ai/copilot/bus.js");







const TEXT_BLOCKS = ['core/paragraph', 'core/heading', 'core/list', 'core/list-item', 'core/quote', 'core/pullquote', 'core/verse', 'core/preformatted', 'core/table', 'core/buttons', 'core/button', 'core/group', 'core/columns', 'core/column'];
const IMAGE_BLOCKS = ['core/image', 'core/cover'];
function openSidebar() {
  const ed = (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.dispatch)('core/editor');
  if (ed?.openGeneralSidebar) {
    ed.openGeneralSidebar(_bus__WEBPACK_IMPORTED_MODULE_6__.SIDEBAR);
  } else {
    (0,_wordpress_data__WEBPACK_IMPORTED_MODULE_4__.dispatch)('core/edit-post')?.openGeneralSidebar?.(_bus__WEBPACK_IMPORTED_MODULE_6__.SIDEBAR);
  }
}
const runFromEditor = (action, extra = {}) => {
  openSidebar();
  // Let the sidebar mount before dispatching.
  setTimeout(() => _bus__WEBPACK_IMPORTED_MODULE_6__.bus.run({
    action,
    ...extra
  }), 50);
};

/** Adds an "AI" dropdown to the toolbar of supported blocks. */
const withCopilotToolbar = (0,_wordpress_compose__WEBPACK_IMPORTED_MODULE_3__.createHigherOrderComponent)(BlockEdit => props => {
  const isText = TEXT_BLOCKS.includes(props.name);
  const isImage = IMAGE_BLOCKS.includes(props.name);
  if (!window.baca_ai || !isText && !isImage || !props.isSelected) {
    return (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.createElement)(BlockEdit, props);
  }
  const controls = [];
  const add = (title, action, extra) => controls.push({
    title,
    onClick: () => runFromEditor(action, {
      source: 'block',
      ...extra
    })
  });
  if (isText) {
    add((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Improve writing', 'botisst-ai-chat-assistant'), 'improve');
    add((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Fix grammar', 'botisst-ai-chat-assistant'), 'fix_grammar');
    add((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Make shorter', 'botisst-ai-chat-assistant'), 'shorter');
    add((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Make longer', 'botisst-ai-chat-assistant'), 'longer');
    add((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Simplify', 'botisst-ai-chat-assistant'), 'simplify');
    add((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Continue writing', 'botisst-ai-chat-assistant'), 'continue');
    add((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Summarize', 'botisst-ai-chat-assistant'), 'summarize');
    add((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Translate…', 'botisst-ai-chat-assistant'), 'translate');
  }
  if (isImage) {
    add((0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Suggest alt text', 'botisst-ai-chat-assistant'), 'seo_alt');
    controls.push({
      title: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Generate an image…', 'botisst-ai-chat-assistant'),
      onClick: () => {
        openSidebar();
        setTimeout(() => _bus__WEBPACK_IMPORTED_MODULE_6__.bus.run({
          images: true
        }), 50);
      }
    });
  }
  return (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.Fragment, null, (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.createElement)(BlockEdit, props), (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_block_editor__WEBPACK_IMPORTED_MODULE_1__.BlockControls, {
    group: 'other'
  }, (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToolbarGroup, null, (0,_wordpress_element__WEBPACK_IMPORTED_MODULE_0__.createElement)(_wordpress_components__WEBPACK_IMPORTED_MODULE_2__.ToolbarDropdownMenu, {
    icon: 'format-chat',
    label: (0,_wordpress_i18n__WEBPACK_IMPORTED_MODULE_5__.__)('Botisst AI', 'botisst-ai-chat-assistant'),
    controls
  }))));
}, 'withCopilotToolbar');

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

/***/ "@wordpress/block-editor"
/*!*************************************!*\
  !*** external ["wp","blockEditor"] ***!
  \*************************************/
(module) {

module.exports = window["wp"]["blockEditor"];

/***/ },

/***/ "@wordpress/blocks"
/*!********************************!*\
  !*** external ["wp","blocks"] ***!
  \********************************/
(module) {

module.exports = window["wp"]["blocks"];

/***/ },

/***/ "@wordpress/commands"
/*!**********************************!*\
  !*** external ["wp","commands"] ***!
  \**********************************/
(module) {

module.exports = window["wp"]["commands"];

/***/ },

/***/ "@wordpress/components"
/*!************************************!*\
  !*** external ["wp","components"] ***!
  \************************************/
(module) {

module.exports = window["wp"]["components"];

/***/ },

/***/ "@wordpress/compose"
/*!*********************************!*\
  !*** external ["wp","compose"] ***!
  \*********************************/
(module) {

module.exports = window["wp"]["compose"];

/***/ },

/***/ "@wordpress/data"
/*!******************************!*\
  !*** external ["wp","data"] ***!
  \******************************/
(module) {

module.exports = window["wp"]["data"];

/***/ },

/***/ "@wordpress/edit-post"
/*!**********************************!*\
  !*** external ["wp","editPost"] ***!
  \**********************************/
(module) {

module.exports = window["wp"]["editPost"];

/***/ },

/***/ "@wordpress/editor"
/*!********************************!*\
  !*** external ["wp","editor"] ***!
  \********************************/
(module) {

module.exports = window["wp"]["editor"];

/***/ },

/***/ "@wordpress/element"
/*!*********************************!*\
  !*** external ["wp","element"] ***!
  \*********************************/
(module) {

module.exports = window["wp"]["element"];

/***/ },

/***/ "@wordpress/hooks"
/*!*******************************!*\
  !*** external ["wp","hooks"] ***!
  \*******************************/
(module) {

module.exports = window["wp"]["hooks"];

/***/ },

/***/ "@wordpress/i18n"
/*!******************************!*\
  !*** external ["wp","i18n"] ***!
  \******************************/
(module) {

module.exports = window["wp"]["i18n"];

/***/ },

/***/ "@wordpress/plugins"
/*!*********************************!*\
  !*** external ["wp","plugins"] ***!
  \*********************************/
(module) {

module.exports = window["wp"]["plugins"];

/***/ },

/***/ "@wordpress/rich-text"
/*!**********************************!*\
  !*** external ["wp","richText"] ***!
  \**********************************/
(module) {

module.exports = window["wp"]["richText"];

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
/*!*********************************!*\
  !*** ./src/ai/copilot/index.js ***!
  \*********************************/
__webpack_require__.r(__webpack_exports__);
/* harmony import */ var _shared_ai_css__WEBPACK_IMPORTED_MODULE_0__ = __webpack_require__(/*! ../shared/ai.css */ "./src/ai/shared/ai.css");
/* harmony import */ var _wordpress_plugins__WEBPACK_IMPORTED_MODULE_1__ = __webpack_require__(/*! @wordpress/plugins */ "@wordpress/plugins");
/* harmony import */ var _wordpress_plugins__WEBPACK_IMPORTED_MODULE_1___default = /*#__PURE__*/__webpack_require__.n(_wordpress_plugins__WEBPACK_IMPORTED_MODULE_1__);
/* harmony import */ var _wordpress_hooks__WEBPACK_IMPORTED_MODULE_2__ = __webpack_require__(/*! @wordpress/hooks */ "@wordpress/hooks");
/* harmony import */ var _wordpress_hooks__WEBPACK_IMPORTED_MODULE_2___default = /*#__PURE__*/__webpack_require__.n(_wordpress_hooks__WEBPACK_IMPORTED_MODULE_2__);
/* harmony import */ var _Copilot__WEBPACK_IMPORTED_MODULE_3__ = __webpack_require__(/*! ./Copilot */ "./src/ai/copilot/Copilot.jsx");
/* harmony import */ var _toolbar__WEBPACK_IMPORTED_MODULE_4__ = __webpack_require__(/*! ./toolbar */ "./src/ai/copilot/toolbar.js");






// Block toolbar "AI" action via the documented editor.BlockEdit filter.
(0,_wordpress_hooks__WEBPACK_IMPORTED_MODULE_2__.addFilter)('editor.BlockEdit', 'botisst/copilot-toolbar', _toolbar__WEBPACK_IMPORTED_MODULE_4__.withCopilotToolbar);
(0,_wordpress_plugins__WEBPACK_IMPORTED_MODULE_1__.registerPlugin)('baca-ai-copilot', {
  render: _Copilot__WEBPACK_IMPORTED_MODULE_3__["default"],
  icon: 'format-chat'
});
})();

/******/ })()
;
//# sourceMappingURL=baca-copilot.js.map