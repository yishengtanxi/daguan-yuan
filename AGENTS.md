<!-- RDFZ lesson integration -->
# 大观园接入说明

本次保留 shared 静态模式，schoolData=true、bridge=false、useRuntime=false。使用已提交的完整根目录 index.html，不执行 React 工程构建，不修改或截断大型成品。

实际发布入口为 lesson.html。入口读取同目录的完整 index.html，在内嵌文档的 head 中设置指向 honglou/public/ 的资源基址，让原有旧宅预览 assets/<名称>_pre.webp 引用找到实际图片。其余图片、样式、脚本及全文底本已内嵌。lesson.html 通过自身模块 URL 解析路径，不依赖挂载根是否带尾斜杠，也保留教师挂载前缀。只发布 recipe 列出的资源，不发布源码、配置和说明文件。

原页面的院落、判词、全文查看和返回操作都在当前文档内完成，没有独立子页导航。反馈导出使用本地 Blob。解锁、错题、落泪次数和反馈继续保存在浏览器 localStorage，不上传，不宣称已同步，也不新增账号、教师页面或结果页面。

## 预留主动登录入口

lesson-identity.js 随站点发布，当前教学流程没有身份业务，因此不在启动时加载。未来业务可以从 lesson.html 同目录显式导入：

```js
import { requestLogin, getStudent, confirmIdentity, identityReady }
  from './lesson-identity.js';
await identityReady;
// 仅放在未来需要身份的用户主动操作处理器中：
const student = await confirmIdentity();
if (!student) {
  requestLogin();
  return; // 停止本次操作；用户确认身份后自行继续
}
```

getStudent() 读取当前已确认身份；confirmIdentity() 从模块所在课件挂载根的 _identity 重新确认。模块先监听宿主快照，再开始读取；验证消息来源与同源条件，按身份字段值去重，在切换或退出时取消旧请求、清空缓存并重读。不会自动弹出登录框或刷新页面。未来业务应监听 lesson:identity-cleared 清除自己的旧身份数据，并监听 lesson:identity-confirmed 更新状态；异步业务同样需要取消或丢弃旧身份响应。身份失败或关闭登录框不得阻止匿名教学。

当前 lesson.html 中的内嵌文档没有身份调用点。未来增加身份业务时应在外层课件窗口调用该模块，再显式向内嵌教学组件注入能力，避免把主动登录事件派发到内部展示 iframe。模型示例和登录模块均不改变当前教学行为。

未来新增按身份提交、读取个人记录或教师操作时，必须新增受宿主支持的服务端桥接，由每次请求的 context.student/context.teacher 校验权限，使用确认后的 context.dataScope.dataRoot 保存数据；不能相信浏览器身份或自动认领旧本机记录。

## 预留模型函数

integration/model-example.cjs 导出 completeLessonModel(runtimeServices, messages, options)，当前静态流程不调用，也不发布该文件。未来启用时需改为 service 配方，将官方 rdfz-runtime/server.cjs 打包进实际发布的服务入口，并在 startLessonApplication 的有效业务请求内调用：

```js
const content = await completeLessonModel(runtimeServices,
  [{ role: 'user', content: '请解释这段判词。' }],
  { maxTokens: 800, timeoutMs: 30000, signal: request.signal });
```

函数读取平台结果的 content，不配置供应商密钥或模型名，不复用已结束请求的 runtimeServices。当前没有模型请求或服务端业务。

本次只读检查了成品的内嵌脚本、静态及动态资源引用、本机存储、页内导航和仓库构建配置。未执行仓库脚本、安装依赖、构建或浏览器测试。
