import { useMutation } from "@tanstack/react-query";
import {
	createFileRoute,
	Link,
	redirect,
	useNavigate,
} from "@tanstack/react-router";
import { useId, useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { authClient } from "@/lib/auth-client";

export const Route = createFileRoute("/signin")({
	beforeLoad: ({ context }) => {
		if (context.isAuthenticated) {
			throw redirect({ to: "/portfolio" });
		}
	},
	component: SignInPage,
});

function SignInPage() {
	const navigate = useNavigate();
	const emailId = useId();
	const passwordId = useId();
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const signInMutation = useMutation({
		mutationFn: async () => {
			const { error } = await authClient.signIn.email({
				email,
				password,
				callbackURL: "/portfolio",
			});
			if (error) {
				throw new Error(error.message);
			}
		},
		onSuccess: async () => {
			await navigate({ to: "/portfolio" });
		},
		onError: (error) => {
			setErrorMessage(error.message);
		},
	});

	return (
		<main className="mx-auto flex min-h-[70vh] w-full max-w-md items-center px-4">
			<Card className="w-full">
				<CardHeader>
					<CardTitle>ورود</CardTitle>
					<CardDescription>
						با ایمیل و رمز عبور وارد حساب خود شوید.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form
						className="space-y-4"
						onSubmit={async (event) => {
							event.preventDefault();
							setErrorMessage(null);
							await signInMutation.mutateAsync();
						}}
					>
						<div className="space-y-2">
							<Label htmlFor={emailId}>ایمیل</Label>
							<Input
								id={emailId}
								type="email"
								required
								value={email}
								onChange={(event) => setEmail(event.target.value)}
							/>
						</div>
						<div className="space-y-2">
							<Label htmlFor={passwordId}>رمز عبور</Label>
							<Input
								id={passwordId}
								type="password"
								required
								value={password}
								onChange={(event) => setPassword(event.target.value)}
							/>
						</div>
						{errorMessage ? (
							<p className="text-sm text-destructive">{errorMessage}</p>
						) : null}
						<Button
							className="w-full"
							disabled={signInMutation.isPending}
							type="submit"
						>
							{signInMutation.isPending ? "در حال ورود..." : "ورود"}
						</Button>
					</form>
					<p className="mt-4 text-sm text-muted-foreground">
						حساب ندارید؟ <Link to="/signup">ثبت نام</Link>
					</p>
				</CardContent>
			</Card>
		</main>
	);
}
