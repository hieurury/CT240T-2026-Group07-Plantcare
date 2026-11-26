import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createDiagnosisSession,
  createDiagnosisSnapshot,
  createLatestRequest,
  diagnosisSessionReducer as reduce,
  getDiagnosisImages,
  getDiagnosisMainImage,
  resolveDiagnosisFiles,
} from '../src/components/garden/ai/diagnosisSession.ts';
import { buildDiagnosisFormData } from '../src/services/diagnosisRequest.ts';

const file = (name) => new File([name], name, { type: 'image/jpeg' });
const upload = (name) => ({ file: file(name), previewUrl: `blob:${name}`, name, source: 'upload', sizeText: '1 MB' });
const profile = (name) => ({ file: null, previewUrl: `https://images.invalid/${name}.jpg`, name: `${name}.jpg`, source: 'plant', sizeText: 'Ảnh hồ sơ cây' });
const garden = (state, plantIds = [30, 20, 10]) => reduce(state, { type: 'garden-loaded', plantIds });
const select = (state, plantId) => reduce(state, { type: 'select-plant', plantId });
const main = (state, ...images) => reduce(state, { type: 'upload-main', images });
const angles = (state, startSlot, ...images) => reduce(state, { type: 'upload', startSlot, images });
const names = (state, profileImage = null) => getDiagnosisImages(state, profileImage).map((image) => image.name);
const deferred = () => {
  let resolve;
  const promise = new Promise((done) => { resolve = done; });
  return { promise, resolve };
};

test('default plant is selected once, not on reordered/newest-first garden refresh', () => {
  let state = garden(createDiagnosisSession(null));
  assert.equal(state.plantId, '30');
  assert.equal(state.mainImage, null);
  assert.equal(state.profileFallbackAllowed, true);
  assert.deepEqual(state.uploads, [null, null]);
  state = select(state, 10);
  state = garden(state, [40, 30, 20, 10]);
  assert.equal(state.plantId, '10');
  assert.equal(garden(select(state, 0), [50, 40, 30, 20, 10]).plantId, '0');
});

test('late initial garden fetch respects a manual selection including Không liên kết', () => {
  for (const plantId of [10, '0']) {
    let state = select(createDiagnosisSession('30'), plantId);
    state = garden(state);
    state = reduce(state, { type: 'navigate', plantId: '30' }); // Old URL, not new navigation.
    assert.equal(state.plantId, String(plantId));
  }
});

test('a pending angle picker and a main upload survive a late initial garden response', () => {
  let picking = createDiagnosisSession(null);
  picking = reduce(picking, { type: 'activate-slot', slot: 1 });
  const pickerRevision = picking.revision;
  picking = garden(picking);
  assert.equal(picking.plantId, '0');
  assert.equal(picking.revision, pickerRevision);
  picking = angles(picking, 1, upload('picker.jpg'));
  assert.equal(picking.uploads[1].name, 'picker.jpg');
  assert.equal(picking.mainImage, null);

  let dropped = main(createDiagnosisSession(null), upload('drop.jpg'));
  const before = dropped.revision;
  dropped = garden(dropped);
  assert.equal(dropped.plantId, '0');
  assert.equal(dropped.revision, before);
  assert.equal(dropped.mainImage.name, 'drop.jpg');
});

test('old URL and unrelated query changes cannot replay a selection after garden status updates', () => {
  let state = garden(createDiagnosisSession('30'));
  state = select(state, 20);
  state = angles(state, 0, upload('new.jpg'));
  state = garden(state); // healthStatus update/new array
  const before = state;
  state = reduce(state, { type: 'navigate', plantId: '30' }); // view/quick/history changed, plantId did not
  assert.equal(state, before);
  assert.equal(state.plantId, '20');
  assert.equal(state.uploads[0].name, 'new.jpg');
});

test('real URL navigation clears prior main and angles, errors and report; stale results are ignored', () => {
  let state = main(garden(createDiagnosisSession('30')), upload('a.jpg'), upload('b.jpg'), upload('c.jpg'));
  state = select(state, 30); // Explicitly link the uploaded files.
  const oldRevision = state.revision;
  state = reduce(state, { type: 'result', revision: oldRevision, result: { plantId: 30, historyId: 1 } });
  state = reduce(state, { type: 'error', message: 'Old error' });
  state = reduce(state, { type: 'navigate', plantId: '20' });
  assert.equal(state.plantId, '20');
  assert.equal(state.mainImage, null);
  assert.deepEqual(state.uploads, [null, null]);
  assert.equal(state.result, null);
  assert.equal(state.referenceImage, null);
  assert.equal(state.error, null);
  assert.equal(state.revision, oldRevision + 1);
  const afterNavigation = state;
  assert.equal(reduce(state, { type: 'result', revision: oldRevision, result: { plantId: 30 } }), afterNavigation);
  assert.equal(reduce(state, { type: 'error', revision: oldRevision, message: 'Stale rejection' }), afterNavigation);
  assert.equal(reduce(state, { type: 'navigate', plantId: '0' }).plantId, '0');
  assert.equal(reduce(state, { type: 'navigate', plantId: null }).plantId, '0');
});

test('switching between linked plants or to free clears prior main, angles, reference and report', () => {
  for (const target of [20, 0]) {
    let state = garden(createDiagnosisSession('30'));
    state = reduce(state, { type: 'history', plantId: '30', result: { plantId: 30, historyId: 1 }, image: profile('old') });
    state = angles(state, 1, upload('old-angle.jpg'));
    state = select(state, target);
    assert.equal(state.mainImage, null);
    assert.deepEqual(state.uploads, [null, null]);
    assert.equal(state.referenceImage, null);
    assert.equal(state.result, null);
    assert.equal(getDiagnosisMainImage(state, null), null);
  }
});

test('selecting a plant from free keeps uploaded main and angles, but not an old report', () => {
  const photos = [upload('main.jpg'), upload('front.jpg'), upload('back.jpg')];
  let state = main(garden(createDiagnosisSession('30')), ...photos);
  assert.equal(state.plantId, '0');
  state = reduce(state, { type: 'result', revision: state.revision, result: { historyId: 7 } });
  state = select(state, 20);
  assert.equal(state.plantId, '20');
  assert.equal(state.mainImage, photos[0]);
  assert.deepEqual(state.uploads, [photos[1], photos[2]]);
  assert.deepEqual(names(state, profile('new-plant')), photos.map((image) => image.name));
  assert.equal(state.result, null);
  const snapshot = createDiagnosisSnapshot(state, profile('new-plant'), 'Cây 20');
  assert.equal(snapshot.plantId, 20);
  assert.deepEqual(snapshot.images.map((image) => image.file), photos.map((image) => image.file));
});

test('selecting a plant from free preserves only actual uploads, not a history/profile reference', () => {
  for (const oldImage of [{ ...profile('history'), source: 'history' }, profile('old-profile')]) {
    let state = reduce(garden(createDiagnosisSession('0')), {
      type: 'history', plantId: '0', result: { historyId: 8 }, image: oldImage,
    });
    const angle = upload('real-angle.jpg');
    state = angles(state, 1, angle);
    state = select(state, 20);
    assert.equal(state.plantId, '20');
    assert.equal(state.mainImage, null);
    assert.equal(state.referenceImage, null);
    assert.equal(state.result, null);
    assert.deepEqual(state.uploads, [null, angle]);
    assert.deepEqual(names(state), ['real-angle.jpg']);
  }
});

test('unknown/deleted URL target becomes unlinked, never the newest plant', () => {
  assert.equal(garden(createDiagnosisSession('999')).plantId, '0');
  const deleted = garden(select(garden(createDiagnosisSession(null)), 10), [40, 30]);
  assert.equal(deleted.plantId, '0');
  assert.equal(garden(deleted).plantId, '0');
});

test('real navigation after the garden loaded validates the new target without selecting another plant', () => {
  let state = garden(createDiagnosisSession('30'));
  state = reduce(state, { type: 'navigate', plantId: '999', availablePlantIds: [30, 20, 10] });
  assert.equal(state.plantId, '0');
  state = reduce(state, { type: 'navigate', plantId: '20', availablePlantIds: [30, 20, 10] });
  assert.equal(state.plantId, '20');
});

test('new main upload unlinks the plant, clears old angles and uses the next two files as angles', () => {
  const oldProfile = profile('old-plant');
  let state = garden(createDiagnosisSession('30'));
  state = reduce(state, { type: 'use-profile', image: oldProfile });
  state = angles(state, 0, upload('old-front.jpg'), upload('old-back.jpg'));
  state = reduce(state, { type: 'result', revision: state.revision, result: { plantId: 30, historyId: 1 } });
  state = reduce(state, { type: 'error', message: 'Old error' });
  const revision = state.revision;
  const photos = [upload('new-main.jpg'), upload('new-front.jpg'), upload('new-back.jpg')];
  state = main(state, ...photos);
  assert.equal(state.plantId, '0');
  assert.equal(state.selectionInitialized, true);
  assert.equal(state.mainImage, photos[0]);
  assert.deepEqual(state.uploads, [photos[1], photos[2]]);
  assert.equal(state.result, null);
  assert.equal(state.referenceImage, null);
  assert.equal(state.error, null);
  assert.equal(state.revision, revision + 1);
  assert.equal(getDiagnosisMainImage(state, oldProfile), photos[0]);
  assert.deepEqual(names(state, oldProfile), photos.map((image) => image.name));
});

test('angle upload/replacement/removal keeps main and linked plant while invalidating the result', () => {
  const image = profile('cam-sanh');
  let state = reduce(garden(createDiagnosisSession('30')), { type: 'use-profile', image });
  const first = upload('front.jpg');
  const second = upload('back.jpg');
  state = angles(state, 0, first, second);
  state = reduce(state, { type: 'result', revision: state.revision, result: { plantId: 30, historyId: 5 } });
  const replacement = upload('replacement.jpg');
  state = angles(state, 1, replacement);
  assert.equal(state.plantId, '30');
  assert.equal(getDiagnosisMainImage(state, image), image);
  assert.equal(state.result, null);
  assert.deepEqual(names(state, image), ['cam-sanh.jpg', 'front.jpg', 'replacement.jpg']);
  state = reduce(state, { type: 'clear-slot', slot: 0 });
  assert.equal(state.plantId, '30');
  assert.equal(getDiagnosisMainImage(state, image), image);
  assert.deepEqual(names(state, image), ['cam-sanh.jpg', 'replacement.jpg']);
});

test('explicit profile reuse replaces the main image only, never an unrelated angle or plant', () => {
  const photos = [upload('old-main.jpg'), upload('front.jpg'), upload('back.jpg')];
  let state = select(main(createDiagnosisSession('0'), ...photos), 30);
  const image = profile('cam-sanh');
  state = reduce(state, { type: 'use-profile', image });
  assert.equal(state.plantId, '30');
  assert.equal(state.mainImage, image);
  assert.deepEqual(state.uploads, [photos[1], photos[2]]);
  assert.deepEqual(names(state, image), ['cam-sanh.jpg', 'front.jpg', 'back.jpg']);
});

test('getDiagnosisImages returns main first then occupied angle slots, or angle-only images', () => {
  const photos = [upload('main.jpg'), upload('front.jpg'), upload('back.jpg')];
  for (let count = 1; count <= 3; count++) {
    const state = main(createDiagnosisSession('0'), ...photos.slice(0, count));
    assert.deepEqual(getDiagnosisImages(state, null), photos.slice(0, count));
    assert.deepEqual(createDiagnosisSnapshot(state, null).images.map((image) => image.file), photos.slice(0, count).map((image) => image.file));
  }
  const angleOnly = angles(createDiagnosisSession('0'), 1, photos[1]);
  assert.equal(getDiagnosisMainImage(angleOnly, null), null);
  assert.equal(createDiagnosisSnapshot(angleOnly, null).images[0].file, photos[1].file);
});

test('over-limit main/angle selection is rejected atomically, but replacing an occupied angle is allowed', () => {
  const photos = [upload('main.jpg'), upload('front.jpg'), upload('back.jpg')];
  let state = main(createDiagnosisSession('0'), ...photos);
  const previous = state;
  state = angles(state, 1, upload('overflow1.jpg'), upload('overflow2.jpg'));
  assert.equal(state.mainImage, previous.mainImage);
  assert.deepEqual(state.uploads, previous.uploads);
  assert.match(state.error, /tối đa 3 ảnh/);
  state = angles(state, 1, upload('replacement.jpg'));
  assert.deepEqual(names(state), ['main.jpg', 'front.jpg', 'replacement.jpg']);
  const beforeMainOverflow = state;
  state = main(state, upload('a.jpg'), upload('b.jpg'), upload('c.jpg'), upload('d.jpg'));
  assert.equal(state.plantId, beforeMainOverflow.plantId);
  assert.equal(state.mainImage, beforeMainOverflow.mainImage);
  assert.deepEqual(state.uploads, beforeMainOverflow.uploads);
  assert.match(state.error, /tối đa 3 ảnh/);
  const beforeSlotOverflow = state;
  state = angles(state, 1, upload('overflow1.jpg'), upload('overflow2.jpg'));
  assert.deepEqual(state.uploads, beforeSlotOverflow.uploads);
  assert.match(state.error, /tối đa 3 ảnh/);
});

test('profile fallback is pinned for a request/report and remains main when an angle changes', () => {
  let state = garden(createDiagnosisSession('30'));
  const original = profile('original');
  assert.equal(getDiagnosisMainImage(state, original), original);
  assert.equal(getDiagnosisImages(state, original)[0], original);
  const snapshot = createDiagnosisSnapshot(state, original, 'Cam sành');
  state = reduce(state, { type: 'start', image: snapshot.images[0] });
  state = reduce(state, { type: 'result', revision: snapshot.revision, result: { plantId: 30 } });
  assert.equal(getDiagnosisMainImage(state, profile('updated')).previewUrl, original.previewUrl);
  state = angles(state, 1, upload('new-leaf.jpg'));
  assert.equal(state.result, null);
  assert.equal(getDiagnosisMainImage(state, profile('updated')).previewUrl, original.previewUrl);
  assert.deepEqual(names(state, profile('updated')), ['original.jpg', 'new-leaf.jpg']);
});

test('history image and report load atomically; history without a photo cannot borrow a profile, even after an angle', () => {
  let state = main(garden(createDiagnosisSession('30')), upload('old.jpg'));
  state = reduce(state, { type: 'history', plantId: '20', result: { plantId: 20, historyId: 8 }, image: { ...profile('history-20'), source: 'history' } });
  assert.equal(state.plantId, '20');
  assert.equal(state.result.historyId, 8);
  assert.deepEqual(state.uploads, [null, null]);
  assert.equal(getDiagnosisMainImage(state, profile('other')).source, 'history');
  state = reduce(state, { type: 'navigate', plantId: '20' }); // URL synchronized after loading history
  assert.equal(state.result.historyId, 8);
  state = reduce(state, { type: 'history', plantId: '0', result: { historyId: 9 }, image: null });
  assert.equal(state.profileFallbackAllowed, false);
  assert.equal(getDiagnosisMainImage(state, profile('other')), null);
  assert.deepEqual(getDiagnosisImages(state, profile('other')), []);
  state = angles(state, 1, upload('new-angle.jpg'));
  assert.equal(getDiagnosisMainImage(state, profile('other')), null);
  assert.deepEqual(names(state, profile('other')), ['new-angle.jpg']);
});

test('snapshot stays bound to the original plant and exact files across later edits', async () => {
  let state = select(main(garden(createDiagnosisSession('30')), upload('front.jpg'), upload('back.jpg')), 30);
  const snapshot = createDiagnosisSnapshot(state, profile('cam-sanh'), 'Cam sành');
  state = select(state, 20);
  assert.equal(snapshot.plantId, 30);
  assert.equal(snapshot.plantName, 'Cam sành');
  assert.equal(state.plantId, '20');
  assert.ok(Object.isFrozen(snapshot));
  assert.ok(Object.isFrozen(snapshot.images));
  const files = await resolveDiagnosisFiles(snapshot, new AbortController().signal, async () => { throw new Error('Uploads must not fetch a profile'); });
  assert.deepEqual(files.map((image) => image.name), ['front.jpg', 'back.jpg']);
});

test('late profile response is aborted/ignored after navigation and never becomes the new plant file', async () => {
  let state = garden(createDiagnosisSession('30'));
  const scope = createLatestRequest();
  const first = scope.begin();
  const response = deferred();
  let receivedSignal;
  const snapshot = createDiagnosisSnapshot(state, profile('old-plant'), 'Old plant');
  const resolving = resolveDiagnosisFiles(snapshot, first.signal, async (_url, options) => {
    receivedSignal = options.signal;
    return response.promise; // Deliberately simulate a transport that ignores abort.
  });
  state = select(state, 20);
  scope.invalidate();
  response.resolve(new Response(new Blob(['old photo'], { type: 'image/jpeg' })));
  await assert.rejects(resolving, { name: 'AbortError' });
  assert.equal(receivedSignal.aborted, true);
  assert.equal(first.isCurrent(), false);
  assert.equal(state.plantId, '20');
  assert.equal(state.mainImage, null);
  assert.equal(state.uploads[0], null);
  assert.equal(state.result, null);
});

test('latest-only request guard rejects stale diagnosis/history/error/finally and overlapping garden fetches', async () => {
  const scope = createLatestRequest();
  const first = scope.begin();
  const second = scope.begin();
  assert.equal(first.signal.aborted, true);
  assert.equal(first.isCurrent(), false);
  assert.equal(second.isCurrent(), true);
  const writes = [];
  if (first.isCurrent()) writes.push('old diagnosis/history/error/unlock');
  if (second.isCurrent()) writes.push('new garden/result');
  scope.invalidate(); // Also used on unmount.
  if (second.isCurrent()) writes.push('late update');
  assert.deepEqual(writes, ['new garden/result']);
});

test('unavailable/non-image profile responses surface errors instead of silently using an old file', async () => {
  const snapshot = createDiagnosisSnapshot(createDiagnosisSession('30'), profile('missing'));
  const signal = new AbortController().signal;
  await assert.rejects(resolveDiagnosisFiles(snapshot, signal, async () => new Response('missing', { status: 404 })), /Không thể nạp ảnh/);
  await assert.rejects(resolveDiagnosisFiles(snapshot, signal, async () => new Response('error', { headers: { 'content-type': 'text/html' } })), /không còn khả dụng/);
});

test('multipart contains all 1–3 images once, the snapshot plantId and save flag', () => {
  for (let count = 1; count <= 3; count++) {
    const files = ['a.jpg', 'b.jpg', 'c.jpg'].slice(0, count).map(file);
    const form = buildDiagnosisFormData(files, 20, true);
    assert.deepEqual(form.getAll('imageFiles').map((image) => image.name), files.map((image) => image.name));
    assert.equal(form.has('imageFile'), false);
    assert.equal(form.get('plantId'), '20');
    assert.equal(form.get('saveToProfile'), 'true');
  }
  const free = buildDiagnosisFormData(file('free.jpg'));
  assert.equal(free.has('plantId'), false);
  assert.equal(free.has('saveToProfile'), false);
});

test('multipart rejects empty/over-limit/invalid selections instead of truncating images', () => {
  assert.throws(() => buildDiagnosisFormData([]), /từ 1 đến 3 ảnh/);
  assert.throws(() => buildDiagnosisFormData([file('a'), file('b'), file('c'), file('d')]), /từ 1 đến 3 ảnh/);
  assert.throws(() => buildDiagnosisFormData(new File([], 'empty.jpg')), /không rỗng/);
  assert.throws(() => buildDiagnosisFormData(file('a'), 0), /không hợp lệ/);
});
