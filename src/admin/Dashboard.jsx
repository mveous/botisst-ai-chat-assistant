import { useState, useCallback, useEffect } from '@wordpress/element';
import { __ } from '@wordpress/i18n';
import ApiKeysTab from './components/ApiKeysTab';
import ChatbotSettingsTab from './components/ChatbotSettingsTab';
import DisplaySettingsTab from './components/DisplaySettingsTab';
import InstructionsTab from './components/InstructionsTab';
import KnowledgeBaseTab from './components/KnowledgeBaseTab';
import ChatSessionsTab from './components/ChatSessionsTab';
import ChatPreviewTab from './components/ChatPreviewTab';
import SetupWizard from './components/SetupWizard';
import AiToolkitTab from './components/AiToolkitTab';
import AiUsageTab from './components/AiUsageTab';
import AdminPageHeader from './components/AdminPageHeader';

const TABS = [
	{ id: 'api-keys', label: __('API Keys', 'botisst-ai-chat-assistant'), desc: __('Configure your AI providers and select your preferred chatbot models.', 'botisst-ai-chat-assistant'), component: ApiKeysTab },
	{ id: 'chatbot-settings', label: __('Chatbot', 'botisst-ai-chat-assistant'), desc: __('Customize your chatbot name, greeting message, and behavioral features.', 'botisst-ai-chat-assistant'), component: ChatbotSettingsTab },
	{ id: 'chatbot-appearance', label: __('Appearance', 'botisst-ai-chat-assistant'), desc: __('Style the chat widget and preview your changes before saving.', 'botisst-ai-chat-assistant'), component: ChatbotSettingsTab },
	{ id: 'display-settings', label: __('Display Rules', 'botisst-ai-chat-assistant'), desc: __('Configure where and how your chatbot appears on the frontend.', 'botisst-ai-chat-assistant'), component: DisplaySettingsTab },
	{ id: 'instructions', label: __('Instructions', 'botisst-ai-chat-assistant'), desc: __('Set how your chatbot talks, what it helps with, and how creative its replies are.', 'botisst-ai-chat-assistant'), component: InstructionsTab },
	{ id: 'knowledge-base', label: __('Knowledge Base', 'botisst-ai-chat-assistant'), desc: __('Provide custom text, links, documents, and index your website content for the chatbot to learn from.', 'botisst-ai-chat-assistant'), component: KnowledgeBaseTab },
	{ id: 'chat-sessions', label: __('Visitor Conversations', 'botisst-ai-chat-assistant'), desc: __('Search, review, and export saved chats from your site visitors.', 'botisst-ai-chat-assistant'), component: ChatSessionsTab },
	{ id: 'ai-toolkit', label: __('Toolkit Settings', 'botisst-ai-chat-assistant'), desc: __('Manage conversation retention, debug logging, and toolkit data on uninstall.', 'botisst-ai-chat-assistant'), component: AiToolkitTab },
	{ id: 'chat-preview', label: __('Chat Preview', 'botisst-ai-chat-assistant'), desc: __('See how your chatbot appears to your website visitors.', 'botisst-ai-chat-assistant'), component: ChatPreviewTab },
	{ id: 'ai-usage', label: __('AI Usage', 'botisst-ai-chat-assistant'), desc: __('See requests, tokens, and estimated costs for the chatbot and AI Toolkit.', 'botisst-ai-chat-assistant'), component: AiUsageTab },
];

const CHATBOT_TABS = [ 'chatbot-settings', 'chatbot-appearance', 'display-settings', 'instructions', 'chat-preview' ];
const TOOLKIT_SCREENS = [ 'ai-toolkit', 'ai-usage' ];
const hasUnsavedSettings = () => !!document.querySelector('#baca-admin-root form[data-baca-unsaved="true"]');

export default function Dashboard({ settings: initialSettings }) {
	const [settings, setSettings] = useState(initialSettings);
	const [notice, setNotice] = useState(null);
	const [showWizard, setShowWizard] = useState(!!window.baca_data?.show_setup_wizard);
	const [wizardSessionKey, setWizardSessionKey] = useState(0);

	const isSaveChatEnabled = !!settings?.chatbot?.save_chat;
	const initial = window.baca_data?.initial_tab;
	const standalone = TOOLKIT_SCREENS.includes(initial) || (initial === 'chat-sessions' && isSaveChatEnabled);
	const chatbotPage = initial === 'chatbot-settings';
	const availableTabs = TABS.filter((tab) => {
		if (standalone) {
			return tab.id === initial;
		}
		if (chatbotPage) {
			return CHATBOT_TABS.includes(tab.id);
		}
		if (TOOLKIT_SCREENS.includes(tab.id)) {
			return false;
		}
		if (tab.id === 'chat-sessions') {
			return isSaveChatEnabled;
		}
		return true;
	});

	const [activeTab, setActiveTab] = useState(() => {
		const hash = window.location.hash.replace('#', '');
		if (hash && availableTabs.some((t) => t.id === hash)) {
			return hash;
		}
		if (initial && availableTabs.some((t) => t.id === initial)) {
			return initial;
		}
		return availableTabs[0].id;
	});

	const showNotice = useCallback((message, type = 'success') => {
		setNotice({ message, type });
		setTimeout(() => setNotice(null), 10000);
	}, []);

	const updateSettingsData = useCallback((newData) => {
		setSettings(prev => ({ ...prev, ...newData }));
	}, []);

	const activeTabData = availableTabs.find(t => t.id === activeTab) || availableTabs[0];
	const ActiveComponent = activeTabData?.component;
	const showingChatbot = CHATBOT_TABS.includes(activeTab);

	useEffect(() => {
		const currentSection = showingChatbot ? 'chatbot-settings' : activeTab;
		for (const link of document.querySelectorAll('#baca-admin-menu [data-baca-section]')) {
			if (link.dataset.bacaSection === 'chat-sessions') {
				link.hidden = !isSaveChatEnabled;
			}
			if (link.dataset.bacaSection === currentSection) {
				link.setAttribute('aria-current', 'page');
			} else {
				link.removeAttribute('aria-current');
			}
		}
	}, [activeTab, showingChatbot, isSaveChatEnabled]);

	useEffect(() => {
		if (!availableTabs.some((t) => t.id === activeTab)) {
			const fallbackTab = availableTabs[0].id;
			setActiveTab(fallbackTab);
			window.location.hash = fallbackTab;
		}
	}, [activeTab, availableTabs]);

	useEffect( () => {
		const syncTabFromHash = () => {
			const hash = window.location.hash.slice(1);
			const next = availableTabs.find((tab) => tab.id === hash)?.id || availableTabs.find((tab) => tab.id === initial)?.id || availableTabs[0].id;
			if (next === activeTab) {
				return;
			}
			if (hasUnsavedSettings() && !window.confirm(__('Discard your unsaved changes?', 'botisst-ai-chat-assistant'))) {
				window.history.replaceState(null, '', `#${activeTab}`);
				return;
			}
			setActiveTab(next);
		};
		window.addEventListener( 'hashchange', syncTabFromHash );
		return () => window.removeEventListener( 'hashchange', syncTabFromHash );
	}, [activeTab, availableTabs, initial] );

	useEffect(() => {
		const warnOnExit = (event) => {
			if (hasUnsavedSettings()) {
				event.preventDefault();
				event.returnValue = '';
			}
		};
		window.addEventListener('beforeunload', warnOnExit);
		return () => window.removeEventListener('beforeunload', warnOnExit);
	}, []);

	useEffect(() => {
		if (showWizard) {
			const url = new URL(window.location.href);
			if (url.searchParams.has('baca_open_wizard')) {
				url.searchParams.delete('baca_open_wizard');
				window.history.replaceState({}, '', url.toString());
			}
		}
	}, [showWizard]);

	const sectionLink = (tabId, label) => {
		const tab = TABS.find((item) => item.id === tabId);
		return (
			<a key={tabId} href={`#${tabId}`} aria-current={activeTab === tabId ? 'page' : undefined}>
				{label || tab.label}
			</a>
		);
	};

	return (
		<div className="baca-dashboard-wrapper">
			<SetupWizard
				open={showWizard}
				settings={settings}
				onSave={updateSettingsData}
				onClose={() => {
					setShowWizard(false);
					setWizardSessionKey(prev => prev + 1);
				}}
				showNotice={showNotice}
			/>
			<main className="baca-content">
				{showingChatbot && (
					<nav className="baca-section-nav" aria-label={__('AI Chatbot sections', 'botisst-ai-chat-assistant')}>
						{CHATBOT_TABS.map((id) => sectionLink(id, id === 'chatbot-settings' ? __('General', 'botisst-ai-chat-assistant') : id === 'chat-preview' ? __('Preview', 'botisst-ai-chat-assistant') : undefined))}
					</nav>
				)}
				<AdminPageHeader
					title={activeTabData?.label}
					description={activeTabData?.desc}
					onOpenSetup={() => setShowWizard(true)}
					showSetupShortcut={activeTab === 'api-keys'}
				/>

				{notice && (
					<div className={`baca-toast baca-toast-${notice.type}`}>
						<span className={`dashicons ${notice.type === 'success' ? 'dashicons-yes-alt' : 'dashicons-warning'}`}></span>
						<span className="baca-toast-message">{notice.message}</span>
						<button type="button" className="baca-toast-close" onClick={() => setNotice(null)} aria-label={__('Close notice', 'botisst-ai-chat-assistant')}>
							<span className="dashicons dashicons-no-alt"></span>
						</button>
					</div>
				)}

				<div className="baca-tab-panel active">
					{ActiveComponent && <ActiveComponent key={`${activeTab}-${wizardSessionKey}`} settings={settings} onSave={updateSettingsData} showNotice={showNotice} appearanceOnly={activeTab === 'chatbot-appearance'} />}
				</div>
			</main>
		</div>
	);
}
