import { redirect } from 'next/navigation';

/** /work was the old recruiter fast path; the homepage is that now. */
export default function WorkRedirect() {
  redirect('/#work');
}
