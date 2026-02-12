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

export const Route = createFileRoute("/signup")({
	beforeLoad: ({ context }) => {
		if (context.isAuthenticated) {
			throw redirect({ to: "/portfolio" });
		}
	},
	component: SignUpPage,
});

function SignUpPage() {
	const navigate = useNavigate();
	const nameId = useId();
	const emailId = useId();
	const passwordId = useId();
	const [name, setName] = useState("");
	const [email, setEmail] = useState("");
	const [password, setPassword] = useState("");
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const signUpMutation = useMutation({
		mutationFn: async () => {
			const { error } = await authClient.signUp.email({
				name,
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
					<CardTitle>ثبت نام</CardTitle>
					<CardDescription>
						برای شروع، حساب جدید با ایمیل و رمز عبور بسازید.
					</CardDescription>
				</CardHeader>
				<CardContent>
					<form
						className="space-y-4"
						onSubmit={async (event) => {
							event.preventDefault();
							setErrorMessage(null);
							await signUpMutation.mutateAsync();
						}}
					>
						<div className="space-y-2">
							<Label htmlFor={nameId}>نام</Label>
							<Input
								id={nameId}
								required
								value={name}
								onChange={(event) => setName(event.target.value)}
							/>
						</div>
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
							disabled={signUpMutation.isPending}
							type="submit"
						>
							{signUpMutation.isPending ? "در حال ثبت نام..." : "ثبت نام"}
						</Button>
					</form>
					<p className="mt-4 text-sm text-muted-foreground">
						حساب دارید؟ <Link to="/signin">ورود</Link>
					</p>
				</CardContent>
			</Card>
		</main>
	);
}
