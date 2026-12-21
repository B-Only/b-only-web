/** className 을 조건부로 합쳐요. cn('a', isOn && 'b') → 'a b' */
export const cn = (...classes: Array<string | false | null | undefined>) =>
  classes.filter(Boolean).join(' ')
