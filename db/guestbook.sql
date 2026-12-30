-- 방명록 표. Neon 콘솔의 SQL Editor에서 한 번 실행한다. 상담 대화는 DB에 넣지 않는다 (D10).
create table if not exists guestbook (
  id bigint generated always as identity primary key,
  content text not null check (char_length(content) between 1 and 200),
  created_at timestamptz not null default now()
);

-- 회원이 쓴 글에는 닉네임을 보여준다. 비어 있으면 ‘익명’이다. 탈퇴하면 비워져 ‘익명’이 된다 (G10).
-- member 표가 먼저 있어야 하므로 member.sql을 실행한 다음에 실행한다.
alter table guestbook add column if not exists member_id bigint references member (id) on delete set null;

-- 익명 글을 지울 때 쓰는 열쇠의 해시. 열쇠는 글을 쓴 브라우저에만 있고, 글마다 달라서 같은 사람인지 알 수 없다 (G11).
alter table guestbook add column if not exists delete_hash text;
