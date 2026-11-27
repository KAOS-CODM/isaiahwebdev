
/**
 * admin.js
 * Admin dashboard UI for projects and certificates.
 *
 * Projects and certificates have separate editors, form submissions and API
 * workflows. The certificate editor markup lives in admin.html and is entirely
 * independent of the project editor.
 *
 * Authentication uses the server's HttpOnly session cookie.
 */

import { createAdminApi } from './admin-api.js';
import { resolveApiBase } from './api-config.js';
import {
  certificatePagePath,
  escapeHtml,
  isValidUrl,
} from './certificates-schema.js';
import {
  PLATFORMS as SERVICE_PLATFORMS,
  SECTION_ICONS as SERVICE_SECTION_ICONS,
  SECTION_TYPES as SERVICE_SECTION_TYPES,
  isValidUrl as isValidServiceUrl,
  normalizeService as normalizeServiceRecord,
  validateServiceInput as validateServiceSchema,
} from './services-schema.js';
import { renderServiceDetail } from './service-detail-page.js';
import {
  SECTION_LABELS as SERVICE_SECTION_LABELS,
  addSection,
  duplicateSection,
  moveSection,
  removeSection,
  sectionTypeOptions,
  setSectionEnabled,
  updateSection,
} from './service-sections.js';

const api = createAdminApi();
const el = (id) => document.getElementById(id);

const dom = {
  configError: el('config-error'),
  configMessage: el('config-error-message'),

  setupView: el('setup-view'),
  setupForm: el('setup-form'),
  setupButton: el('setup-button'),
  setupMessage: el('setup-message'),

  loginView: el('login-view'),
  loginForm: el('login-form'),
  loginButton: el('login-button'),
  loginMessage: el('login-message'),

  logoutButton: el('logout-button'),

  adminNavItems: Array.from(document.querySelectorAll('.admin-nav__item')),
  adminAccount: el('admin-account'),
  adminAccountName: el('admin-account-name'),

  dashboardView: el('dashboard-view'),
  dashboardHeading: el('dashboard-heading'),
  dashboardEyebrow: el('dashboard-eyebrow'),
  dashboardDescription: el('dashboard-description'),
  newButton: el('new-project-button'),
  dashboardCertificateButton: el('new-certificate-button'),
  dashboardServiceButton: el('new-service-button'),
  refreshButton: el('refresh-button'),
  statusMessage: el('status-message'),
  rows: el('project-rows'),
  emptyMessage: el('empty-message'),

  editorView: el('editor-view'),
  editorTitle: el('editor-title'),
  editorMessage: el('editor-message'),
  form: el('project-form'),
  saveButton: el('save-button'),
  cancelButton: el('cancel-button'),

  featuresEditor: el('key-features-editor'),
  technologiesEditor: el('technologies-editor'),

  imagesEditor: el('images-editor'),
  imagesMessage: el('images-message'),
  imagesEmpty: el('images-empty'),
  imagesHint: el('images-hint'),
  imageCount: el('image-count'),
  uploadImagesButton: el('upload-images-button'),
  addImageUrlButton: el('add-image-url-button'),
  imageUploadInput: el('image-upload-input'),

  addFeatureButton: el('add-feature-button'),
  addTechnologyButton: el('add-technology-button'),

  certificatesView: el('certificates-view'),
  certificatesMessage: el('certificates-message'),
  certificatesTable: el('certificates-table'),
  certificatesTbody: el('certificates-tbody'),
  refreshCertificatesButton: el('refresh-certificates-button'),
  newCertificateButton: el('certificate-new-button'),
  certificatesDashboardButton: el('certificate-dashboard-button'),

  certificateEditor: el('certificate-editor'),
  certificateEditorTitle: el('certificate-editor-title'),
  certificateEditorMessage: el('certificate-editor-message'),
  certificateForm: el('certificate-form'),
  certificateSaveButton: el('certificate-save-button'),
  certificateCancelButton: el('certificate-cancel-button'),
  certificatePreviewButton: el('certificate-preview-button'),
  certificateFields: {
    title: el('certificate-field-title'),
    slug: el('certificate-field-slug'),
    issuer: el('certificate-field-issuer'),
    description: el('certificate-field-description'),
    issueDate: el('certificate-field-issueDate'),
    expiryDate: el('certificate-field-expiryDate'),
    credentialId: el('certificate-field-credentialId'),
    category: el('certificate-field-category'),
    skills: el('certificate-field-skills'),
    imageSrc: el('certificate-field-imageSrc'),
    imageAlt: el('certificate-field-imageAlt'),
    imagePublicId: el('certificate-field-imagePublicId'),
    verificationUrl: el('certificate-field-verificationUrl'),
    status: el('certificate-field-status'),
    displayOrder: el('certificate-field-displayOrder'),
  },

  servicesView: el('services-view'),
  servicesMessage: el('services-message'),
  servicesTable: el('services-table'),
  servicesTbody: el('services-tbody'),
  servicesEmpty: el('services-empty'),
  refreshServicesButton: el('refresh-services-button'),
  dashboardServicesButton: el('services-dashboard-button'),
  newServiceButton: el('service-new-button'),
  servicesDashboardBackButton: el('services-dashboard-button-back'),

  serviceEditor: el('service-editor'),
  serviceEditorTitle: el('service-editor-title'),
  serviceEditorMessage: el('service-editor-message'),
  serviceForm: el('service-form'),
  serviceSaveButton: el('service-save-button'),
  serviceCancelButton: el('service-cancel-button'),
  serviceDeliverablesEditor: el('service-deliverables-editor'),
  serviceTechnologiesEditor: el('service-technologies-editor'),
  serviceSectionsEditor: el('service-sections-editor'),
  addServiceDeliverableButton: el('add-service-deliverable-button'),
  addServiceTechnologyButton: el('add-service-technology-button'),
  addServiceSectionButton: el('add-service-section-button'),
  serviceSectionTypeDialog: el('service-section-type-dialog'),
  serviceSectionTypeSelect: el('service-section-type-select'),
  createServiceSectionButton: el('create-service-section-button'),
  cancelServiceSectionTypeButton: el('cancel-service-section-type-button'),
  servicePreviewPanel: el('service-preview-panel'),
  servicePreviewFrame: el('service-preview-frame'),
  servicePreviewContent: el('service-preview-content'),
  servicePreviewDesktop: el('service-preview-desktop'),
  servicePreviewMobile: el('service-preview-mobile'),
  serviceListingsEditor: el('service-listings-editor'),
  addServiceListingButton: el('add-service-listing-button'),
  serviceUploadImageButton: el('service-upload-image-button'),
  serviceImageUploadInput: el('service-image-upload-input'),
  serviceRemoveImageButton: el('service-remove-image-button'),
  serviceImageStatus: el('service-image-status'),
  serviceCoverPreview: el('service-cover-preview'),
  serviceCoverPreviewImage: el('service-cover-preview-image'),
  serviceFields: {
    title: el('service-field-title'),
    slug: el('service-field-slug'),
    category: el('service-field-category'),
    shortDescription: el('service-field-shortDescription'),
    description: el('service-field-description'),
    imageSrc: el('service-field-imageSrc'),
    imageAlt: el('service-field-imageAlt'),
    imagePublicId: el('service-field-imagePublicId'),
    metaTitle: el('service-field-metaTitle'),
    metaDescription: el('service-field-metaDescription'),
    ogImage: el('service-field-ogImage'),
    status: el('service-field-status'),
    order: el('service-field-order'),
  },
};

let mediaConfig = null;
let activeUploads = 0;
let authenticatedUsername = '';

let editingSlug = null;
let editingCertificateSlug = null;
let certificateRecords = [];
let certificateSaving = false;

let editingServiceSlug = null;
let serviceRecords = [];
let serviceSaving = false;
let serviceUploading = false;
let serviceNewImagePublicId = '';
let serviceSections = [];
let serviceNewSectionImageIds = new Set();

// ---------------------------------------------------------------------------
// General helpers
// ---------------------------------------------------------------------------

function value(id) {
  const element = el(id);
  return element ? element.value : '';
}

function checked(id) {
  const element = el(id);
  return Boolean(element && element.checked);
}

function setValue(id, val) {
  const element = el(id);
  if (element) element.value = val == null ? '' : String(val);
}

function setChecked(id, val) {
  const element = el(id);
  if (element) element.checked = Boolean(val);
}

function setMessage(node, message, kind) {
  if (!node) return;

  node.textContent = message || '';
  node.classList.remove('error', 'ok');

  if (kind) node.classList.add(kind);
}

function clearFields(ids) {
  ids.forEach((id) => setValue(id, ''));
}

function clearFieldError(id) {
  const node = el(id);
  if (!node) return;

  node.classList.remove('field-error');
  node.removeAttribute('aria-invalid');
}

function actionButton(label, handler, extraClass) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;

  if (extraClass) button.classList.add(extraClass);

  button.addEventListener('click', handler);
  return button;
}

function appendTableState(tbody, title, detail = '') {
  if (!tbody) return;

  const row = document.createElement('tr');
  const cell = document.createElement('td');
  const heading = document.createElement('strong');

  cell.colSpan = 5;
  cell.className = 'table-state';
  heading.textContent = title;
  cell.appendChild(heading);

  if (detail) {
    const text = document.createElement('span');
    text.textContent = detail;
    cell.appendChild(text);
  }

  row.appendChild(cell);
  tbody.replaceChildren(row);
}

function handleError(error, messageTarget = dom.statusMessage) {
  if (error && error.status === 401) {
    showLogin();
    setMessage(
      dom.loginMessage,
      error.message || 'Your session expired. Please sign in again.',
      'error'
    );
    return;
  }

  setMessage(
    messageTarget,
    error && error.message ? error.message : 'Request failed',
    'error'
  );
}

// ---------------------------------------------------------------------------
// Repeatable project controls
// ---------------------------------------------------------------------------

function makeInput(inputValue, placeholder) {
  const input = document.createElement('input');
  input.type = 'text';
  input.value = inputValue == null ? '' : String(inputValue);

  if (placeholder) input.placeholder = placeholder;

  return input;
}

function makeButton(label, className, onClick) {
  const button = document.createElement('button');
  button.type = 'button';
  button.textContent = label;

  if (className) button.className = className;

  button.addEventListener('click', onClick);
  return button;
}

function addListRow(container, inputValue = '') {
  if (!container) return;

  const row = document.createElement('div');
  row.className = 'list-row';

  const input = makeInput(inputValue, '');
  input.setAttribute('aria-label', 'Entry');

  row.append(
    input,
    makeButton('Remove', 'secondary', () => row.remove())
  );

  container.appendChild(row);
}

function renderList(container, values) {
  if (!container) return;

  container.textContent = '';

  const list = Array.isArray(values)
    ? values.filter((entry) => typeof entry === 'string')
    : [];

  if (list.length === 0) {
    addListRow(container, '');
  } else {
    list.forEach((entry) => addListRow(container, entry));
  }
}

function readList(container) {
  if (!container) return [];

  return Array.from(container.querySelectorAll('input'))
    .map((input) => input.value.trim())
    .filter(Boolean);
}

// ---------------------------------------------------------------------------
// Project image editor
// ---------------------------------------------------------------------------

function updateImagePreview(preview, url) {
  const src = String(url || '').trim();

  preview.textContent = '';

  if (!src) {
    preview.className = 'image-preview placeholder';
    preview.textContent = 'No preview';
    return;
  }

  const img = document.createElement('img');
  img.alt = 'Image preview';
  img.loading = 'lazy';

  img.addEventListener('error', () => {
    preview.textContent = '';
    preview.className = 'image-preview placeholder';
    preview.textContent = 'No preview';
  });

  img.src = src;

  preview.className = 'image-preview';
  preview.appendChild(img);
}

function labelledField(labelText, input) {
  const wrap = document.createElement('div');
  const label = document.createElement('label');

  label.textContent = labelText;
  label.appendChild(input);
  wrap.appendChild(label);

  return wrap;
}

function formatBytes(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '';

  const mb = bytes / (1024 * 1024);

  if (mb >= 1) {
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
  }

  return `${Math.round(bytes / 1024)} KB`;
}

function imageRows() {
  return dom.imagesEditor
    ? Array.from(dom.imagesEditor.querySelectorAll('.image-row'))
    : [];
}

function updateUploadAvailability(rows = imageRows().length, max = null) {
  const limit =
    max !== null
      ? max
      : mediaConfig && Number.isFinite(mediaConfig.maxImagesPerProject)
        ? mediaConfig.maxImagesPerProject
        : Infinity;

  const atLimit = rows >= limit;
  const configured = !mediaConfig || mediaConfig.configured !== false;
  const busy = activeUploads > 0;
  const disabled = busy || atLimit || !configured;

  if (dom.uploadImagesButton) {
    dom.uploadImagesButton.disabled = disabled;
    dom.uploadImagesButton.textContent = busy
      ? 'Uploading…'
      : 'Upload images';
  }

  if (dom.imageUploadInput) {
    dom.imageUploadInput.disabled = disabled;
  }

  if (dom.addImageUrlButton) {
    dom.addImageUrlButton.disabled = atLimit;
  }
}

function updateImageCount() {
  const rows = imageRows().length;

  const max =
    mediaConfig && Number.isFinite(mediaConfig.maxImagesPerProject)
      ? mediaConfig.maxImagesPerProject
      : null;

  if (dom.imageCount) {
    dom.imageCount.textContent = max
      ? `${rows} / ${max} images`
      : `${rows} image${rows === 1 ? '' : 's'}`;
  }

  if (dom.imagesEmpty) {
    dom.imagesEmpty.hidden = rows > 0;
  }

  updateUploadAvailability(rows, max);
}

function setRowStatus(row, message, kind) {
  const status = row.querySelector('.image-status');
  if (!status) return;

  status.textContent = message || '';
  status.classList.remove('uploading', 'error', 'ok');

  if (kind) status.classList.add(kind);
}

function moveRow(row, delta) {
  const parent = row.parentElement;
  if (!parent) return;

  const rows = Array.from(parent.children);
  const index = rows.indexOf(row);
  const target = index + delta;

  if (target < 0 || target >= rows.length) return;

  if (delta < 0) {
    parent.insertBefore(row, rows[target]);
  } else {
    parent.insertBefore(rows[target], row);
  }

  updateImageCount();
}

function normalizeEditorImage(image) {
  if (typeof image === 'string') {
    return {
      src: image,
      alt: '',
      publicId: '',
      origin: 'manual',
    };
  }

  const src = image && typeof image.src === 'string'
    ? image.src
    : '';

  const alt = image && typeof image.alt === 'string'
    ? image.alt
    : '';

  const publicId = image && typeof image.publicId === 'string'
    ? image.publicId
    : '';

  return {
    src,
    alt,
    publicId,
    origin: publicId ? 'saved' : 'manual',
  };
}

function addImageRow(image = {}) {
  if (!dom.imagesEditor) return null;

  const state = {
    src: image.src || '',
    alt: image.alt || '',
    publicId: image.publicId || '',
    origin: image.origin || (image.publicId ? 'saved' : 'manual'),
  };

  const row = document.createElement('div');
  row.className = 'image-row';
  row.__image = state;

  const preview = document.createElement('div');
  preview.className = 'image-preview placeholder';

  const fields = document.createElement('div');
  fields.className = 'image-fields';

  const urlInput = makeInput(
    state.src,
    'https://res.cloudinary.com/.../image.jpg'
  );

  urlInput.setAttribute('aria-label', 'Image URL');

  urlInput.addEventListener('input', () => {
    state.src = urlInput.value;
    state.publicId = '';
    state.origin = 'manual';
    updateImagePreview(preview, state.src);
  });

  const altInput = makeInput(
    state.alt,
    'Describe the image for screen readers'
  );

  altInput.setAttribute('aria-label', 'Alt text');
  altInput.maxLength = 300;

  altInput.addEventListener('input', () => {
    state.alt = altInput.value;
  });

  const status = document.createElement('span');
  status.className = 'image-status';

  const actions = document.createElement('div');
  actions.className = 'image-actions';

  const up = makeButton('Move up', '', () => moveRow(row, -1));
  up.setAttribute('aria-label', 'Move image up');

  const down = makeButton('Move down', '', () => moveRow(row, 1));
  down.setAttribute('aria-label', 'Move image down');

  const replaceInput = document.createElement('input');
  replaceInput.type = 'file';
  replaceInput.accept = 'image/png,image/jpeg,image/webp,image/gif';
  replaceInput.hidden = true;

  const replace = makeButton('Replace', '', () => replaceInput.click());
  replace.setAttribute('aria-label', 'Replace image');

  replaceInput.addEventListener('change', async () => {
    const file = replaceInput.files && replaceInput.files[0];
    replaceInput.value = '';

    if (file) {
      await uploadIntoRow(row, file, { replace: true });
    }
  });

  const remove = makeButton(
    'Remove',
    'danger',
    () => removeImageRow(row)
  );

  remove.setAttribute('aria-label', 'Remove image');

  actions.append(up, down, replace, remove);

  fields.append(
    labelledField('Image URL', urlInput),
    labelledField('Alt text', altInput),
    status,
    actions
  );

  row.__apply = () => {
    urlInput.value = state.src;
    updateImagePreview(preview, state.src);
  };

  row.append(preview, fields);
  row.__apply();

  dom.imagesEditor.appendChild(row);
  updateImageCount();

  return row;
}

function renderImages(images) {
  if (!dom.imagesEditor) return;

  dom.imagesEditor.textContent = '';

  const list = Array.isArray(images) ? images : [];

  list.forEach((image) => {
    addImageRow(normalizeEditorImage(image));
  });

  updateImageCount();
}

function readImages() {
  if (!dom.imagesEditor) return [];

  return imageRows()
    .map((row) => {
      const state = row.__image || {};
      const src = String(state.src || '').trim();

      if (!src) return null;

      const image = {
        src,
        alt: String(state.alt || '').trim(),
      };

      if (state.publicId) {
        image.publicId = state.publicId;
      }

      return image;
    })
    .filter(Boolean);
}

function hasUnsavedUploads() {
  return imageRows().some(
    (row) => row.__image && row.__image.origin === 'new'
  );
}

function removeImageRow(row) {
  const state = row.__image;

  row.remove();
  updateImageCount();

  if (state && state.origin === 'new' && state.publicId) {
    api.deleteImage(state.publicId).catch(() => {});
  }
}

function discardNewUploads() {
  imageRows().forEach((row) => {
    const state = row.__image;

    if (state && state.origin === 'new') {
      if (state.publicId) {
        api.deleteImage(state.publicId).catch(() => {});
      }

      row.remove();
    }
  });

  updateImageCount();
}

async function uploadIntoRow(row, file, { replace = false } = {}) {
  if (!mediaConfig || mediaConfig.configured !== true) {
    setRowStatus(
      row,
      'Image uploads are not configured on the API service.',
      'error'
    );
    return false;
  }

  if (activeUploads > 0) {
    setRowStatus(
      row,
      'Please wait for the current upload to finish.',
      'error'
    );
    return false;
  }

  const max = mediaConfig.maxUploadBytes;

  if (max && file.size > max) {
    setRowStatus(
      row,
      `File is too large (${formatBytes(file.size)}). Maximum is ${formatBytes(max)}.`,
      'error'
    );
    return false;
  }

  activeUploads += 1;
  updateUploadAvailability();

  row.classList.add('pending');
  setRowStatus(row, replace ? 'Replacing…' : 'Uploading…', 'uploading');

  try {
    const data = await api.uploadImage(file, {
      slug: editingSlug || undefined,
    });

    const image = data && data.image ? data.image : null;

    if (!image || !image.src) {
      throw new Error('Upload did not return an image');
    }

    const state = row.__image;

    state.src = image.src;
    state.publicId = image.publicId || '';
    state.origin = 'new';

    row.__apply();

    setRowStatus(row, 'Uploaded. Remember to save.', 'ok');

    return true;
  } catch (error) {
    setRowStatus(
      row,
      error && error.message ? error.message : 'Upload failed',
      'error'
    );

    return false;
  } finally {
    activeUploads -= 1;
    row.classList.remove('pending');
    updateUploadAvailability();
  }
}

async function handleUploadSelection(files) {
  const list = Array.from(files || []);

  if (!list.length) return;

  if (!mediaConfig || mediaConfig.configured !== true) {
    setMessage(
      dom.imagesMessage,
      'Image uploads are not configured on the API service.',
      'error'
    );
    return;
  }

  setMessage(dom.imagesMessage, '');

  const max = mediaConfig.maxImagesPerProject;

  for (const file of list) {
    if (
      Number.isFinite(max) &&
      imageRows().length >= max
    ) {
      setMessage(
        dom.imagesMessage,
        `You can add up to ${max} images per project.`,
        'error'
      );
      break;
    }

    const row = addImageRow({ origin: 'new' });

    // Uploads are intentionally sequential.
    await uploadIntoRow(row, file);
  }
}

async function loadMediaConfig() {
  try {
    const data = await api.mediaConfig();

    mediaConfig = data && data.media
      ? data.media
      : {
          configured: false,
          allowedTypes: [],
          maxImagesPerProject: 50,
        };
  } catch {
    mediaConfig = {
      configured: false,
      allowedTypes: [],
      maxImagesPerProject: 50,
    };
  }

  if (mediaConfig.configured !== true) {
    if (dom.imagesHint) {
      dom.imagesHint.textContent =
        'Image uploads are not configured on the API service. You can still add hosted image URLs below.';
    }

    if (dom.uploadImagesButton) {
      dom.uploadImagesButton.disabled = true;
    }

    if (dom.imageUploadInput) {
      dom.imageUploadInput.disabled = true;
    }
  } else if (
    dom.imagesHint &&
    Number.isFinite(mediaConfig.maxUploadBytes)
  ) {
    dom.imagesHint.textContent =
      `Upload images up to ${formatBytes(mediaConfig.maxUploadBytes)} each ` +
      '(JPEG, PNG, WebP or GIF). Give each image descriptive alt text and use the move buttons to reorder.';
  }

  updateImageCount();
}

// ---------------------------------------------------------------------------
// Views
// ---------------------------------------------------------------------------

function hideCertificateViews() {
  if (dom.certificatesView) dom.certificatesView.hidden = true;
  if (dom.certificateEditor) dom.certificateEditor.hidden = true;
}

function hideServiceViews() {
  if (dom.servicesView) dom.servicesView.hidden = true;
  if (dom.serviceEditor) dom.serviceEditor.hidden = true;
}

function updateAccountArea() {
  if (dom.adminAccountName) {
    dom.adminAccountName.textContent = authenticatedUsername || 'Administrator';
  }
  if (dom.adminAccount) dom.adminAccount.hidden = false;
}

function setActiveNav(view) {
  const isAuthenticated = Boolean(view) && view !== 'auth';
  const navView = view === 'editor'
    ? 'projects'
    : view === 'certificate-editor'
      ? 'certificates'
      : view === 'service-editor'
        ? 'services'
        : view;

  document.body.dataset.adminView = isAuthenticated ? 'app' : 'auth';

  dom.adminNavItems.forEach((item) => {
    const isActive = isAuthenticated && item.dataset.view === navView;

    item.classList.toggle('is-active', isActive);

    if (isActive) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  });

  if (dom.dashboardHeading) {
    dom.dashboardHeading.textContent = navView === 'projects' ? 'Projects' : 'Dashboard';
  }
  if (dom.dashboardEyebrow) {
    dom.dashboardEyebrow.textContent = navView === 'projects' ? 'Content' : 'Workspace';
  }
  if (dom.dashboardDescription) {
    dom.dashboardDescription.textContent =
      navView === 'projects'
        ? 'Manage portfolio projects, publication status, and display order.'
        : 'Create and manage the content that appears on the public portfolio.';
  }

  if (isAuthenticated) updateAccountArea();
  else if (dom.adminAccount) dom.adminAccount.hidden = true;
}

function showProjects() {
  showDashboard('projects');
}

function showSetup() {
  setActiveNav('auth');
  dom.configError.hidden = true;
  dom.setupView.hidden = false;
  dom.loginView.hidden = true;
  dom.dashboardView.hidden = true;
  dom.editorView.hidden = true;
  hideCertificateViews();
  hideServiceViews();
  dom.logoutButton.hidden = true;
}

function showLogin() {
  setActiveNav('auth');
  dom.setupView.hidden = true;
  dom.loginView.hidden = false;
  dom.dashboardView.hidden = true;
  dom.editorView.hidden = true;
  hideCertificateViews();
  hideServiceViews();
  dom.logoutButton.hidden = true;
}

function showDashboard(activeView = 'dashboard') {
  setActiveNav(activeView);
  dom.setupView.hidden = true;
  dom.loginView.hidden = true;
  dom.dashboardView.hidden = false;
  dom.editorView.hidden = true;
  hideCertificateViews();
  hideServiceViews();
  dom.logoutButton.hidden = false;
}

function showEditor(project) {
  editingSlug = project ? project.slug : null;
  setActiveNav('projects');

  dom.editorTitle.textContent = project
    ? `Edit “${project.title}”`
    : 'New project';

  setMessage(dom.editorMessage, '');
  clearFieldError('field-title');

  setValue('field-title', project ? project.title : '');
  setValue('field-slug', project ? project.slug : '');
  setValue('field-category', project ? project.category : '');

  setValue(
    'field-shortDescription',
    project ? project.shortDescription || project.description : ''
  );

  setValue(
    'field-problemStatement',
    project ? project.problemStatement || project.problem : ''
  );

  setValue('field-solution', project ? project.solution : '');
  setValue('field-role', project ? project.role : '');

  setValue(
    'field-developmentStatus',
    project ? project.developmentStatus : ''
  );

  setValue(
    'field-liveUrl',
    project ? project.liveUrl || project.site : ''
  );

  setValue(
    'field-githubUrl',
    project ? project.githubUrl || project.github : ''
  );

  setValue('field-status', project ? project.status : 'draft');

  setValue(
    'field-order',
    project && Number.isFinite(Number(project.order))
      ? String(project.order)
      : ''
  );

  setChecked(
    'field-featured',
    Boolean(project && project.featured === true)
  );

  renderList(dom.featuresEditor, project ? project.keyFeatures : []);
  renderList(dom.technologiesEditor, project ? project.technologies : []);
  renderImages(project ? project.images : []);

  setMessage(dom.imagesMessage, '');

  if (!mediaConfig) {
    loadMediaConfig();
  }

  dom.setupView.hidden = true;
  dom.loginView.hidden = true;
  dom.dashboardView.hidden = true;
  hideCertificateViews();
  hideServiceViews();
  dom.editorView.hidden = false;
  dom.logoutButton.hidden = false;

  const titleField = el('field-title');

  if (titleField) titleField.focus();
}

function showCertificatesView() {
  setActiveNav('certificates');
  dom.setupView.hidden = true;
  dom.loginView.hidden = true;
  dom.dashboardView.hidden = true;
  dom.editorView.hidden = true;
  hideServiceViews();
  dom.certificatesView.hidden = false;
  dom.logoutButton.hidden = false;

  showCertificateList();
  showCertificatesLoading();
  loadCertificates();
}

// ---------------------------------------------------------------------------
// Project editor and CRUD
// ---------------------------------------------------------------------------

function collectPayload() {
  const payload = {
    title: value('field-title').trim(),
    shortDescription: value('field-shortDescription').trim(),
    category: value('field-category').trim(),
    problemStatement: value('field-problemStatement').trim(),
    solution: value('field-solution').trim(),
    keyFeatures: readList(dom.featuresEditor),
    technologies: readList(dom.technologiesEditor),
    role: value('field-role').trim(),
    developmentStatus: value('field-developmentStatus'),
    liveUrl: value('field-liveUrl').trim(),
    githubUrl: value('field-githubUrl').trim(),
    images: readImages(),
    status: value('field-status'),
    featured: checked('field-featured'),
  };

  const slug = value('field-slug').trim();

  if (slug) payload.slug = slug;

  const order = value('field-order').trim();

  if (order !== '') {
    payload.order = Number(order);
  }

  return payload;
}

function renderProjects(projects) {
  dom.rows.textContent = '';
  dom.emptyMessage.hidden = projects.length > 0;

  for (const project of projects) {
    const row = document.createElement('tr');

    const title = document.createElement('td');
    title.textContent = project.title || '';

    const slug = document.createElement('td');
    slug.textContent = project.slug || '';

    const statusCell = document.createElement('td');
    const pill = document.createElement('span');

    pill.className =
      `pill ${project.status === 'published' ? 'published' : 'draft'}`;

    pill.textContent = project.status || 'draft';
    statusCell.appendChild(pill);

    const orderCell = document.createElement('td');

    orderCell.textContent = Number.isFinite(project.order)
      ? String(project.order)
      : '';

    const actions = document.createElement('td');
    actions.className = 'actions';

    actions.appendChild(
      actionButton('Edit', () => editProject(project.slug))
    );

    actions.appendChild(
      actionButton(
        project.status === 'published' ? 'Unpublish' : 'Publish',
        () => (
          project.status === 'published'
            ? run(
                () => api.unpublishProject(project.slug),
                'Project unpublished'
              )
            : run(
                () => api.publishProject(project.slug),
                'Project published'
              )
        )
      )
    );

    actions.appendChild(
      actionButton('Preview', () => previewProject(project.slug))
    );

    actions.appendChild(
      actionButton(
        'Delete',
        () => deleteProject(project),
        'danger'
      )
    );

    row.append(title, slug, statusCell, orderCell, actions);
    dom.rows.appendChild(row);
  }
}

function showProjectsState(title, detail = '') {
  appendTableState(dom.rows, title, detail);
}

async function loadProjects() {
  try {
    const data = await api.listProjects();

    renderProjects(
      Array.isArray(data && data.projects)
        ? data.projects
        : []
    );

    setMessage(dom.statusMessage, '');
  } catch (error) {
    showProjectsState(
      'Projects could not be loaded',
      error && error.message ? error.message : 'Try refreshing the list.'
    );
    handleError(error);
  }
}

async function run(action, successMessage) {
  try {
    await action();

    setMessage(dom.statusMessage, successMessage, 'ok');

    await loadProjects();
  } catch (error) {
    handleError(error);
  }
}

async function editProject(slug) {
  try {
    const data = await api.getProject(slug);

    if (data && data.project) {
      showEditor(data.project);
    }
  } catch (error) {
    handleError(error);
  }
}

async function deleteProject(project) {
  if (
    !window.confirm(
      `Delete “${project.title}”? This cannot be undone.`
    )
  ) {
    return;
  }

  try {
    await api.deleteProject(project.slug);

    setMessage(dom.statusMessage, 'Project deleted', 'ok');

    await loadProjects();

    dom.editorView.hidden = true;
  } catch (error) {
    handleError(error);
  }
}

async function previewProject(slug) {
  try {
    const html = await api.previewHtml(slug);

    const blob = new Blob([html], {
      type: 'text/html',
    });

    const url = URL.createObjectURL(blob);

    window.open(url, '_blank', 'noopener');

    setTimeout(() => URL.revokeObjectURL(url), 60000);
  } catch (error) {
    handleError(error);
  }
}

// ---------------------------------------------------------------------------
// Certificate editor helpers
// ---------------------------------------------------------------------------

/** Read the certificate `image` object from either the canonical or legacy shape. */
function certificateImage(cert) {
  if (!cert) return null;
  if (typeof cert.image === 'string') {
    return isValidUrl(cert.image) ? { src: cert.image, alt: '' } : null;
  }
  if (cert.image && typeof cert.image === 'object' && cert.image.src) {
    return cert.image;
  }
  const legacy = Array.isArray(cert.images) ? cert.images[0] : null;
  return legacy && typeof legacy === 'object' && legacy.src ? legacy : null;
}

function setCertificateField(name, fieldValue) {
  const field = dom.certificateFields[name];

  if (!field) return;

  field.value = fieldValue == null ? '' : String(fieldValue);

  if (name === 'imageSrc') {
    field.dataset.original = field.value;
  }
}

function getCertificateField(name) {
  const field = dom.certificateFields[name];

  return field ? String(field.value).trim() : '';
}

function clearCertificateFieldErrors() {
  Object.values(dom.certificateFields).forEach((field) => {
    if (field && typeof field.classList !== 'undefined') {
      field.classList.remove('field-error');
      field.removeAttribute('aria-invalid');
    }
  });
}

function markCertificateFieldError(name) {
  const field = dom.certificateFields[name];

  if (field) {
    field.classList.add('field-error');
    field.setAttribute('aria-invalid', 'true');
    field.focus();
  }
}

function parseSkills(value) {
  return String(value || '')
    .split(',')
    .map((entry) => entry.trim())
    .filter(Boolean);
}

function isValidDateValue(value) {
  if (!value) return true;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
}

function buildCertificateImagePayload() {
  const src = getCertificateField('imageSrc');

  if (!src) return null;

  const image = {
    src,
    alt: getCertificateField('imageAlt'),
  };

  const srcField = dom.certificateFields.imageSrc;
  const srcChanged = !srcField || src !== (srcField.dataset.original || '');
  const publicId = srcChanged ? '' : getCertificateField('imagePublicId');

  if (publicId) image.publicId = publicId;

  return image;
}

function showCertificateList() {
  setActiveNav('certificates');
  if (dom.certificateEditor) dom.certificateEditor.hidden = true;
  if (dom.certificatesTable) dom.certificatesTable.hidden = false;
  if (dom.certificatesView) dom.certificatesView.hidden = false;
}

function showCertificateEditor(cert = null) {
  setActiveNav('certificates');
  editingCertificateSlug = cert ? cert.slug : null;

  if (dom.certificateEditorTitle) {
    dom.certificateEditorTitle.textContent = cert
      ? `Edit “${cert.title || 'certificate'}”`
      : 'New certificate';
  }

  setMessage(dom.certificateEditorMessage, '');
  clearCertificateFieldErrors();

  const image = certificateImage(cert);

  setCertificateField('title', cert ? cert.title : '');
  setCertificateField('slug', cert ? cert.slug : '');
  setCertificateField('issuer', cert ? cert.issuer : '');
  setCertificateField('description', cert ? cert.description : '');
  setCertificateField('issueDate', cert ? cert.issueDate : '');
  setCertificateField('expiryDate', cert ? cert.expiryDate : '');
  setCertificateField('credentialId', cert ? cert.credentialId : '');
  setCertificateField('category', cert ? cert.category : '');
  setCertificateField(
    'skills',
    cert && Array.isArray(cert.skills) ? cert.skills.join(', ') : ''
  );
  setCertificateField('imageSrc', image ? image.src : '');
  setCertificateField('imageAlt', image ? image.alt : '');
  setCertificateField('imagePublicId', image ? image.publicId : '');
  setCertificateField('verificationUrl', cert ? cert.verificationUrl : '');
  setCertificateField(
    'status',
    cert && cert.status === 'published' ? 'published' : 'draft'
  );
  setCertificateField(
    'displayOrder',
    cert && cert.displayOrder != null ? cert.displayOrder : ''
  );

  if (dom.certificatesTable) dom.certificatesTable.hidden = true;
  if (dom.certificatesView) dom.certificatesView.hidden = false;
  if (dom.certificateEditor) dom.certificateEditor.hidden = false;

  const titleField = dom.certificateFields.title;

  if (titleField) titleField.focus();
}

function collectCertificatePayload() {
  return {
    title: getCertificateField('title'),
    issuer: getCertificateField('issuer'),
    description: getCertificateField('description'),
    issueDate: getCertificateField('issueDate'),
    expiryDate: getCertificateField('expiryDate'),
    credentialId: getCertificateField('credentialId'),
    category: getCertificateField('category'),
    skills: parseSkills(getCertificateField('skills')),
    image: buildCertificateImagePayload(),
    verificationUrl: getCertificateField('verificationUrl'),
    status: getCertificateField('status') || 'draft',
    displayOrder: Number(getCertificateField('displayOrder')),
    ...(getCertificateField('slug') ? { slug: getCertificateField('slug') } : {}),
  };
}

/** Validate the dedicated certificate form. Returns an error message or null. */
function validateCertificatePayload(payload) {
  if (!payload.title) {
    markCertificateFieldError('title');
    return 'A certificate title is required.';
  }
  if (!payload.issuer) {
    markCertificateFieldError('issuer');
    return 'An issuer is required.';
  }
  if (!payload.image && !payload.verificationUrl) {
    markCertificateFieldError('imageSrc');
    return 'Provide an image URL or a verification URL.';
  }
  if (payload.image && !isValidUrl(payload.image.src)) {
    markCertificateFieldError('imageSrc');
    return 'The image URL must be a valid http(s) URL.';
  }
  if (payload.verificationUrl && !isValidUrl(payload.verificationUrl)) {
    markCertificateFieldError('verificationUrl');
    return 'The verification URL must be a valid http(s) URL.';
  }
  if (!isValidDateValue(payload.issueDate)) {
    markCertificateFieldError('issueDate');
    return 'The issue date must be a valid date.';
  }
  if (!isValidDateValue(payload.expiryDate)) {
    markCertificateFieldError('expiryDate');
    return 'The expiry date must be a valid date.';
  }
  if (!Number.isFinite(payload.displayOrder)) {
    markCertificateFieldError('displayOrder');
    return 'Display order must be a number.';
  }
  return null;
}

// ---------------------------------------------------------------------------
// Certificate CRUD and display
// ---------------------------------------------------------------------------

function certificateOrder(cert) {
  const order = Number(cert && cert.displayOrder);

  return Number.isFinite(order) ? order : 0;
}

function sortCertificateRecords(list) {
  return list.slice().sort((a, b) => {
    const aPublished = a.status === 'published' ? 0 : 1;
    const bPublished = b.status === 'published' ? 0 : 1;

    if (aPublished !== bPublished) return aPublished - bPublished;

    const orderDiff = certificateOrder(a) - certificateOrder(b);

    if (orderDiff !== 0) return orderDiff;

    return String(a.title || '').localeCompare(String(b.title || ''));
  });
}

function renderCertificateRow(cert, index, total) {
  const row = document.createElement('tr');

  const titleCell = document.createElement('td');
  titleCell.textContent = cert.title || '';

  const issuerCell = document.createElement('td');
  issuerCell.textContent = cert.issuer || '';

  const statusCell = document.createElement('td');
  const pill = document.createElement('span');

  pill.className = `pill ${cert.status === 'published' ? 'published' : 'draft'}`;
  pill.textContent = cert.status || 'draft';
  statusCell.appendChild(pill);

  const orderCell = document.createElement('td');
  orderCell.textContent = Number.isFinite(Number(cert.displayOrder))
    ? String(cert.displayOrder)
    : '';

  const actionsCell = document.createElement('td');
  actionsCell.className = 'actions';

  actionsCell.appendChild(
    actionButton('Edit', () => editCertificate(cert.slug))
  );

  actionsCell.appendChild(
    actionButton(
      cert.status === 'published' ? 'Unpublish' : 'Publish',
      () => toggleCertificateStatus(cert.slug, cert.status)
    )
  );

  actionsCell.appendChild(
    actionButton('Preview', () => previewCertificate(cert.slug))
  );

  const upButton = actionButton('Up', () => moveCertificateOrder(index, -1));
  upButton.disabled = index === 0;
  actionsCell.appendChild(upButton);

  const downButton = actionButton('Down', () => moveCertificateOrder(index, 1));
  downButton.disabled = index === total - 1;
  actionsCell.appendChild(downButton);

  actionsCell.appendChild(
    actionButton('Delete', () => deleteCertificate(cert), 'danger')
  );

  row.append(titleCell, issuerCell, statusCell, orderCell, actionsCell);
  return row;
}

function renderCertificatesTable(certificates) {
  if (!dom.certificatesTbody) return;

  dom.certificatesTbody.textContent = '';

  const list = Array.isArray(certificates) ? certificates.slice() : [];

  certificateRecords = sortCertificateRecords(list);

  if (certificateRecords.length === 0) {
    appendTableState(
      dom.certificatesTbody,
      'No certificates yet',
      'Create your first certificate.'
    );
    return;
  }

  certificateRecords.forEach((cert, index) => {
    dom.certificatesTbody.appendChild(
      renderCertificateRow(cert, index, certificateRecords.length)
    );
  });
}

function showCertificatesLoading() {
  appendTableState(dom.certificatesTbody, 'Loading certificates…');
}

async function loadCertificates({ successMessage = '' } = {}) {
  try {
    if (!successMessage) {
      setMessage(dom.certificatesMessage, 'Loading certificates…');
    }

    const data = await api.listCertificates();

    renderCertificatesTable(
      data && Array.isArray(data.certificates) ? data.certificates : []
    );

    setMessage(dom.certificatesMessage, successMessage, successMessage ? 'ok' : '');
  } catch (error) {
    appendTableState(
      dom.certificatesTbody,
      'Certificates could not be loaded',
      error && error.message ? error.message : 'Try refreshing the list.'
    );
    handleError(error, dom.certificatesMessage);
  }
}

async function editCertificate(slug) {
  try {
    const data = await api.getCertificate(slug);

    if (!data || !data.certificate) {
      throw new Error('The certificate was not returned by the API.');
    }

    showCertificateEditor(data.certificate);
  } catch (error) {
    handleError(error, dom.certificatesMessage);
  }
}

function cancelCertificateEdit() {
  editingCertificateSlug = null;
  setMessage(dom.certificateEditorMessage, '');
  clearCertificateFieldErrors();
  showCertificateList();
}

async function saveCertificate(event) {
  event.preventDefault();

  if (certificateSaving) return;

  clearCertificateFieldErrors();
  setMessage(dom.certificateEditorMessage, '');

  const payload = collectCertificatePayload();
  const validationError = validateCertificatePayload(payload);

  if (validationError) {
    setMessage(dom.certificateEditorMessage, validationError, 'error');
    return;
  }

  const wasEditing = Boolean(editingCertificateSlug);
  const saveButton = dom.certificateSaveButton;

  certificateSaving = true;
  if (saveButton) saveButton.disabled = true;

  try {
    const result = wasEditing
      ? await api.updateCertificate(editingCertificateSlug, payload)
      : await api.createCertificate(payload);

    const saved = result && result.certificate;

    if (saved && saved.slug) editingCertificateSlug = saved.slug;
    editingCertificateSlug = null;

    showCertificateList();
    await loadCertificates({
      successMessage: wasEditing
        ? 'Certificate updated.'
        : 'Certificate created.',
    });
  } catch (error) {
    if (error && error.status === 401) {
      handleError(error, dom.certificateEditorMessage);
    } else {
      setMessage(
        dom.certificateEditorMessage,
        error && error.message
          ? error.message
          : 'Certificate could not be saved.',
        'error'
      );
    }
  } finally {
    certificateSaving = false;
    if (saveButton) saveButton.disabled = false;
  }
}

async function setCertificateStatus(slug, status) {
  try {
    if (status === 'published') {
      await api.publishCertificate(slug);
    } else {
      await api.unpublishCertificate(slug);
    }

    await loadCertificates({
      successMessage:
        status === 'published'
          ? 'Certificate published.'
          : 'Certificate unpublished.',
    });
  } catch (error) {
    handleError(error, dom.certificatesMessage);
  }
}

function publishCertificate(slug) {
  return setCertificateStatus(slug, 'published');
}

function unpublishCertificate(slug) {
  return setCertificateStatus(slug, 'draft');
}

function toggleCertificateStatus(slug, currentStatus) {
  return currentStatus === 'published'
    ? unpublishCertificate(slug)
    : publishCertificate(slug);
}

async function moveCertificateOrder(index, delta) {
  const list = sortCertificateRecords(certificateRecords);
  const target = index + delta;

  if (target < 0 || target >= list.length) return;

  const current = list[index];
  const other = list[target];
  const currentOrder = certificateOrder(current);
  const otherOrder = certificateOrder(other);

  const items =
    currentOrder === otherOrder
      ? [
          { slug: current.slug, displayOrder: index },
          { slug: other.slug, displayOrder: target },
        ]
      : [
          { slug: current.slug, displayOrder: otherOrder },
          { slug: other.slug, displayOrder: currentOrder },
        ];

  try {
    await api.reorderCertificates(items);
    await loadCertificates({ successMessage: 'Certificate order updated.' });
  } catch (error) {
    handleError(error, dom.certificatesMessage);
  }
}

async function deleteCertificate(cert) {
  const title = cert.title || cert.slug;

  if (
    !window.confirm(`Delete “${title}”? This cannot be undone.`)
  ) {
    return;
  }

  try {
    await api.deleteCertificate(cert.slug);

    await loadCertificates({ successMessage: 'Certificate deleted.' });
    showCertificateList();
  } catch (error) {
    handleError(error, dom.certificatesMessage);
  }
}

function openRenderedPreview(html) {
  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);

  window.open(url, '_blank', 'noopener');
  setTimeout(() => URL.revokeObjectURL(url), 60000);
}

/**
 * Certificate preview is generated from the certificate record or the editor
 * form. It never uses the project-only previewHtml endpoint.
 */
function renderCertificatePreview(cert, { saved = true } = {}) {
  const image = certificateImage(cert);
  const imageMarkup = image && image.src
    ? `<img src="${escapeHtml(image.src)}" alt="${escapeHtml(image.alt || cert.title || 'Certificate')}" />`
    : '';

  const verificationMarkup = cert.verificationUrl
    ? `<p><a href="${escapeHtml(cert.verificationUrl)}" target="_blank" rel="noopener noreferrer">Verify certificate</a></p>`
    : '';

  const skillsMarkup = Array.isArray(cert.skills) && cert.skills.length
    ? `<p>${escapeHtml(cert.skills.join(', '))}</p>`
    : '';

  const publicLinkMarkup =
    saved && cert.slug && cert.status === 'published'
      ? `<p><a href="${escapeHtml(certificatePagePath(cert.slug))}" target="_blank" rel="noopener noreferrer">Open public certificate page</a></p>`
      : saved
        ? '<p class="muted">Draft preview only: the public page is unavailable until this certificate is published.</p>'
        : '<p class="muted">Unsaved preview: save the certificate before publishing it.</p>';

  const html = `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${escapeHtml(cert.title || 'Certificate preview')}</title>
  <style>
    * { box-sizing: border-box; }
    body {
      margin: 0;
      padding: 2rem;
      background: #0f1115;
      color: #e6e8ec;
      font-family: system-ui, sans-serif;
      line-height: 1.6;
    }
    main {
      max-width: 760px;
      margin: 2rem auto;
      padding: 2rem;
      background: #171a21;
      border: 1px solid #2b303b;
      border-radius: 12px;
    }
    h1 { margin-top: 0; }
    .muted { color: #9aa0ab; }
    img {
      display: block;
      max-width: 100%;
      max-height: 520px;
      object-fit: contain;
      margin: 1.5rem auto;
      border-radius: 8px;
    }
    a { color: #4f8cff; }
  </style>
</head>
<body>
  <main>
    <h1>${escapeHtml(cert.title || '')}</h1>
    <p class="muted">${escapeHtml(cert.issuer || '')}</p>
    ${imageMarkup}
    <p>${escapeHtml(cert.description || '')}</p>
    <p class="muted">Issued: ${escapeHtml(cert.issueDate || 'Not specified')}</p>
    <p class="muted">Expires: ${escapeHtml(cert.expiryDate || 'Not specified')}</p>
    <p class="muted">Credential ID: ${escapeHtml(cert.credentialId || 'Not specified')}</p>
    <p class="muted">Category: ${escapeHtml(cert.category || 'Not specified')}</p>
    ${skillsMarkup}
    ${verificationMarkup}
    ${publicLinkMarkup}
  </main>
</body>
</html>`;

  openRenderedPreview(html);
}

async function previewCertificate(slug) {
  try {
    const data = await api.getCertificate(slug);

    if (!data || !data.certificate) {
      throw new Error('Certificate details were not returned by the API.');
    }

    renderCertificatePreview(data.certificate, { saved: true });
  } catch (error) {
    handleError(error, dom.certificatesMessage);
  }
}

function previewCertificateFromForm() {
  clearCertificateFieldErrors();
  setMessage(dom.certificateEditorMessage, '');

  const payload = collectCertificatePayload();
  const validationError = validateCertificatePayload(payload);

  if (validationError) {
    setMessage(dom.certificateEditorMessage, validationError, 'error');
    return;
  }

  renderCertificatePreview(
    { ...payload, slug: editingCertificateSlug || '' },
    { saved: Boolean(editingCertificateSlug) }
  );
}

// ---------------------------------------------------------------------------
// Services (independent CMS section)
// ---------------------------------------------------------------------------

function serviceField(name) {
  const field = dom.serviceFields[name];
  return field ? field.value.trim() : '';
}

function setServiceField(name, next) {
  const field = dom.serviceFields[name];
  if (field) field.value = next == null ? '' : String(next);
}

function serviceMessage(message, kind) {
  setMessage(dom.serviceEditorMessage, message, kind);
}

function newServiceListingId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return globalThis.crypto.randomUUID();
  }
  return `listing-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

function makeListingRow(listing = {}) {
  const row = document.createElement('div');
  row.className = 'listing-row';
  row.dataset.id = listing.id || newServiceListingId();

  const platform = document.createElement('select');
  platform.className = 'listing-platform';
  platform.setAttribute('aria-label', 'Marketplace platform');
  for (const name of SERVICE_PLATFORMS) {
    const option = document.createElement('option');
    option.value = name;
    option.textContent = name;
    platform.appendChild(option);
  }
  platform.value = SERVICE_PLATFORMS.includes(listing.platform) ? listing.platform : 'Other';

  const label = document.createElement('input');
  label.type = 'text';
  label.className = 'listing-label';
  label.maxLength = 200;
  label.placeholder = 'Listing label';
  label.value = listing.label || '';
  label.setAttribute('aria-label', 'Listing label');

  const url = document.createElement('input');
  url.type = 'url';
  url.className = 'listing-url';
  url.maxLength = 2048;
  url.placeholder = 'https://…';
  url.value = listing.url || '';
  url.setAttribute('aria-label', 'Listing URL');

  const preferredLabel = document.createElement('label');
  preferredLabel.className = 'listing-preferred-field';
  const preferred = document.createElement('input');
  preferred.type = 'radio';
  preferred.className = 'listing-preferred';
  preferred.name = 'service-preferred-listing';
  preferred.checked = listing.preferred === true;
  preferredLabel.append(preferred, document.createTextNode('Preferred'));

  const order = document.createElement('input');
  order.type = 'number';
  order.className = 'listing-order';
  order.min = '0';
  order.step = '1';
  order.placeholder = 'Order';
  order.value = String(Number.isFinite(Number(listing.order)) ? listing.order : 0);
  order.setAttribute('aria-label', 'Listing order');

  const actions = document.createElement('div');
  actions.className = 'listing-actions';
  const moveUp = makeButton('↑', 'secondary', () => {
    moveListingRow(row, -1);
    updateServicePreview();
  });
  moveUp.setAttribute('aria-label', 'Move listing up');
  const moveDown = makeButton('↓', 'secondary', () => {
    moveListingRow(row, 1);
    updateServicePreview();
  });
  moveDown.setAttribute('aria-label', 'Move listing down');
  const remove = makeButton('Remove', 'secondary', () => {
    row.remove();
    ensureServicePreferredListing();
    updateServicePreview();
  });
  remove.setAttribute('aria-label', `Remove ${listing.label || 'listing'}`);
  actions.append(moveUp, moveDown, remove);

  row.append(platform, label, url, preferredLabel, order, actions);
  return row;
}

function serviceListingRows() {
  return dom.serviceListingsEditor
    ? Array.from(dom.serviceListingsEditor.querySelectorAll('.listing-row'))
    : [];
}

function ensureServicePreferredListing() {
  const rows = serviceListingRows();
  if (rows.length === 0) return;
  if (rows.some((row) => row.querySelector('.listing-preferred').checked)) return;
  rows[0].querySelector('.listing-preferred').checked = true;
}

function renderServiceListings(listings) {
  if (!dom.serviceListingsEditor) return;
  dom.serviceListingsEditor.textContent = '';

  const items = Array.isArray(listings) && listings.length ? listings : [{}];
  for (const listing of items) {
    dom.serviceListingsEditor.appendChild(makeListingRow(listing));
  }
  ensureServicePreferredListing();
}

function moveListingRow(row, direction) {
  const sibling = direction < 0 ? row.previousElementSibling : row.nextElementSibling;
  if (!sibling || !dom.serviceListingsEditor) return;
  if (direction < 0) dom.serviceListingsEditor.insertBefore(row, sibling);
  else dom.serviceListingsEditor.insertBefore(sibling, row);
}

function readServiceListings() {
  return serviceListingRows().map((row, index) => ({
    id: row.dataset.id || newServiceListingId(),
    platform: row.querySelector('.listing-platform').value,
    label: row.querySelector('.listing-label').value.trim(),
    url: row.querySelector('.listing-url').value.trim(),
    preferred: row.querySelector('.listing-preferred').checked === true,
    order: index,
  }));
}

function newServiceSectionId() {
  if (globalThis.crypto && typeof globalThis.crypto.randomUUID === 'function') {
    return `section-${globalThis.crypto.randomUUID().slice(0, 12)}`;
  }
  return `section-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function sectionLabel(type) {
  return SERVICE_SECTION_LABELS[type] || type;
}

function cloneSectionValue(value) {
  return JSON.parse(JSON.stringify(value));
}

function makeSectionField(labelText, control) {
  const label = document.createElement('label');
  label.textContent = labelText;
  label.appendChild(control);
  return label;
}

function makeSectionInput(value, attrs = {}) {
  const input = document.createElement('input');
  input.type = attrs.type || 'text';
  input.value = value == null ? '' : String(value);
  for (const [key, attrValue] of Object.entries(attrs)) {
    if (key !== 'type') input.setAttribute(key, String(attrValue));
  }
  return input;
}

function makeSectionTextarea(value, attrs = {}) {
  const textarea = document.createElement('textarea');
  textarea.value = value == null ? '' : String(value);
  for (const [key, attrValue] of Object.entries(attrs)) {
    textarea.setAttribute(key, String(attrValue));
  }
  return textarea;
}

function addSectionItem(id, kind) {
  const section = serviceSections.find((item) => item.id === id);
  if (!section) return;
  const content = cloneSectionValue(section.content);
  if (!Array.isArray(content.items)) content.items = [];
  content.items.push(kind === 'feature' ? { title: '', description: '', icon: '' } : '');
  serviceSections = updateSection(serviceSections, id, { content });
  renderServiceSectionsEditor();
  updateServicePreview();
}

function removeSectionItem(id, index) {
  const section = serviceSections.find((item) => item.id === id);
  if (!section || !Array.isArray(section.content.items)) return;
  const content = cloneSectionValue(section.content);
  content.items.splice(index, 1);
  serviceSections = updateSection(serviceSections, id, { content });
  renderServiceSectionsEditor();
  updateServicePreview();
}

function renderSectionListItems(section, container) {
  const items = Array.isArray(section.content.items) ? section.content.items : [];
  items.forEach((item, index) => {
    const row = document.createElement('div');
    row.className = 'list-row';
    row.appendChild(
      makeSectionInput(item, {
        'data-section-id': section.id,
        'data-content-field': 'items',
        'data-item-index': index,
        'aria-label': `${sectionLabel(section.type)} item ${index + 1}`,
      })
    );
    row.appendChild(
      makeButton('Remove', 'secondary', () => removeSectionItem(section.id, index))
    );
    container.appendChild(row);
  });
}

function renderSectionFeatures(section, container) {
  const items = Array.isArray(section.content.items) ? section.content.items : [];
  items.forEach((item, index) => {
    const feature = item && typeof item === 'object' ? item : {};
    const row = document.createElement('div');
    row.className = 'feature-editor-row';

    const icon = document.createElement('select');
    const empty = document.createElement('option');
    empty.value = '';
    empty.textContent = 'No icon';
    icon.appendChild(empty);
    for (const name of SERVICE_SECTION_ICONS) {
      const option = document.createElement('option');
      option.value = name;
      option.textContent = name.replace('fa-', '');
      icon.appendChild(option);
    }
    icon.value = feature.icon || '';
    icon.setAttribute('data-section-id', section.id);
    icon.setAttribute('data-content-field', 'items');
    icon.setAttribute('data-item-index', String(index));
    icon.setAttribute('data-feature-field', 'icon');
    icon.setAttribute('aria-label', `Feature ${index + 1} icon`);

    row.append(
      makeSectionInput(feature.title, {
        'data-section-id': section.id,
        'data-content-field': 'items',
        'data-item-index': index,
        'data-feature-field': 'title',
        placeholder: 'Feature title',
        'aria-label': `Feature ${index + 1} title`,
      }),
      makeSectionInput(feature.description, {
        'data-section-id': section.id,
        'data-content-field': 'items',
        'data-item-index': index,
        'data-feature-field': 'description',
        placeholder: 'Feature description',
        'aria-label': `Feature ${index + 1} description`,
      }),
      icon,
      makeButton('Remove', 'secondary', () => removeSectionItem(section.id, index))
    );
    container.appendChild(row);
  });
}

function makeSectionCard(section, index) {
  const card = document.createElement('article');
  card.className = `service-section-card${section.enabled === false ? ' is-disabled' : ''}`;
  card.dataset.sectionId = section.id;

  const header = document.createElement('div');
  header.className = 'service-section-card__header';

  const meta = document.createElement('div');
  meta.className = 'service-section-card__meta';
  const order = document.createElement('span');
  order.className = 'service-section-card__order';
  order.textContent = String(index + 1).padStart(2, '0');
  const type = document.createElement('span');
  type.className = 'service-section-card__type';
  type.textContent = sectionLabel(section.type);
  const heading = document.createElement('span');
  heading.className = 'service-section-card__heading';
  heading.textContent = String(section.heading || '').trim() || 'Untitled section';
  meta.append(order, type, heading);

  const actions = document.createElement('div');
  actions.className = 'service-section-card__actions';
  const enabledLabel = document.createElement('label');
  const enabled = document.createElement('input');
  enabled.type = 'checkbox';
  enabled.checked = section.enabled !== false;
  enabled.setAttribute('data-section-id', section.id);
  enabled.setAttribute('data-field', 'enabled');
  enabled.setAttribute('aria-label', `Show ${sectionLabel(section.type)} section`);
  enabledLabel.append(enabled, document.createTextNode(' Enabled'));
  const moveUp = makeButton('↑', 'secondary', () => moveServiceSection(section.id, -1));
  moveUp.setAttribute('aria-label', `Move ${sectionLabel(section.type)} section up`);
  const moveDown = makeButton('↓', 'secondary', () => moveServiceSection(section.id, 1));
  moveDown.setAttribute('aria-label', `Move ${sectionLabel(section.type)} section down`);
  actions.append(
    enabledLabel,
    moveUp,
    moveDown,
    makeButton('Duplicate', 'secondary', () => duplicateServiceSection(section.id)),
    makeButton('Delete', 'danger', () => deleteServiceSection(section.id))
  );
  header.append(meta, actions);
  card.appendChild(header);

  const fields = document.createElement('div');
  fields.className = 'service-section-card__fields';
  fields.appendChild(
    makeSectionField(
      'Heading',
      makeSectionInput(section.heading, {
        'data-section-id': section.id,
        'data-field': 'heading',
        maxlength: '200',
        placeholder: 'Optional heading',
      })
    )
  );
  fields.appendChild(
    makeSectionField(
      'Intro text',
      makeSectionTextarea(section.intro, {
        'data-section-id': section.id,
        'data-field': 'intro',
        maxlength: '500',
        placeholder: 'Optional introduction',
      })
    )
  );

  const content = section.content && typeof section.content === 'object' ? section.content : {};
  if (section.type === 'richText' || section.type === 'callout') {
    fields.appendChild(
      makeSectionField(
        'Text',
        makeSectionTextarea(content.text, {
          'data-section-id': section.id,
          'data-content-field': 'text',
          maxlength: '4000',
          placeholder: 'Use **bold**, *italic* and [link](https://…)',
        })
      )
    );
    if (section.type === 'callout') {
      const style = document.createElement('select');
      for (const name of ['info', 'highlight', 'note']) {
        const option = document.createElement('option');
        option.value = name;
        option.textContent = name;
        style.appendChild(option);
      }
      style.value = content.style || 'info';
      style.setAttribute('data-section-id', section.id);
      style.setAttribute('data-content-field', 'style');
      style.setAttribute('aria-label', 'Callout style');
      fields.appendChild(makeSectionField('Style', style));
    }
  } else if (section.type === 'bulletList' || section.type === 'numberedList') {
    const list = document.createElement('div');
    list.className = 'list-editor';
    renderSectionListItems(section, list);
    fields.appendChild(makeSectionField('List items', list));
    fields.appendChild(
      makeButton('+ Add item', 'secondary', () => addSectionItem(section.id, 'item'))
    );
  } else if (section.type === 'featureGrid') {
    const featureList = document.createElement('div');
    featureList.className = 'list-editor';
    renderSectionFeatures(section, featureList);
    fields.appendChild(makeSectionField('Features', featureList));
    fields.appendChild(
      makeButton('+ Add feature', 'secondary', () => addSectionItem(section.id, 'feature'))
    );
  } else if (section.type === 'image') {
    const src = makeSectionInput(content.src, {
      'data-section-id': section.id,
      'data-content-field': 'src',
      maxlength: '2048',
      placeholder: 'https://… or /path.png',
    });
    const file = document.createElement('input');
    file.type = 'file';
    file.hidden = true;
    file.accept = 'image/png,image/jpeg,image/webp,image/gif';
    file.setAttribute('data-section-id', section.id);
    file.setAttribute('data-section-image-upload', 'true');
    fields.appendChild(makeSectionField('Image URL', src));
    fields.append(
      file,
      makeButton('Upload image', 'secondary', () => file.click())
    );
    fields.appendChild(
      makeSectionField(
        'Alternative text',
        makeSectionInput(content.alt, {
          'data-section-id': section.id,
          'data-content-field': 'alt',
          maxlength: '300',
        })
      )
    );
    fields.appendChild(
      makeSectionField(
        'Caption',
        makeSectionInput(content.caption, {
          'data-section-id': section.id,
          'data-content-field': 'caption',
          maxlength: '300',
        })
      )
    );
  } else {
    const hint = document.createElement('p');
    hint.className = 'hint';
    hint.textContent =
      section.type === 'deliverables'
        ? 'Uses the structured Deliverables list above.'
        : 'Uses the structured Technologies list above.';
    fields.appendChild(hint);
  }

  card.appendChild(fields);
  return card;
}

function renderServiceSectionsEditor() {
  if (!dom.serviceSectionsEditor) return;
  dom.serviceSectionsEditor.textContent = '';
  serviceSections.forEach((section, index) => {
    dom.serviceSectionsEditor.appendChild(makeSectionCard(section, index));
  });
}

function handleServiceSectionInput(event) {
  const target = event.target;
  if (!target || !target.dataset || !target.dataset.sectionId) return;
  const id = target.dataset.sectionId;
  const section = serviceSections.find((item) => item.id === id);
  if (!section) return;

  if (target.dataset.field === 'enabled') {
    serviceSections = setSectionEnabled(serviceSections, id, target.checked);
  } else if (target.dataset.field) {
    serviceSections = updateSection(serviceSections, id, {
      [target.dataset.field]: target.value,
    });
  } else if (target.dataset.contentField) {
    const content = cloneSectionValue(section.content);
    const index = Number(target.dataset.itemIndex);
    if (target.dataset.contentField === 'items' && Number.isInteger(index)) {
      if (!Array.isArray(content.items)) content.items = [];
      if (target.dataset.featureField) {
        content.items[index] = {
          ...(content.items[index] || {}),
          [target.dataset.featureField]: target.value,
        };
      } else {
        content.items[index] = target.value;
      }
    } else {
      content[target.dataset.contentField] = target.value;
    }
    serviceSections = updateSection(serviceSections, id, { content });
  } else {
    return;
  }

  const card = dom.serviceSectionsEditor
    ? dom.serviceSectionsEditor.querySelector(`[data-section-id="${id}"]`)
    : null;
  if (card) {
    const current = serviceSections.find((item) => item.id === id);
    card.classList.toggle('is-disabled', Boolean(current && current.enabled === false));
    if (target.dataset.field === 'heading') {
      const heading = card.querySelector('.service-section-card__heading');
      if (heading) {
        heading.textContent = String(target.value || '').trim() || 'Untitled section';
      }
    }
  }
  updateServicePreview();
}

async function uploadServiceSectionImage(id, file) {
  if (!file) return;
  const section = serviceSections.find((item) => item.id === id);
  if (!section) return;

  if (!mediaConfig) await loadMediaConfig();
  if (!mediaConfig || mediaConfig.configured !== true) {
    serviceMessage('Image uploads are not configured. You can paste an image URL instead.', 'error');
    return;
  }

  try {
    const result = await api.uploadImage(file, {
      alt: section.content && section.content.alt ? section.content.alt : '',
      slug: editingServiceSlug || serviceField('slug'),
      collection: 'services',
    });
    const image = result && result.image ? result.image : {};
    serviceSections = updateSection(serviceSections, id, {
      content: { src: image.src || '', alt: image.alt || '' },
    });
    renderServiceSectionsEditor();
    updateServicePreview();
    serviceMessage('Section image uploaded.', 'ok');
  } catch (error) {
    serviceMessage(
      error && error.message ? error.message : 'Section image upload failed',
      'error'
    );
  }
}

function populateServiceSectionTypeOptions() {
  const select = dom.serviceSectionTypeSelect;
  if (!select) return;

  select.textContent = '';
  for (const option of sectionTypeOptions()) {
    const element = document.createElement('option');
    element.value = option.value;
    element.textContent = option.label;
    select.appendChild(element);
  }
}

function openServiceSectionTypeDialog() {
  const dialog = dom.serviceSectionTypeDialog;
  const select = dom.serviceSectionTypeSelect;
  if (!dialog || !select) return;

  select.value = SERVICE_SECTION_TYPES[0];
  if (typeof dialog.showModal === 'function') dialog.showModal();
  else dialog.setAttribute('open', '');
  select.focus();
}

function closeServiceSectionTypeDialog() {
  const dialog = dom.serviceSectionTypeDialog;
  if (!dialog) return;
  if (typeof dialog.close === 'function') dialog.close();
  else dialog.removeAttribute('open');
}

function createSelectedServiceSection() {
  const type = dom.serviceSectionTypeSelect ? dom.serviceSectionTypeSelect.value : '';
  closeServiceSectionTypeDialog();
  addServiceSection(type);
}

function addServiceSection(type) {
  if (!SERVICE_SECTION_TYPES.includes(type)) return;
  serviceSections = addSection(serviceSections, type, newServiceSectionId());
  renderServiceSectionsEditor();
  updateServicePreview();
}

function duplicateServiceSection(id) {
  serviceSections = duplicateSection(serviceSections, id, newServiceSectionId());
  renderServiceSectionsEditor();
  updateServicePreview();
}

function deleteServiceSection(id) {
  const section = serviceSections.find((item) => item.id === id);
  if (!section) return;
  const label = sectionLabel(section.type);
  if (!window.confirm(`Delete this ${label} section? This cannot be undone.`)) return;
  serviceSections = removeSection(serviceSections, id);
  renderServiceSectionsEditor();
  updateServicePreview();
}

function moveServiceSection(id, direction) {
  serviceSections = moveSection(serviceSections, id, direction);
  renderServiceSectionsEditor();
  updateServicePreview();
}

function updateServiceCoverPreview() {
  if (!dom.serviceCoverPreview || !dom.serviceCoverPreviewImage) return;
  const src = serviceField('imageSrc');
  if (src && isValidServiceUrl(src)) {
    if (dom.serviceCoverPreviewImage.getAttribute('src') !== src) {
      dom.serviceCoverPreviewImage.src = src;
    }
    dom.serviceCoverPreview.hidden = false;
    return;
  }
  dom.serviceCoverPreviewImage.removeAttribute('src');
  dom.serviceCoverPreview.hidden = true;
}

function updateServicePreview() {
  if (!dom.servicePreviewContent) return;
  if (!dom.servicePreviewPanel) return;
  const payload = collectServicePayload();
  const record = normalizeServiceRecord(payload);
  const markup = renderServiceDetail(record).replace(
    'id="service-content"',
    'id="service-preview-inner"'
  );
  dom.servicePreviewContent.innerHTML = markup;
  updateServiceCoverPreview();
}

function setServicePreviewMode(mode) {
  if (!dom.servicePreviewFrame) return;
  const mobile = mode === 'mobile';
  dom.servicePreviewFrame.className = `service-preview-frame service-preview-frame--${
    mobile ? 'mobile' : 'desktop'
  }`;
  if (dom.servicePreviewDesktop) {
    dom.servicePreviewDesktop.setAttribute('aria-pressed', mobile ? 'false' : 'true');
  }
  if (dom.servicePreviewMobile) {
    dom.servicePreviewMobile.setAttribute('aria-pressed', mobile ? 'true' : 'false');
  }
}

function serviceImagePayload() {
  const src = serviceField('imageSrc');
  if (!src) return null;
  const image = { src, alt: serviceField('imageAlt') };
  const publicId = serviceField('imagePublicId');
  if (publicId) image.publicId = publicId;
  return image;
}

function setServiceImageStatus(message, kind) {
  if (!dom.serviceImageStatus) return;
  dom.serviceImageStatus.textContent = message || '';
  dom.serviceImageStatus.className = `image-status${kind ? ` ${kind}` : ''}`;
}

async function uploadServiceImage(file) {
  if (!file || serviceUploading) return;
  serviceUploading = true;
  setServiceImageStatus('Uploading cover image…', 'uploading');

  if (!mediaConfig) await loadMediaConfig();
  if (!mediaConfig || mediaConfig.configured !== true) {
    serviceUploading = false;
    setServiceImageStatus('Image uploads are not configured. You can still paste an image URL.', 'error');
    return;
  }

  try {
    const result = await api.uploadImage(file, {
      alt: serviceField('imageAlt'),
      slug: editingServiceSlug || serviceField('slug'),
      collection: 'services',
    });
    const image = result && result.image ? result.image : {};
    setServiceField('imageSrc', image.src || '');
    setServiceField('imageAlt', image.alt || '');
    setServiceField('imagePublicId', image.publicId || '');
    serviceNewImagePublicId = image.publicId || '';
    setServiceImageStatus('Cover image uploaded.', 'ok');
    updateServicePreview();
  } catch (error) {
    setServiceImageStatus(
      error && error.message ? error.message : 'Upload failed',
      'error'
    );
  } finally {
    serviceUploading = false;
  }
}

async function removeServiceImage() {
  const publicId = serviceField('imagePublicId');
  setServiceField('imageSrc', '');
  setServiceField('imageAlt', '');
  setServiceField('imagePublicId', '');

  if (publicId && publicId === serviceNewImagePublicId) {
    try {
      await api.deleteImage(publicId);
    } catch {
      // Best-effort cleanup; the service record no longer references the asset.
    }
  }
  serviceNewImagePublicId = '';
  setServiceImageStatus('Cover image removed.', 'ok');
  updateServicePreview();
}

function collectServicePayload() {
  const order = serviceField('order');
  const payload = {
    title: serviceField('title'),
    slug: serviceField('slug'),
    category: serviceField('category'),
    shortDescription: serviceField('shortDescription'),
    description: serviceField('description'),
    deliverables: readList(dom.serviceDeliverablesEditor),
    technologies: readList(dom.serviceTechnologiesEditor),
    sections: cloneSectionValue(serviceSections),
    image: serviceImagePayload(),
    listings: readServiceListings(),
    seo: {
      metaTitle: serviceField('metaTitle'),
      metaDescription: serviceField('metaDescription'),
      ogImage: serviceField('ogImage'),
    },
    status: serviceField('status') || 'draft',
  };
  if (order !== '') payload.order = Number(order);
  return payload;
}

function validateServicePayload(payload) {
  const errors = validateServiceSchema(payload);
  return errors.length ? errors[0] : '';
}

function sortServiceRecords(records) {
  return [...records].sort((a, b) => {
    const orderA = Number.isFinite(Number(a.order)) ? Number(a.order) : 0;
    const orderB = Number.isFinite(Number(b.order)) ? Number(b.order) : 0;
    if (orderA !== orderB) return orderA - orderB;
    return String(a.title || '').localeCompare(String(b.title || ''));
  });
}

function showServiceLoading() {
  if (!dom.servicesTbody) return;
  dom.servicesTbody.textContent = '';
  const row = document.createElement('tr');
  const cell = document.createElement('td');
  cell.colSpan = 6;
  cell.textContent = 'Loading services…';
  row.appendChild(cell);
  dom.servicesTbody.appendChild(row);
}

function renderServicesTable() {
  if (!dom.servicesTbody) return;
  dom.servicesTbody.textContent = '';
  const records = sortServiceRecords(serviceRecords);

  if (records.length === 0) {
    if (dom.servicesEmpty) dom.servicesEmpty.hidden = false;
    return;
  }
  if (dom.servicesEmpty) dom.servicesEmpty.hidden = true;

  for (const service of records) {
    const row = document.createElement('tr');
    const title = document.createElement('td');
    title.textContent = service.title || '';
    const slug = document.createElement('td');
    slug.textContent = service.slug || '';

    const platforms = document.createElement('td');
    const names = Array.isArray(service.listings)
      ? [...new Set(service.listings.map((listing) => listing.platform).filter(Boolean))]
      : [];
    platforms.textContent = names.join(', ') || '—';

    const status = document.createElement('td');
    const pill = document.createElement('span');
    pill.className = `pill ${service.status === 'published' ? 'published' : 'draft'}`;
    pill.textContent = service.status === 'published' ? 'Published' : 'Draft';
    status.appendChild(pill);

    const order = document.createElement('td');
    order.textContent = String(Number.isFinite(Number(service.order)) ? service.order : 0);

    const actions = document.createElement('td');
    actions.className = 'actions';
    actions.append(
      actionButton('Edit', () => editService(service.slug)),
      actionButton(
        service.status === 'published' ? 'Unpublish' : 'Publish',
        () => runServiceAction(
          () => (
            service.status === 'published'
              ? api.unpublishService(service.slug)
              : api.publishService(service.slug)
          ),
          service.status === 'published' ? 'Service unpublished' : 'Service published'
        )
      ),
      actionButton('↑', () => moveServiceOrder(service.slug, -1), 'secondary'),
      actionButton('↓', () => moveServiceOrder(service.slug, 1), 'secondary'),
      actionButton('Delete', () => deleteService(service), 'danger')
    );

    row.append(title, slug, platforms, status, order, actions);
    dom.servicesTbody.appendChild(row);
  }
}

async function loadServices() {
  if (!dom.servicesTbody) return;
  try {
    const data = await api.listServices();
    serviceRecords = Array.isArray(data && data.services) ? data.services : [];
    renderServicesTable();
  } catch (error) {
    if (error && error.status === 401) {
      handleError(error, dom.servicesMessage);
      return;
    }
    setMessage(
      dom.servicesMessage,
      error && error.message ? error.message : 'Unable to load services',
      'error'
    );
  }
}

async function runServiceAction(action, successMessage) {
  try {
    await action();
    setMessage(dom.servicesMessage, successMessage, 'ok');
    await loadServices();
  } catch (error) {
    handleError(error, dom.servicesMessage);
  }
}

async function editService(slug) {
  try {
    const data = await api.getService(slug);
    showServiceEditor(data && data.service ? data.service : null);
  } catch (error) {
    handleError(error, dom.servicesMessage);
  }
}

function showServiceList() {
  setActiveNav('services');
  if (dom.serviceEditor) dom.serviceEditor.hidden = true;
  if (dom.servicesTable) dom.servicesTable.hidden = false;
  if (dom.servicesView) dom.servicesView.hidden = false;
}

function showServicesView() {
  setActiveNav('services');
  dom.setupView.hidden = true;
  dom.loginView.hidden = true;
  dom.dashboardView.hidden = true;
  dom.editorView.hidden = true;
  hideCertificateViews();
  dom.servicesView.hidden = false;
  dom.logoutButton.hidden = false;
  showServiceList();
  showServiceLoading();
  loadServices();
}

function showServiceEditor(service) {
  setActiveNav('services');
  editingServiceSlug = service ? service.slug : null;
  serviceNewImagePublicId = '';
  serviceSections = service ? normalizeServiceRecord(service).sections : [];
  setServicePreviewMode('desktop');

  setMessage(dom.serviceEditorMessage, '');
  setMessage(dom.servicesMessage, '');
  setServiceImageStatus('');

  setServiceField('title', service ? service.title : '');
  setServiceField('slug', service ? service.slug : '');
  setServiceField('category', service ? service.category : '');
  setServiceField(
    'shortDescription',
    service ? service.shortDescription || service.description : ''
  );
  setServiceField('description', service ? service.description : '');
  setServiceField('imageSrc', service && service.image ? service.image.src : '');
  setServiceField('imageAlt', service && service.image ? service.image.alt : '');
  setServiceField(
    'imagePublicId',
    service && service.image ? service.image.publicId || '' : ''
  );
  setServiceField('metaTitle', service && service.seo ? service.seo.metaTitle : '');
  setServiceField(
    'metaDescription',
    service && service.seo ? service.seo.metaDescription : ''
  );
  setServiceField('ogImage', service && service.seo ? service.seo.ogImage : '');
  setServiceField('status', service ? service.status : 'draft');
  setServiceField(
    'order',
    service && Number.isFinite(Number(service.order)) ? String(service.order) : ''
  );

  renderList(dom.serviceDeliverablesEditor, service ? service.deliverables : []);
  renderList(dom.serviceTechnologiesEditor, service ? service.technologies : []);
  renderServiceSectionsEditor();
  renderServiceListings(service ? service.listings : []);
  updateServicePreview();

  if (dom.serviceEditorTitle) {
    dom.serviceEditorTitle.textContent = service ? `Edit “${service.title}”` : 'New service';
  }

  dom.setupView.hidden = true;
  dom.loginView.hidden = true;
  dom.dashboardView.hidden = true;
  dom.editorView.hidden = true;
  hideCertificateViews();
  if (dom.servicesTable) dom.servicesTable.hidden = true;
  if (dom.servicesView) dom.servicesView.hidden = true;
  if (dom.serviceEditor) dom.serviceEditor.hidden = false;
  dom.logoutButton.hidden = false;

  if (dom.serviceFields.title) dom.serviceFields.title.focus();
}

async function saveService(event) {
  if (event) event.preventDefault();
  serviceMessage('');

  const payload = collectServicePayload();
  const validationError = validateServicePayload(payload);
  if (validationError) {
    serviceMessage(validationError, 'error');
    if (dom.serviceFields.title && !payload.title) {
      dom.serviceFields.title.classList.add('field-error');
      dom.serviceFields.title.setAttribute('aria-invalid', 'true');
      dom.serviceFields.title.focus();
    }
    return;
  }
  if (dom.serviceFields.title) {
    dom.serviceFields.title.classList.remove('field-error');
    dom.serviceFields.title.removeAttribute('aria-invalid');
  }

  if (serviceUploading) {
    serviceMessage('Please wait for the cover upload to finish.', 'error');
    return;
  }

  serviceSaving = true;
  if (dom.serviceSaveButton) dom.serviceSaveButton.disabled = true;

  try {
    const result = editingServiceSlug
      ? await api.updateService(editingServiceSlug, payload)
      : await api.createService(payload);

    const failed =
      result && result.media && Array.isArray(result.media.failed)
        ? result.media.failed
        : [];

    if (failed.length) {
      setMessage(
        dom.servicesMessage,
        `Service saved, but ${failed.length} storage asset(s) could not be removed.`,
        'error'
      );
    } else {
      setMessage(
        dom.servicesMessage,
        editingServiceSlug ? 'Service updated' : 'Service created',
        'ok'
      );
    }

    editingServiceSlug = null;
    serviceNewImagePublicId = '';
    if (dom.serviceEditor) dom.serviceEditor.hidden = true;
    showServiceList();
    await loadServices();
  } catch (error) {
    if (error && error.status === 401) {
      handleError(error, dom.serviceEditorMessage);
    } else {
      serviceMessage(error && error.message ? error.message : 'Save failed', 'error');
    }
  } finally {
    serviceSaving = false;
    if (dom.serviceSaveButton) dom.serviceSaveButton.disabled = false;
  }
}

async function setServiceStatus(service, status) {
  await runServiceAction(
    () => (
      status === 'published'
        ? api.publishService(service.slug)
        : api.unpublishService(service.slug)
    ),
    status === 'published' ? 'Service published' : 'Service unpublished'
  );
}

async function deleteService(service) {
  if (
    !window.confirm(
      `Delete “${service.title || service.slug}”? This cannot be undone.`
    )
  ) {
    return;
  }

  await runServiceAction(
    () => api.deleteService(service.slug),
    'Service deleted'
  );
}

async function moveServiceOrder(slug, direction) {
  const ordered = sortServiceRecords(serviceRecords);
  const index = ordered.findIndex((service) => service.slug === slug);
  const target = index + direction;
  if (index < 0 || target < 0 || target >= ordered.length) return;

  const items = ordered.map((service, position) => ({
    slug: service.slug,
    order: position,
  }));
  const currentOrder = items[index].order;
  items[index].order = items[target].order;
  items[target].order = currentOrder;

  try {
    const data = await api.reorderServices(items);
    serviceRecords = Array.isArray(data && data.services) ? data.services : serviceRecords;
    setMessage(dom.servicesMessage, 'Service order updated', 'ok');
    renderServicesTable();
  } catch (error) {
    handleError(error, dom.servicesMessage);
  }
}

function cancelServiceEdit() {
  if (serviceUploading) {
    serviceMessage('Please wait for the cover upload to finish.', 'error');
    return;
  }
  if (serviceNewImagePublicId) {
    api.deleteImage(serviceNewImagePublicId).catch(() => {});
    serviceNewImagePublicId = '';
  }
  editingServiceSlug = null;
  if (dom.serviceEditor) dom.serviceEditor.hidden = true;
  showServiceList();
  setMessage(dom.servicesMessage, '');
}

// ---------------------------------------------------------------------------
// Event wiring
// ---------------------------------------------------------------------------

function wireEvents() {
  dom.adminNavItems.forEach((item) => {
    item.addEventListener('click', () => {
      const view = item.dataset.view;

      if (view === 'projects') showProjects();
      else if (view === 'certificates') showCertificatesView();
      else if (view === 'services') showServicesView();
      else showDashboard();
    });
  });

  dom.setupForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    setMessage(dom.setupMessage, '');

    const password = value('setup-password');
    const confirmation = value('setup-password-confirm');

    if (password !== confirmation) {
      setMessage(
        dom.setupMessage,
        'The passwords do not match.',
        'error'
      );
      return;
    }

    dom.setupButton.disabled = true;

    try {
      const result = await api.setup(
        value('setup-username').trim(),
        password
      );

      authenticatedUsername = result && result.username ? result.username : '';

      clearFields([
        'setup-username',
        'setup-password',
        'setup-password-confirm',
      ]);

      showDashboard();
      showProjectsState('Loading projects…');
      await loadProjects();
    } catch (error) {
      setMessage(
        dom.setupMessage,
        error && error.message
          ? error.message
          : 'Setup failed',
        'error'
      );
    } finally {
      dom.setupButton.disabled = false;
    }
  });

  dom.loginForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    setMessage(dom.loginMessage, '');
    dom.loginButton.disabled = true;

    try {
      const result = await api.login(
        value('login-username').trim(),
        value('login-password')
      );

      authenticatedUsername = result && result.username ? result.username : '';

      clearFields([
        'login-username',
        'login-password',
      ]);

      showDashboard();
      showProjectsState('Loading projects…');
      await loadProjects();
    } catch (error) {
      setMessage(
        dom.loginMessage,
        error && error.message
          ? error.message
          : 'Login failed',
        'error'
      );
    } finally {
      dom.loginButton.disabled = false;
    }
  });

  dom.logoutButton.addEventListener('click', async () => {
    try {
      await api.logout();
    } catch {
      // Best-effort logout. The signed-out view is still displayed.
    }

    authenticatedUsername = '';
    showLogin();
    setMessage(dom.loginMessage, 'Signed out.', 'ok');
  });

  dom.newButton.addEventListener('click', () => {
    showEditor(null);
  });

  dom.dashboardCertificateButton.addEventListener('click', () => {
    showCertificatesView();
  });

  if (dom.dashboardServiceButton) {
    dom.dashboardServiceButton.addEventListener('click', () => {
      showServiceEditor(null);
    });
  }

  dom.newCertificateButton.addEventListener('click', () => {
    showCertificateEditor(null);
  });

  dom.certificatesDashboardButton.addEventListener('click', () => {
    showDashboard();
  });

  dom.refreshButton.addEventListener('click', () => {
    showProjectsState('Loading projects…');
    loadProjects();
  });

  dom.refreshCertificatesButton.addEventListener('click', () => {
    showCertificatesLoading();
    loadCertificates();
  });

  dom.addFeatureButton.addEventListener('click', () => {
    addListRow(dom.featuresEditor, '');
  });

  dom.addTechnologyButton.addEventListener('click', () => {
    addListRow(dom.technologiesEditor, '');
  });

  dom.uploadImagesButton.addEventListener('click', () => {
    dom.imageUploadInput.click();
  });

  dom.imageUploadInput.addEventListener('change', async () => {
    const files = Array.from(
      dom.imageUploadInput.files || []
    );

    dom.imageUploadInput.value = '';

    await handleUploadSelection(files);
  });

  dom.addImageUrlButton.addEventListener('click', () => {
    addImageRow({ origin: 'manual' });
    updateImageCount();
  });

  dom.cancelButton.addEventListener('click', () => {
    if (activeUploads > 0) {
      setMessage(
        dom.editorMessage,
        'Please wait for image uploads to finish before cancelling.',
        'error'
      );
      return;
    }

    if (
      hasUnsavedUploads() &&
      !window.confirm(
        'Discard the newly uploaded images? They have not been saved to the project yet.'
      )
    ) {
      return;
    }

    discardNewUploads();

    editingSlug = null;
    dom.editorView.hidden = true;

    setMessage(dom.statusMessage, '');
  });

  // Project form submission only handles projects.
  dom.form.addEventListener('submit', async (event) => {
    event.preventDefault();

    setMessage(dom.editorMessage, '');
    clearFieldError('field-title');

    if (activeUploads > 0) {
      setMessage(
        dom.editorMessage,
        'Please wait for image uploads to finish before saving.',
        'error'
      );
      return;
    }

    const payload = collectPayload();

    if (!payload.title) {
      const titleField = el('field-title');

      if (titleField) {
        titleField.classList.add('field-error');
        titleField.setAttribute('aria-invalid', 'true');
        titleField.focus();
      }

      setMessage(
        dom.editorMessage,
        'A title is required.',
        'error'
      );

      return;
    }

    dom.saveButton.disabled = true;

    try {
      const result = editingSlug
        ? await api.updateProject(editingSlug, payload)
        : await api.createProject(payload);

      const failed =
        result &&
        result.media &&
        Array.isArray(result.media.failed)
          ? result.media.failed
          : [];

      if (failed.length) {
        setMessage(
          dom.statusMessage,
          `Project saved, but ${failed.length} image${failed.length === 1 ? '' : 's'} could not be removed from storage. They will be retried the next time the project is saved.`,
          'error'
        );
      } else {
        setMessage(
          dom.statusMessage,
          editingSlug ? 'Project updated' : 'Project created',
          'ok'
        );
      }

      editingSlug = null;
      dom.editorView.hidden = true;

      await loadProjects();
    } catch (error) {
      if (error && error.status === 401) {
        handleError(error, dom.editorMessage);
      } else {
        setMessage(
          dom.editorMessage,
          error && error.message
            ? error.message
            : 'Save failed',
          'error'
        );
      }
    } finally {
      dom.saveButton.disabled = false;
    }
  });

  // Certificate form handling is completely separate from project saving.
  if (dom.certificateForm) {
    dom.certificateForm.addEventListener('submit', saveCertificate);
  }

  if (dom.certificateCancelButton) {
    dom.certificateCancelButton.addEventListener('click', cancelCertificateEdit);
  }

  if (dom.certificatePreviewButton) {
    dom.certificatePreviewButton.addEventListener('click', previewCertificateFromForm);
  }

  Object.entries(dom.certificateFields).forEach(([name, field]) => {
    if (!field) return;

    const clearError = () => {
      field.classList.remove('field-error');
    };

    field.addEventListener('input', clearError);
    field.addEventListener('change', clearError);

    if (name === 'imageSrc') {
      field.addEventListener('input', () => {
        // Prevent a previously uploaded asset from being reused for a new URL.
        const publicIdField = dom.certificateFields.imagePublicId;

        if (publicIdField) publicIdField.value = '';
      });
    }
  });

  // Services have their own editors and never share project/certificate state.
  if (dom.dashboardServicesButton) {
    dom.dashboardServicesButton.addEventListener('click', showServicesView);
  }
  if (dom.newServiceButton) {
    dom.newServiceButton.addEventListener('click', () => showServiceEditor(null));
  }
  if (dom.serviceNewButton) {
    dom.serviceNewButton.addEventListener('click', () => showServiceEditor(null));
  }
  if (dom.servicesDashboardBackButton) {
    dom.servicesDashboardBackButton.addEventListener('click', showDashboard);
  }
  if (dom.refreshServicesButton) {
    dom.refreshServicesButton.addEventListener('click', () => {
      showServiceLoading();
      loadServices();
    });
  }
  if (dom.addServiceDeliverableButton) {
    dom.addServiceDeliverableButton.addEventListener('click', () => {
      addListRow(dom.serviceDeliverablesEditor, '');
    });
  }
  if (dom.addServiceTechnologyButton) {
    dom.addServiceTechnologyButton.addEventListener('click', () => {
      addListRow(dom.serviceTechnologiesEditor, '');
    });
  }
  [dom.serviceDeliverablesEditor, dom.serviceTechnologiesEditor].forEach((container) => {
    if (!container) return;
    container.addEventListener('click', (event) => {
      if (event.target && event.target.closest && event.target.closest('button')) {
        updateServicePreview();
      }
    });
  });
  if (dom.addServiceSectionButton) {
    dom.addServiceSectionButton.addEventListener('click', openServiceSectionTypeDialog);
  }
  if (dom.createServiceSectionButton) {
    dom.createServiceSectionButton.addEventListener('click', createSelectedServiceSection);
  }
  if (dom.cancelServiceSectionTypeButton) {
    dom.cancelServiceSectionTypeButton.addEventListener('click', closeServiceSectionTypeDialog);
  }
  if (dom.serviceSectionsEditor) {
    dom.serviceSectionsEditor.addEventListener('input', handleServiceSectionInput);
    dom.serviceSectionsEditor.addEventListener('change', (event) => {
      const target = event.target;
      if (target && target.dataset && target.dataset.sectionImageUpload === 'true') {
        const files = Array.from(target.files || []);
        target.value = '';
        if (files[0]) uploadServiceSectionImage(target.dataset.sectionId, files[0]);
        return;
      }
      handleServiceSectionInput(event);
    });
  }
  if (dom.servicePreviewDesktop) {
    dom.servicePreviewDesktop.addEventListener('click', () => setServicePreviewMode('desktop'));
  }
  if (dom.servicePreviewMobile) {
    dom.servicePreviewMobile.addEventListener('click', () => setServicePreviewMode('mobile'));
  }
  if (dom.serviceForm) {
    dom.serviceForm.addEventListener('input', updateServicePreview);
    dom.serviceForm.addEventListener('change', updateServicePreview);
  }
  if (dom.addServiceListingButton) {
    dom.addServiceListingButton.addEventListener('click', () => {
      if (!dom.serviceListingsEditor) return;
      dom.serviceListingsEditor.appendChild(makeListingRow({}));
      ensureServicePreferredListing();
      updateServicePreview();
    });
  }
  if (dom.serviceUploadImageButton) {
    dom.serviceUploadImageButton.addEventListener('click', () => {
      if (dom.serviceImageUploadInput) dom.serviceImageUploadInput.click();
    });
  }
  if (dom.serviceImageUploadInput) {
    dom.serviceImageUploadInput.addEventListener('change', async () => {
      const files = Array.from(dom.serviceImageUploadInput.files || []);
      dom.serviceImageUploadInput.value = '';
      if (files[0]) await uploadServiceImage(files[0]);
    });
  }
  if (dom.serviceRemoveImageButton) {
    dom.serviceRemoveImageButton.addEventListener('click', removeServiceImage);
  }
  if (dom.serviceFields && dom.serviceFields.imageSrc) {
    dom.serviceFields.imageSrc.addEventListener('input', () => {
      const previous = serviceField('imagePublicId');
      if (previous && previous !== serviceNewImagePublicId) {
        setServiceField('imagePublicId', '');
      }
    });
  }
  if (dom.serviceForm) {
    dom.serviceForm.addEventListener('submit', saveService);
  }
  if (dom.serviceCancelButton) {
    dom.serviceCancelButton.addEventListener('click', cancelServiceEdit);
  }
  Object.values(dom.serviceFields || {}).forEach((field) => {
    if (!field) return;
    const clearError = () => {
      field.classList.remove('field-error');
      field.removeAttribute('aria-invalid');
    };
    field.addEventListener('input', clearError);
    field.addEventListener('change', clearError);
  });
}

// ---------------------------------------------------------------------------
// Initial view
// ---------------------------------------------------------------------------

async function resolveView() {
  try {
    const status = await api.bootstrapStatus();

    if (status && status.setupRequired) {
      showSetup();
      return;
    }

    try {
      await api.session();

      showDashboard();
      showProjectsState('Loading projects…');
      await loadProjects();

      return;
    } catch {
      // No valid session cookie. Continue to login.
    }

    showLogin();
  } catch (error) {
    showLogin();

    setMessage(
      dom.loginMessage,
      error && error.message
        ? error.message
        : 'Unable to reach the API.',
      'error'
    );
  }
}

function init() {
  const base = resolveApiBase(window);

  if (!base) {
    dom.configError.hidden = false;

    setMessage(
      dom.configMessage,
      'No API base could be resolved. Set window.PORTFOLIO_API_BASE to the deployed API origin.',
      'error'
    );

    return;
  }

  api.setBase(base);

  populateServiceSectionTypeOptions();
  wireEvents();
  resolveView();
}

init();
