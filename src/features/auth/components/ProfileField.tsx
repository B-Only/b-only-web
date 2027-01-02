// 입력칸 하나 (이름과 상태 메시지 같이)
import { useId } from 'react'
import { countChars } from '@/features/auth/profileText'

export interface ProfileFieldProps {
  label: string
  /** 라벨 옆 작은 글씨 */
  hint: string
  placeholder: string
  value: string
  max: number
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
  clean,
  finish,
  onChange,
}: ProfileFieldProps) {
  const id = useId()

  return (
    <div>
      <label htmlFor={id} className="text-body-3 font-semibold">
        {label} <span className="text-text-tertiary font-normal">{hint}</span>
      </label>
      <div className="rounded-button bg-bg-sub focus-within:outline-primary mt-2 flex h-13 items-center gap-2 px-4 focus-within:outline">
        <input
          id={id}
          type="text"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          // 한글 조합 중에는 그대로 두고, 조합이 끝나면 정리
          onChange={(e) => {
            const isComposing = (e.nativeEvent as InputEvent).isComposing
            onChange(isComposing ? e.target.value : clean(e.target.value))
          }}
          onCompositionEnd={(e) => onChange(clean(e.currentTarget.value))}
          onBlur={() => onChange(finish(value))}
          className="text-body-1 placeholder:text-text-tertiary h-full min-w-0 flex-1 bg-transparent outline-none"
        />
        <span className="text-caption-1 text-text-tertiary shrink-0">
          {Math.min(countChars(value), max)}/{max}
        </span>
      </div>
    </div>
  )
}
