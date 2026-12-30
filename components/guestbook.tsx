'use client'

import { useCallback, useEffect, useState } from 'react'
import { Trash2 } from 'lucide-react'
import { ANONYMOUS, countChars, MAX_LENGTH, type GuestbookEntry } from '@/lib/guestbook'
import type { MemeLevel } from '@/lib/types'
import { ConfirmDialog } from './confirm-dialog'
import { HelpSheet } from './help-sheet'
import { PhoneShell } from './phone-shell'
import { PillButton } from './pill-button'
import { TopBar } from './top-bar'

const day = new Intl.DateTimeFormat('ko-KR', { timeZone: 'Asia/Seoul', month: 'long', day: 'numeric' })

const UNAVAILABLE = '지금은 방명록을 쓸 수 없어요. 잠시 뒤 다시 시도해 주세요.'
const errorText: Record<number, string> = {
  400: `1자부터 ${MAX_LENGTH}자까지 남길 수 있어요.`,
  429: '지금은 글이 많아요. 잠시 뒤 다시 남겨 주세요.',
}

/** me는 지금 쓰는 회원의 닉네임이고, 회원이 아니면 null이다. */
type Loaded = { entries: GuestbookEntry[]; me: string | null } | 'failed'

async function fetchEntries(): Promise<Loaded> {
  try {
    const response = await fetch('/api/guestbook')
    return response.ok ? ((await response.json()) as Loaded) : 'failed'
  } catch {
    return 'failed'
  }
}

/** 익명 글을 지우는 열쇠. 글을 쓴 브라우저에만 둔다 (G11). */
const KEYS = 'feel-log-guestbook-keys'

function readKeys(): Record<string, string> {
  try {
    const saved: unknown = JSON.parse(localStorage.getItem(KEYS) ?? '{}')
    return saved && typeof saved === 'object' ? (saved as Record<string, string>) : {}
  } catch {
    return {}
  }
}

function writeKeys(keys: Record<string, string>) {
  try {
    localStorage.setItem(KEYS, JSON.stringify(keys))
  } catch {
    // 저장 공간이 막힌 브라우저에서는 익명 글을 지울 수 없을 뿐, 쓰기는 된다.
  }
}

/** 누구나 남기는 방명록. 회원은 닉네임, 아니면 ‘익명’으로 보인다. 상담과 이어지지 않으며, 밈 색만 첫 화면을 따른다. */
export function Guestbook({ memeLevel, onBack }: { memeLevel: MemeLevel; onBack: () => void }) {
  const [loaded, setLoaded] = useState<Loaded | 'loading'>('loading')
  const [draft, setDraft] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [keys, setKeys] = useState<Record<string, string>>({})
  const [deleting, setDeleting] = useState<GuestbookEntry | null>(null)
  const closeDeleting = useCallback(() => setDeleting(null), [])
  const [helpOpen, setHelpOpen] = useState(false)
  const closeHelp = useCallback(() => setHelpOpen(false), [])

  const load = useCallback(async () => setLoaded(await fetchEntries()), [])
  useEffect(() => {
    window.scrollTo({ top: 0 })
    setKeys(readKeys())
    void load()
  }, [load])

  const me = typeof loaded === 'string' ? null : loaded.me
  const length = countChars(draft.trim())

  const save = async () => {
    setSaving(true)
    setError(null)
    try {
      const response = await fetch('/api/guestbook', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ content: draft }),
      })
      if (response.ok) {
        const { entry, deleteKey } = (await response.json()) as { entry: GuestbookEntry; deleteKey: string | null }
        if (deleteKey) {
          const next = { ...readKeys(), [entry.id]: deleteKey }
          writeKeys(next)
          setKeys(next)
        }
        setDraft('')
        await load()
      } else setError(errorText[response.status] ?? UNAVAILABLE)
    } catch {
      setError(UNAVAILABLE)
    }
    setSaving(false)
  }

  const remove = async ({ id }: GuestbookEntry) => {
    setDeleting(null)
    setError(null)
    const response = await fetch('/api/guestbook', {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ id, key: keys[id] }),
    }).catch(() => null)
    if (!response?.ok) return setError('글을 지우지 못했어요. 잠시 뒤 다시 시도해 주세요.')
    const { [id]: _, ...rest } = readKeys()
    writeKeys(rest)
    setKeys(rest)
    await load()
  }

  return (
    <PhoneShell memeLevel={memeLevel}>
      <div inert={helpOpen || deleting !== null} className="flex flex-1 flex-col">
        <TopBar title="방명록" onMenu={() => setHelpOpen(true)} onBack={onBack} />
        <main className="flex flex-1 flex-col gap-6 px-4 py-4">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              void save()
            }}
            className="flex flex-col gap-3"
          >
            <p id="guestbook-guide" className="text-base leading-relaxed text-foreground">
              {loaded !== 'loading' && <b className="wrap-anywhere">‘{me ?? ANONYMOUS}’</b>}
              {loaded !== 'loading' && ' 이름으로 올라가요. '}누구나 볼 수 있어요. 실명이나 연락처는 쓰지 말아 주세요. {loaded !== 'loading' &&
                (me === null ? '내 글은 이 브라우저에서만 지울 수 있어요.' : '내 글은 언제든 지울 수 있어요.')}
            </p>
            <p className="text-sm leading-normal text-muted-foreground">
              힘든 이야기가 있다면 위 메뉴의 ‘도움받을 곳’을 열어 주세요.
            </p>
            <textarea
              rows={3}
              value={draft}
              readOnly={saving}
              onChange={(e) => setDraft(e.target.value)}
              aria-label="방명록에 남길 글"
              aria-describedby="guestbook-guide guestbook-count"
              placeholder="하고 싶은 말을 남겨 주세요"
              className="field-sizing-content max-h-60 min-h-24 w-full resize-none rounded-button border border-control bg-surface px-4 py-3 text-base leading-relaxed text-foreground outline-none placeholder:text-muted-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground focus-visible:outline-solid"
            />
            <div className="flex items-center justify-between gap-3">
              <span id="guestbook-count" className="text-sm leading-normal text-muted-foreground">
                {length}/{MAX_LENGTH}
                {length > MAX_LENGTH && ' 조금만 줄여 주세요'}
              </span>
              <PillButton type="submit" disabled={saving || length === 0 || length > MAX_LENGTH}>
                {saving ? '남기는 중' : '남기기'}
              </PillButton>
            </div>
            {error && (
              <p role="alert" className="text-base font-bold leading-relaxed text-foreground">
                {error}
              </p>
            )}
          </form>

          <section aria-label="남긴 글" aria-busy={loaded === 'loading'} className="flex flex-col gap-3">
            {loaded === 'loading' ? (
              <p className="py-6 text-center text-base leading-relaxed text-muted-foreground">글을 불러오고 있어요.</p>
            ) : loaded === 'failed' ? (
              <div className="flex flex-col items-center gap-3 py-6 text-center">
                <p className="text-base leading-relaxed text-muted-foreground">지금은 글을 불러올 수 없어요.</p>
                <PillButton
                  variant="outline"
                  onClick={() => {
                    setLoaded('loading')
                    void load()
                  }}
                >
                  다시 불러오기
                </PillButton>
              </div>
            ) : loaded.entries.length === 0 ? (
              <p className="py-6 text-center text-base leading-relaxed text-muted-foreground">
                아직 남긴 글이 없어요. 첫 글을 남겨 주세요.
              </p>
            ) : (
              <ul className="flex flex-col gap-3">
                {loaded.entries.map((entry) => (
                  <li key={entry.id} className="flex flex-col gap-1 rounded-card border border-divider bg-surface p-4">
                    <div className="flex items-baseline justify-between gap-3">
                      <span className="text-sm font-bold text-label wrap-anywhere">{entry.nickname ?? ANONYMOUS}</span>
                      <time dateTime={entry.createdAt} className="shrink-0 text-sm font-medium text-muted-foreground">
                        {day.format(new Date(entry.createdAt))}
                      </time>
                    </div>
                    <p className="text-base leading-relaxed whitespace-pre-line text-foreground wrap-anywhere">
                      {entry.content}
                    </p>
                    {(entry.mine || keys[entry.id]) && (
                      <button
                        type="button"
                        onClick={() => setDeleting(entry)}
                        className="-mr-2 -mb-2 flex min-h-11 cursor-pointer items-center gap-1 self-end rounded-button px-2 text-sm font-medium text-muted-foreground hover:bg-soft focus-visible:outline-2 focus-visible:outline-foreground"
                      >
                        <Trash2 className="size-4" aria-hidden="true" />
                        내 글 지우기
                      </button>
                    )}
                  </li>
                ))}
              </ul>
            )}
          </section>
        </main>
      </div>
      <HelpSheet open={helpOpen} onClose={closeHelp} />
      {deleting && (
        <ConfirmDialog
          title="이 글을 지울까요?"
          confirmLabel="지우기"
          onConfirm={() => void remove(deleting)}
          onClose={closeDeleting}
        />
      )}
    </PhoneShell>
  )
}
