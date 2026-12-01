alter table public.assignments
  drop constraint if exists assignments_course_id_fkey;

alter table public.assignments
  add constraint assignments_course_id_fkey
  foreign key (course_id) references public.courses(id)
  on update cascade on delete restrict;

create index if not exists assignments_owner_status_idx
  on public.assignments(owner_id, status);

create index if not exists assignments_course_id_idx
  on public.assignments(course_id);