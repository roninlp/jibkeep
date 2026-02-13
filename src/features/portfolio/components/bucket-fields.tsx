import { FieldGroup } from "@/components/ui/field";
import { withForm } from "@/lib/forms/app-form";
import { DEFAULT_BUCKET_FORM } from "../constants";

export const BucketFields = withForm({
	defaultValues: DEFAULT_BUCKET_FORM,
	props: {
		nameLabel: "نام سبد",
		notesLabel: "یادداشت",
		notesPlaceholder: "",
	},
	render: function Render({ form, nameLabel, notesLabel, notesPlaceholder }) {
		return (
			<FieldGroup>
				<form.AppField name="name">
					{(field) => (
						<field.TextInputField label={nameLabel} autoComplete="off" />
					)}
				</form.AppField>
				<form.AppField name="notes">
					{(field) => (
						<field.TextareaField
							label={notesLabel}
							placeholder={notesPlaceholder}
						/>
					)}
				</form.AppField>
			</FieldGroup>
		);
	},
});
