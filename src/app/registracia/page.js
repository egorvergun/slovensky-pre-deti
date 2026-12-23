import AuthForm from '@/components/AuthForm';
import { getT } from '@/lib/locale';

export const generateMetadata = async () => ({ title: (await getT())('auth.signup') });
export default function SignUpPage() {
  return <AuthForm signup />;
}
