import { useEffect, useRef, useState } from '@wordpress/element';
import { __, sprintf } from '@wordpress/i18n';
import apiFetch from '@wordpress/api-fetch';
import { saveSetupStatus } from '../setupStatus';

const PROVIDERS = {
	openai: {
		name: __('OpenAI', 'botisst-ai-chat-assistant'),
		link: 'https://platform.openai.com/settings/organization/api-keys',
	},
	google: {
		name: __('Google Gemini', 'botisst-ai-chat-assistant'),
		link: 'https://aistudio.google.com/api-keys',
	},
};

const VECTOR_DB_OPTIONS = [
	{
		value: 'sqlite',
		label: __('SQLite (Local)', 'botisst-ai-chat-assistant'),
		desc: __('Local vector storage - no setup needed', 'botisst-ai-chat-assistant'),
	},
	{
		value: 'pinecone',
		label: __('Pinecone (Cloud)', 'botisst-ai-chat-assistant'),
		desc: __('Managed cloud service - requires API key', 'botisst-ai-chat-assistant'),
	},
];

async function updateWizardStatus(status) {
	try {
		await saveSetupStatus(status);
	} catch (e) {
		// Non-fatal — worst case the wizard offers to run again next visit.
	}
}

export default function SetupWizard({ open, settings, onSave, onClose }) {
	const [step, setStep] = useState(1);
	const [busy, setBusy] = useState(false);
	const [stepError, setStepError] = useState('');
	const bodyRef = useRef(null);

	const getInitialProvider = () => {
		if (Object.keys(PROVIDERS).includes(settings?.chatbot?.default_provider)) {
			return settings.chatbot.default_provider;
		}
		if (settings?.api_keys?.openai) return 'openai';
		if (settings?.api_keys?.google) return 'google';
		return 'openai';
	};

	const [selectedProvider, setSelectedProvider] = useState(getInitialProvider);
	const hasSavedApiKey = !!settings?.api_keys?.[selectedProvider];
	const [apiKey, setApiKey] = useState(() => settings?.api_keys?.[getInitialProvider()] || '');

	const getPreferredEmbeddingProvider = (currentSettings = settings) => {
		const apiKeys = currentSettings?.api_keys || {};
		const savedEmbeddingProvider = currentSettings?.rag?.embeddings?.provider;

		if (savedEmbeddingProvider) {
			return savedEmbeddingProvider;
		}

		if (currentSettings?.chatbot?.default_provider) {
			return currentSettings.chatbot.default_provider;
		}

		if (apiKeys.google && !apiKeys.openai) {
			return 'google';
		}

		if (apiKeys.openai && !apiKeys.google) {
			return 'openai';
		}

		return 'openai';
	};

	const [vectorDb, setVectorDb] = useState(() => settings?.rag?.vector_db?.provider || 'sqlite');
	const [embeddingProvider, setEmbeddingProvider] = useState(() => getPreferredEmbeddingProvider(settings));
	const [pineconeApiKey, setPineconeApiKey] = useState(() => settings?.rag?.vector_db?.api_key || '');
	const [pineconeHost, setPineconeHost] = useState(() => settings?.rag?.vector_db?.host || '');
	const [pineconeIndexName, setPineconeIndexName] = useState(() => settings?.rag?.vector_db?.index_name || '');

	const [knowledgeText, setKnowledgeText] = useState(() => settings?.chatbot?.knowledge_text || '');

	const [availablePostTypes, setAvailablePostTypes] = useState(null);
	const [postTypesError, setPostTypesError] = useState(false);
	const [selectedPostTypes, setSelectedPostTypes] = useState(() => settings?.rag?.post_types || ['post', 'page']);

	useEffect(() => {
		if (!open) {
			return undefined;
		}
		const previousFocus = document.activeElement;
		document.body.classList.add('baca-modal-open');

		setStep(1);
		setStepError('');
		const initialProvider = getInitialProvider();
		setSelectedProvider(initialProvider);
		setApiKey(settings?.api_keys?.[initialProvider] || '');

		setVectorDb(settings?.rag?.vector_db?.provider || 'sqlite');
		setEmbeddingProvider(getPreferredEmbeddingProvider(settings));
		setPineconeApiKey(settings?.rag?.vector_db?.api_key || '');
		setPineconeHost(settings?.rag?.vector_db?.host || '');
		setPineconeIndexName(settings?.rag?.vector_db?.index_name || '');
		setKnowledgeText(settings?.chatbot?.knowledge_text || '');

		setSelectedPostTypes(settings?.rag?.post_types || ['post', 'page']);
		setAvailablePostTypes(null);
		setPostTypesError(false);
		const controller = new AbortController();
		apiFetch({ path: '/baca/v1/rag/post-types', signal: controller.signal })
			.then((res) => setAvailablePostTypes(res.types || []))
			.catch(() => {
				if (!controller.signal.aborted) {
					setPostTypesError(true);
				}
			});

		return () => {
			controller.abort();
			document.body.classList.remove('baca-modal-open');
			if (previousFocus?.isConnected) {
				previousFocus.focus({ preventScroll: true });
			}
		};
		// Intentionally only [open]: this should initialize the wizard's
		// fields once when it opens, not keep re-syncing (and clobbering
		// in-progress edits) every time settings changes while it's open —
		// each step already saves its own local state via onSave().
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [open]);

	useEffect(() => {
		if (open && bodyRef.current) {
			bodyRef.current.scrollTop = 0;
			bodyRef.current.querySelector('h2')?.focus({ preventScroll: true });
		}
	}, [open, step]);

	if (!open) {
		return null;
	}

	const changeStep = (next) => {
		setStepError('');
		setStep(next);
	};

	const selectProvider = (provider) => {
		setSelectedProvider(provider);
		setApiKey(settings?.api_keys?.[provider] || '');
		setEmbeddingProvider(provider);
		setStepError('');
	};

	const handleClose = async (status) => {
		if (step === 'done') {
			onClose();
			return;
		}
		setBusy(true);
		await updateWizardStatus(status);
		setBusy(false);
		onClose();
	};

	const handleProviderNext = async () => {
		if (!apiKey.trim()) {
			setStepError(__('An API key is required to continue.', 'botisst-ai-chat-assistant'));
			return;
		}

		setEmbeddingProvider(selectedProvider);

		if (settings?.api_keys?.[selectedProvider] && apiKey === settings.api_keys[selectedProvider]) {
			if (settings?.chatbot?.default_provider === selectedProvider) {
				changeStep(2);
				return;
			}
		}

		setBusy(true);
		try {
			const data = {
				default_provider: selectedProvider,
			};
			if (apiKey !== settings?.api_keys?.[selectedProvider]) {
				data[`${selectedProvider}_key`] = apiKey;
			}

			const response = await apiFetch({
				path: '/baca/v1/save-settings',
				method: 'POST',
				data,
			});

			onSave({
				api_keys: response.api_keys || {},
				chatbot: response.chatbot || {},
			});
			changeStep(2);
		} catch (error) {
			const message = error?.errors?.[selectedProvider] || error?.message
				|| __('Could not validate this API key. Please try again.', 'botisst-ai-chat-assistant');
			setStepError(message);
		} finally {
			setBusy(false);
		}
	};

	const handleVectorDbNext = async () => {
		setBusy(true);
		try {
			const vectorDbConfig = vectorDb === 'pinecone'
				? { provider: 'pinecone', api_key: pineconeApiKey, host: pineconeHost, index_name: pineconeIndexName }
				: { provider: 'sqlite' };

			const embeddingsConfig = { provider: embeddingProvider };

			await apiFetch({
				path: '/baca/v1/rag/settings',
				method: 'POST',
				data: {
					vector_db: vectorDbConfig,
					embeddings: embeddingsConfig
				},
			});

			onSave({
				rag: {
					...settings?.rag,
					vector_db: vectorDbConfig,
					embeddings: {
						...settings?.rag?.embeddings,
						...embeddingsConfig
					}
				}
			});
			changeStep(vectorDb === 'pinecone' ? 4 : 3);
		} catch (error) {
			setStepError(error?.message || __('Could not connect to this database. Check your settings and try again.', 'botisst-ai-chat-assistant'));
		} finally {
			setBusy(false);
		}
	};

	const handlePostTypesNext = async () => {
		setBusy(true);
		try {
			await apiFetch({
				path: '/baca/v1/rag/settings',
				method: 'POST',
				data: {
					post_types: selectedPostTypes
				},
			});

			onSave({
				rag: {
					...settings?.rag,
					post_types: selectedPostTypes
				}
			});

			// Trigger RAG indexing for website content of selected post types immediately
			const indexResponse = await apiFetch({
				path: '/baca/v1/rag/index',
				method: 'POST',
				data: {
					post_types: selectedPostTypes,
					index_sources: {
						knowledge_text: false,
						urls: false,
						files: false,
						website: selectedPostTypes.length > 0,
					},
				},
			});

			if (indexResponse && indexResponse.success === false) {
				throw new Error(indexResponse.message || __('Embedding generation failed.', 'botisst-ai-chat-assistant'));
			}

			changeStep(vectorDb === 'pinecone' ? 5 : 4);
		} catch (error) {
			setStepError(error?.message || __('Could not save the selected content types.', 'botisst-ai-chat-assistant'));
		} finally {
			setBusy(false);
		}
	};

	const handleFinish = async () => {
		setBusy(true);
		try {
			await apiFetch({
				path: '/baca/v1/save-bot-settings',
				method: 'POST',
				data: { knowledge_text: knowledgeText },
			});

			onSave({ chatbot: { ...settings?.chatbot, knowledge_text: knowledgeText } });

			// Trigger RAG indexing for manual knowledge text only if provided
			if (knowledgeText.trim()) {
				const indexResponse = await apiFetch({
					path: '/baca/v1/rag/index',
					method: 'POST',
					data: {
						post_types: selectedPostTypes,
						index_sources: {
							knowledge_text: true,
							urls: false,
							files: false,
							website: false,
						},
					},
				});

				if (indexResponse && indexResponse.success === false) {
					throw new Error(indexResponse.message || __('Embedding generation failed.', 'botisst-ai-chat-assistant'));
				}
			}

			await saveSetupStatus('completed');
			changeStep('done');
		} catch (error) {
			setStepError(error?.message || __('Could not complete setup. Please try again.', 'botisst-ai-chat-assistant'));
		} finally {
			setBusy(false);
		}
	};

	const stepLabels = [
		__('Provider', 'botisst-ai-chat-assistant'),
		__('Database', 'botisst-ai-chat-assistant'),
		...(vectorDb === 'pinecone' ? [__('Pinecone', 'botisst-ai-chat-assistant')] : []),
		__('Site content', 'botisst-ai-chat-assistant'),
		__('Knowledge', 'botisst-ai-chat-assistant'),
	];

	const renderProgress = () => {
		if (step === 'done') {
			return null;
		}
		return (
			<nav className="baca-wizard-progress" aria-label={__('Setup steps', 'botisst-ai-chat-assistant')}>
				<p className="baca-wizard-progress__count" aria-live="polite">{sprintf(
					/* translators: 1: current step number, 2: total number of steps. */
					__('Step %1$d of %2$d', 'botisst-ai-chat-assistant'), step, stepLabels.length
				)}</p>
				<ol>
					{stepLabels.map((label, index) => {
						const number = index + 1;
						return (
							<li key={number}>
								<button type="button" className={number < step ? 'is-done' : undefined}
									onClick={() => changeStep(number)} disabled={number >= step || busy}
									aria-label={label} aria-current={number === step ? 'step' : undefined}>
									<span className="baca-wizard-progress__number" aria-hidden="true">{number}</span>
									<span className="baca-wizard-progress__label">{label}</span>
								</button>
							</li>
						);
					})}
				</ol>
			</nav>
		);
	};

	const renderStepOne = () => (
		<>
			<h2 className="baca-wizard-step-title" tabIndex={-1}>
				{__('Connect an AI provider', 'botisst-ai-chat-assistant')}
			</h2>
			<p className="baca-wizard-step-desc">
				{__('Choose the provider your chatbot will use.', 'botisst-ai-chat-assistant')}
			</p>

			<fieldset className="baca-wizard-options">
				<legend>{__('AI provider', 'botisst-ai-chat-assistant')}</legend>
				<div className="baca-wizard-options__grid">
					{Object.entries(PROVIDERS).map(([id, provider]) => (
						<label key={id} className="baca-wizard-choice">
							<input type="radio" name="wizard_provider" value={id}
								checked={selectedProvider === id} onChange={() => selectProvider(id)} />
							<strong>{provider.name}</strong>
						</label>
					))}
				</div>
			</fieldset>

			{hasSavedApiKey ? (
				<p className="baca-wizard-message">
					<strong>{__('API key saved', 'botisst-ai-chat-assistant')}</strong>
					{' '}{__('You can continue with this key.', 'botisst-ai-chat-assistant')}
				</p>
			) : (
				<div className="baca-bot-field">
					<label htmlFor="wizard_api_key">
						{__('API Key', 'botisst-ai-chat-assistant')}
					</label>
					<input
						type="password"
						autoComplete="off"
						spellCheck={false}
						id="wizard_api_key"
						className="baca-bot-input"
						value={apiKey}
						onChange={(e) => { setApiKey(e.target.value); setStepError(''); }}
						placeholder={__('Paste your API key here', 'botisst-ai-chat-assistant')}
					/>
					<a
						href={PROVIDERS[selectedProvider].link}
						className="baca-api-help-link"
						target="_blank"
						rel="noopener noreferrer"
					>
						{__('Get an API key', 'botisst-ai-chat-assistant')}
						<span className="dashicons dashicons-external" aria-hidden="true" />
					</a>
				</div>
			)}
		</>
	);

	const renderStepTwo = () => {
		const isKeyConfigured = !!settings?.api_keys?.[embeddingProvider];

		return (
			<>
				<h2 className="baca-wizard-step-title" tabIndex={-1}>
					{__('Choose your database', 'botisst-ai-chat-assistant')}
				</h2>
				<p className="baca-wizard-step-desc">
					{__('Choose where to store your searchable knowledge base.', 'botisst-ai-chat-assistant')}
				</p>

				<fieldset className="baca-wizard-options">
					<legend>{__('Storage', 'botisst-ai-chat-assistant')}</legend>
					<div className="baca-wizard-options__grid">{VECTOR_DB_OPTIONS.map((option) => (
						<label key={option.value} className="baca-wizard-choice">
							<input
								type="radio"
								name="wizard_vector_db"
								value={option.value}
								checked={vectorDb === option.value}
								onChange={() => { setVectorDb(option.value); setStepError(''); }}
							/>
							<span className="baca-radio-card__label">
								<strong>{option.label}</strong>
								<small>{option.desc}</small>
							</span>
						</label>
					))}</div>
				</fieldset>

				<div className="baca-bot-field">
					<label htmlFor="wizard_embedding_provider">
						{__('Embedding provider', 'botisst-ai-chat-assistant')}
					</label>
					<select
						id="wizard_embedding_provider"
						className="baca-bot-select"
						value={embeddingProvider}
						aria-describedby="wizard-embedding-hint"
						onChange={(e) => { setEmbeddingProvider(e.target.value); setStepError(''); }}
					>
						<option value="openai">{__('OpenAI (text-embedding-3-small)', 'botisst-ai-chat-assistant')}</option>
						<option value="google">{__('Google Gemini (gemini-embedding-001)', 'botisst-ai-chat-assistant')}</option>
					</select>
					<p id="wizard-embedding-hint" className="baca-bot-hint">
						{vectorDb === 'pinecone' ? sprintf(
							/* translators: %d: required Pinecone index dimensions. */
							__('Use a Pinecone index with %d dimensions.', 'botisst-ai-chat-assistant'),
							embeddingProvider === 'google' ? 768 : 1536
						) : __('This provider makes your knowledge base searchable.', 'botisst-ai-chat-assistant')}
					</p>

					{!isKeyConfigured && (
						<div className="baca-wizard-message baca-wizard-message--error">
							{__('This provider needs an API key before you can continue.', 'botisst-ai-chat-assistant')}{' '}
							<button
								type="button"
								className="baca-bot-link"
								onClick={() => { selectProvider(embeddingProvider); changeStep(1); }}
							>
								{__('Add API key', 'botisst-ai-chat-assistant')}
							</button>
						</div>
					)}
				</div>
			</>
		);
	};

	const renderPineconeStep = () => {
		const currentDimensions = embeddingProvider === 'google' ? 768 : 1536;
		const currentProviderName = embeddingProvider === 'google' ? __('Google Gemini', 'botisst-ai-chat-assistant') : __('OpenAI', 'botisst-ai-chat-assistant');

		return (
			<>
				<h2 className="baca-wizard-step-title" tabIndex={-1}>
					{__('Connect Pinecone', 'botisst-ai-chat-assistant')}
				</h2>
				<p className="baca-wizard-step-desc">
					{__('Enter the connection details for your index.', 'botisst-ai-chat-assistant')}
				</p>

				<p className="baca-wizard-message">
					{sprintf(
						/* translators: 1: embedding provider, 2: required index dimensions. */
						__('%1$s requires a Pinecone index with %2$d dimensions.', 'botisst-ai-chat-assistant'),
						currentProviderName,
						currentDimensions
					)}
				</p>

				<div className="baca-bot-field">
					<label htmlFor="wizard_pinecone_key">
						{__('Pinecone API Key', 'botisst-ai-chat-assistant')}
					</label>
					<input
						type="password"
						autoComplete="off"
						spellCheck={false}
						id="wizard_pinecone_key"
						className="baca-bot-input"
						value={pineconeApiKey}
						onChange={(e) => setPineconeApiKey(e.target.value)}
						placeholder="pcsk_..."
					/>
				</div>
				<div className="baca-bot-field">
					<label htmlFor="wizard_pinecone_host">
						{__('Pinecone Host', 'botisst-ai-chat-assistant')}
					</label>
					<input
						type="text"
						inputMode="url"
						spellCheck={false}
						id="wizard_pinecone_host"
						className="baca-bot-input"
						value={pineconeHost}
						onChange={(e) => setPineconeHost(e.target.value)}
						placeholder="https://your-index.pinecone.io"
					/>
					<a
						href="https://app.pinecone.io/"
						className="baca-api-help-link"
						target="_blank"
						rel="noopener noreferrer"
					>
						{__('Open Pinecone console', 'botisst-ai-chat-assistant')}
						<span className="dashicons dashicons-external" aria-hidden="true" />
					</a>
				</div>
				<div className="baca-bot-field">
					<label htmlFor="wizard_pinecone_index">
						{__('Index Name', 'botisst-ai-chat-assistant')}
					</label>
					<input
						type="text"
						id="wizard_pinecone_index"
						className="baca-bot-input"
						value={pineconeIndexName}
						onChange={(e) => setPineconeIndexName(e.target.value)}
						placeholder={__('e.g. botisst-index', 'botisst-ai-chat-assistant')}
					/>
				</div>
			</>
		);
	};

	const renderStepThree = () => (
		<>
			<h2 className="baca-wizard-step-title" tabIndex={-1}>
				{__('Add what your bot should know', 'botisst-ai-chat-assistant')}
			</h2>
			<p className="baca-wizard-step-desc">
				{__('Add facts, FAQs, or company information for your chatbot. You can add more content later in the Knowledge Base.', 'botisst-ai-chat-assistant')}
			</p>

			<div className="baca-bot-field">
				<label htmlFor="wizard_knowledge_text">
					{__('Knowledge base text (optional)', 'botisst-ai-chat-assistant')}
				</label>
				<textarea
					id="wizard_knowledge_text"
					className="baca-bot-input baca-bot-textarea"
					rows="6"
					value={knowledgeText}
					onChange={(e) => setKnowledgeText(e.target.value)}
					placeholder={__('e.g. We are open Monday-Friday, 9am-5pm. Our return policy is...', 'botisst-ai-chat-assistant')}
				/>
			</div>
		</>
	);

	const renderPostTypesStep = () => (
		<>
			<h2 className="baca-wizard-step-title" tabIndex={-1}>
				{__('Choose site content', 'botisst-ai-chat-assistant')}
			</h2>
			<p className="baca-wizard-step-desc">
				{__('Choose which WordPress content the chatbot can use to answer questions.', 'botisst-ai-chat-assistant')}
			</p>

			{availablePostTypes?.length > 0 && (
				<div className="baca-wizard-options__grid">
					{availablePostTypes.map((pt) => (
						<label key={pt.value} className="baca-wizard-choice">
							<input
								type="checkbox"
								checked={selectedPostTypes.includes(pt.value)}
								onChange={() => {
									setSelectedPostTypes((prev) =>
										prev.includes(pt.value) ? prev.filter((v) => v !== pt.value) : [...prev, pt.value]
									);
								}}
							/>
							<strong>{pt.label}</strong>
							<span className="baca-wizard-choice__count">{pt.count}</span>
						</label>
					))}
				</div>
			)}
			{postTypesError ? (
				<p className="baca-wizard-message baca-wizard-message--error" role="status">{__('Could not load content types. You can configure them in Knowledge Base later.', 'botisst-ai-chat-assistant')}</p>
			) : availablePostTypes === null ? (
				<p className="baca-bot-hint" role="status">{__('Loading content types…', 'botisst-ai-chat-assistant')}</p>
			) : !availablePostTypes.length && (
				<p className="baca-bot-hint">{__('No public content types were found.', 'botisst-ai-chat-assistant')}</p>
			)}
		</>
	);

	const renderDone = () => (
		<div className="baca-wizard-done">
			<span className="baca-wizard-done__icon dashicons dashicons-yes-alt" aria-hidden="true" />
			<h2 className="baca-wizard-step-title" tabIndex={-1}>
				{__('Setup complete', 'botisst-ai-chat-assistant')}
			</h2>
			<p className="baca-wizard-step-desc">
				{__('Your settings are saved. You can update them anytime in Botisst.', 'botisst-ai-chat-assistant')}
			</p>
		</div>
	);

	const isLastStep = step === stepLabels.length;
	const cannotAdvance = busy ||
		(step === 1 && !apiKey.trim()) ||
		(step === 2 && !settings?.api_keys?.[embeddingProvider]) ||
		(vectorDb === 'pinecone' && step === 3 && (!pineconeApiKey.trim() || !pineconeHost.trim() || !pineconeIndexName.trim()));

	const handleNext = (event) => {
		event.preventDefault();
		if (cannotAdvance || step === 'done') {
			return;
		}
		setStepError('');
		if (step === 1) {
			handleProviderNext();
		} else if (step === 2) {
			if (vectorDb === 'pinecone') {
				changeStep(3);
			} else {
				handleVectorDbNext();
			}
		} else if (step === 3) {
			if (vectorDb === 'pinecone') {
				handleVectorDbNext();
			} else {
				handlePostTypesNext();
			}
		} else if (step === 4) {
			if (vectorDb === 'pinecone') {
				handlePostTypesNext();
			} else {
				handleFinish();
			}
		} else if (step === 5) {
			handleFinish();
		}
	};

	const handleDialogKeyDown = (event) => {
		if (event.key === 'Escape' && !busy) {
			event.preventDefault();
			event.stopPropagation();
			handleClose('skipped');
		}
		if (event.key !== 'Tab') {
			return;
		}
		const focusable = Array.from(event.currentTarget.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled), select:not(:disabled), textarea:not(:disabled)'));
		const first = focusable[0];
		const last = focusable[focusable.length - 1];
		if (event.shiftKey && document.activeElement === first) {
			event.preventDefault();
			last?.focus();
		} else if (!event.shiftKey && document.activeElement === last) {
			event.preventDefault();
			first?.focus();
		}
	};

	return (
		<div className="baca-modal baca-wizard-modal is-visible" role="dialog" aria-modal="true" aria-labelledby="baca-wizard-title" onKeyDown={handleDialogKeyDown}>
			<div className="baca-modal-overlay" />
			<form className="baca-modal-content baca-wizard-modal__content" onSubmit={handleNext}>
				<div className="baca-modal-header">
					<div className="baca-modal-title">
						<span className="baca-modal-title-icon" aria-hidden="true">
							<span className="dashicons dashicons-format-chat" />
						</span>
						<h3 id="baca-wizard-title">
							{__('Botisst setup', 'botisst-ai-chat-assistant')}
						</h3>
					</div>
					<button
						type="button"
						className="baca-modal-close"
						onClick={() => handleClose('skipped')}
						aria-label={__('Close', 'botisst-ai-chat-assistant')}
						disabled={busy}
					>
						<span className="dashicons dashicons-no-alt" aria-hidden="true" />
					</button>
				</div>

				{renderProgress()}

				<div ref={bodyRef} className="baca-modal-body baca-wizard-modal__body">
					{step === 1 && renderStepOne()}
					{step === 2 && renderStepTwo()}
					{vectorDb === 'pinecone' ? (
						<>
							{step === 3 && renderPineconeStep()}
							{step === 4 && renderPostTypesStep()}
							{step === 5 && renderStepThree()}
						</>
					) : (
						<>
							{step === 3 && renderPostTypesStep()}
							{step === 4 && renderStepThree()}
						</>
					)}
					{step === 'done' && renderDone()}
					{stepError && <p className="baca-wizard-message baca-wizard-message--error" role="alert">{stepError}</p>}
				</div>

				<div className="baca-modal-footer baca-wizard-modal__footer">
					{step === 'done' ? (
						<button
							type="button"
							className="baca-btn baca-btn-primary"
							onClick={() => {
								// Full reload so data saved during setup (e.g. the model list) is fresh.
								const onDashboard = new URLSearchParams(window.location.search).get('page') === 'baca';
								if (onDashboard) {
									window.location.hash = 'chatbot-settings';
									window.location.reload();
								} else {
									window.location.href = 'admin.php?page=baca#chatbot-settings';
								}
							}}
						>
							{__('Go to Settings', 'botisst-ai-chat-assistant')}
						</button>
					) : (
						<>
							<button
								type="button"
								className="baca-bot-link baca-wizard-skip"
								onClick={() => handleClose('skipped')}
								disabled={busy}
							>
								{step === 1 ? __('Skip setup', 'botisst-ai-chat-assistant') : __('Set up knowledge later', 'botisst-ai-chat-assistant')}
							</button>
							<div className="baca-wizard-modal__actions">
								{step > 1 && (
									<button type="button" className="baca-btn baca-btn-secondary" onClick={() => changeStep(step - 1)} disabled={busy}>
										{__('Back', 'botisst-ai-chat-assistant')}
									</button>
								)}
								<button type="submit" className="baca-btn baca-btn-primary" disabled={cannotAdvance}>
									{busy
										? __('Please wait…', 'botisst-ai-chat-assistant')
										: isLastStep ? __('Finish setup', 'botisst-ai-chat-assistant') : __('Continue', 'botisst-ai-chat-assistant')}
								</button>
							</div>
						</>
					)}
				</div>
			</form>
		</div>
	);
}
