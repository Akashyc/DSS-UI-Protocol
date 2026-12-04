/** 探索鲸影署名，只装饰展示适配器自己创建的节点；不把名字或头像写进样式表。 */
export const whaleIdentityStyles = `
.dss-whale-identity {
  display: flex;
  align-items: center;
  gap: 8px;
  inline-size: fit-content;
  max-inline-size: 100%;
  min-inline-size: 0;
  margin-block-end: 6px;
  color: var(--dsw-alias-label-secondary, currentColor);
  font-size: 14px;
  line-height: 1.4;
  pointer-events: none;
}
.dss-whale-identity--user {
  flex-direction: row-reverse;
  margin-left: auto;
}
.dss-whale-identity--assistant {
  margin-right: auto;
}
.dss-whale-identity--account {
  flex: 0 1 auto;
  gap: 6px;
  max-inline-size: 55%;
  margin-block-end: 0;
  margin-inline-start: auto;
  padding-inline-start: 8px;
  border-inline-start: 1px solid var(--dsw-alias-border-l2, currentColor);
}
.dss-whale-identity > img {
  flex: none;
  inline-size: 32px;
  block-size: 32px;
  border-radius: 20%;
  object-fit: cover;
}
.dss-whale-identity--account > img {
  inline-size: 20px;
  block-size: 20px;
  border-radius: 4px;
}
.dss-whale-identity > bdi {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.dss-whale-identity[hidden], .dss-whale-identity > img[hidden] {
  display: none;
}`
