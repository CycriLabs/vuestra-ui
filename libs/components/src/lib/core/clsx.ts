export function clsx(...args: unknown[]) {
  let i = 0;
  let tmp;
  let str = '';
  const len = args.length;
  for (; i < len; i++) {
    if ((tmp = args[i])) {
      if (typeof tmp === 'string') {
        str += (str && ' ') + tmp;
      }
    }
  }
  return str;
}
