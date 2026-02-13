import type * as React from "react";
import { cn } from "@/lib/utils";
import { Input } from "./input";

function formatNumberWithCommas(value: string): string {
	if (!value) return "";

	const num = Number(value.replace(/,/g, ""));
	if (!Number.isFinite(num)) return value;

	return new Intl.NumberFormat("fa-IR", {
		maximumFractionDigits: 20,
	}).format(num);
}

function parseFormattedNumber(value: string): string {
	// Convert Persian digits to ASCII, then keep only digits, dot, and minus
	return value
		.replace(/[۰-۹]/g, (d) => String.fromCharCode(d.charCodeAt(0) - 1728))
		.replace(/[^\d.-]/g, "");
}

export interface NumberInputProps
	extends Omit<
		React.InputHTMLAttributes<HTMLInputElement>,
		"type" | "value" | "onChange"
	> {
	value?: string;
	onChange?: (value: string) => void;
}

function NumberInput({
	value = "",
	onChange,
	className,
	...props
}: NumberInputProps) {
	const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
		const rawValue = parseFormattedNumber(event.target.value);
		onChange?.(rawValue);
	};

	return (
		<Input
			type="text"
			dir="ltr"
			inputMode="decimal"
			value={formatNumberWithCommas(value)}
			onChange={handleChange}
			className={cn("text-left", className)}
			{...props}
		/>
	);
}

export { NumberInput };
