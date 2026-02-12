import { useMutation } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { useAppForm } from "@/lib/forms/app-form";
import { SIGN_IN_DEFAULTS, signInSchema } from "@/lib/forms/auth-forms";
import { createSchemaValidators } from "@/lib/forms/form-options";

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
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const signInMutation = useMutation({
		mutationFn: async (values: { email: string; password: string }) => {
			const { error } = await authClient.signIn.email({
				email: values.email,
				password: values.password,
				callbackURL: "/portfolio",
			});
			if (error) {
				throw new Error(error.message);
			}
		},
	});

	const form = useAppForm({
		defaultValues: SIGN_IN_DEFAULTS,
		validators: createSchemaValidators(signInSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			setErrorMessage(null);
			try {
				await signInMutation.mutateAsync(value);
				await navigate({ to: "/portfolio" });
			} catch (error) {
				if (error instanceof Error) {
					setErrorMessage(error.message);
					return;
				}

				setErrorMessage("خطا در ورود. لطفاً دوباره تلاش کنید.");
			}
		},
	});

	return (
		<AuthShell
			title="ورود"
			description="با ایمیل و رمز عبور وارد حساب خود شوید."
			footerText="حساب ندارید؟"
			footerLinkText="ثبت نام"
			footerLinkTo="/signup"
		>
			<form
				className="space-y-4"
				onSubmit={(event) => {
					event.preventDefault();
					event.stopPropagation();
					void form.handleSubmit();
				}}
			>
				<FieldGroup>
					<form.AppField name="email">
						{(field) => (
							<field.TextInputField
								label="ایمیل"
								type="email"
								autoComplete="email"
							/>
						)}
					</form.AppField>
					<form.AppField name="password">
						{(field) => (
							<field.TextInputField
								label="رمز عبور"
								type="password"
								autoComplete="current-password"
							/>
						)}
					</form.AppField>
				</FieldGroup>
				{errorMessage ? (
					<FieldError errors={[{ message: errorMessage }]} />
				) : null}
				<form.AppForm>
					<form.SubmitButton className="w-full" pendingContent="در حال ورود...">
						ورود
					</form.SubmitButton>
				</form.AppForm>
			</form>
		</AuthShell>
	);
}
