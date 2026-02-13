import * as React from "react";
import { Checkbox } from "@/components/ui/checkbox";
import {
	Combobox,
	ComboboxContent,
	ComboboxEmpty,
	ComboboxInput,
	ComboboxItem,
	ComboboxList,
} from "@/components/ui/combobox";
import {
	Field,
	FieldContent,
	FieldDescription,
	FieldError,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NumberInput } from "@/components/ui/number-input";
import {
	Select,
	SelectContent,
	SelectItem,
	SelectTrigger,
	SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useFieldContext } from "@/lib/forms/app-form-context";
import { Button } from "../ui/button";
import { Calendar } from "../ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";

export type SelectOption = {
	label: string;
	value: string;
};

function toFieldErrors(errors: unknown): Array<{ message?: string }> {
	if (!Array.isArray(errors)) {
		return [];
	}

	return errors.flatMap((error) => {
		if (typeof error === "string") {
			return [{ message: error }];
		}

		if (
			typeof error === "object" &&
			error !== null &&
			"message" in error &&
			typeof error.message === "string"
		) {
			return [{ message: error.message }];
		}

		if (error === undefined || error === null) {
			return [];
		}

		return [{ message: "مقدار وارد شده معتبر نیست." }];
	});
}

type BaseFieldProps = {
	label: string;
	description?: React.ReactNode;
	id?: string;
};

type TextInputFieldProps = BaseFieldProps &
	Omit<
		React.ComponentProps<typeof Input>,
		"id" | "name" | "value" | "onBlur" | "onChange" | "type"
	> & {
		type?: "text" | "number";
	};

function TextInputField({
	label,
	description,
	id,
	type = "text",
	...props
}: TextInputFieldProps) {
	const field = useFieldContext<string>();
	const generatedId = React.useId();
	const fieldId = id ?? `${generatedId}-${field.name}`;
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
			{type === "number" ? (
				<NumberInput
					id={fieldId}
					name={field.name}
					value={field.state.value}
					onBlur={field.handleBlur}
					onChange={(value: string) => field.handleChange(value)}
					aria-invalid={isInvalid}
					{...props}
				/>
			) : (
				<Input
					id={fieldId}
					name={field.name}
					value={field.state.value}
					onBlur={field.handleBlur}
					onChange={(event) => field.handleChange(event.target.value)}
					aria-invalid={isInvalid}
					type={type}
					{...props}
				/>
			)}
			{description ? <FieldDescription>{description}</FieldDescription> : null}
			{isInvalid ? (
				<FieldError errors={toFieldErrors(field.state.meta.errors)} />
			) : null}
		</Field>
	);
}

type TextareaFieldProps = BaseFieldProps &
	Omit<
		React.ComponentProps<typeof Textarea>,
		"id" | "name" | "value" | "onBlur" | "onChange"
	>;

function TextareaField({
	label,
	description,
	id,
	...props
}: TextareaFieldProps) {
	const field = useFieldContext<string>();
	const generatedId = React.useId();
	const fieldId = id ?? `${generatedId}-${field.name}`;
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
			<Textarea
				id={fieldId}
				name={field.name}
				value={field.state.value}
				onBlur={field.handleBlur}
				onChange={(event) => field.handleChange(event.target.value)}
				aria-invalid={isInvalid}
				{...props}
			/>
			{description ? <FieldDescription>{description}</FieldDescription> : null}
			{isInvalid ? (
				<FieldError errors={toFieldErrors(field.state.meta.errors)} />
			) : null}
		</Field>
	);
}

type SelectFieldProps = BaseFieldProps & {
	options: Array<SelectOption>;
	placeholder?: string;
	triggerClassName?: string;
};

function SelectField({
	label,
	description,
	id,
	options,
	placeholder = "انتخاب کنید",
	triggerClassName,
}: SelectFieldProps) {
	const field = useFieldContext<string>();
	const generatedId = React.useId();
	const fieldId = id ?? `${generatedId}-${field.name}`;
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
	const selectedOptionLabel = options.find(
		(option) => option.value === field.state.value,
	)?.label;

	return (
		<Field orientation="responsive" data-invalid={isInvalid}>
			<FieldContent>
				<FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
				{description ? (
					<FieldDescription>{description}</FieldDescription>
				) : null}
				{isInvalid ? (
					<FieldError errors={toFieldErrors(field.state.meta.errors)} />
				) : null}
			</FieldContent>
			<Select
				name={field.name}
				value={field.state.value}
				onValueChange={(value) => field.handleChange(value ?? "")}
			>
				<SelectTrigger
					id={fieldId}
					aria-invalid={isInvalid}
					className={triggerClassName ?? "min-w-40"}
				>
					<SelectValue placeholder={placeholder}>
						{selectedOptionLabel}
					</SelectValue>
				</SelectTrigger>
				<SelectContent alignItemWithTrigger>
					{options.map((option) => (
						<SelectItem key={option.value} value={option.value}>
							{option.label}
						</SelectItem>
					))}
				</SelectContent>
			</Select>
		</Field>
	);
}

type CheckboxFieldProps = BaseFieldProps;

function CheckboxField({ label, description, id }: CheckboxFieldProps) {
	const field = useFieldContext<boolean>();
	const generatedId = React.useId();
	const fieldId = id ?? `${generatedId}-${field.name}`;
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;

	return (
		<Field orientation="horizontal" data-invalid={isInvalid}>
			<FieldContent>
				<FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
				{description ? (
					<FieldDescription>{description}</FieldDescription>
				) : null}
				{isInvalid ? (
					<FieldError errors={toFieldErrors(field.state.meta.errors)} />
				) : null}
			</FieldContent>
			<Checkbox
				id={fieldId}
				name={field.name}
				checked={field.state.value}
				onCheckedChange={(checked) => field.handleChange(Boolean(checked))}
				aria-invalid={isInvalid}
			/>
		</Field>
	);
}

type ComboboxFieldProps = BaseFieldProps & {
	options: Array<SelectOption>;
	placeholder?: string;
	emptyText?: string;
};

type DatePickerFieldProps = BaseFieldProps & {
	placeholder?: string;
};

function DatePickerField({
	label,
	id,
	placeholder = "تاریخ را انتخاب کنید",
	description,
}: DatePickerFieldProps) {
	const field = useFieldContext<Date>();
	const [open, setOpen] = React.useState(false);
	const generatedId = React.useId();
	const fieldId = id ?? `${generatedId}-${field.name}`;
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
	const date = field.state.value;
	const formattedDate = date
		? new Intl.DateTimeFormat("fa-IR", {
				year: "numeric",
				month: "long",
				day: "2-digit",
			}).format(date)
		: "";

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
			<Popover open={open} onOpenChange={setOpen}>
				<PopoverTrigger
					render={
						<Button
							id={fieldId}
							variant="outline"
							className="justify-start font-normal"
							aria-invalid={isInvalid}
						>
							{date ? formattedDate : <span>{placeholder}</span>}
						</Button>
					}
				/>
				<PopoverContent className="w-full">
					<Calendar
						mode="single"
						className="w-full"
						selected={date}
						onSelect={(date) => {
							if (!date) {
								return;
							}
							field.handleChange(date);
							setOpen(false);
						}}
					/>
				</PopoverContent>
			</Popover>
			{description ? <FieldDescription>{description}</FieldDescription> : null}
			{isInvalid ? (
				<FieldError errors={toFieldErrors(field.state.meta.errors)} />
			) : null}
		</Field>
	);
}

function ComboboxField({
	label,
	description,
	id,
	options,
	placeholder,
	emptyText = "موردی پیدا نشد",
}: ComboboxFieldProps) {
	const field = useFieldContext<string>();
	const generatedId = React.useId();
	const fieldId = id ?? `${generatedId}-${field.name}`;
	const isInvalid = field.state.meta.isTouched && !field.state.meta.isValid;
	const selectedOption =
		options.find((option) => option.value === field.state.value) ?? null;

	return (
		<Field data-invalid={isInvalid}>
			<FieldLabel htmlFor={fieldId}>{label}</FieldLabel>
			<Combobox
				items={options}
				name={field.name}
				value={selectedOption}
				onValueChange={(value: SelectOption | null) => {
					field.handleChange(value?.value ?? "");
				}}
			>
				<ComboboxInput
					id={fieldId}
					aria-invalid={isInvalid}
					placeholder={placeholder}
					showClear
				/>
				<ComboboxContent>
					<ComboboxEmpty>{emptyText}</ComboboxEmpty>
					<ComboboxList>
						{(option: SelectOption) => (
							<ComboboxItem key={option.value} value={option}>
								{option.label}
							</ComboboxItem>
						)}
					</ComboboxList>
				</ComboboxContent>
			</Combobox>
			{description ? <FieldDescription>{description}</FieldDescription> : null}
			{isInvalid ? (
				<FieldError errors={toFieldErrors(field.state.meta.errors)} />
			) : null}
		</Field>
	);
}

export {
	CheckboxField,
	ComboboxField,
	DatePickerField,
	SelectField,
	TextInputField,
	TextareaField,
};
