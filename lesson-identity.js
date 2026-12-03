// 供未来身份业务显式导入；当前匿名教学入口不加载、不调用。
const root = new URL('./', import.meta.url);
let student = null;
let revision = 0;
let snapshotKey;
let controller;
export function getStudent() { return student; }
export function requestLogin() {
  if (!window.frameElement) return false;
  window.frameElement.dispatchEvent(new CustomEvent('rdfz:lesson-identity'));
  return true;
}
export async function confirmIdentity() {
  const current = ++revision;
  controller?.abort();
  controller = new AbortController();
  student = null;
  try {
    const response = await fetch(new URL('_identity', root), {
      credentials: 'same-origin', cache: 'no-store', signal: controller.signal
    });
    if (!response.ok) throw new Error('identity_unavailable');
    const value = await response.json();
    if (current !== revision) return student;
    student = value?.student ?? null;
    return student;
  } catch (error) {
    if (current !== revision || error.name === 'AbortError') return student;
    throw error;
  }
}
function stable(value) {
  if (Array.isArray(value)) return value.map(stable);
  if (value && typeof value === 'object') return Object.fromEntries(
    Object.keys(value).sort().map(key => [key, stable(value[key])])
  );
  return value;
}
window.addEventListener('message', event => {
  if (event.source !== window.parent || event.origin !== location.origin ||
      event.data?.type !== 'rdfz:lesson-identity-changed') return;
  const key = JSON.stringify(stable(event.data.student ?? null));
  if (key === snapshotKey) return;
  snapshotKey = key;
  ++revision;
  controller?.abort();
  student = null;
  window.dispatchEvent(new CustomEvent('lesson:identity-cleared'));
  void confirmIdentity().then(value => {
    window.dispatchEvent(new CustomEvent('lesson:identity-confirmed', {detail:value}));
  }).catch(() => {});
});
// 监听先于首次异步读取；身份读取不影响页面初始化。
export const identityReady = confirmIdentity().catch(() => null);
