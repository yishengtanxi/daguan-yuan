'use strict';
// 仅供未来服务端请求使用，不发布到静态站点。
async function completeLessonModel(runtimeServices, messages, options = {}) {
  const result = await runtimeServices.chatCompletion({
    messages,
    maxTokens: options.maxTokens,
    timeoutMs: options.timeoutMs,
    signal: options.signal
  });
  return result.content;
}
module.exports = { completeLessonModel };
