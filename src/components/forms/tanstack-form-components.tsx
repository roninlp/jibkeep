import type * as React from "react";
import { Button } from "@/components/ui/button";
import { useFormContext } from "@/lib/forms/app-form-context";

type SubmitButtonProps = Omit<React.ComponentProps<typeof Button>, "type"> & {
	pendingContent?: React.ReactNode;
};

function SubmitButton({
	children,
	pendingContent,
	disabled,
	...props
}: SubmitButtonProps) {
	const form = useFormContext();

	return (
		<form.Subscribe selector={(state) => state.isSubmitting}>
			{(isSubmitting) => (
				<Button type="submit" disabled={disabled ?? isSubmitting} {...props}>
					{isSubmitting && pendingContent ? pendingContent : children}
				</Button>
			)}
		</form.Subscribe>
	);
}

type ResetButtonProps = Omit<React.ComponentProps<typeof Button>, "type">;

function ResetButton({
	children = "بازنشانی",
	onClick,
	...props
}: ResetButtonProps) {
	const form = useFormContext();

	return (
		<Button
			type="button"
			onClick={(event) => {
				onClick?.(event);
				if (event.defaultPrevented) {
					return;
				}
				form.reset();
			}}
			{...props}
		>
			{children}
		</Button>
	);
}

export { ResetButton, SubmitButton };
