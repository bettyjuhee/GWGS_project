'use client'

import { useCallback, useEffect, useId, useState, type ComponentProps, type ReactNode } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import type { CallAccount } from '@/lib/backend'
import {
  cleanEmail,
  cleanNickname,
  isEmail,
  isNickname,
  isPassword,
  MAX_EMAIL,
  MAX_NICKNAME,
  MAX_PASSWORD,
  MIN_PASSWORD,
  type Member,
  type MemberError,
} from '@/lib/member'
import { ConfirmDialog } from '../confirm-dialog'
import { PillButton } from '../pill-button'

const errorText: Record<MemberError, string> = {
  'bad-request': '쓴 내용을 다시 확인해 주세요.',
  taken: '이미 가입한 이메일이에요. 로그인하거나 비밀번호를 찾아 주세요.',
  wrong: '이메일이나 비밀번호가 맞지 않아요.',
  limit: '여러 번 시도해서 잠시 막혔어요. 10분 뒤에 다시 해 주세요.',
  unavailable: '지금은 연결할 수 없어요. 잠시 뒤에 다시 해 주세요.',
  login: '로그인이 풀렸어요. 다시 로그인해 주세요.',
  code: '번호가 맞지 않거나 시간이 지났어요. 번호를 다시 받아 주세요.',
  wait: '방금 보냈거나 오늘 보낼 수 있는 횟수를 다 썼어요. 1분 뒤에 다시 해 주세요.',
  'no-mail': '이메일을 보내는 기능을 준비하고 있어요. 아직은 비밀번호를 찾을 수 없어요.',
}

const LOAD_FAILED = '상담 기록을 불러오지 못했어요. 잠시 뒤에 다시 해 주세요.'

const textButton =
  'min-h-11 cursor-pointer rounded-button text-sm font-medium text-muted-foreground underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground'

type FieldProps = { label: string; hint?: string } & ComponentProps<'input'>

function Field({ label, hint, className = '', children, ...props }: FieldProps) {
  const id = useId()
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id} className="text-base font-bold leading-relaxed text-foreground">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          aria-describedby={hint && `${id}-hint`}
          className={`min-h-13 w-full rounded-button border border-control bg-soft px-4 text-base text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-foreground ${className}`}
          {...props}
        />
        {children}
      </div>
      {hint && (
        <p id={`${id}-hint`} className="text-sm leading-normal text-muted-foreground">
          {hint}
        </p>
      )}
    </div>
  )
}

/** 처음에는 ●로 가리고, 눈 모양을 누르면 글자를 보여준다. 앱 글꼴은 점이 작아 가릴 때만 글꼴을 바꾼다. 엣지가 스스로 넣는 눈 모양은 겹치지 않게 숨긴다. */
function PasswordField(props: FieldProps) {
  const [shown, setShown] = useState(false)
  const Icon = shown ? EyeOff : Eye
  return (
    <Field {...props} type={shown ? 'text' : 'password'} autoCapitalize="none" spellCheck={false} className={`pr-14 [&::-ms-reveal]:hidden ${shown ? "" : "[font-family:Verdana,sans-serif]"}`}>
      <button
        type="button"
        aria-label={shown ? '비밀번호 숨기기' : '비밀번호 보기'}
        onClick={() => setShown(!shown)}
        className="absolute inset-y-0 right-1 my-auto flex size-11 cursor-pointer items-center justify-center rounded-button text-muted-foreground focus-visible:outline-2 focus-visible:outline-foreground"
      >
        <Icon className="size-5" aria-hidden="true" />
      </button>
    </Field>
  )
}

function Check({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex min-h-11 cursor-pointer items-center gap-3 text-base leading-relaxed text-foreground">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="size-5 shrink-0 accent-label"
      />
      {children}
    </label>
  )
}

const Title = ({ children }: { children: ReactNode }) => (
  <h2 className="text-2xl font-bold leading-[1.35] tracking-[-0.3px] text-foreground wrap-anywhere">{children}</h2>
)

/** forgot: 비밀번호를 찾을 이메일을 쓴다. reset: 메일로 받은 번호와 새 비밀번호를 쓴다. */
type Mode = 'signup' | 'login' | 'forgot' | 'reset'

const copy: Record<Mode, { title: string; submit: string }> = {
  signup: { title: '회원가입', submit: '가입하기' },
  login: { title: '로그인', submit: '로그인' },
  forgot: { title: '비밀번호 찾기', submit: '번호 받기' },
  reset: { title: '새 비밀번호 정하기', submit: '비밀번호 바꾸기' },
}

/** 앱 들어가기 다음에 나온다. 가입하고 이메일을 확인해야 앱을 쓸 수 있다 (M1, M8). */
export function MemberScreen({
  account,
  onEnter,
  onGuestbook,
}: {
  account: CallAccount
  /** 기록을 불러와 첫 화면으로 간다. 불러오지 못하면 false */
  onEnter: () => Promise<boolean>
  onGuestbook: () => void
}) {
  const [member, setMember] = useState<Member | null | 'loading'>('loading')
  const [mode, setMode] = useState<Mode>('signup')
  const [email, setEmail] = useState('')
  const [nickname, setNickname] = useState('')
  const [password, setPassword] = useState('')
  const [code, setCode] = useState('')
  const [adult, setAdult] = useState(false)
  const [agree, setAgree] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState<string | null>(null)
  const [leaving, setLeaving] = useState(false)
  const closeLeaving = useCallback(() => setLeaving(false), [])

  useEffect(() => {
    let current = true
    void account('', 'GET').then((r) => current && setMember('member' in r ? r.member : null))
    return () => {
      current = false
    }
  }, [account])

  const switchTo = (next: Mode) => {
    setMode(next)
    setPassword('')
    setCode('')
    setMessage(null)
  }

  /** 성공하면 true */
  const run = async (path: string, method: string, body?: object): Promise<boolean> => {
    setBusy(true)
    setMessage(null)
    const result = await account(path, method, body)
    setBusy(false)
    if ('error' in result) {
      if (result.error === 'login') setMember(null)
      setMessage(errorText[result.error] ?? errorText.unavailable)
      return false
    }
    setPassword('')
    setCode('')
    setMember(result.member)
    return true
  }

  const alert = message && (
    <p role="alert" className="text-base font-bold leading-relaxed text-foreground">
      {message}
    </p>
  )
  const codeField = (
    <Field
      label="확인 번호"
      hint="메일로 받은 여섯 자리 숫자예요. 안 보이면 스팸함도 확인해 주세요."
      value={code}
      onChange={(e) => setCode(e.target.value.replace(/\D/g, ''))}
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={6}
    />
  )

  if (member === 'loading') {
    return (
      <main className="flex flex-1 items-center justify-center px-4 py-6">
        <p role="status" className="text-base leading-relaxed text-muted-foreground">
          잠시만 기다려 주세요.
        </p>
      </main>
    )
  }

  if (member && !member.verified) {
    return (
      <main className="flex flex-1 flex-col px-4 py-6">
        <form
          className="flex flex-1 flex-col gap-6"
          onSubmit={(e) => {
            e.preventDefault()
            if (code.length === 6 && !busy) void run('/verify', 'POST', { code })
          }}
        >
          <Title>이메일을 확인해 주세요</Title>
          <p className="text-base leading-relaxed text-foreground wrap-anywhere">
            {member.email}로 보낸 번호를 써 주세요. 확인을 마치면 앱을 쓸 수 있어요.
          </p>
          {codeField}
          {alert}
          <div className="mt-auto flex flex-col gap-2">
            <PillButton block type="submit" disabled={code.length !== 6 || busy}>
              확인하기
            </PillButton>
            <PillButton
              block
              variant="outline"
              disabled={busy}
              onClick={async () => {
                if (await run('/code', 'POST')) setMessage('번호를 새로 보냈어요.')
              }}
            >
              번호 다시 받기
            </PillButton>
            <button type="button" disabled={busy} onClick={() => run('/session', 'DELETE')} className={textButton}>
              다른 이메일로 하기
            </button>
          </div>
        </form>
      </main>
    )
  }

  if (member) {
    return (
      <>
        <main inert={leaving} className="flex flex-1 flex-col gap-6 px-4 py-6">
          <div className="flex flex-1 flex-col justify-center gap-3">
            <Title>{member.nickname}님, 반가워요</Title>
            <p className="text-sm leading-normal text-muted-foreground wrap-anywhere">{member.email}</p>
            <p className="text-base leading-relaxed text-foreground">
              상담 기록은 암호화해서 이 계정에 쌓여요. 다른 이용자는 볼 수 없어요.
            </p>
            {alert}
          </div>
          <div className="flex flex-col gap-2">
            <PillButton
              block
              disabled={busy}
              onClick={async () => {
                setBusy(true)
                setMessage(null)
                if (await onEnter()) return
                setBusy(false)
                setMessage(LOAD_FAILED)
              }}
            >
              {busy ? '잠시만요' : '들어가기'}
            </PillButton>
            <div className="flex gap-2">
              <PillButton variant="outline" className="flex-1" disabled={busy} onClick={() => run('/session', 'DELETE')}>
                로그아웃
              </PillButton>
              <PillButton variant="outline" className="flex-1" disabled={busy} onClick={() => setLeaving(true)}>
                회원 탈퇴
              </PillButton>
            </div>
          </div>
        </main>
        {leaving && (
          <ConfirmDialog
            title="탈퇴하고 회원 정보와 상담 기록을 모두 지울까요?"
            confirmLabel="탈퇴하기"
            onConfirm={() => {
              setLeaving(false)
              void run('', 'DELETE')
            }}
            onClose={closeLeaving}
          />
        )}
      </>
    )
  }

  const signup = mode === 'signup'
  const ready =
    isEmail(cleanEmail(email)) &&
    (mode === 'forgot' || isPassword(password)) &&
    (mode !== 'reset' || code.length === 6) &&
    (!signup || (adult && agree && isNickname(cleanNickname(nickname))))

  const submit = async () => {
    switch (mode) {
      case 'signup':
        return run('', 'POST', { email, nickname, password, adult, agree })
      case 'login':
        return run('/session', 'POST', { email, password })
      case 'reset':
        return run('/password', 'PUT', { email, code, password })
      case 'forgot':
        if (await run('/password', 'POST', { email })) {
          setMode('reset')
          setMessage('가입한 이메일이라면 번호를 보냈어요.')
        }
    }
  }

  return (
    <main className="flex flex-1 flex-col gap-6 px-4 py-6">
      <form
        className="flex flex-1 flex-col gap-6"
        onSubmit={(e) => {
          e.preventDefault()
          if (ready && !busy) void submit()
        }}
      >
        <Title>{copy[mode].title}</Title>
        <Field
          label="이메일"
          hint={signup ? '로그인하고 비밀번호를 찾을 때 써요.' : undefined}
          type="email"
          value={email}
          readOnly={mode === 'reset'}
          onChange={(e) => setEmail(e.target.value)}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          maxLength={MAX_EMAIL}
        />
        {signup && (
          <Field
            label="닉네임"
            hint={`${MAX_NICKNAME}자까지. 다른 사람과 같아도 괜찮아요.`}
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            autoComplete="nickname"
            maxLength={MAX_NICKNAME}
          />
        )}
        {mode === 'reset' && codeField}
        {mode !== 'forgot' && (
          <PasswordField
            key={mode}
            label={mode === 'reset' ? '새 비밀번호' : '비밀번호'}
            hint={mode === 'login' ? undefined : `${MIN_PASSWORD}자 이상`}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
            maxLength={MAX_PASSWORD}
          />
        )}
        {signup && (
          <div className="flex flex-col gap-2">
            <Check checked={adult} onChange={setAdult}>
              만 18세 이상이에요
            </Check>
            <Check checked={agree} onChange={setAgree}>
              상담 기록을 내 계정에 저장하는 데 동의해요
            </Check>
            <p className="text-sm leading-normal text-muted-foreground">
              이메일, 닉네임, 암호화한 비밀번호와 상담 기록, 가입과 로그인 기록을 저장해요. 탈퇴하면 바로 지워요.
            </p>
          </div>
        )}
        {alert}
        <div className="mt-auto flex flex-col gap-2">
          <PillButton block type="submit" disabled={!ready || busy}>
            {busy ? '잠시만요' : copy[mode].submit}
          </PillButton>
          {mode === 'login' && (
            <button type="button" onClick={() => switchTo('forgot')} className={textButton}>
              비밀번호를 잊었어요
            </button>
          )}
          {mode === 'reset' && (
            <button type="button" onClick={() => switchTo('forgot')} className={textButton}>
              번호 다시 받기
            </button>
          )}
          <button type="button" onClick={() => switchTo(signup ? 'login' : mode === 'login' ? 'signup' : 'login')} className={textButton}>
            {signup ? '이미 가입했어요. 로그인하기' : mode === 'login' ? '처음이에요. 회원가입하기' : '로그인으로 돌아가기'}
          </button>
          {(signup || mode === 'login') && (
            <button type="button" onClick={onGuestbook} className={textButton}>
              가입하지 않고 방명록만 보기
            </button>
          )}
        </div>
      </form>
    </main>
  )
}
