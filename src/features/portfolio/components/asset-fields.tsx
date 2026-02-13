import { FieldGroup } from "@/components/ui/field";
import { withForm } from "@/lib/forms/app-form";
import { ASSET_CATEGORY_OPTIONS, DEFAULT_ASSET_FORM } from "../constants";

export const AssetFields = withForm({
	defaultValues: DEFAULT_ASSET_FORM,
	props: {
		categoryOptions: ASSET_CATEGORY_OPTIONS,
	},
	render: function Render({ form, categoryOptions }) {
		return (
			<FieldGroup>
				<form.AppField name="name">
					{(field) => (
						<field.TextInputField
							label="نام دارایی"
							autoComplete="off"
							placeholder="مثلاً بیت‌کوین"
						/>
					)}
				</form.AppField>
				<form.AppField name="category">
					{(field) => (
						<field.SelectField
							label="دسته‌بندی"
							options={categoryOptions}
							placeholder="دسته‌بندی را انتخاب کنید"
							triggerClassName="min-w-52"
						/>
					)}
				</form.AppField>
				<form.AppField name="unit">
					{(field) => (
						<field.TextInputField
							label="واحد"
							autoComplete="off"
							placeholder="مثلاً coin یا گرم"
						/>
					)}
				</form.AppField>
			</FieldGroup>
		);
	},
});
