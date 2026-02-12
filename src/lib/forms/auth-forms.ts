import * as z from "zod";

export const signInSchema = z.object({
	email: z.string().email("ایمیل معتبر وارد کنید."),
	password: z.string().min(1, "رمز عبور الزامی است."),
});

export const signUpSchema = z.object({
	name: z
		.string()
		.min(2, "نام باید حداقل ۲ کاراکتر باشد.")
		.max(100, "نام باید حداکثر ۱۰۰ کاراکتر باشد."),
	email: z.string().email("ایمیل معتبر وارد کنید."),
	password: z
		.string()
		.min(8, "رمز عبور باید حداقل ۸ کاراکتر باشد.")
		.max(128, "رمز عبور باید حداکثر ۱۲۸ کاراکتر باشد."),
});

export type SignInValues = z.infer<typeof signInSchema>;
export type SignUpValues = z.infer<typeof signUpSchema>;

export const SIGN_IN_DEFAULTS: SignInValues = {
	email: "",
	password: "",
};

export const SIGN_UP_DEFAULTS: SignUpValues = {
	name: "",
	email: "",
	password: "",
};
