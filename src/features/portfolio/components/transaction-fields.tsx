import { FieldGroup } from "@/components/ui/field";
import { withForm } from "@/lib/forms/app-form";
import {
	DEFAULT_TRANSACTION_FORM,
	TRANSACTION_TYPE_OPTIONS,
} from "../constants";

export const TransactionFields = withForm({
	defaultValues: DEFAULT_TRANSACTION_FORM,
	props: {
		bucketOptions: [] as Array<{ label: string; value: string }>,
		assetOptions: [] as Array<{ label: string; value: string }>,
		showTypeField: true,
		transactionTypeOptions: TRANSACTION_TYPE_OPTIONS,
	},
	render: function Render({
		form,
		bucketOptions,
		assetOptions,
		showTypeField,
		transactionTypeOptions,
	}) {
		return (
			<FieldGroup>
				<form.AppField name="bucketId">
					{(field) => (
						<field.SelectField
							label="سبد"
							options={bucketOptions}
							placeholder="سبد را انتخاب کنید"
							triggerClassName="min-w-52"
						/>
					)}
				</form.AppField>
				<form.AppField name="assetId">
					{(field) => (
						<field.ComboboxField
							label="دارایی"
							options={assetOptions}
							placeholder="دارایی را جست‌وجو کنید"
							emptyText="دارایی‌ای پیدا نشد"
						/>
					)}
				</form.AppField>
				{showTypeField ? (
					<form.AppField name="type">
						{(field) => (
							<field.SelectField
								label="نوع تراکنش"
								options={transactionTypeOptions}
								triggerClassName="min-w-40"
							/>
						)}
					</form.AppField>
				) : null}
				<form.AppField name="quantity">
					{(field) => (
						<field.TextInputField
							label="تعداد"
							type="number"
							step="any"
							min="0"
							placeholder="0.0"
						/>
					)}
				</form.AppField>
				<form.AppField name="price">
					{(field) => (
						<field.TextInputField
							label="قیمت واحد"
							type="number"
							step="any"
							min="0"
							placeholder="0"
						/>
					)}
				</form.AppField>
				<form.AppField name="fees">
					{(field) => (
						<field.TextInputField
							label="کارمزد"
							type="number"
							step="any"
							min="0"
							placeholder="اختیاری"
						/>
					)}
				</form.AppField>
				<form.AppField name="occurredAt">
					{(field) => <field.DatePickerField label="تاریخ انجام" />}
				</form.AppField>
				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField label="یادداشت" placeholder="اختیاری" />
					)}
				</form.AppField>
			</FieldGroup>
		);
	},
});
