import { useEffect, useState } from "react";
import { ArrowLeft, CheckCircle, Lock, Mail, User } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { Link, useLocation, useNavigate } from "react-router-dom";
import AuthFrame from "@/components/common/AuthFrame";
import PasswordRules from "@/components/common/PasswordRules";
import TextField from "@/components/common/TextField";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { toast } from "@/components/ui/use-toast";
import { useCompleteSignIn } from "@/hooks/useAuth";
import { isStrongPassword } from "@/lib/customer";
import { trackCompleteRegistration, trackLogin } from "@/lib/pixel";
import { useForgotPasswordMutation, useGoogleLoginMutation, useLoginMutation, useRegisterMutation } from "@/services/api";
import { errorMessage } from "@/services/baseQuery";
import { closeAuthDialog, setAuthMode } from "@/store/authDialogSlice";

const loadFirebase = () => import("@/services/firebase");
const showError = (title) => toast({ title, variant: "destructive" });
const submitClass = "h-12 w-full rounded-xl text-base font-semibold";

function useFields(initial) {
  const [values, setValues] = useState(initial);
  const field = (name) => ({ name, value: values[name], onChange: (event) => setValues({ ...values, [name]: event.target.value }) });
  return [values, field];
}

function GoogleIcon() {
  return (
    <svg className="h-5 w-5" viewBox="0 0 24 24" aria-hidden="true">
      <path fill="#EA4335" d="M5.266 9.765A7.077 7.077 0 0 1 12 4.909c1.69 0 3.218.6 4.418 1.582L19.91 3C17.782 1.145 15.055 0 12 0 7.27 0 3.198 2.698 1.24 6.65l4.026 3.115Z" />
      <path fill="#34A853" d="M16.04 18.013c-1.09.703-2.474 1.078-4.04 1.078a7.077 7.077 0 0 1-6.723-4.823l-4.04 3.067A11.965 11.965 0 0 0 12 24c2.933 0 5.735-1.043 7.834-3l-3.793-2.987Z" />
      <path fill="#4A90E2" d="M19.834 21c2.195-2.048 3.62-5.096 3.62-9 0-.71-.109-1.473-.272-2.182H12v4.637h6.436c-.317 1.559-1.17 2.766-2.395 3.558L19.834 21Z" />
      <path fill="#FBBC05" d="M5.277 14.268A7.12 7.12 0 0 1 4.909 12c0-.782.125-1.533.357-2.235L1.24 6.65A11.934 11.934 0 0 0 0 12c0 1.92.445 3.73 1.237 5.335l4.04-3.067Z" />
    </svg>
  );
}

function LoginForm({ onSignedIn, onForgot }) {
  const [values, field] = useFields({ email: "", password: "" });
  const [login, { isLoading }] = useLoginMutation();
  const [googleLogin] = useGoogleLoginMutation();
  const [googleBusy, setGoogleBusy] = useState(false);

  // Safari blocks the Google window unless it opens directly on the tap, so Firebase is loaded beforehand.
  useEffect(() => {
    loadFirebase().catch(() => {});
  }, []);

  const submit = async (event) => {
    event.preventDefault();
    try {
      await onSignedIn(await login(values).unwrap(), "email");
    } catch (error) {
      showError(errorMessage(error));
    }
  };

  const continueWithGoogle = async () => {
    setGoogleBusy(true);
    try {
      const { getGoogleIdToken } = await loadFirebase();
      await onSignedIn(await googleLogin(await getGoogleIdToken()).unwrap(), "google");
    } catch (error) {
      if (error?.code === "auth/popup-blocked") showError("The Google window was blocked. Please allow pop-ups and try again.");
      else if (!["auth/popup-closed-by-user", "auth/cancelled-popup-request"].includes(error?.code)) showError(errorMessage(error, "Google sign-in failed. Please try again."));
    } finally {
      setGoogleBusy(false);
    }
  };

  return (
    <div className="space-y-4">
      <form onSubmit={submit} className="space-y-4">
        <TextField icon={Mail} label="Email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="Enter your email" required {...field("email")} />
        <TextField icon={Lock} label="Password" type="password" autoComplete="current-password" placeholder="Enter your password" required {...field("password")} />
        <div className="text-right">
          <button type="button" onClick={onForgot} className="text-sm font-medium text-ink hover:text-ht_primary">Forgot Password?</button>
        </div>
        <Button type="submit" variant="shine" disabled={isLoading || googleBusy} className={submitClass}>{isLoading ? "Signing In..." : "Sign In"}</Button>
      </form>
      <div className="flex items-center gap-4 text-sm text-gray-500 before:h-px before:flex-1 before:bg-gray-200 after:h-px after:flex-1 after:bg-gray-200">Or continue with</div>
      <Button type="button" variant="outline" onClick={continueWithGoogle} disabled={isLoading || googleBusy} className="h-12 w-full gap-3 rounded-xl border-slate-200 text-base font-semibold hover:border-slate-300 hover:bg-slate-50">
        <GoogleIcon /> {googleBusy ? "Connecting..." : "Continue with Google"}
      </Button>
    </div>
  );
}

function RegisterForm({ onRegistered }) {
  const [values, field] = useFields({ userName: "", email: "", password: "" });
  const [register, { isLoading }] = useRegisterMutation();

  const submit = async (event) => {
    event.preventDefault();
    if (!isStrongPassword(values.password)) return showError("Please choose a password that meets all the requirements");
    try {
      const { message } = await register(values).unwrap();
      trackCompleteRegistration();
      toast({ title: message });
      onRegistered();
    } catch (error) {
      showError(errorMessage(error));
    }
  };

  return (
    <form onSubmit={submit} className="space-y-4">
      <TextField icon={User} label="User Name" autoComplete="name" placeholder="Enter your user name" required {...field("userName")} />
      <TextField icon={Mail} label="Email" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="Enter your email" required {...field("email")} />
      <TextField icon={Lock} label="Password" type="password" autoComplete="new-password" placeholder="Enter your password" required {...field("password")} />
      <PasswordRules password={values.password} />
      <Button type="submit" variant="shine" disabled={isLoading} className={submitClass}>{isLoading ? "Creating Account..." : "Create Account"}</Button>
    </form>
  );
}

function ForgotForm({ onBack }) {
  const [email, setEmail] = useState("");
  const [requestReset, { isLoading, isSuccess }] = useForgotPasswordMutation();

  const submit = async (event) => {
    event.preventDefault();
    try {
      await requestReset(email).unwrap();
    } catch (error) {
      showError(errorMessage(error));
    }
  };

  return (
    <div className="space-y-5">
      <button type="button" onClick={onBack} className="flex items-center gap-2 text-sm font-medium text-gray-600 hover:text-ht_primary"><ArrowLeft className="h-4 w-4" /> Back to Login</button>
      <div>
        <DialogTitle className="mb-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">Forgot Password?</DialogTitle>
        <p className="text-sm text-slate-500">Enter your email and we will send you a reset link.</p>
      </div>
      {isSuccess ? (
        <div className="rounded-xl border border-green-200 bg-green-50 p-5 text-center text-sm text-green-800" role="status">
          <CheckCircle className="mx-auto mb-3 h-10 w-10 text-green-600" />
          <p className="mb-1 font-bold">Email sent to</p>
          <p className="mb-3 break-all">{email}</p>
          <p className="text-xs">Check your inbox and spam folder. The link works for 1 hour.</p>
        </div>
      ) : (
        <form onSubmit={submit} className="space-y-4">
          <TextField icon={Mail} label="Email Address" type="email" inputMode="email" autoComplete="email" autoCapitalize="none" placeholder="Enter your email" required value={email} onChange={(event) => setEmail(event.target.value)} />
          <Button type="submit" variant="shine" disabled={isLoading} className={submitClass}>{isLoading ? "Sending..." : "Send Reset Link"}</Button>
        </form>
      )}
    </div>
  );
}

/** Two choices with a pill that slides to the chosen one. */
function ModeSwitch({ isLogin, onChange }) {
  const option = (mode, label, active) => (
    <button type="button" role="tab" aria-selected={active} onClick={() => onChange(mode)} className={`relative z-10 h-10 flex-1 rounded-lg text-sm font-semibold transition-colors ${active ? "text-ink" : "text-slate-500 hover:text-slate-700"}`}>{label}</button>
  );
  return (
    <div role="tablist" aria-label="Sign in or create an account" className="relative mb-6 flex rounded-xl bg-slate-100 p-1">
      <span className={`absolute inset-y-1 left-1 w-[calc(50%-0.25rem)] rounded-lg bg-white shadow-sm transition-transform duration-300 ${isLogin ? "" : "translate-x-full"}`} />
      {option("login", "Sign In", isLogin)}
      {option("register", "Create Account", !isLogin)}
    </div>
  );
}

/** Fills the whole screen on phones, and is a wide window from tablet size up. */
const windowClass =
  "block max-w-[940px] overflow-y-auto overscroll-contain border-0 p-0 shadow-2xl sm:rounded-3xl max-sm:inset-0 max-sm:h-dvh max-sm:max-h-none max-sm:w-full max-sm:translate-x-0 max-sm:translate-y-0 max-sm:rounded-none max-sm:data-[state=open]:slide-in-from-left-0 max-sm:data-[state=open]:slide-in-from-top-4 max-sm:data-[state=closed]:slide-out-to-left-0 max-sm:data-[state=closed]:slide-out-to-top-4 [&>button]:right-3 [&>button]:top-[max(0.75rem,env(safe-area-inset-top))] [&>button]:z-10 [&>button]:rounded-full [&>button]:p-2 max-md:[&>button]:bg-white/15 max-md:[&>button]:text-white max-md:[&>button]:opacity-100";

export default function AuthDialog() {
  const { isOpen, mode } = useSelector((state) => state.authDialog);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const completeSignIn = useCompleteSignIn();
  const isLogin = mode === "login";

  const close = () => {
    dispatch(closeAuthDialog());
    if (pathname === "/account") navigate("/"); // that page is empty without an account
  };
  const onSignedIn = async ({ user, message }, method) => {
    await completeSignIn(user);
    trackLogin(method);
    toast({ title: message });
    dispatch(closeAuthDialog());
  };
  const setMode = (next) => dispatch(setAuthMode(next));

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && close()}>
      <DialogContent className={windowClass}>
        <AuthFrame>
          {mode === "forgot" ? (
            <ForgotForm onBack={() => setMode("login")} />
          ) : (
            <>
              <DialogTitle className="mb-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{isLogin ? "Welcome back" : "Create your account"}</DialogTitle>
              <p className="mb-6 text-sm text-slate-500">{isLogin ? "Sign in to see your orders and wishlist." : "It takes less than a minute."}</p>
              <ModeSwitch isLogin={isLogin} onChange={setMode} />
              <div key={mode} className="animate-in fade-in slide-in-from-bottom-2 duration-500">
                {isLogin ? <LoginForm onSignedIn={onSignedIn} onForgot={() => setMode("forgot")} /> : <RegisterForm onRegistered={() => setMode("login")} />}
              </div>
              <p className="mt-6 text-center text-xs text-slate-500">
                By continuing, you agree to HeadTouch&rsquo;s{" "}
                <Link to="/terms" onClick={() => dispatch(closeAuthDialog())} className="text-ink underline">Terms &amp; Conditions</Link>
              </p>
            </>
          )}
        </AuthFrame>
      </DialogContent>
    </Dialog>
  );
}
