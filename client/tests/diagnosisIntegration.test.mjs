import test from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import vm from 'node:vm';
import ts from 'typescript';

// Đây là kiểm thử handler của component với bộ máy hook và cây JSX giả lập,
// không phải kiểm thử trình duyệt, DOM thật, React renderer hay E2E.
const sourceUrls = {
  view: new URL('../src/components/garden/ai/AiDiagnosisView.tsx', import.meta.url),
  session: new URL('../src/components/garden/ai/diagnosisSession.ts', import.meta.url),
  garden: new URL('../src/services/gardenService.ts', import.meta.url),
  client: new URL('../src/services/apiClient.ts', import.meta.url),
  request: new URL('../src/services/diagnosisRequest.ts', import.meta.url),
};
const sources = Object.fromEntries(await Promise.all(
  Object.entries(sourceUrls).map(async ([name, url]) => [name, await readFile(url, 'utf8')]),
));

function deferred() {
  let resolve;
  let reject;
  const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
  return { promise, resolve, reject };
}

function axiosError(message, transportMessage = 'Request failed with status code 422') {
  return Object.assign(new Error(transportMessage), {
    isAxiosError: true,
    response: { status: 422, data: { message } },
  });
}

const plant = (id, imageUrl) => ({ id, plantName: `Cây ${id}`, imageUrl });
const image = (name) => new File(['ảnh lá'], name, { type: 'image/jpeg' });
const history = [{ id: 42, commonName: 'Bệnh trong lịch sử', createdAt: '2025-01-01T00:00:00Z', confidenceScore: 0.9 }];
const historyDetail = { historyId: 42, plantId: 30, commonName: 'Chi tiết bệnh cũ', originalImageUrl: 'https://images.invalid/history.jpg' };
const completed = { historyId: 101, diagnosisStatus: 'COMPLETED', diseaseCode: 'healthy', commonName: 'Khỏe mạnh' };

function makeTransport({ get, post } = {}) {
  const calls = [];
  const api = {
    interceptors: { request: { use() {} }, response: { use() {} } },
    async get(url, options) {
      calls.push({ method: 'get', url, options });
      if (get) return get(url, options);
      if (url === '/user-plants/user/7/plants') return { data: [plant(30), plant(20)] };
      if (url === '/user-plants/my-plants') return { data: [] };
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      if (url === '/ai/history/42') return { data: historyDetail };
      throw new Error(`GET không được giả lập: ${url}`);
    },
    async post(url, body, options) {
      calls.push({ method: 'post', url, body, options });
      if (post) return post(url, body, options);
      if (url === '/ai/diagnose') return { data: completed };
      throw new Error(`POST không được giả lập: ${url}`);
    },
  };
  return { api, calls };
}

function walk(node, result = []) {
  if (Array.isArray(node)) {
    for (const child of node) walk(child, result);
  } else if (node && typeof node === 'object' && 'type' in node) {
    result.push(node);
    walk(node.props?.children, result);
  }
  return result;
}

function text(node) {
  if (Array.isArray(node)) return node.map(text).join('');
  if (typeof node === 'string' || typeof node === 'number') return String(node);
  if (!node || typeof node !== 'object') return '';
  return text(node.props?.children);
}

function makeHookRuntime(initialSearch, { refreshRouterSetter = false } = {}) {
  const slots = [];
  const listeners = new Map();
  const revoked = [];
  const blobFiles = new Map();
  let cursor = 0;
  let tree;
  let component;
  let dirty = false;
  let mounted = false;
  let layoutEffects = [];
  let passiveEffects = [];
  let search = new URLSearchParams(initialSearch).toString();
  let routerSnapshot;
  let routerSnapshotKey;
  let routerSetter;
  let routerGeneration = 0;
  let pickerClicks = 0;
  let blobId = 0;
  let fileInputNode = null;
  let fileInputRef = null;

  const makeFileInputNode = () => {
    const inputListeners = new Map();
    return {
      click() { pickerClicks++; },
      addEventListener(name, callback) {
        if (!inputListeners.has(name)) inputListeners.set(name, new Set());
        inputListeners.get(name).add(callback);
      },
      removeEventListener(name, callback) { inputListeners.get(name)?.delete(callback); },
      dispatchEvent(event) { for (const callback of inputListeners.get(event.type) || []) callback(event); },
      listenerCount(name) { return inputListeners.get(name)?.size || 0; },
    };
  };

  const sameDeps = (a, b) => a && b && a.length === b.length && a.every((value, index) => Object.is(value, b[index]));
  const markDirty = () => { dirty = true; };
  const useState = (initial) => {
    const index = cursor++;
    if (!slots[index]) {
      const slot = { value: typeof initial === 'function' ? initial() : initial };
      slot.set = (next) => {
        const value = typeof next === 'function' ? next(slot.value) : next;
        if (!Object.is(slot.value, value)) { slot.value = value; markDirty(); }
      };
      slots[index] = slot;
    }
    return [slots[index].value, slots[index].set];
  };
  const useRef = (initial) => {
    const index = cursor++;
    return slots[index] ||= { current: initial };
  };
  const useMemo = (factory, deps) => {
    const index = cursor++;
    const previous = slots[index];
    if (!previous || !sameDeps(previous.deps, deps)) slots[index] = { value: factory(), deps };
    return slots[index].value;
  };
  const useEffectOf = (kind) => (effect, deps) => {
    const index = cursor++;
    const slot = slots[index] ||= { deps: undefined, cleanup: undefined };
    if (!sameDeps(slot.deps, deps)) {
      slot.deps = deps;
      (kind === 'layout' ? layoutEffects : passiveEffects).push({ slot, effect });
    }
  };
  const createElement = (type, props, ...children) => ({
    type,
    props: { ...(props || {}), ...(children.length ? { children: children.length === 1 ? children[0] : children } : {}) },
  });
  // Bộ máy này chỉ mô phỏng hook và thứ tự effect cần cho các ca bên dưới;
  // không mô phỏng đầy đủ lịch commit, StrictMode hay hành vi native của React.
  const React = {
    createElement,
    Fragment: Symbol('Fragment'),
    useState,
    useRef,
    useMemo,
    useCallback: (fn, deps) => useMemo(() => fn, deps),
    useEffect: useEffectOf('passive'),
    useLayoutEffect: useEffectOf('layout'),
  };
  const useSearchParams = () => {
    // Giống router, mỗi setter giữ searchParams của lần render tạo setter đó;
    // callback cập nhật không được tự động đọc URL mới hơn từ bộ nhớ giả lập.
    if (routerSnapshotKey !== search || !routerSnapshot) {
      routerSnapshotKey = search;
      routerSnapshot = new URLSearchParams(search);
    }
    if (!routerSetter || routerSetter.snapshot !== routerSnapshot || (refreshRouterSetter && routerSetter.generation !== routerGeneration)) {
      const captured = routerSnapshot;
      routerSetter = (value) => {
        const next = typeof value === 'function' ? value(new URLSearchParams(captured)) : value;
        search = new URLSearchParams(next).toString();
        markDirty();
      };
      routerSetter.snapshot = routerSnapshot;
      routerSetter.generation = routerGeneration;
    }
    return [routerSnapshot, routerSetter];
  };
  const window = {
    addEventListener(name, callback) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add(callback);
    },
    removeEventListener(name, callback) { listeners.get(name)?.delete(callback); },
    dispatchEvent(event) { for (const callback of listeners.get(event.type) || []) callback(event); return true; },
  };
  class MockURL extends URL {
    static createObjectURL(file) {
      const url = `blob:anh-gia-lap-${++blobId}`;
      blobFiles.set(url, file);
      return url;
    }
    static revokeObjectURL(url) { revoked.push(url); }
  }
  const runEffects = (effects) => {
    for (const { slot, effect } of effects) {
      if (typeof slot.cleanup === 'function') slot.cleanup();
      slot.cleanup = effect();
    }
  };
  const render = () => {
    if (!mounted) return;
    dirty = false;
    cursor = 0;
    routerGeneration++;
    layoutEffects = [];
    passiveEffects = [];
    tree = component();
    const fileInput = walk(tree).find((node) => node.type === 'input' && node.props.type === 'file' && node.props.ref);
    if (fileInput) {
      fileInputNode ||= makeFileInputNode();
      fileInputRef = fileInput.props.ref;
      fileInputRef.current = fileInputNode;
    } else {
      if (fileInputRef) fileInputRef.current = null;
      fileInputRef = null;
      fileInputNode = null;
    }
    runEffects(layoutEffects);
    runEffects(passiveEffects);
  };
  const flush = async () => {
    // Cho promise và các cập nhật đồng bộ đi qua nhiều lượt vi tác vụ.
    for (let round = 0; round < 30; round++) {
      await Promise.resolve();
      let renders = 0;
      while (dirty) {
        if (++renders > 100) throw new Error('Vòng render giả lập không hội tụ');
        render();
      }
    }
  };
  return {
    React, window, MockURL, useSearchParams, revoked, blobFiles,
    mount(fn) { component = fn; mounted = true; dirty = true; },
    async flush() { await flush(); },
    async act(fn) { fn(); await flush(); },
    get tree() { return tree; },
    get search() { return new URLSearchParams(search); },
    get pickerClicks() { return pickerClicks; },
    get fileInputNode() { return fileInputNode; },
    navigate(value) { search = new URLSearchParams(value).toString(); markDirty(); },
    unmount() {
      mounted = false;
      for (const slot of slots) if (typeof slot?.cleanup === 'function') slot.cleanup();
      if (fileInputRef) fileInputRef.current = null;
      fileInputRef = null;
      fileInputNode = null;
    },
  };
}

async function makeHarness({ search = '', transport = makeTransport(), refreshRouterSetter = false } = {}) {
  const runtime = makeHookRuntime(search, { refreshRouterSetter });
  const stored = new Map();
  const localStorage = {
    getItem: (key) => stored.get(key) ?? null,
    setItem: (key, value) => { stored.set(key, String(value)); },
    removeItem: (key) => { stored.delete(key); },
  };
  const fetchCalls = [];
  const fetch = async (url, options) => {
    if (!String(url).startsWith('https://images.invalid/')) throw new Error(`Không cho phép tải ảnh ngoài giả lập: ${url}`);
    fetchCalls.push({ url, options });
    return new Response(new Blob(['ảnh hồ sơ'], { type: 'image/jpeg' }));
  };
  const quietConsole = { ...console, warn() {}, error() {} };
  const context = vm.createContext({
    AbortController, Blob, CustomEvent, Error, File, FormData, Promise, Response,
    URL: runtime.MockURL, URLSearchParams, console: quietConsole, fetch, localStorage,
    window: runtime.window,
    setTimeout: () => 1,
    clearTimeout() {},
  });
  const exportsModule = (name, values) => new vm.SyntheticModule(
    Object.keys(values),
    function () { for (const [key, value] of Object.entries(values)) this.setExport(key, value); },
    { context, identifier: name },
  );
  const iconNames = [
    'AlertTriangle', 'Camera', 'CheckCircle2', 'Info', 'Lightbulb', 'RefreshCw', 'Scan',
    'ShieldCheck', 'Sparkles', 'ThumbsDown', 'ThumbsUp', 'X', 'BookmarkCheck',
    'BriefcaseMedical', 'Sun', 'Activity', 'UploadCloud', 'Sprout', 'Clock', 'Send',
  ];
  const icons = Object.fromEntries(iconNames.map((name) => [name, function Icon() {}]));
  const ReEvaluation = function ReEvaluation() {};
  const stubComponent = function StubComponent() {};
  const isAxiosError = (error) => error?.isAxiosError === true;
  const axios = { create: () => transport.api, isAxiosError };
  const mocks = {
    react: exportsModule('react', { default: runtime.React, ...runtime.React }),
    'react-router-dom': exportsModule('react-router-dom', { useSearchParams: runtime.useSearchParams, useNavigate: () => () => {} }),
    axios: exportsModule('axios', { default: axios, isAxiosError }),
    'lucide-react': exportsModule('lucide-react', icons),
    '../../ai/re-evaluation/ReEvaluation': exportsModule('ReEvaluation', { default: ReEvaluation }),
    './CarePayloadPanel': exportsModule('CarePayloadPanel', { default: stubComponent, DiagnosisWarningBanner: stubComponent }),
    './AiConsultAdviceCard': exportsModule('AiConsultAdviceCard', { default: stubComponent }),
    '../../../utils/imageQualityHint': exportsModule('imageQualityHint', {
      assessImageQuality: async () => ({}),
      mergeQualityHints: () => ({ message: null }),
    }),
    '../store/authStore': exportsModule('authStore', { authStore: { getUser: () => ({ id: 7 }), getToken: () => null } }),
    '../utils/token': exportsModule('token', { decodeJwtPayload: () => null }),
  };
  const paths = {
    '../../../services/gardenService': 'garden',
    '../../../services/apiClient': 'client',
    './apiClient': 'client',
    './diagnosisSession': 'session',
    './diagnosisRequest': 'request',
  };
  const modules = {};
  const sourceModule = (name) => modules[name] ||= new vm.SourceTextModule(
    ts.transpileModule(sources[name], {
      fileName: sourceUrls[name].pathname,
      compilerOptions: { target: ts.ScriptTarget.ES2022, module: ts.ModuleKind.ESNext, jsx: ts.JsxEmit.React },
    }).outputText,
    { context, identifier: name, initializeImportMeta(meta) { meta.env = {}; } },
  );
  const view = sourceModule('view');
  await view.link((specifier) => {
    if (mocks[specifier]) return mocks[specifier];
    if (paths[specifier]) return sourceModule(paths[specifier]);
    throw new Error(`Import chưa được giả lập: ${specifier}`);
  });
  await view.evaluate();
  const all = () => walk(runtime.tree);
  const one = (predicate, label) => {
    const matches = all().filter(predicate);
    assert.equal(matches.length, 1, `Cần đúng một ${label}, tìm được ${matches.length}`);
    return matches[0];
  };
  const button = (label) => one((node) => node.type === 'button' && text(node).includes(label), `nút ${label}`);
  const select = () => one((node) => node.type === 'select' && node.props.id === 'select-plant-diag', 'ô chọn cây');
  const alert = () => one((node) => node.props?.role === 'alert', 'thông báo lỗi');
  const fileArray = (files) => Array.isArray(files) ? files : [files];
  const mainDropzone = () => one((node) => typeof node.props?.onDrop === 'function', 'vùng thả ảnh chính');
  const drop = async (files) => runtime.act(() => mainDropzone().props.onDrop({
    preventDefault() {}, stopPropagation() {}, dataTransfer: { files: fileArray(files) },
  }));
  const openPicker = async () => runtime.act(() => {
    // Vùng ảnh chính tồn tại cả khi đang xem ảnh hồ sơ hoặc lịch sử.
    mainDropzone().props.onClick();
  });
  const finishPicker = async (files) => runtime.act(() => one((node) => node.type === 'input' && node.props.type === 'file', 'ô nhập ảnh').props.onChange({
    target: { files: fileArray(files), value: 'C:/fakepath/anh.jpg' },
  }));
  const cancelPicker = async () => runtime.act(() => {
    assert.ok(runtime.fileInputNode, 'Cần có input chọn ảnh');
    runtime.fileInputNode.dispatchEvent(new Event('cancel'));
  });
  const angleLabels = ['Mặt trước lá', 'Mặt sau lá'];
  const angleButton = (slot) => one((node) => node.type === 'button' &&
    [`Tải ${angleLabels[slot]}`, `Thay ${angleLabels[slot]}`].includes(node.props['aria-label']), `ô góc ${angleLabels[slot]}`);
  const openAngle = async (slot) => runtime.act(() => angleButton(slot).props.onClick());
  const replaceAngle = async (slot, files) => {
    const previousClicks = runtime.pickerClicks;
    await openAngle(slot);
    assert.equal(runtime.pickerClicks, previousClicks + 1, `Cần mở picker cho ${angleLabels[slot]}`);
    await finishPicker(files);
  };
  const clearAngle = async (slot) => runtime.act(() => one((node) => node.type === 'button' &&
    node.props['aria-label'] === `Xóa ${angleLabels[slot]}`, `nút xóa ${angleLabels[slot]}`).props.onClick({ stopPropagation() {} }));
  const mainSrc = () => all().find((node) => node.type === 'img' && node.props.alt === 'Lá cây cần chẩn đoán')?.props.src ?? null;
  const angleSrc = (slot) => walk(angleButton(slot)).find((node) => node.type === 'img')?.props.src ?? null;
  const imageName = (src) => src ? runtime.blobFiles.get(src)?.name ?? src : null;
  const postBodies = () => transport.calls.filter((call) => call.url === '/ai/diagnose').map((call) => call.body);
  const clickHistory = async () => runtime.act(() => one(
    (node) => node.type === 'div' && typeof node.props?.onClick === 'function' && text(node).includes('Bệnh trong lịch sử'),
    'mục lịch sử',
  ).props.onClick());
  const reevaluation = () => one((node) => node.type === ReEvaluation, 'màn thẩm định lại');
  return {
    runtime, transport, fetchCalls, text: () => text(runtime.tree), button, select, alert,
    drop, openPicker, finishPicker, cancelPicker, openAngle, replaceAngle, clearAngle, clickHistory, reevaluation,
    mainSrc, angleSrc, imageName, postBodies,
    service: modules.garden.namespace.gardenApiService,
    async mount() { runtime.mount(view.namespace.AiDiagnosisView); await runtime.flush(); },
    async click(label) { await runtime.act(() => button(label).props.onClick()); },
    async selectPlant(id) { await runtime.act(() => select().props.onChange({ target: { value: String(id) } })); },
    async refresh() { await runtime.act(() => runtime.window.dispatchEvent(new CustomEvent('garden:plant-added'))); },
  };
}

function pendingGardenTransport(garden, detail) {
  return makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') return garden.promise;
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      if (url === '/ai/history/42') return detail ? detail.promise : { data: historyDetail };
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
}

for (const method of ['picker', 'drop']) {
  test(`Giữ ảnh và chẩn đoán tự do khi ${method === 'picker' ? 'chọn bằng hộp thoại' : 'thả ảnh'} trước khi vườn tải xong`, async (t) => {
    const garden = deferred();
    const h = await makeHarness({ transport: pendingGardenTransport(garden) });
    t.after(() => h.runtime.unmount());
    await h.mount();
    if (method === 'picker') {
      await h.openPicker();
      assert.equal(h.runtime.pickerClicks, 1);
      await h.finishPicker(image('anh-chon.jpg'));
    } else {
      await h.drop(image('anh-tha.jpg'));
    }
    const fileName = method === 'picker' ? 'anh-chon.jpg' : 'anh-tha.jpg';
    assert.match(h.text(), new RegExp(fileName));
    assert.equal(h.imageName(h.mainSrc()), fileName);
    assert.equal(h.runtime.search.get('plantId'), '0');
    garden.resolve({ data: [plant(40), plant(30)] });
    await h.runtime.flush();
    assert.equal(h.select().props.value, '0', 'Không tự đổi sang cây mới nhất');
    assert.equal(h.imageName(h.mainSrc()), fileName, 'Ảnh chính vẫn hiển thị');
    assert.match(h.text(), new RegExp(fileName), 'Ảnh đã chọn vẫn còn trong giao diện');
    await h.click('Phân tích bệnh bằng AI');
    const posts = h.transport.calls.filter((call) => call.url === '/ai/diagnose');
    assert.equal(posts.length, 1);
    assert.equal(posts[0].body.has('plantId'), false);
    assert.equal(posts[0].body.getAll('imageFiles')[0].name, fileName);
  });
}

test('Hộp chọn ảnh đang mở vẫn nhận ảnh nếu vườn hoàn tất trước khi chọn tệp', async (t) => {
  const garden = deferred();
  const h = await makeHarness({ transport: pendingGardenTransport(garden) });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.openPicker();
  assert.equal(h.runtime.pickerClicks, 1);
  garden.resolve({ data: [plant(40), plant(30)] });
  await h.runtime.flush();
  assert.equal(h.select().props.value, '0');
  await h.finishPicker(image('anh-sau-hop-thoai.jpg'));
  assert.match(h.text(), /anh-sau-hop-thoai\.jpg/);
  assert.equal(h.imageName(h.mainSrc()), 'anh-sau-hop-thoai.jpg');
  assert.equal(h.select().props.value, '0');
  assert.equal(h.runtime.search.get('plantId'), '0');
  await h.click('Phân tích bệnh bằng AI');
  assert.deepEqual(h.postBodies()[0].getAll('imageFiles').map((file) => file.name), ['anh-sau-hop-thoai.jpg']);
  assert.equal(h.postBodies()[0].has('plantId'), false);
});

const profileTransport = () => makeTransport({ get(url) {
  if (url === '/user-plants/user/7/plants') return { data: [
    plant(30, 'https://images.invalid/30.jpg'),
    plant(20, 'https://images.invalid/20.jpg'),
  ] };
  if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
  if (url === '/ai/history/42') return { data: historyDetail };
  throw new Error(`GET không được giả lập: ${url}`);
} });

const submittedNames = (body) => body.getAll('imageFiles').map((file) => file.name);
const expectImages = (h, mainName, angleNames) => {
  assert.equal(h.imageName(h.mainSrc()), mainName, 'Ảnh chính hiển thị đúng');
  assert.deepEqual([0, 1].map((slot) => h.imageName(h.angleSrc(slot))), angleNames, 'Ảnh góc hiển thị đúng');
};

for (const method of ['picker', 'drop']) {
  test(`Tải nhiều ảnh chính qua ${method} ngắt liên kết, xóa góc cũ và gửi đúng thứ tự`, async (t) => {
    const h = await makeHarness({ search: 'plantId=30&nguon=vuon', transport: profileTransport() });
    t.after(() => h.runtime.unmount());
    await h.mount();
    assert.equal(h.mainSrc(), 'https://images.invalid/30.jpg');
    await h.replaceAngle(0, image('goc-cu.jpg'));
    assert.equal(h.select().props.value, '30');
    expectImages(h, 'https://images.invalid/30.jpg', ['goc-cu.jpg', null]);
    const oldAngleSrc = h.angleSrc(0);
    const photos = ['chinh-moi.jpg', 'goc-moi-1.jpg', 'goc-moi-2.jpg'].map(image);
    if (method === 'picker') {
      const before = h.runtime.pickerClicks;
      await h.openPicker();
      assert.equal(h.runtime.pickerClicks, before + 1);
      await h.finishPicker(photos);
    } else {
      await h.drop(photos);
    }
    assert.equal(h.select().props.value, '0');
    assert.equal(h.runtime.search.get('plantId'), '0');
    assert.equal(h.runtime.search.get('nguon'), 'vuon');
    expectImages(h, 'chinh-moi.jpg', ['goc-moi-1.jpg', 'goc-moi-2.jpg']);
    assert.ok(h.runtime.revoked.includes(oldAngleSrc), 'Ảnh góc cũ không còn được giữ');
    await h.click('Phân tích bệnh bằng AI');
    const posts = h.postBodies();
    assert.equal(posts.length, 1);
    assert.equal(posts[0].has('plantId'), false);
    assert.deepEqual(submittedNames(posts[0]), photos.map((file) => file.name));
    assert.equal(h.fetchCalls.length, 0, 'Không lấy ảnh hồ sơ cũ');
  });
}

for (const method of ['picker', 'drop']) {
  test(`Ảnh chính không hợp lệ qua ${method} không xóa ảnh cũ hoặc bỏ liên kết`, async (t) => {
    const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
    t.after(() => h.runtime.unmount());
    await h.mount();
    await h.replaceAngle(0, image('goc-cu.jpg'));
    const invalid = new File(['nội dung'], 'khong-phai-anh.txt', { type: 'text/plain' });
    if (method === 'picker') {
      await h.openPicker();
      await h.finishPicker(invalid);
    } else await h.drop(invalid);
    assert.match(text(h.alert()), /tệp hình ảnh hợp lệ/);
    assert.equal(h.select().props.value, '30');
    assert.equal(h.runtime.search.get('plantId'), '30');
    expectImages(h, 'https://images.invalid/30.jpg', ['goc-cu.jpg', null]);
    await h.click('Phân tích bệnh bằng AI');
    assert.equal(h.postBodies()[0].get('plantId'), '30');
    assert.deepEqual(submittedNames(h.postBodies()[0]), ['Cây 30.jpg', 'goc-cu.jpg']);
  });
}

test('Hủy hộp chọn ảnh chính không xóa ảnh cũ hoặc bỏ liên kết', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.replaceAngle(0, image('goc-cu.jpg'));
  await h.openPicker();
  await h.finishPicker([]);
  assert.equal(h.select().props.value, '30');
  assert.equal(h.runtime.search.get('plantId'), '30');
  expectImages(h, 'https://images.invalid/30.jpg', ['goc-cu.jpg', null]);
});

test('Thay góc không đổi ảnh chính được upload và gửi đúng ảnh đang thấy', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.drop(image('chinh.jpg'));
  const mainSrc = h.mainSrc();
  await h.replaceAngle(0, image('goc-ban-dau.jpg'));
  const oldAngleSrc = h.angleSrc(0);
  await h.replaceAngle(0, image('goc-moi.jpg'));
  expectImages(h, 'chinh.jpg', ['goc-moi.jpg', null]);
  assert.equal(h.mainSrc(), mainSrc);
  assert.ok(!h.runtime.revoked.includes(mainSrc));
  assert.ok(h.runtime.revoked.includes(oldAngleSrc));
  assert.equal(h.select().props.value, '0');
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(h.postBodies().length, 1);
  assert.equal(h.postBodies()[0].has('plantId'), false);
  assert.deepEqual(submittedNames(h.postBodies()[0]), ['chinh.jpg', 'goc-moi.jpg']);
});

test('Chọn, thay và xóa góc không đổi ảnh chính hoặc liên kết cây', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  assert.equal(h.mainSrc(), 'https://images.invalid/30.jpg');
  await h.replaceAngle(0, image('goc-1.jpg'));
  await h.replaceAngle(1, image('goc-2.jpg'));
  expectImages(h, 'https://images.invalid/30.jpg', ['goc-1.jpg', 'goc-2.jpg']);
  assert.equal(h.select().props.value, '30');
  assert.equal(h.runtime.search.get('plantId'), '30');
  await h.replaceAngle(0, image('goc-thay.jpg'));
  expectImages(h, 'https://images.invalid/30.jpg', ['goc-thay.jpg', 'goc-2.jpg']);
  assert.equal(h.select().props.value, '30');
  assert.equal(h.runtime.search.get('plantId'), '30');
  await h.clearAngle(1);
  expectImages(h, 'https://images.invalid/30.jpg', ['goc-thay.jpg', null]);
  await h.click('Phân tích bệnh bằng AI');
  const posts = h.postBodies();
  assert.equal(posts.length, 1);
  assert.equal(posts[0].get('plantId'), '30');
  assert.deepEqual(submittedNames(posts[0]), ['Cây 30.jpg', 'goc-thay.jpg']);
  assert.deepEqual(h.fetchCalls.map((call) => call.url), ['https://images.invalid/30.jpg']);
});

test('Không nhận quá ba ảnh kể cả ảnh hồ sơ; thay góc vẫn được và FormData không bị cắt lén', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.replaceAngle(0, image('goc-1.jpg'));
  await h.replaceAngle(1, image('goc-2.jpg'));
  expectImages(h, 'https://images.invalid/30.jpg', ['goc-1.jpg', 'goc-2.jpg']);
  await h.replaceAngle(1, [image('vuot-gioi-han-1.jpg'), image('vuot-gioi-han-2.jpg')]);
  assert.match(text(h.alert()), /tối đa 3 ảnh/);
  assert.equal(h.select().props.value, '30');
  expectImages(h, 'https://images.invalid/30.jpg', ['goc-1.jpg', 'goc-2.jpg']);
  await h.replaceAngle(0, image('goc-thay.jpg'));
  expectImages(h, 'https://images.invalid/30.jpg', ['goc-thay.jpg', 'goc-2.jpg']);
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(h.postBodies().length, 1);
  assert.equal(h.postBodies()[0].get('plantId'), '30');
  assert.deepEqual(submittedNames(h.postBodies()[0]), ['Cây 30.jpg', 'goc-thay.jpg', 'goc-2.jpg']);
});

for (const method of ['picker', 'drop']) {
  test(`Từ chối nguyên vẹn bốn ảnh chính qua ${method} thay vì âm thầm cắt`, async (t) => {
    const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
    t.after(() => h.runtime.unmount());
    await h.mount();
    await h.replaceAngle(0, image('goc-cu.jpg'));
    const files = ['a.jpg', 'b.jpg', 'c.jpg', 'd.jpg'].map(image);
    if (method === 'picker') {
      await h.openPicker();
      await h.finishPicker(files);
    } else await h.drop(files);
    assert.match(text(h.alert()), /tối đa 3 ảnh/);
    assert.equal(h.select().props.value, '30');
    assert.equal(h.runtime.search.get('plantId'), '30');
    expectImages(h, 'https://images.invalid/30.jpg', ['goc-cu.jpg', null]);
    await h.click('Phân tích bệnh bằng AI');
    assert.equal(h.postBodies().length, 1);
    assert.equal(h.postBodies()[0].get('plantId'), '30');
    assert.deepEqual(submittedNames(h.postBodies()[0]), ['Cây 30.jpg', 'goc-cu.jpg']);
  });
}

test('Tải ảnh chính sau khi chọn góc vẫn thay chính, xóa mọi góc cũ và ngắt liên kết', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.replaceAngle(0, image('goc-cu-1.jpg'));
  await h.replaceAngle(1, image('goc-cu-2.jpg'));
  // Kết thúc thao tác góc trước khi mở picker ảnh chính.
  await h.replaceAngle(1, image('goc-cu-da-thay.jpg'));
  expectImages(h, 'https://images.invalid/30.jpg', ['goc-cu-1.jpg', 'goc-cu-da-thay.jpg']);
  await h.openPicker();
  await h.finishPicker(image('anh-chinh-moi.jpg'));
  expectImages(h, 'anh-chinh-moi.jpg', [null, null]);
  assert.equal(h.select().props.value, '0');
  assert.equal(h.runtime.search.get('plantId'), '0');
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(h.postBodies().length, 1);
  assert.equal(h.postBodies()[0].has('plantId'), false);
  assert.deepEqual(submittedNames(h.postBodies()[0]), ['anh-chinh-moi.jpg']);
});

test('Tải ảnh tự do rồi gắn cây giữ ảnh chính và góc, gửi đúng cây qua FormData sau refresh', async (t) => {
  const h = await makeHarness({ search: 'plantId=30&nguon=vuon', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.drop(['tu-do-chinh.jpg', 'tu-do-truoc.jpg', 'tu-do-sau.jpg'].map(image));
  expectImages(h, 'tu-do-chinh.jpg', ['tu-do-truoc.jpg', 'tu-do-sau.jpg']);
  assert.equal(h.select().props.value, '0');
  assert.equal(h.runtime.search.get('plantId'), '0');
  await h.selectPlant(20);
  assert.equal(h.select().props.value, '20');
  assert.equal(h.runtime.search.get('plantId'), '20');
  assert.equal(h.runtime.search.get('nguon'), 'vuon');
  expectImages(h, 'tu-do-chinh.jpg', ['tu-do-truoc.jpg', 'tu-do-sau.jpg']);
  await h.refresh();
  assert.equal(h.select().props.value, '20');
  expectImages(h, 'tu-do-chinh.jpg', ['tu-do-truoc.jpg', 'tu-do-sau.jpg']);
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(h.postBodies().length, 1);
  assert.equal(h.postBodies()[0].get('plantId'), '20');
  assert.deepEqual(submittedNames(h.postBodies()[0]), ['tu-do-chinh.jpg', 'tu-do-truoc.jpg', 'tu-do-sau.jpg']);
  assert.equal(h.fetchCalls.length, 0, 'Không thay ảnh tải lên bằng ảnh hồ sơ cây mới');
});

test('Đổi giữa hai cây liên kết xóa ảnh của cây cũ và dùng ảnh hồ sơ cây mới', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.drop(['chinh-cu.jpg', 'goc-cu.jpg'].map(image));
  await h.selectPlant(30);
  expectImages(h, 'chinh-cu.jpg', ['goc-cu.jpg', null]);
  await h.selectPlant(20);
  assert.equal(h.select().props.value, '20');
  assert.equal(h.runtime.search.get('plantId'), '20');
  expectImages(h, 'https://images.invalid/20.jpg', [null, null]);
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(h.postBodies().length, 1);
  assert.equal(h.postBodies()[0].get('plantId'), '20');
  assert.deepEqual(submittedNames(h.postBodies()[0]), ['Cây 20.jpg']);
  assert.deepEqual(h.fetchCalls.map((call) => call.url), ['https://images.invalid/20.jpg']);
});

test('Ảnh chính từ lịch sử giữ nguyên khi thêm góc, tải ảnh chính mới xóa lịch sử và liên kết', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.clickHistory();
  assert.equal(h.select().props.value, '30');
  assert.equal(h.mainSrc(), 'https://images.invalid/history.jpg');
  await h.replaceAngle(0, image('goc-them.jpg'));
  expectImages(h, 'https://images.invalid/history.jpg', ['goc-them.jpg', null]);
  assert.equal(h.select().props.value, '30');
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(h.postBodies()[0].get('plantId'), '30');
  assert.deepEqual(submittedNames(h.postBodies()[0]), ['Lần quét #42', 'goc-them.jpg']);
  assert.deepEqual(h.fetchCalls.map((call) => call.url), ['https://images.invalid/history.jpg']);
  await h.drop(image('anh-sau-lich-su.jpg'));
  expectImages(h, 'anh-sau-lich-su.jpg', [null, null]);
  assert.equal(h.select().props.value, '0');
  assert.equal(h.runtime.search.get('plantId'), '0');
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(h.postBodies().length, 2);
  assert.equal(h.postBodies()[1].has('plantId'), false);
  assert.deepEqual(submittedNames(h.postBodies()[1]), ['anh-sau-lich-su.jpg']);
});

test('Tái sử dụng hồ sơ đặt ảnh chính, giữ nguyên các góc và gửi đúng ảnh hồ sơ', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.drop(['anh-ngoai.jpg', 'goc-1.jpg', 'goc-2.jpg'].map(image));
  await h.selectPlant(30);
  expectImages(h, 'anh-ngoai.jpg', ['goc-1.jpg', 'goc-2.jpg']);
  await h.click('Dùng ảnh hồ sơ');
  expectImages(h, 'https://images.invalid/30.jpg', ['goc-1.jpg', 'goc-2.jpg']);
  assert.equal(h.select().props.value, '30');
  assert.equal(h.runtime.search.get('plantId'), '30');
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(h.postBodies().length, 1);
  assert.equal(h.postBodies()[0].get('plantId'), '30');
  assert.deepEqual(submittedNames(h.postBodies()[0]), ['Cây 30.jpg', 'goc-1.jpg', 'goc-2.jpg']);
  assert.deepEqual(h.fetchCalls.map((call) => call.url), ['https://images.invalid/30.jpg']);
});

test('Từ lịch sử tự do chỉ mang góc upload sang cây mới, không mang ảnh lịch sử', async (t) => {
  const transport = makeTransport({ get(url) {
    if (url === '/user-plants/user/7/plants') return { data: [plant(30), plant(20)] };
    if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
    if (url === '/ai/history/42') return { data: { ...historyDetail, plantId: null } };
    throw new Error(`GET không được giả lập: ${url}`);
  } });
  const h = await makeHarness({ search: 'plantId=0', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.clickHistory();
  assert.equal(h.select().props.value, '0');
  assert.equal(h.mainSrc(), 'https://images.invalid/history.jpg');
  await h.replaceAngle(1, image('goc-upload.jpg'));
  assert.equal(h.mainSrc(), 'https://images.invalid/history.jpg');
  await h.selectPlant(20);
  assert.equal(h.select().props.value, '20');
  assert.equal(h.runtime.search.get('plantId'), '20');
  expectImages(h, null, [null, 'goc-upload.jpg']);
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(h.postBodies().length, 1);
  assert.equal(h.postBodies()[0].get('plantId'), '20');
  assert.deepEqual(submittedNames(h.postBodies()[0]), ['goc-upload.jpg']);
  assert.equal(h.fetchCalls.length, 0);
});

test('Chi tiết lịch sử không có ảnh không mượn ảnh hồ sơ dù có thêm góc', async (t) => {
  const transport = makeTransport({ get(url) {
    if (url === '/user-plants/user/7/plants') return { data: [plant(30, 'https://images.invalid/30.jpg')] };
    if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
    if (url === '/ai/history/42') return { data: { ...historyDetail, originalImageUrl: null } };
    throw new Error(`GET không được giả lập: ${url}`);
  } });
  const h = await makeHarness({ search: 'plantId=30', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.clickHistory();
  assert.equal(h.mainSrc(), null);
  await h.replaceAngle(1, image('chi-goc.jpg'));
  assert.equal(h.mainSrc(), null);
  assert.equal(h.select().props.value, '30');
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(h.postBodies().length, 1);
  assert.equal(h.postBodies()[0].get('plantId'), '30');
  assert.deepEqual(submittedNames(h.postBodies()[0]), ['chi-goc.jpg']);
  assert.equal(h.fetchCalls.length, 0);
});

for (const picker of ['main', 'angle']) {
  test(`Lịch sử trả muộn không ghi đè khi picker ${picker} đang mở`, async (t) => {
    const detail = deferred();
    const transport = makeTransport({ get(url) {
      if (url === '/user-plants/user/7/plants') return { data: [plant(30, 'https://images.invalid/30.jpg')] };
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      if (url === '/ai/history/42') return detail.promise;
      throw new Error(`GET không được giả lập: ${url}`);
    } });
    const h = await makeHarness({ search: 'plantId=30', transport });
    t.after(() => h.runtime.unmount());
    await h.mount();
    await h.clickHistory();
    if (picker === 'main') await h.openPicker();
    else await h.openAngle(0);
    detail.resolve({ data: historyDetail });
    await h.runtime.flush();
    assert.doesNotMatch(h.text(), /Chi tiết bệnh cũ/);
    await h.finishPicker(image('chon-moi.jpg'));
    if (picker === 'main') {
      expectImages(h, 'chon-moi.jpg', [null, null]);
      assert.equal(h.select().props.value, '0');
      assert.equal(h.runtime.search.get('plantId'), '0');
    } else {
      expectImages(h, 'https://images.invalid/30.jpg', ['chon-moi.jpg', null]);
      assert.equal(h.select().props.value, '30');
      assert.equal(h.runtime.search.get('plantId'), '30');
    }
  });

  test(`Picker ${picker} trả sau khi đổi màn không áp ảnh vào phiên đang xem`, async (t) => {
    const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
    t.after(() => h.runtime.unmount());
    await h.mount();
    if (picker === 'main') await h.openPicker();
    else await h.openAngle(0);
    // Mô phỏng điều hướng ngoài khi picker đang chờ kết quả.
    await h.runtime.act(() => h.runtime.navigate('plantId=30&view=re-evaluation'));
    await h.runtime.act(() => h.runtime.navigate('plantId=30'));
    await h.finishPicker(image('picker-cu.jpg'));
    assert.equal(h.select().props.value, '30');
    expectImages(h, 'https://images.invalid/30.jpg', [null, null]);
    assert.doesNotMatch(h.text(), /picker-cu\.jpg/);
  });

  test(`Picker ${picker} cũ trả sau điều hướng cây không được ghi đè ảnh mới`, async (t) => {
    const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
    t.after(() => h.runtime.unmount());
    await h.mount();
    if (picker === 'main') await h.openPicker();
    else await h.openAngle(0);
    assert.equal(h.runtime.pickerClicks, 1);
    await h.selectPlant(20);
    await h.finishPicker(image('picker-cu.jpg'));
    assert.equal(h.select().props.value, '20');
    assert.equal(h.runtime.search.get('plantId'), '20');
    expectImages(h, 'https://images.invalid/20.jpg', [null, null]);
    assert.doesNotMatch(h.text(), /picker-cu\.jpg/);
    await h.click('Phân tích bệnh bằng AI');
    assert.equal(h.postBodies().length, 1);
    assert.equal(h.postBodies()[0].get('plantId'), '20');
    assert.deepEqual(submittedNames(h.postBodies()[0]), ['Cây 20.jpg']);
  });
}

test('Mở lịch sử trước khi tải vườn vẫn liên kết cây 30 khi chi tiết trả sau vườn', async (t) => {
  const garden = deferred();
  const detail = deferred();
  const h = await makeHarness({ transport: pendingGardenTransport(garden, detail) });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.clickHistory();
  assert.equal(h.transport.calls.filter((call) => call.url === '/ai/history/42').length, 1);
  garden.resolve({ data: [plant(40), plant(30)] });
  await h.runtime.flush();
  detail.resolve({ data: historyDetail });
  await h.runtime.flush();
  assert.equal(h.select().props.value, '30');
  assert.equal(h.runtime.search.get('plantId'), '30');
  assert.match(h.text(), /Chi tiết bệnh cũ/);
  assert.match(h.text(), /Cây 30/);
});

test('Chi tiết lịch sử trả trước vườn vẫn giữ liên kết khi vườn trả sau', async (t) => {
  const garden = deferred();
  const detail = deferred();
  const h = await makeHarness({ transport: pendingGardenTransport(garden, detail) });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.clickHistory();
  detail.resolve({ data: historyDetail });
  await h.runtime.flush();
  assert.equal(h.runtime.search.get('plantId'), '30');
  assert.match(h.text(), /Chi tiết bệnh cũ/);
  garden.resolve({ data: [plant(40), plant(30)] });
  await h.runtime.flush();
  assert.equal(h.select().props.value, '30');
  assert.match(h.text(), /Chi tiết bệnh cũ/);
  assert.match(h.text(), /Cây 30/);
});

for (const switchPlant of [false, true]) {
  test(`Chi tiết lịch sử trả muộn không kéo lùi màn thẩm định lại${switchPlant ? ' hoặc cây vừa chọn' : ''}`, async (t) => {
    const detail = deferred();
    let detailSignal;
    const transport = makeTransport({
      get(url, options) {
        if (url === '/user-plants/user/7/plants') return { data: [plant(30), plant(20)] };
        if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
        if (url === '/ai/history/42') { detailSignal = options.signal; return detail.promise; }
        throw new Error(`GET không được giả lập: ${url}`);
      },
    });
    const h = await makeHarness({ search: 'plantId=30', transport });
    t.after(() => h.runtime.unmount());
    await h.mount();
    await h.clickHistory();
    await h.click('Thẩm định lại sau điều trị');
    if (switchPlant) await h.runtime.act(() => h.reevaluation().props.onSelectPlantId(20));
    assert.equal(h.runtime.search.get('view'), 're-evaluation');
    const expectedPlant = switchPlant ? '20' : '30';
    assert.equal(h.reevaluation().props.selectedPlantId, expectedPlant);
    detail.resolve({ data: historyDetail });
    await h.runtime.flush();
    assert.equal(detailSignal.aborted, true, 'Yêu cầu lịch sử cũ phải bị vô hiệu hóa');
    assert.equal(h.runtime.search.get('view'), 're-evaluation');
    assert.equal(h.reevaluation().props.selectedPlantId, expectedPlant);
    assert.equal(h.reevaluation().props.currentDiagnosis, null);
  });
}

test('Vô hiệu lịch sử nếu đổi view rồi quay lại trước khi phản hồi', async (t) => {
  const detail = deferred();
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') return { data: [plant(30), plant(20)] };
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      if (url === '/ai/history/42') return detail.promise;
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'plantId=30', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.clickHistory();
  await h.click('Thẩm định lại sau điều trị');
  await h.click('Thẩm định bệnh bằng AI');
  detail.resolve({ data: historyDetail });
  await h.runtime.flush();
  assert.equal(h.select().props.value, '30');
  assert.equal(h.runtime.search.get('view'), null);
  assert.doesNotMatch(h.text(), /Chi tiết bệnh cũ/);
  assert.match(h.text(), /Bệnh trong lịch sử/);
});

test('Lịch sử hoàn tất giữ query mới được điều hướng trong khi đang chờ', async (t) => {
  const detail = deferred();
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') return { data: [plant(40), plant(30)] };
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      if (url === '/ai/history/42') return detail.promise;
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'plantId=0&nguon=cu', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.clickHistory();
  await h.runtime.act(() => h.runtime.navigate('plantId=0&nguon=moi&boLoc=dang-dung'));
  detail.resolve({ data: historyDetail });
  await h.runtime.flush();
  assert.equal(h.select().props.value, '30');
  assert.equal(h.runtime.search.get('plantId'), '30');
  assert.equal(h.runtime.search.get('nguon'), 'moi');
  assert.equal(h.runtime.search.get('boLoc'), 'dang-dung');
  assert.match(h.text(), /Chi tiết bệnh cũ/);
});

test('Điều hướng ngoài sang thẩm định lại vô hiệu hóa lịch sử đang chờ', async (t) => {
  const detail = deferred();
  let detailSignal;
  const transport = makeTransport({
    get(url, options) {
      if (url === '/user-plants/user/7/plants') return { data: [plant(30), plant(20)] };
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      if (url === '/ai/history/42') { detailSignal = options.signal; return detail.promise; }
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'plantId=30', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.clickHistory();
  await h.runtime.act(() => h.runtime.navigate('plantId=30&view=re-evaluation'));
  assert.equal(h.reevaluation().props.selectedPlantId, '30');
  detail.resolve({ data: historyDetail });
  await h.runtime.flush();
  assert.equal(detailSignal.aborted, true);
  assert.equal(h.runtime.search.get('view'), 're-evaluation');
  assert.equal(h.reevaluation().props.currentDiagnosis, null);
});

test('Thay đổi danh tính setter router không được tải lại vườn', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', refreshRouterSetter: true });
  t.after(() => h.runtime.unmount());
  await h.mount();
  assert.equal(h.transport.calls.filter((call) => call.url.includes('/user-plants/')).length, 1);
  await h.drop(image('anh-lam-moi-router.jpg'));
  assert.equal(h.transport.calls.filter((call) => call.url.includes('/user-plants/')).length, 1);
});

test('Dịch vụ thử endpoint dự phòng và chỉ ném lỗi khi caller yêu cầu', async () => {
  const backendError = axiosError('Không thể tải vườn');
  let mode = 'fallback';
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') throw axiosError('Endpoint đầu tiên lỗi');
      if (url === '/user-plants/my-plants') {
        if (mode === 'fallback') return { data: [plant(30)] };
        throw backendError;
      }
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ transport });
  assert.equal((await h.service.getUserPlants(undefined, { throwOnError: true }))[0].id, 30);
  assert.deepEqual(transport.calls.map((call) => call.url), ['/user-plants/user/7/plants', '/user-plants/my-plants']);
  mode = 'failure';
  await assert.rejects(h.service.getUserPlants(undefined, { throwOnError: true }), (error) => error === backendError);
  const fallback = await h.service.getUserPlants();
  assert.equal(fallback.length, 0, 'Caller cũ vẫn nhận mảng rỗng khi lỗi');
  assert.deepEqual(transport.calls.map((call) => call.url), [
    '/user-plants/user/7/plants', '/user-plants/my-plants',
    '/user-plants/user/7/plants', '/user-plants/my-plants',
    '/user-plants/user/7/plants', '/user-plants/my-plants',
  ]);
});

test('Vườn rỗng từ endpoint theo user là kết quả thành công, không gọi endpoint dự phòng', async () => {
  const transport = makeTransport({ get(url) {
    if (url === '/user-plants/user/7/plants') return { data: [] };
    if (url === '/user-plants/my-plants') throw axiosError('Endpoint dự phòng không khả dụng');
    throw new Error(`GET không được giả lập: ${url}`);
  } });
  const h = await makeHarness({ transport });
  assert.equal((await h.service.getUserPlants(undefined, { throwOnError: true })).length, 0);
  assert.deepEqual(transport.calls.map((call) => call.url), ['/user-plants/user/7/plants']);
});

test('Dịch vụ phân biệt vườn rỗng thành công và dữ liệu sai định dạng', async () => {
  let data = [];
  const transport = makeTransport({ get(url) {
    if (url === '/user-plants/user/7/plants' || url === '/user-plants/my-plants') return { data };
    throw new Error(`GET không được giả lập: ${url}`);
  } });
  const h = await makeHarness({ transport });
  const empty = await h.service.getUserPlants(undefined, { throwOnError: true });
  assert.equal(empty.length, 0);
  data = { message: 'Không phải danh sách cây' };
  await assert.rejects(h.service.getUserPlants(undefined, { throwOnError: true }));
  assert.equal((await h.service.getUserPlants()).length, 0);
});

test('Chọn cây khác giữ đúng cây sau khi làm mới và gửi đúng plantId', async (t) => {
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') return { data: [plant(40), plant(30), plant(20)] };
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'plantId=40', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.drop(image('la-cay-20.jpg'));
  assert.equal(h.select().props.value, '0');
  await h.selectPlant(20);
  await h.refresh();
  assert.equal(h.select().props.value, '20');
  assert.equal(h.runtime.search.get('plantId'), '20');
  assert.match(h.text(), /la-cay-20\.jpg/);
  await h.click('Phân tích bệnh bằng AI');
  const posts = transport.calls.filter((call) => call.url === '/ai/diagnose');
  assert.equal(posts.length, 1);
  assert.equal(posts[0].body.get('plantId'), '20');
  assert.equal(posts[0].body.getAll('imageFiles')[0].name, 'la-cay-20.jpg');
});

test('Lỗi hai endpoint khi làm mới vườn giữ nguyên cây, ảnh và hiện lỗi backend', async (t) => {
  let refreshing = false;
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') {
        if (refreshing) throw axiosError('Endpoint đầu tiên lỗi');
        return { data: [plant(30), plant(20)] };
      }
      if (url === '/user-plants/my-plants') throw axiosError('Không thể làm mới vườn');
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'plantId=30', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.drop(image('anh-can-giu.jpg'));
  await h.selectPlant(30);
  assert.equal(h.select().props.value, '30');
  refreshing = true;
  await h.refresh();
  assert.deepEqual(transport.calls.filter((call) => call.url.includes('/user-plants/')).map((call) => call.url), [
    '/user-plants/user/7/plants', '/user-plants/user/7/plants', '/user-plants/my-plants',
  ]);
  assert.equal(h.select().props.value, '30');
  assert.match(h.text(), /anh-can-giu\.jpg/);
  assert.match(h.text(), /2 cây có sẵn/);
  assert.match(text(h.alert()), /Không thể làm mới vườn/);
});

test('Lỗi tải vườn ban đầu giữ lựa chọn cây chưa xác thực và không giả báo vườn trống', async (t) => {
  const garden = deferred();
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') return garden.promise;
      if (url === '/user-plants/my-plants') throw axiosError('Không thể tải vườn');
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'plantId=30', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  garden.reject(axiosError('Endpoint đầu tiên lỗi'));
  await h.runtime.flush();
  assert.match(text(h.alert()), /Không thể tải vườn/);
  assert.doesNotMatch(h.text(), /Bạn chưa thêm cây nào vào/);
  assert.doesNotMatch(h.text(), /0 cây có sẵn/);
  assert.doesNotMatch(h.text(), /Không chọn cây: chẩn đoán tự do/);
  assert.equal(h.select().props.value, '30');
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(transport.calls.filter((call) => call.url === '/ai/diagnose').length, 0);
});

test('Sau lỗi ban đầu có thể chọn chẩn đoán tự do với ảnh đã tải', async (t) => {
  const garden = deferred();
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') return garden.promise;
      if (url === '/user-plants/my-plants') throw axiosError('Không thể tải vườn');
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'plantId=30', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.drop(image('anh-tu-do.jpg'));
  garden.reject(axiosError('Endpoint đầu tiên lỗi'));
  await h.runtime.flush();
  assert.equal(h.select().props.value, '0');
  assert.equal(h.runtime.search.get('plantId'), '0');
  assert.equal(h.imageName(h.mainSrc()), 'anh-tu-do.jpg');
  await h.click('Phân tích bệnh bằng AI');
  const posts = transport.calls.filter((call) => call.url === '/ai/diagnose');
  assert.equal(posts.length, 1);
  assert.equal(posts[0].body.has('plantId'), false);
  assert.equal(posts[0].body.getAll('imageFiles')[0].name, 'anh-tu-do.jpg');
});

for (const picker of ['main', 'angle']) {
  test(`Quick không tự chẩn đoán khi picker ${picker} đã mở trước lúc vườn tải xong`, async (t) => {
    const garden = deferred();
    const transport = pendingGardenTransport(garden);
    const h = await makeHarness({ search: 'plantId=30&quick=true', transport });
    t.after(() => h.runtime.unmount());
    await h.mount();
    if (picker === 'main') await h.openPicker();
    else await h.openAngle(0);
    garden.resolve({ data: [plant(30, 'https://images.invalid/30.jpg')] });
    await h.runtime.flush();
    assert.equal(h.postBodies().length, 0, 'Không tự gửi ảnh hồ sơ khi người dùng đang chọn ảnh');
    await h.finishPicker(image('lua-chon-moi.jpg'));
    if (picker === 'main') {
      expectImages(h, 'lua-chon-moi.jpg', [null, null]);
      assert.equal(h.select().props.value, '0');
    } else {
      expectImages(h, 'https://images.invalid/30.jpg', ['lua-chon-moi.jpg', null]);
      assert.equal(h.select().props.value, '30');
    }
    assert.equal(h.runtime.search.get('quick'), null);
  });
}

for (const finish of ['chọn ảnh', 'hủy picker']) {
  test(`Quick không tự chạy sau khi ${finish} trước lúc vườn tải xong`, async (t) => {
    const garden = deferred();
    const h = await makeHarness({ search: 'plantId=30&quick=true', transport: pendingGardenTransport(garden) });
    t.after(() => h.runtime.unmount());
    await h.mount();
    await h.openAngle(0);
    if (finish === 'chọn ảnh') await h.finishPicker(image('goc-moi.jpg'));
    else await h.cancelPicker();
    garden.resolve({ data: [plant(30, 'https://images.invalid/30.jpg')] });
    await h.runtime.flush();
    assert.equal(h.postBodies().length, 0);
    assert.equal(h.runtime.search.get('quick'), null);
    if (finish === 'chọn ảnh') assert.equal(h.imageName(h.angleSrc(0)), 'goc-moi.jpg');
  });
}

test('Quick từ điều hướng ngoài không chạy nếu picker đang mở', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.openAngle(0);
  await h.runtime.act(() => h.runtime.navigate('plantId=30&quick=true'));
  assert.equal(h.postBodies().length, 0);
  assert.equal(h.runtime.search.get('quick'), null);
  await h.finishPicker(image('anh-tiep-tuc-chon.jpg'));
  assert.equal(h.imageName(h.angleSrc(0)), 'anh-tiep-tuc-chon.jpg');
});

test('Hủy picker bằng sự kiện cancel không chặn quick được yêu cầu sau đó', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.openAngle(0);
  await h.cancelPicker();
  await h.runtime.act(() => h.runtime.navigate('plantId=30&quick=true'));
  assert.equal(h.postBodies().length, 1);
  assert.equal(h.postBodies()[0].get('plantId'), '30');
});

test('Listener hủy picker được gỡ và gắn lại khi đổi màn', async (t) => {
  const h = await makeHarness({ search: 'plantId=30', transport: profileTransport() });
  t.after(() => h.runtime.unmount());
  await h.mount();
  const firstInput = h.runtime.fileInputNode;
  assert.equal(firstInput.listenerCount('cancel'), 1);
  await h.click('Thẩm định lại sau điều trị');
  assert.equal(firstInput.listenerCount('cancel'), 0);
  await h.click('Thẩm định bệnh bằng AI');
  const nextInput = h.runtime.fileInputNode;
  assert.notEqual(nextInput, firstInput);
  assert.equal(nextInput.listenerCount('cancel'), 1);
  await h.openAngle(0);
  await h.cancelPicker();
  await h.runtime.act(() => h.runtime.navigate('plantId=30&quick=true'));
  assert.equal(h.postBodies().length, 1);
  h.runtime.unmount();
  assert.equal(nextInput.listenerCount('cancel'), 0);
});

test('Quick chẩn đoán đúng cây trong URL đúng một lần qua service và multipart thật', async (t) => {
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') return { data: [plant(40, 'https://images.invalid/40.jpg'), plant(30, 'https://images.invalid/30.jpg')] };
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'plantId=30&quick=true', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  let posts = transport.calls.filter((call) => call.url === '/ai/diagnose');
  assert.equal(posts.length, 1);
  assert.equal(posts[0].body.get('plantId'), '30');
  assert.equal(posts[0].body.get('saveToProfile'), 'true');
  assert.equal(posts[0].body.getAll('imageFiles').length, 1);
  assert.equal(h.fetchCalls.length, 1);
  assert.equal(h.fetchCalls[0].url, 'https://images.invalid/30.jpg');
  assert.equal(h.runtime.search.get('quick'), null);
  await h.refresh();
  posts = transport.calls.filter((call) => call.url === '/ai/diagnose');
  assert.equal(posts.length, 1);
  assert.equal(h.select().props.value, '30');
  await h.click('Thẩm định lại sau điều trị →');
  assert.equal(h.reevaluation().props.selectedPlantId, '30');
  assert.equal(h.runtime.search.get('plantId'), '30');
});

test('Quick với cây không tồn tại không chẩn đoán cây mới nhất', async (t) => {
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') return { data: [plant(40, 'https://images.invalid/40.jpg'), plant(30, 'https://images.invalid/30.jpg')] };
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'plantId=999&quick=true', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  assert.equal(transport.calls.filter((call) => call.url === '/ai/diagnose').length, 0);
  assert.equal(h.fetchCalls.length, 0);
  assert.equal(h.select().props.value, '0');
  assert.match(text(h.alert()), /Không tìm thấy cây cần chẩn đoán/);
  assert.equal(h.runtime.search.get('quick'), null);
});

test('Quick thiếu plantId không chọn hoặc chẩn đoán cây mới nhất', async (t) => {
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') return { data: [plant(40, 'https://images.invalid/40.jpg'), plant(30, 'https://images.invalid/30.jpg')] };
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      throw new Error(`GET không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'quick=true', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  assert.equal(transport.calls.filter((call) => call.url === '/ai/diagnose').length, 0);
  assert.equal(h.fetchCalls.length, 0);
  assert.equal(h.select().props.value, '0');
  assert.match(text(h.alert()), /Không tìm thấy cây cần chẩn đoán/);
  assert.equal(h.runtime.search.get('quick'), null);
});

test('Quick không lặp yêu cầu khi POST cũ vẫn chưa hoàn thành và vườn làm mới', async (t) => {
  const request = deferred();
  const transport = makeTransport({
    get(url) {
      if (url === '/user-plants/user/7/plants') return { data: [plant(40, 'https://images.invalid/40.jpg'), plant(30, 'https://images.invalid/30.jpg')] };
      if (url === '/ai/history') return { data: { content: history, totalElements: history.length } };
      throw new Error(`GET không được giả lập: ${url}`);
    },
    post(url) {
      if (url === '/ai/diagnose') return request.promise;
      throw new Error(`POST không được giả lập: ${url}`);
    },
  });
  const h = await makeHarness({ search: 'plantId=30&quick=true', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  assert.equal(transport.calls.filter((call) => call.url === '/ai/diagnose').length, 1);
  await h.refresh();
  assert.equal(transport.calls.filter((call) => call.url === '/ai/diagnose').length, 1);
  request.resolve({ data: completed });
  await h.runtime.flush();
  assert.equal(transport.calls.filter((call) => call.url === '/ai/diagnose').length, 1);
  assert.equal(h.select().props.value, '30');
});

test('Lỗi HTTP khi chẩn đoán hiển thị message của backend bằng role alert', async (t) => {
  const transport = makeTransport({ post: () => { throw axiosError('Ảnh không thuộc cây được chọn'); } });
  const h = await makeHarness({ search: 'plantId=30', transport });
  t.after(() => h.runtime.unmount());
  await h.mount();
  await h.drop(image('anh-loi.jpg'));
  await h.selectPlant(30);
  await h.click('Phân tích bệnh bằng AI');
  assert.equal(transport.calls.filter((call) => call.url === '/ai/diagnose').length, 1);
  assert.match(text(h.alert()), /Ảnh không thuộc cây được chọn/);
  assert.doesNotMatch(text(h.alert()), /Request failed/);
});
