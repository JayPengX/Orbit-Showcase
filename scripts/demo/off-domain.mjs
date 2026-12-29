// The kit's domain.mjs as the demos take it (build.mjs): its page counts as off the
// domain, wherever the showcase is served, so a demo reaches the proxy at the address its
// answers were recorded from. Whatever `homes` is given after the host is dropped with it.
// (Each hour's demos failed 12-23 to 12-30, unseen, once the kit gave it the path too:
// tests/demo-off-domain.test.mjs reads the kit as it is now.)
export function offDomain(src) {
  const off = src.replace(/^const here = homes\(DOMAIN, globalThis\.location\?\.hostname\b.*\);$/m, "const here = homes(DOMAIN, 'demo.invalid');");
  if (off === src) throw new Error('kit/domain.mjs changed: the demos need its `here` taken off the domain');
  return off;
}
