import { Suspense } from 'react';
import SignupContent from '@/components/signup/SignupContent';

export default function SignupPage() {
  return (
    <Suspense fallback={null}>
      <SignupContent />
    </Suspense>
  );
}
