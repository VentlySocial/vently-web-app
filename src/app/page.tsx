import { redirect } from 'next/navigation';
import { auth } from '@/app/auth';

export default async function HomePage() {
  const session = await auth();
  if (!session || session.user === null) {
    redirect('/login');
  } else {
    redirect('/dashboard');
  }

  return <></>;
}
