import AuthLayout from "../../components/Auth/AuthLayout";
import LoginForm from "../../components/Auth/LoginForm";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const LoginPage = () => {
  usePageTitle("Login");
  return (
    <AuthLayout title="Sign in to your account">
      <LoginForm />
    </AuthLayout>
  );
};

export default LoginPage;
