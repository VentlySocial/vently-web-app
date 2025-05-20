import * as React from 'react';
import SignIn from './_components/sign-in';
import { Suspense } from 'react';

export default function SignInPage() {
  return (
    <Suspense>
      <SignIn />
    </Suspense>
  );
}
