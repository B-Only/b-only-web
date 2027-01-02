import type { ChangeEvent, SyntheticEvent } from 'react'
import { cleanCode, CODE_LENGTH, findCode } from '@/features/group/inviteCode'
import { cn } from '@/shared/lib/cn'

export interface InviteCodeInputProps {
  value: string
  /** true: 칸 테두리를 빨갛게 */
  isInvalid?: boolean
  onChange: (code: string) => void
  /** 붙여넣은 글에 코드가 없을 때 */
  onPasteFail: () => void
}

/** 초대 코드 6칸. 투명한 입력칸 하나를 6칸 위에 겹친 구조 */
export function InviteCodeInput({
  value,
  isInvalid = false,
  onChange,
  onPasteFail,
}: InviteCodeInputProps) {
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const text = e.target.value
    // 한 번에 2자 이상 늘면 붙여넣기
    if (text.length <= value.length + 1) {
      onChange(cleanCode(text))
      return
    }
    const pasted = text.startsWith(value) ? text.slice(value.length) : text
    const code = findCode(pasted)
    if (code) onChange(code)
    else onPasteFail()
  }

  // 커서는 항상 맨 뒤
  const moveCursorToEnd = (e: SyntheticEvent<HTMLInputElement>) => {
    const { selectionStart, value: text } = e.currentTarget
    if (selectionStart !== text.length) e.currentTarget.setSelectionRange(text.length, text.length)
  }

  return (
    <div className="group relative">
      <div aria-hidden className="grid grid-cols-6 gap-2">
        {Array.from({ length: CODE_LENGTH }, (_, index) => (
          <span
            key={index}
            className={cn(
              'rounded-button bg-bg-sub text-title-1 flex h-14 items-center justify-center border',
              index === value.length && 'group-focus-within:bg-gray-200',
              isInvalid ? 'border-danger' : 'border-transparent',
            )}
          >
            {value[index]}
            {index === value.length && (
              <span className="bg-blue-normal hidden h-6 w-0.5 animate-pulse group-focus-within:block" />
            )}
          </span>
        ))}
      </div>
      <input
        // 들어오자마자 키보드 표시
        autoFocus
        aria-label="초대 코드 6자리"
        aria-invalid={isInvalid}
        autoCapitalize="characters"
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        value={value}
        onChange={handleChange}
        onSelect={moveCursorToEnd}
        className="absolute inset-0 size-full opacity-0"
      />
    </div>
  )
}
