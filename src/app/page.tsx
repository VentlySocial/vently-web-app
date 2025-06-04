import { redirect } from 'next/navigation';
import { auth } from '@/app/auth';
import { config } from '@/config';

export default async function HomePage() {
  const session = await auth();
  
  if (config.debug.enabled && config.debug.bypassAuth) {
    redirect('/dashboard');
  }

  if (!session || session.user === null) {
    redirect('/login');
  } else {
    redirect('/dashboard');
  }

  return <></>;
}
