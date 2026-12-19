import { useEffect } from "react";
import { useDispatch } from "react-redux";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { openAuthDialog } from "@/store/authDialogSlice";
import PageLoader from "./PageLoader";

/** Shows its content to signed-in visitors only. With `role`, other accounts are turned away. */
export default function RequireAuth({ role, children }) {
  const { user, isAuthenticated, isLoading } = useAuth();
  const dispatch = useDispatch();
  const askToSignIn = !isLoading && !isAuthenticated && !role;

  useEffect(() => {
    if (askToSignIn) dispatch(openAuthDialog());
  }, [askToSignIn, dispatch]);

  if (isLoading) return <PageLoader />;
  if (askToSignIn) return <div className="min-h-[60vh]" />;
  if (role && user?.role !== role) return <Navigate to="/unauth-page" replace />;
  return children;
}
