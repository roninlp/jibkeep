import { useMutation } from "@tanstack/react-query";
import { createFileRoute, redirect, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { AuthShell } from "@/components/auth/auth-shell";
import { FieldError, FieldGroup } from "@/components/ui/field";
import { authClient } from "@/lib/auth-client";
import { useAppForm } from "@/lib/forms/app-form";
import { SIGN_UP_DEFAULTS, signUpSchema } from "@/lib/forms/auth-forms";
import { createSchemaValidators } from "@/lib/forms/form-options";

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
	const [errorMessage, setErrorMessage] = useState<string | null>(null);

	const signUpMutation = useMutation({
		mutationFn: async (values: {
			name: string;
			email: string;
			password: string;
		}) => {
			const { error } = await authClient.signUp.email({
				name: values.name,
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
		defaultValues: SIGN_UP_DEFAULTS,
		validators: createSchemaValidators(signUpSchema, "submitOnly"),
		onSubmit: async ({ value }) => {
			setErrorMessage(null);
			try {
				await signUpMutation.mutateAsync(value);
				await navigate({ to: "/portfolio" });
			} catch (error) {
				if (error instanceof Error) {
					setErrorMessage(error.message);
					return;
				}

				setErrorMessage("خطا در ثبت نام. لطفاً دوباره تلاش کنید.");
			}
		},
	});

	return (
		<AuthShell
			title="ثبت نام"
			description="برای شروع، حساب جدید با ایمیل و رمز عبور بسازید."
			footerText="حساب دارید؟"
			footerLinkText="ورود"
			footerLinkTo="/signin"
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
					<form.AppField name="name">
						{(field) => (
							<field.TextInputField label="نام" autoComplete="name" />
						)}
					</form.AppField>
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
								autoComplete="new-password"
							/>
						)}
					</form.AppField>
				</FieldGroup>
				{errorMessage ? (
					<FieldError errors={[{ message: errorMessage }]} />
				) : null}
				<form.AppForm>
					<form.SubmitButton
						className="w-full"
						pendingContent="در حال ثبت نام..."
					>
						ثبت نام
					</form.SubmitButton>
				</form.AppForm>
			</form>
		</AuthShell>
	);
}
