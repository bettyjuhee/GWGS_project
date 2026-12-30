-- 회원 표. Neon 콘솔의 SQL Editor에서 한 번 실행한다. 다시 실행해도 된다.
create table if not exists member (
  id bigint generated always as identity primary key,
  -- 소문자로 바꿔 저장한다. 로그인할 때 회원을 구분하는 값이라 겹칠 수 없다.
  email text not null unique check (email = lower(email) and char_length(email) between 3 and 254),
  -- 닉네임은 여러 회원이 같은 것을 써도 된다.
  nickname text not null check (char_length(nickname) between 1 and 20),
  password_hash text not null,
  failed_count integer not null default 0,
  last_failed_at timestamptz,
  created_at timestamptz not null default now()
);

-- 로그인한 기기. 쿠키 값 자체가 아니라 해시만 저장한다.
create table if not exists member_session (
  token_hash text primary key,
  member_id bigint not null references member (id) on delete cascade,
  expires_at timestamptz not null
);

-- 메일로 받은 번호를 확인한 시각. 비어 있으면 아직 확인하지 않은 이메일이다 (M8).
alter table member add column if not exists email_verified_at timestamptz;

-- 메일로 보낸 확인 번호. 번호 자체가 아니라 해시만 저장한다.
create table if not exists member_code (
  member_id bigint not null references member (id) on delete cascade,
  purpose text not null check (purpose in ('verify', 'reset')),
  code_hash text not null,
  expires_at timestamptz not null,
  attempts integer not null default 0,
  sent_at timestamptz not null default now(),
  -- 하루에 보낸 횟수
  day_start timestamptz not null default now(),
  day_count integer not null default 1,
  primary key (member_id, purpose)
);

-- 상담 기록. 내용, 요약, 날짜를 모두 data에 암호화해 넣는다 (D13). 탈퇴하면 함께 지워진다.
create table if not exists talk_record (
  member_id bigint not null references member (id) on delete cascade,
  id text not null check (id ~ '^[0-9a-f]{32}$'),
  data text not null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (member_id, id)
);
