// 입력칸 하나 (이름과 상태 메시지 같이)
import { useId, useState } from 'react'
import { countChars } from '@/features/auth/profileText'
import { cn } from '@/shared/lib/cn'

export interface ProfileFieldProps {
  label: string
  /** 라벨 옆 작은 글씨 */
  hint: string
  placeholder: string
  value: string
  max: number
  /** 최대 글자 수를 넘게 쓰려고 할 때 안내 */
  limitMessage: string
  /** 입력 중 못 쓰는 글자 제거 */
  clean: (text: string) => string
  /** 입력이 끝났을 때 정리 */
  finish: (text: string) => string
  onChange: (value: string) => void
}

/** 프로필 입력칸. 글자 수 표시 */
export function ProfileField({
  label,
  hint,
  placeholder,
  value,
  max,
  limitMessage,
  clean,
  finish,
  onChange,
}: ProfileFieldProps) {
  const id = useId()
  /** 최대 글자 수를 넘게 쓰려고 한 상태. 지우면 해제 */
  const [isOver, setIsOver] = useState(false)

  const handleText = (text: string, isComposing: boolean) => {
    setIsOver(countChars(text) > max)
    // 한글 조합 중에는 그대로 두고, 조합이 끝나면 정리
    onChange(isComposing ? text : clean(text))
  }

  return (
    <div>
      <label htmlFor={id} className="text-body-3 font-semibold">
        {label} <span className="text-text-tertiary font-normal">{hint}</span>
      </label>
      <div
        className={cn(
          'rounded-button bg-bg-sub mt-2 flex h-13 items-center gap-2 px-4',
          isOver ? 'outline-danger outline' : 'focus-within:outline-primary focus-within:outline',
        )}
      >
        <input
          id={id}
          type="text"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          aria-describedby={isOver ? `${id}-limit` : undefined}
          onChange={(e) => handleText(e.target.value, (e.nativeEvent as InputEvent).isComposing)}
          onCompositionEnd={(e) => handleText(e.currentTarget.value, false)}
          onBlur={() => onChange(finish(value))}
          className="text-body-1 placeholder:text-text-tertiary h-full min-w-0 flex-1 bg-transparent outline-none"
        />
        <span
          className={cn('text-caption-1 shrink-0', isOver ? 'text-danger' : 'text-text-tertiary')}
        >
          {Math.min(countChars(value), max)}/{max}
        </span>
      </div>
      {isOver && (
        <p id={`${id}-limit`} role="alert" className="text-caption-1 text-danger mt-1.5">
          {limitMessage}
        </p>
      )}
    </div>
  )
}
