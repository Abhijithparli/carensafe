import AuthLayout from "../../components/Auth/AuthLayout";
import SignupForm from "../../components/Auth/SignupForm";
import { usePageTitle } from "../../hooks/common/usePageTitle";

const SignupPage = () => {
  usePageTitle("Sign Up");
  return (
    <AuthLayout page="signup">
      <SignupForm />
    </AuthLayout>
  );
};

export default SignupPage;
