/** Page anchors, site paths, web and mail links pass; anything else (like javascript:) becomes "#". */
export function safeHref(href: string) {
  return /^(#[\w-]*|\/[^\s]*|https?:\/\/[^\s]+|mailto:[^\s]+)$/.test(href.trim()) ? href.trim() : "#";
}
