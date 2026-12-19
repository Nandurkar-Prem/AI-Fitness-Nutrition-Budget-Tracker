// src/components/pages/LoginPage.tsx
import { Link } from 'react-router-dom';
import { AuthLayout } from '../auth/AuthLayout';
import { LoginForm } from '../auth/LoginForm';

export function LoginPage() {
  return (
    <AuthLayout
      title="Sign in to NutriBudget"
      subtitle="Track your nutrition, workouts, and budget in one place"
      footer={
        <>
          Don&apos;t have an account?{' '}
          <Link
            to="/register"
            className="font-semibold text-emerald-600 hover:text-emerald-500"
          >
            Create one
          </Link>
        </>
      }
    >
      <LoginForm />
    </AuthLayout>
  );
}