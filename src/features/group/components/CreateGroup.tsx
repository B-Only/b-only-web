import { useEffect, useState, type FormEvent } from 'react'
import { useBlocker, useNavigate } from 'react-router'
import { cleanText, ProfileField, ProfilePhoto, SignupHeader } from '@/features/auth'
import { useCreateGroupMutation } from '@/features/group/api/createGroup'
import { InviteFriends } from '@/features/group/components/InviteFriends'
import { failMessage } from '@/shared/lib/text'
import { Button, Spinner, toast } from '@/shared/ui'

const GROUP_NAME_MAX = 20

const cleanGroupName = (text: string) => cleanText(text, GROUP_NAME_MAX)
const finishGroupName = (text: string) => cleanGroupName(text).trimEnd()

/** 새 모임 만들기. 모임-01 · 피그마 0-8 */
export function CreateGroup() {
  const navigate = useNavigate()
  const { mutate: createGroup, isPending, data: createdGroup } = useCreateGroupMutation()
  const [name, setName] = useState('')
  const [photo, setPhoto] = useState<{ blob: Blob; url: string } | null>(null)

  // 사진을 바꾸거나 화면을 나가면 이전 주소 정리
  useEffect(() => {
    if (photo) return () => URL.revokeObjectURL(photo.url)
  }, [photo])

  // 만드는 중에는 뒤로 가기 막기
  useBlocker(({ historyAction }) => isPending && historyAction === 'POP')

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault()
    createGroup(
      { name: finishGroupName(name), photo: photo?.blob ?? null },
      { onError: (error) => toast(failMessage('모임을 만들지', error)) },
    )
  }

  if (createdGroup) {
    return (
      <InviteFriends group={{ ...createdGroup, imageUrl: photo?.url ?? createdGroup.imageUrl }} />
    )
  }

  return (
    <form className="flex min-h-0 flex-1 flex-col" onSubmit={handleSubmit}>
      {/* 만드는 중에는 전부 못 누름 */}
      <fieldset disabled={isPending} className="contents">
        <SignupHeader step="1/2" onBack={() => navigate(-1)} />

        <div className="min-h-0 flex-1 overflow-y-auto px-6.5 pt-2">
          <h1 className="text-title-1 text-center">새 모임을 만들어요</h1>
          <p className="text-body-3 text-text-tertiary mt-1 text-center">
            모임을 만들면 채팅방, 모임 지도, 모먼트가 같이 생겨요
          </p>

          <div className="mt-6">
            <ProfilePhoto
              label="모임 사진 선택"
              photoUrl={photo?.url ?? null}
              onChange={(blob) => setPhoto(blob && { blob, url: URL.createObjectURL(blob) })}
            />
          </div>

          <div className="mt-6 pb-4">
            <ProfileField
              label="모임 이름 *"
              hint="(1자 이상)"
              placeholder="모임 이름을 입력해 주세요"
              value={name}
              max={GROUP_NAME_MAX}
              limitMessage={`모임 이름은 ${GROUP_NAME_MAX}자까지 쓸 수 있어요`}
              clean={cleanGroupName}
              finish={finishGroupName}
              onChange={setName}
            />
            <p className="text-caption-1 text-danger mt-1.5">
              모임은 최대 20명까지 함께할 수 있어요
            </p>
          </div>
        </div>

        <div className="shrink-0 px-6 pt-3">
          <Button type="submit" fullWidth disabled={!finishGroupName(name)}>
            {isPending ? (
              <>
                <Spinner className="size-4" /> 모임 만드는 중
              </>
            ) : (
              '다음'
            )}
          </Button>
        </div>
      </fieldset>
    </form>
  )
}
