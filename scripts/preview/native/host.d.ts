/// <reference types="@deepseek-ai/dsh-client-ui-primitives/src/client/css-modules.d.ts" />

/** 业务视图的完整类型依赖宿主注册的插槽。导出名由构建器核对，示例只提供该视图消费的属性。 */
declare module '#preview/host/*' {
  const View: import('react').ComponentType<Record<string, unknown>>
  export default View
}
