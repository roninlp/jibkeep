import { createFormHook } from "@tanstack/react-form";
import {
	CheckboxField,
	ComboboxField,
	DatePickerField,
	SelectField,
	TextareaField,
	TextInputField,
} from "@/components/forms/tanstack-fields";
import {
	ResetButton,
	SubmitButton,
} from "@/components/forms/tanstack-form-components";
import { fieldContext, formContext } from "@/lib/forms/app-form-context";

export const { useAppForm, withForm } = createFormHook({
	fieldContext,
	formContext,
	fieldComponents: {
		TextInputField,
		TextareaField,
		SelectField,
		CheckboxField,
		ComboboxField,
		DatePickerField,
	},
	formComponents: {
		SubmitButton,
		ResetButton,
	},
});
