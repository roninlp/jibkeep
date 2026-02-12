export type SchemaValidationMode = "submitOnly" | "changeAndBlur";

export function createSchemaValidators<TSchema>(
	schema: TSchema,
	mode: SchemaValidationMode = "changeAndBlur",
): {
	onSubmit: TSchema;
	onBlur?: TSchema;
} {
	if (mode === "submitOnly") {
		return {
			onSubmit: schema,
		};
	}

	return {
		onSubmit: schema,
		onBlur: schema,
	};
}

export function toOptionalTrimmedString(value: string): string | undefined {
	const trimmedValue = value.trim();
	return trimmedValue.length > 0 ? trimmedValue : undefined;
}
