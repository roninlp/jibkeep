import * as z from "zod";
import { FieldGroup } from "@/components/ui/field";
import { useAppForm } from "@/lib/forms/app-form";
import { createSchemaValidators } from "@/lib/forms/form-options";

const showcaseSchema = z.object({
	title: z
		.string()
		.min(5, "عنوان باید حداقل ۵ کاراکتر باشد.")
		.max(40, "عنوان باید حداکثر ۴۰ کاراکتر باشد."),
	description: z
		.string()
		.min(10, "توضیحات باید حداقل ۱۰ کاراکتر باشد.")
		.max(300, "توضیحات باید حداکثر ۳۰۰ کاراکتر باشد."),
	language: z.string().min(1, "انتخاب زبان الزامی است."),
	favoriteAsset: z.string().min(1, "انتخاب دارایی الزامی است."),
	notifyByEmail: z.boolean(),
});

const LANGUAGE_OPTIONS = [
	{ label: "فارسی", value: "fa" },
	{ label: "English", value: "en" },
	{ label: "العربية", value: "ar" },
] as const;

const ASSET_OPTIONS = [
	{ label: "بیت‌کوین", value: "btc" },
	{ label: "اتریوم", value: "eth" },
	{ label: "طلای ۱۸ عیار", value: "gold18" },
	{ label: "دلار", value: "usd" },
] as const;

export function TanstackPatternShowcase() {
	const form = useAppForm({
		defaultValues: {
			title: "",
			description: "",
			language: "",
			favoriteAsset: "",
			notifyByEmail: false,
		},
		validators: createSchemaValidators(showcaseSchema, "changeAndBlur"),
		onSubmit: async ({ value }) => {
			console.log("TanStack Form showcase submit", value);
		},
	});

	return (
		<form
			className="space-y-6"
			onSubmit={(event) => {
				event.preventDefault();
				event.stopPropagation();
				void form.handleSubmit();
			}}
		>
			<FieldGroup>
				<form.AppField name="title">
					{(field) => (
						<field.TextInputField
							label="عنوان"
							description="یک عنوان کوتاه برای این فرم الگو وارد کنید."
							placeholder="نمونه: گزارش هفتگی سبد"
							autoComplete="off"
						/>
					)}
				</form.AppField>
				<form.AppField name="description">
					{(field) => (
						<field.TextareaField
							label="توضیحات"
							description="این قسمت می‌تواند برای توضیح هدف فرم یا زمینه‌ی داده استفاده شود."
							placeholder="توضیحات تکمیلی..."
							className="min-h-30"
						/>
					)}
				</form.AppField>
				<form.AppField name="language">
					{(field) => (
						<field.SelectField
							label="زبان رابط"
							description="زبان پیش‌فرض نمایش داده‌ها را انتخاب کنید."
							placeholder="انتخاب زبان"
							options={[...LANGUAGE_OPTIONS]}
						/>
					)}
				</form.AppField>
				<form.AppField name="favoriteAsset">
					{(field) => (
						<field.ComboboxField
							label="دارایی محبوب"
							description="از بین گزینه‌ها جستجو و انتخاب کنید."
							placeholder="مثال: بیت‌کوین"
							emptyText="گزینه‌ای مطابق جستجو یافت نشد"
							options={[...ASSET_OPTIONS]}
						/>
					)}
				</form.AppField>
				<form.AppField name="notifyByEmail">
					{(field) => (
						<field.CheckboxField
							label="اعلان ایمیلی"
							description="در صورت فعال بودن، وضعیت‌های مهم به ایمیل شما ارسال می‌شود."
						/>
					)}
				</form.AppField>
			</FieldGroup>

			<form.AppForm>
				<div className="flex flex-wrap items-center gap-2">
					<form.SubmitButton pendingContent="در حال ثبت...">
						ذخیره
					</form.SubmitButton>
					<form.ResetButton variant="outline">بازنشانی</form.ResetButton>
				</div>
				<form.Subscribe
					selector={(state) => ({
						language: state.values.language,
						asset: state.values.favoriteAsset,
					})}
				>
					{(state) => (
						<p className="text-muted-foreground text-sm">
							انتخاب فعلی — زبان: {state.language || "-"} | دارایی:{" "}
							{state.asset || "-"}
						</p>
					)}
				</form.Subscribe>
			</form.AppForm>
		</form>
	);
}
