// src/components/pages/RegisterPage.tsx
import { Link } from 'react-router-dom';
import { AuthLayout } from '../auth/AuthLayout';
import { RegisterForm } from '../auth/RegisterForm';

export function RegisterPage() {
  return (
    <AuthLayout
      title="Create your account"
      subtitle="Start tracking fitness, meals, and spending today"
      footer={
        <>
          Already have an account?{' '}
          <Link
            to="/login"
            className="font-semibold text-emerald-600 hover:text-emerald-500"
          >
            Sign in
          </Link>
        </>
      }
    >
      <RegisterForm />
    </AuthLayout>
  );
}