import { saveSettingsDebounced } from '../../../../script.js';
import { extension_settings } from '../../../extensions.js';

const EXTENSION_KEY = 'customOpenAICompatibleModels';
const DEFAULT_MODELS = [
    'claude-opus-4-8',
];

const settings = {
    models: [...DEFAULT_MODELS],
    selectedModel: '',
};

Object.assign(settings, extension_settings[EXTENSION_KEY] ?? {});
if (!Array.isArray(settings.models)) settings.models = [...DEFAULT_MODELS];
if (typeof settings.selectedModel !== 'string') settings.selectedModel = '';

extension_settings[EXTENSION_KEY] = settings;

let popupCaller;
let popupType;
let popupResult;
try {
    const popup = await import('../../../popup.js');
    popupCaller = popup.callGenericPopup;
    popupType = popup.POPUP_TYPE;
    popupResult = popup.POPUP_RESULT;
} catch {
    popupCaller = (await import('../../../../script.js')).callPopup;
    popupType = { TEXT: 1 };
    popupResult = { AFFIRMATIVE: 1 };
}

function normalizeModels(text) {
    return [...new Set(text
        .split(/\r?\n/)
        .map(line => line.trim())
        .filter(Boolean))];
}

function save() {
    extension_settings[EXTENSION_KEY] = settings;
    saveSettingsDebounced();
}

function getElements() {
    return {
        input: /** @type {HTMLInputElement | null} */ (document.querySelector('#custom_model_id')),
        select: /** @type {HTMLSelectElement | null} */ (document.querySelector('#model_custom_select')),
        datalist: /** @type {HTMLDataListElement | null} */ (document.querySelector('#model_custom_select_fill')),
    };
}

function makeOption(model) {
    const option = document.createElement('option');
    option.value = model;
    option.textContent = model;
    option.dataset.stcom = 'true';
    return option;
}

function removeOwnOptions(container) {
    container.querySelectorAll('option[data-stcom="true"], optgroup[data-stcom="true"]').forEach(option => option.remove());
}

function populateModels() {
    const { input, select, datalist } = getElements();

    if (datalist) {
        removeOwnOptions(datalist);
        for (const model of settings.models) {
            datalist.append(makeOption(model));
        }
    }

    if (select) {
        removeOwnOptions(select);
        const group = document.createElement('optgroup');
        group.label = 'Custom OpenAI-Compatible Models';
        group.dataset.stcom = 'true';
        for (const model of settings.models) {
            group.append(makeOption(model));
        }
        select.insertBefore(group, select.firstChild);
    }

    const desired = settings.selectedModel || input?.value || settings.models[0] || '';
    if (desired && settings.models.includes(desired)) {
        setModel(desired, false);
    }
}

function setModel(model, persist = true) {
    const { input, select } = getElements();
    if (!model) return;

    if (input && input.value !== model) {
        input.value = model;
        input.dispatchEvent(new Event('input', { bubbles: true }));
        input.dispatchEvent(new Event('change', { bubbles: true }));
    }

    if (select && select.value !== model) {
        const hasOption = [...select.options].some(option => option.value === model);
        if (hasOption) {
            select.value = model;
            select.dispatchEvent(new Event('change', { bubbles: true }));
        }
    }

    if (persist && settings.selectedModel !== model) {
        settings.selectedModel = model;
        save();
    }
}

async function editModels() {
    let textarea;
    const dom = document.createElement('div');
    dom.classList.add('stcom--popup');

    const header = document.createElement('h3');
    header.textContent = 'Custom OpenAI-Compatible Models';
    dom.append(header);

    const hint = document.createElement('small');
    hint.classList.add('stcom--hint');
    hint.textContent = 'One model name per line. These are injected into Custom (OpenAI-compatible) model input/list.';
    dom.append(hint);

    textarea = document.createElement('textarea');
    textarea.classList.add('text_pole');
    textarea.value = settings.models.join('\n');
    dom.append(textarea);

    const result = await popupCaller(dom, popupType.TEXT, null, { okButton: 'Save' });
    if (result !== popupResult.AFFIRMATIVE) return;

    settings.models = normalizeModels(textarea.value);
    if (!settings.models.includes(settings.selectedModel)) {
        settings.selectedModel = settings.models[0] || '';
    }
    save();
    populateModels();
}

function addEditButton() {
    const { input } = getElements();
    if (!input || document.querySelector('#stcom_edit_models')) return;

    const container = input.closest('.flex-container') || input.parentElement;
    if (!container) return;

    const button = document.createElement('div');
    button.id = 'stcom_edit_models';
    button.classList.add('stcom--btn', 'menu_button', 'fa-solid', 'fa-fw', 'fa-pen-to-square');
    button.title = 'Edit Custom OpenAI-compatible models';
    button.addEventListener('click', editModels);
    container.append(button);
}

function attachListeners() {
    const { input, select } = getElements();

    input?.addEventListener('input', () => {
        if (input.value && settings.selectedModel !== input.value) {
            settings.selectedModel = input.value;
            save();
        }
    });

    select?.addEventListener('change', () => {
        if (select.value) setModel(select.value);
    }, true);
}

function init() {
    addEditButton();
    populateModels();
    attachListeners();

    const observer = new MutationObserver(() => {
        const { select, datalist } = getElements();
        if (!select && !datalist) return;
        const missing = settings.models.some(model => {
            const inSelect = select ? [...select.options].some(option => option.value === model) : true;
            const inDatalist = datalist ? [...datalist.options].some(option => option.value === model) : true;
            return !inSelect || !inDatalist;
        });
        if (missing) populateModels();
        addEditButton();
    });

    observer.observe(document.body, { childList: true, subtree: true });
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
