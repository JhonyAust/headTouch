import { useState } from "react";
import { CheckCircle, Lock, XCircle } from "lucide-react";
import { useDispatch } from "react-redux";
import { useNavigate, useParams } from "react-router-dom";
import AuthFrame from "@/components/common/AuthFrame";
import PageLoader from "@/components/common/PageLoader";
import PasswordRules from "@/components/common/PasswordRules";
import TextField from "@/components/common/TextField";
import { Button } from "@/components/ui/button";
import { toast } from "@/components/ui/use-toast";
import { isStrongPassword } from "@/lib/customer";
import { useResetPasswordMutation, useVerifyResetTokenQuery } from "@/services/api";
import { errorMessage } from "@/services/baseQuery";
import { openAuthDialog } from "@/store/authDialogSlice";

const buttonClass = "h-12 w-full rounded-xl text-base font-semibold";

function Card({ icon: Icon, tone = "bg-orange-100 text-ht_primary", title, children }) {
  return (
    <div className="flex min-h-dvh items-stretch bg-slate-100 sm:items-center sm:p-6">
      <div className="mx-auto flex w-full max-w-[940px] flex-col overflow-hidden bg-white shadow-2xl sm:rounded-3xl [&>div]:flex-1">
        <AuthFrame>
          <div className={`mb-5 flex h-14 w-14 items-center justify-center rounded-2xl ${tone}`}><Icon className="h-7 w-7" /></div>
          <h1 className="mb-2 text-2xl font-bold tracking-tight text-ink sm:text-3xl">{title}</h1>
          {children}
        </AuthFrame>
      </div>
    </div>
  );
}

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const [password, setPassword] = useState("");
  const [confirmation, setConfirmation] = useState("");
  const [reset, { isLoading, isSuccess }] = useResetPasswordMutation();
  const link = useVerifyResetTokenQuery(token, { skip: isSuccess });

  const submit = async (event) => {
    event.preventDefault();
    const problem = !isStrongPassword(password) ? "Please choose a password that meets all the requirements" : password !== confirmation ? "The two passwords are not the same" : null;
    if (problem) return toast({ title: problem, variant: "destructive" });
    try {
      await reset({ token, newPassword: password }).unwrap();
    } catch (error) {
      toast({ title: errorMessage(error), variant: "destructive" });
    }
  };
  const goHome = (signIn) => {
    navigate("/");
    if (signIn) dispatch(openAuthDialog());
  };

  if (isSuccess) {
    return (
      <Card icon={CheckCircle} tone="bg-green-100 text-green-600" title="Password changed">
        <p className="mb-6 text-gray-600">You can now sign in with your new password.</p>
        <Button variant="shine" onClick={() => goHome(true)} className={buttonClass}>Sign In</Button>
      </Card>
    );
  }
  if (link.isLoading) return <PageLoader />;
  if (link.isError) {
    return (
      <Card icon={XCircle} tone="bg-red-100 text-red-600" title="This link does not work">
        <p className="mb-6 text-gray-600">{errorMessage(link.error)}</p>
        <Button variant="shine" onClick={() => goHome(false)} className={buttonClass}>Go to Homepage</Button>
      </Card>
    );
  }
  return (
    <Card icon={Lock} title="Reset Your Password">
      <p className="mb-6 break-all text-sm text-gray-600">for <span className="font-semibold text-ink">{link.data?.email}</span></p>
      <form onSubmit={submit} className="space-y-5">
        <input type="email" autoComplete="username" value={link.data?.email || ""} readOnly hidden />
        <TextField icon={Lock} label="New Password" type="password" autoComplete="new-password" placeholder="Enter new password" required value={password} onChange={(event) => setPassword(event.target.value)} />
        <PasswordRules password={password} />
        <TextField icon={Lock} label="Confirm Password" type="password" autoComplete="new-password" placeholder="Enter it again" required value={confirmation} onChange={(event) => setConfirmation(event.target.value)} hint={confirmation && confirmation !== password ? "The two passwords are not the same yet" : undefined} />
        <Button type="submit" variant="shine" disabled={isLoading} className={buttonClass}>{isLoading ? "Saving..." : "Reset Password"}</Button>
      </form>
    </Card>
  );
}
